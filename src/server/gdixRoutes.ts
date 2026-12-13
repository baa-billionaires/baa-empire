import type { Express, Request, Response } from 'express';
import { isGeminiConfigured, isPaystackConfigured, requireAdminAuth } from './adminAuthHelper';
import { buildAegisOverview, recordAuthFailureSignal } from './aegisNexusEngine';
import {
  createCustomerSubscription,
  createGdixDbBackup,
  createGdixInvoiceRecord,
  decideBuyerOpportunityByOwner,
  getGdixEconomicOverview,
  getProductByIdOrSlug,
  issueEnterpriseApiKey,
  listAssets,
  listBuyerLegions,
  listProducts,
  markGdixInvoiceRefunded,
  multiplyProductFromVerifiedAsset,
  registerDataAssetWithRightsCheck,
  runAutonomousRefineryOnAsset,
  setEnterpriseApiKeyStatus,
  settleGdixInvoiceIdempotent,
  toggleBuyerLegionPaused,
  updateCommissionStatusByOwner,
  updateCustomerSubscriptionStatus,
  verifyEnterpriseApiKeyAndConsume
} from './gdixDb';
import {
  executeBuyerHuntingLegion,
  executeResearchCommissionIntake,
  renderProductExportArtifact
} from './gdixEngine';
import type {
  GdixAssetCategory,
  GdixBuyerLegionId,
  GdixBuyerOpportunity,
  GdixCommercialProduct,
  GdixCustomerSubscription,
  GdixDataAsset,
  GdixDataClassification,
  GdixEnterpriseApiKeyRecord,
  GdixExportFormat,
  GdixLicenseModel,
  GdixResearchCommission
} from '../types/gdix';

const gdixRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkGdixPublicRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = gdixRateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    gdixRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function sanitizeExportFormat(raw: unknown): GdixExportFormat {
  const f = String(raw || 'JSON').toUpperCase();
  if (f === 'CSV' || f === 'XLSX' || f === 'PARQUET' || f === 'PDF' || f === 'API') return f;
  return 'JSON';
}

function extractEnterpriseKeyHeader(req: Request): string {
  const xKey = String(req.headers['x-gdix-api-key'] || '').trim();
  if (xKey) return xKey;
  const auth = String(req.headers.authorization || '').trim();
  if (auth.startsWith('Bearer gdix_')) return auth.slice(7).trim();
  return '';
}

export function registerGdixRoutes(app: Express): void {
  // ==========================================================================
  // 1. PUBLIC G-DIX MARKETPLACE OVERVIEW & SAMPLE ARTIFACTS
  // ==========================================================================
  app.get('/api/gdix/overview', (_req: Request, res: Response) => {
    const ov = getGdixEconomicOverview(true);
    const publishedProducts = ov.products.filter((p) => p.isPublished && p.ownerApprovedForSale);
    return res.status(200).json({
      success: true,
      products: publishedProducts,
      subscriptionPlans: ov.subscriptionPlans,
      verifiedAssetsCount: ov.metrics.verifiedCommercialAssets,
      totalAssetsCount: ov.metrics.totalDataAssets,
      buyerLegionsCount: ov.buyerLegions.length,
      capabilities: ov.capabilities
    });
  });

  app.get('/api/gdix/products/:idOrSlug/sample', (req: Request, res: Response) => {
    const product = getProductByIdOrSlug(req.params.idOrSlug);
    if (!product || !product.isPublished || !product.ownerApprovedForSale) {
      return res.status(404).json({ error: 'Published G-DIX commercial product not found.' });
    }
    const format = sanitizeExportFormat(req.query.format);
    const artifact = renderProductExportArtifact(product, format, true);
    if (!artifact.ok) {
      return res.status(403).json({ error: artifact.error || 'Blocked by Data Rights Registry.' });
    }
    res.setHeader('Content-Type', artifact.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${artifact.filename}"`);
    return res.status(200).send(artifact.body);
  });

  // ==========================================================================
  // 2. LICENCE ORDERS, SUBSCRIPTIONS & CUSTOM RESEARCH COMMISSIONS
  // ==========================================================================
  app.post('/api/gdix/orders/licence', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkGdixPublicRateLimit(`gdix_order:${ip}`, 20, 60_000)) {
      return res.status(429).json({ error: 'Too many order requests. Please wait a minute.' });
    }
    const productId = String(req.body?.productId || '').trim();
    const customerOrg = String(req.body?.customerOrg || '').trim();
    const customerEmail = String(req.body?.customerEmail || '').trim().toLowerCase();
    const licenceModel = String(req.body?.licenceModel || 'non_exclusive_commercial').trim() as GdixLicenseModel;

    if (!productId || !customerOrg || !customerEmail.includes('@')) {
      return res.status(400).json({ error: 'productId, customerOrg, and valid customerEmail are required.' });
    }

    const product = getProductByIdOrSlug(productId);
    if (!product || !product.isPublished || !product.ownerApprovedForSale) {
      return res.status(404).json({ error: 'Published G-DIX product not found.' });
    }

    const subtotalUsd =
      licenceModel === 'single_use'
        ? product.valuation.proposedSingleUseUsd
        : licenceModel === 'subscription' || licenceModel === 'api_usage_plan'
        ? product.valuation.proposedSubscriptionMonthlyUsd
        : licenceModel === 'enterprise'
        ? product.valuation.proposedEnterpriseAnnualUsd
        : licenceModel === 'approved_exclusive'
        ? product.valuation.proposedExclusiveUsd
        : product.priceUsd;

    const invoice = createGdixInvoiceRecord({
      customerOrg,
      customerEmail,
      itemType: 'product_licence',
      itemId: product.id,
      itemTitle: product.title,
      licenceModel,
      subtotalUsd,
      revenueStage: 'invoiced',
      actor: customerEmail
    });

    return res.status(201).json({
      success: true,
      invoice,
      paystackConfigured: isPaystackConfigured(),
      message: isPaystackConfigured()
        ? 'Commercial licence invoice created. Proceed to Paystack settlement or Owner confirmation.'
        : 'Commercial licence invoice created (awaiting Owner settlement / PAYSTACK_SECRET_KEY configuration for online checkout).'
    });
  });

  app.post('/api/gdix/subscriptions', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkGdixPublicRateLimit(`gdix_sub:${ip}`, 15, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded.' });
    }
    const planId = String(req.body?.planId || '').trim();
    const customerOrg = String(req.body?.customerOrg || '').trim();
    const customerEmail = String(req.body?.customerEmail || '').trim().toLowerCase();
    if (!planId || !customerOrg || !customerEmail.includes('@')) {
      return res.status(400).json({ error: 'planId, customerOrg, and valid customerEmail are required.' });
    }

    const result = createCustomerSubscription({ planId, customerOrg, customerEmail });
    if (!result.ok) {
      return res.status(404).json({ error: result.error });
    }
    return res.status(201).json({
      success: true,
      subscription: result.subscription,
      invoice: result.invoice,
      paystackConfigured: isPaystackConfigured()
    });
  });

  app.post('/api/gdix/commissions', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkGdixPublicRateLimit(`gdix_comm:${ip}`, 10, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded for custom research requests.' });
    }

    const requesterName = String(req.body?.requesterName || '').trim();
    const requesterOrg = String(req.body?.requesterOrg || '').trim();
    const requesterEmail = String(req.body?.requesterEmail || '').trim().toLowerCase();
    const researchPrompt = String(req.body?.researchPrompt || '').trim();
    if (!requesterName || !requesterOrg || !requesterEmail.includes('@') || researchPrompt.length < 10) {
      return res.status(400).json({
        error: 'requesterName, requesterOrg, valid requesterEmail, and a detailed researchPrompt are required.'
      });
    }

    const targetCountries = Array.isArray(req.body?.targetCountries)
      ? req.body.targetCountries.map((s: unknown) => String(s || '').trim()).filter(Boolean)
      : String(req.body?.targetCountries || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const targetSectors = Array.isArray(req.body?.targetSectors)
      ? req.body.targetSectors.map((s: unknown) => String(s || '').trim()).filter(Boolean)
      : String(req.body?.targetSectors || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const deliveryFormat = sanitizeExportFormat(req.body?.deliveryFormat || 'PDF');
    const result = await executeResearchCommissionIntake({
      requesterName,
      requesterOrg,
      requesterEmail,
      researchPrompt,
      targetCountries,
      targetSectors,
      deliveryFormat
    });

    return res.status(201).json({
      success: true,
      commission: result.commission,
      aiUsed: result.aiUsed
    });
  });

  // ==========================================================================
  // 3. ENTERPRISE DATA API v1 (TENANT ISOLATION, QUOTAS, RATE LIMITS, LOGGING)
  // ==========================================================================
  app.get('/api/gdix/enterprise/v1/products', (req: Request, res: Response) => {
    const rawKey = extractEnterpriseKeyHeader(req);
    if (!rawKey) {
      return res.status(401).json({ error: 'Enterprise Data API key required (x-gdix-api-key header).' });
    }
    const auth = verifyEnterpriseApiKeyAndConsume({
      rawKey,
      endpoint: '/api/gdix/enterprise/v1/products',
      formatReturned: 'JSON'
    });
    if (!auth.ok || !auth.keyRecord) {
      if (auth.statusCode === 401) {
        recordAuthFailureSignal({
          req,
          endpoint: '/api/gdix/enterprise/v1/products',
          reason: 'invalid_gdix_enterprise_api_key'
        });
      }
      return res.status(auth.statusCode).json({ error: auth.error });
    }

    const allowedSet = new Set(auth.keyRecord.allowedProductIds);
    const allPub = listProducts(true);
    const tenantProducts =
      allowedSet.size > 0 ? allPub.filter((p) => allowedSet.has(p.id)) : allPub;

    return res.status(200).json({
      success: true,
      tenant: auth.keyRecord.tenantName,
      monthlyQuotaRemaining: Math.max(0, auth.keyRecord.monthlyQuota - auth.keyRecord.callsUsedThisMonth),
      products: tenantProducts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.category,
        productType: p.productType,
        inheritedLicence: p.inheritedLicence,
        modelTrainingPermitted: p.modelTrainingPermitted,
        supportedFormats: p.supportedFormats,
        priceUsd: p.priceUsd
      }))
    });
  });

  app.get('/api/gdix/enterprise/v1/products/:idOrSlug/data', (req: Request, res: Response) => {
    const rawKey = extractEnterpriseKeyHeader(req);
    if (!rawKey) {
      return res.status(401).json({ error: 'Enterprise Data API key required (x-gdix-api-key header).' });
    }
    const product = getProductByIdOrSlug(req.params.idOrSlug);
    if (!product || !product.isPublished || !product.ownerApprovedForSale) {
      return res.status(404).json({ error: 'Authorized commercial product not found.' });
    }
    const format = sanitizeExportFormat(req.query.format || 'JSON');
    const auth = verifyEnterpriseApiKeyAndConsume({
      rawKey,
      endpoint: `/api/gdix/enterprise/v1/products/${req.params.idOrSlug}/data`,
      productId: product.id,
      formatReturned: format
    });
    if (!auth.ok) {
      if (auth.statusCode === 401) {
        recordAuthFailureSignal({
          req,
          endpoint: req.originalUrl,
          reason: 'invalid_gdix_enterprise_api_key'
        });
      }
      return res.status(auth.statusCode).json({ error: auth.error });
    }

    const artifact = renderProductExportArtifact(product, format, false);
    if (!artifact.ok) {
      return res.status(403).json({ error: artifact.error });
    }
    res.setHeader('Content-Type', artifact.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${artifact.filename}"`);
    return res.status(200).send(artifact.body);
  });

  app.get('/api/gdix/enterprise/v1/usage', (req: Request, res: Response) => {
    const rawKey = extractEnterpriseKeyHeader(req);
    if (!rawKey) {
      return res.status(401).json({ error: 'Enterprise Data API key required.' });
    }
    const auth = verifyEnterpriseApiKeyAndConsume({
      rawKey,
      endpoint: '/api/gdix/enterprise/v1/usage',
      formatReturned: 'JSON'
    });
    if (!auth.ok || !auth.keyRecord) {
      return res.status(auth.statusCode).json({ error: auth.error });
    }
    return res.status(200).json({
      success: true,
      tenantName: auth.keyRecord.tenantName,
      status: auth.keyRecord.status,
      callsUsedThisMonth: auth.keyRecord.callsUsedThisMonth,
      monthlyQuota: auth.keyRecord.monthlyQuota,
      rateLimitPerMin: auth.keyRecord.rateLimitPerMin,
      expiresAt: auth.keyRecord.expiresAt,
      allowedProductIds: auth.keyRecord.allowedProductIds
    });
  });

  // ==========================================================================
  // 4. PRIVATE OWNER GLOBAL DATA ECONOMIC COMMAND CENTRE (STRICT OWNER AUTH)
  // ==========================================================================
  app.get('/api/gdix/owner/overview', requireAdminAuth, (_req: Request, res: Response) => {
    let aegisConnected = false;
    try {
      buildAegisOverview();
      aegisConnected = true;
    } catch {
      aegisConnected = false;
    }
    const overview = getGdixEconomicOverview(aegisConnected);
    return res.status(200).json({ success: true, ...overview });
  });

  app.post('/api/gdix/owner/assets', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || 'Business Research').trim() as GdixAssetCategory;
    const originalSource = String(req.body?.originalSource || '').trim();
    if (!title || !originalSource) {
      return res.status(400).json({ error: 'title and originalSource are required.' });
    }

    const fieldsSchema = Array.isArray(req.body?.fieldsSchema)
      ? req.body.fieldsSchema.map((f: unknown) => String(f || '').trim()).filter(Boolean)
      : String(req.body?.fieldsSchema || 'id,sector,summary')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    let samplePayload: Record<string, unknown>[] = [];
    if (Array.isArray(req.body?.samplePayload)) {
      samplePayload = req.body.samplePayload as Record<string, unknown>[];
    } else if (typeof req.body?.samplePayloadJson === 'string' && req.body.samplePayloadJson.trim()) {
      try {
        const parsed = JSON.parse(req.body.samplePayloadJson);
        if (Array.isArray(parsed)) samplePayload = parsed;
      } catch {
        return res.status(400).json({ error: 'Invalid samplePayloadJson format.' });
      }
    }

    const result = registerDataAssetWithRightsCheck({
      title,
      category,
      sourceSystem: (req.body?.sourceSystem || 'owner_curated') as GdixDataAsset['sourceSystem'],
      originalSource,
      ownership: String(req.body?.ownership || '').trim(),
      collectionMethod: String(req.body?.collectionMethod || 'Authorized Owner curation').trim(),
      licenceName: String(req.body?.licenceName || '').trim(),
      permittedPurposes: Array.isArray(req.body?.permittedPurposes)
        ? req.body.permittedPurposes
        : ['Commercial Intelligence'],
      restrictions: Array.isArray(req.body?.restrictions) ? req.body.restrictions : ['Non-exclusive'],
      consentStatus: (req.body?.consentStatus || 'institutional_licensed') as GdixDataAsset['consentStatus'],
      geographicRestrictions: String(req.body?.geographicRestrictions || 'Global'),
      classification: (req.body?.classification || 'licensed_commercial') as GdixDataClassification,
      privacyTransform: (req.body?.privacyTransform || 'aggregated_deidentified') as GdixDataAsset['privacyTransform'],
      fieldsSchema,
      samplePayload,
      recordCount: Number(req.body?.recordCount || samplePayload.length || 1),
      actor
    });

    return res.status(201).json({
      success: true,
      asset: result.asset,
      rightsScan: result.rightsScan
    });
  });

  app.post('/api/gdix/owner/assets/:id/refine', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const result = runAutonomousRefineryOnAsset(req.params.id, actor);
    if (!result.ok) {
      return res.status(result.error?.includes('not found') ? 404 : 403).json({ error: result.error });
    }
    return res.status(200).json({ success: true, run: result.run, asset: result.asset });
  });

  app.post('/api/gdix/owner/products/multiply', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const sourceAssetId = String(req.body?.sourceAssetId || '').trim();
    const title = String(req.body?.title || '').trim();
    const summary = String(req.body?.summary || '').trim();
    if (!sourceAssetId || !title || !summary) {
      return res.status(400).json({ error: 'sourceAssetId, title, and summary are required.' });
    }
    const result = multiplyProductFromVerifiedAsset({
      sourceAssetId,
      title,
      productType: (req.body?.productType || 'sector_report') as GdixCommercialProduct['productType'],
      summary,
      licenseModel: (req.body?.licenseModel || 'non_exclusive_commercial') as GdixLicenseModel,
      marketplaceSection: (req.body?.marketplaceSection ||
        'enterprise_research') as GdixCommercialProduct['marketplaceSection'],
      actor
    });
    if (!result.ok) {
      return res.status(result.error?.includes('not found') ? 404 : 403).json({ error: result.error });
    }
    return res.status(201).json({ success: true, product: result.product });
  });

  app.post('/api/gdix/owner/legions/:id/toggle', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const updated = toggleBuyerLegionPaused(req.params.id as GdixBuyerLegionId, Boolean(req.body?.paused), actor);
    if (!updated) return res.status(404).json({ error: 'G-DIX buyer legion not found.' });
    return res.status(200).json({ success: true, legion: updated });
  });

  app.post('/api/gdix/owner/buyers/hunt', requireAdminAuth, async (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const legionRaw = String(req.body?.legionId || 'data-demand-hunters').trim() as GdixBuyerLegionId;
    const modeRaw = String(req.body?.mode || 'public_url_inspect').trim();
    const mode: 'gemini_search' | 'public_url_inspect' | 'owner_verified_intake' =
      modeRaw === 'gemini_search' || modeRaw === 'owner_verified_intake' ? modeRaw : 'public_url_inspect';

    try {
      const result = await executeBuyerHuntingLegion({
        legionId: legionRaw,
        mode,
        sectorFocus: String(req.body?.sectorFocus || 'African Market Research').trim(),
        countryOrRegion: String(req.body?.countryOrRegion || 'Africa').trim(),
        websiteUrl: typeof req.body?.websiteUrl === 'string' ? req.body.websiteUrl : undefined,
        organizationName: typeof req.body?.organizationName === 'string' ? req.body.organizationName : undefined,
        demandEvidenceSummary:
          typeof req.body?.demandEvidenceSummary === 'string' ? req.body.demandEvidenceSummary : undefined,
        contactChannel: typeof req.body?.contactChannel === 'string' ? req.body.contactChannel : undefined,
        intentSignalType: req.body?.intentSignalType as GdixBuyerOpportunity['intentSignalType'] | undefined,
        actor
      });
      if (!result.ok) {
        return res.status(result.blockedReason?.includes('not configured') ? 503 : 400).json({
          success: false,
          error: result.blockedReason
        });
      }
      return res.status(200).json({ success: true, opportunities: result.opportunities });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Buyer hunter failed.';
      if (msg.startsWith('BUYER_LEGION_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused by Owner control.` });
      }
      if (msg === 'BUYER_LEGION_NOT_FOUND') {
        return res.status(404).json({ error: 'Buyer legion not found.' });
      }
      return res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/gdix/owner/buyers/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const decision =
      req.body?.decision === 'approved' ? 'approved' : req.body?.decision === 'rejected' ? 'rejected' : null;
    if (!decision) return res.status(400).json({ error: 'decision must be approved or rejected.' });
    const updated = decideBuyerOpportunityByOwner(
      req.params.id,
      decision,
      req.body?.pipelineStage as GdixBuyerOpportunity['pipelineStage'] | undefined,
      actor
    );
    if (!updated) return res.status(404).json({ error: 'Buyer opportunity not found.' });
    return res.status(200).json({ success: true, buyer: updated });
  });

  app.patch('/api/gdix/owner/commissions/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const status = String(req.body?.status || '').trim() as GdixResearchCommission['status'];
    const updated = updateCommissionStatusByOwner(req.params.id, status, actor);
    if (!updated) return res.status(404).json({ error: 'Research commission not found.' });
    return res.status(200).json({ success: true, commission: updated });
  });

  app.post('/api/gdix/owner/invoices/:id/settle', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const result = settleGdixInvoiceIdempotent({
      invoiceIdOrRef: req.params.id,
      paymentProvider: (req.body?.paymentProvider || 'bank_settlement') as 'paystack' | 'bank_settlement',
      paymentReference: String(req.body?.paymentReference || `OWNER-SETTLED-${Date.now()}`).trim(),
      actor
    });
    if (!result.ok) return res.status(404).json({ error: result.error });
    return res.status(200).json({
      success: true,
      alreadySettled: result.alreadySettled,
      invoice: result.invoice
    });
  });

  app.post('/api/gdix/owner/invoices/:id/refund', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const updated = markGdixInvoiceRefunded(
      req.params.id,
      actor,
      String(req.body?.reason || 'Refunded by Owner command')
    );
    if (!updated) return res.status(404).json({ error: 'Invoice not found.' });
    return res.status(200).json({ success: true, invoice: updated });
  });

  app.post('/api/gdix/owner/api-keys', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const tenantName = String(req.body?.tenantName || '').trim();
    const tenantEmail = String(req.body?.tenantEmail || '').trim().toLowerCase();
    if (!tenantName || !tenantEmail.includes('@')) {
      return res.status(400).json({ error: 'tenantName and valid tenantEmail are required.' });
    }
    const allowedProductIds = Array.isArray(req.body?.allowedProductIds)
      ? req.body.allowedProductIds.map((x: unknown) => String(x || '').trim()).filter(Boolean)
      : [];
    const issued = issueEnterpriseApiKey({
      tenantName,
      tenantEmail,
      allowedProductIds,
      rateLimitPerMin: Number(req.body?.rateLimitPerMin || 60),
      monthlyQuota: Number(req.body?.monthlyQuota || 5000),
      validDays: Number(req.body?.validDays || 365),
      actor
    });
    return res.status(201).json({
      success: true,
      rawApiKey: issued.rawApiKey,
      apiKeyRecord: issued.apiKeyRecord,
      warning: 'Store rawApiKey securely now — only its SHA-256 hash is retained.'
    });
  });

  app.patch('/api/gdix/owner/api-keys/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const status = String(req.body?.status || '').trim() as GdixEnterpriseApiKeyRecord['status'];
    if (!['active', 'suspended', 'revoked', 'expired'].includes(status)) {
      return res.status(400).json({ error: 'Invalid API key status.' });
    }
    const ok = setEnterpriseApiKeyStatus(req.params.id, status, actor);
    if (!ok) return res.status(404).json({ error: 'API key record not found.' });
    return res.status(200).json({ success: true });
  });

  app.patch('/api/gdix/owner/subscriptions/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as Request & { adminActor?: string }).adminActor || 'platform-owner';
    const status = String(req.body?.status || '').trim() as GdixCustomerSubscription['status'];
    if (!['active', 'paused', 'cancelled', 'past_due'].includes(status)) {
      return res.status(400).json({ error: 'Invalid subscription status.' });
    }
    const ok = updateCustomerSubscriptionStatus(req.params.id, status, actor);
    if (!ok) return res.status(404).json({ error: 'Subscription not found.' });
    return res.status(200).json({ success: true });
  });

  app.post('/api/gdix/owner/backup', requireAdminAuth, (_req: Request, res: Response) => {
    const backup = createGdixDbBackup('owner_manual');
    if (!backup.ok) return res.status(500).json({ error: 'Unable to create G-DIX SQLite backup.' });
    return res.status(200).json({ success: true, backupPath: backup.backupPath });
  });
}
