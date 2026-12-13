import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import {
  BUYER_HUNTER_LEGIONS_SEED,
  INITIAL_GDIX_SUBSCRIPTION_PLANS
} from '../data/gdixCatalog';
import { EXHIBITION_CITIES } from '../data/expoverseCatalog';
import { INITIAL_GLOBAL_PROGRAMMES_SEED } from '../data/expoverseGlobalProgrammesCatalog';
import { ACADEMIC_SCHOOLS, INITIAL_FLAGSHIP_COURSES } from '../data/futureTechCatalogue';
import { INITIAL_COURSES } from '../lib/seed';
import { isGeminiConfigured, isPaystackConfigured, sanitizeAssetOrExternalUrl } from './adminAuthHelper';
import { listPublishedBooths, listVerifiedPublicStats } from './expoverseDb';
import type {
  GdixApiUsageEntry,
  GdixAssetCategory,
  GdixAssetVersionEntry,
  GdixAuditEntry,
  GdixBuyerLegionId,
  GdixBuyerLegionStatus,
  GdixBuyerOpportunity,
  GdixCommercialProduct,
  GdixCustomerSubscription,
  GdixDataAsset,
  GdixDataClassification,
  GdixEconomicOverview,
  GdixEnterpriseApiKeyRecord,
  GdixExportFormat,
  GdixInvoiceRecord,
  GdixLicenseModel,
  GdixRefineryRun,
  GdixResearchCommission,
  GdixRightsStatus,
  GdixSubscriptionPlan,
  GdixValuationBreakdown
} from '../types/gdix';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const GDIX_DB_FILENAME = 'gdix.db';

let activeGdixDb: DatabaseSync | null = null;
let activeGdixDbPath = '';

const PROHIBITED_PII_PATTERNS = [
  'email',
  'phone',
  'mobile',
  'password',
  'secret',
  'token',
  'ssn',
  'bvn',
  'nin',
  'passport',
  'address',
  'dob',
  'birth',
  'credit_card',
  'cvv',
  'private_key',
  'student_name',
  'user_id'
];

export function resolveGdixDataDir(): string {
  const override = (process.env.GDIX_DATA_DIR || process.env.EXPOVERSE_DATA_DIR || '').trim();
  if (override) {
    if (!fs.existsSync(override)) {
      fs.mkdirSync(override, { recursive: true });
    }
    return override;
  }
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return PRIMARY_DATA_DIR;
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return FALLBACK_DATA_DIR;
  }
}

export function getGdixDbPath(): string {
  if (!activeGdixDbPath) {
    activeGdixDbPath = path.join(resolveGdixDataDir(), GDIX_DB_FILENAME);
  }
  return activeGdixDbPath;
}

export function resetGdixDbForTests(): void {
  if (activeGdixDb) {
    try {
      activeGdixDb.close();
    } catch {
      // ignore
    }
    activeGdixDb = null;
    activeGdixDbPath = '';
  }
}

export function createGdixDbBackup(label = 'manual'): { ok: boolean; backupPath?: string } {
  try {
    const dbPath = getGdixDbPath();
    if (!fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0) return { ok: false };
    const backupDir = path.join(path.dirname(dbPath), 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '');
    const backupPath = path.join(backupDir, `gdix_${safeLabel}_${stamp}.db`);
    fs.copyFileSync(dbPath, backupPath);
    return { ok: true, backupPath };
  } catch {
    return { ok: false };
  }
}

function getDb(): DatabaseSync {
  const targetPath = getGdixDbPath();
  if (activeGdixDb && activeGdixDbPath === targetPath) {
    return activeGdixDb;
  }
  const existed = fs.existsSync(targetPath) && fs.statSync(targetPath).size > 0;
  const db = new DatabaseSync(targetPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);

  if (existed) {
    const hasTable = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='gdix_assets'")
      .get();
    if (!hasTable) {
      createGdixDbBackup('pre_gdix_migration');
    }
  }

  initGdixSchemaAndSeed(db);
  activeGdixDb = db;
  return db;
}

function sha256Hex(val: string): string {
  return crypto.createHash('sha256').update(val).digest('hex');
}

export function scanAssetRightsAndPii(input: {
  ownership: string;
  licenceName: string;
  consentStatus: GdixDataAsset['consentStatus'];
  classification: GdixDataClassification;
  fieldsSchema: string[];
  samplePayload: Record<string, unknown>[];
}): { status: GdixRightsStatus; reason: string } {
  if (input.classification === 'pii_blocked' || input.classification === 'restricted_internal') {
    return {
      status: 'blocked_pii_risk',
      reason: `Blocked by Privacy Firewall: classification "${input.classification}" is prohibited from external licensing.`
    };
  }

  const schemaText = input.fieldsSchema.join(' ').toLowerCase();
  const payloadText = JSON.stringify(input.samplePayload.slice(0, 5)).toLowerCase();
  const matchedPii = PROHIBITED_PII_PATTERNS.find(
    (pat) => schemaText.includes(pat) || payloadText.includes(`"${pat}"`) || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(payloadText)
  );
  if (matchedPii) {
    return {
      status: 'blocked_pii_risk',
      reason: `Automated Rights Scanner detected potential personal/restricted field or email pattern ("${matchedPii}"). Apply strict de-identification before verification.`
    };
  }

  if (!input.ownership.trim() || !input.licenceName.trim()) {
    return {
      status: 'blocked_unclear_rights',
      reason: 'Missing verified asset ownership or commercial licence record.'
    };
  }
  if (input.consentStatus === 'missing_blocked') {
    return {
      status: 'blocked_unclear_rights',
      reason: 'Consent or institutional licensing verification is missing.'
    };
  }

  return {
    status: 'verified_eligible',
    reason: 'Rights provenance, non-PII compliance, and ownership verified.'
  };
}

export function computeValuationIntelligence(input: {
  qualityScore: number;
  completenessScore: number;
  recordCount: number;
  category: GdixAssetCategory;
  freshnessIso: string;
  commercialDemandHint?: number;
}): GdixValuationBreakdown {
  const daysOld = Math.max(0, (Date.now() - new Date(input.freshnessIso).getTime()) / 86400000);
  const freshnessScore = Math.max(45, Math.round(98 - daysOld * 0.5));
  const uniquenessScore =
    input.category === 'African Market Research' ||
    input.category === 'Blockchain & Web3 Research' ||
    input.category === 'AI Research'
      ? 88
      : 76;
  const accuracyScore = Math.min(98, Math.round((input.qualityScore + input.completenessScore) / 2));
  const updateFrequencyScore = 82;
  const commercialDemandScore = input.commercialDemandHint ?? 84;
  const rightsScopeScore = 90;
  const exclusivityMultiplier = 3.2;
  const deliveryCostUsd = 18;
  const scaleFactor = Math.min(2.2, Math.max(1, Math.log10(Math.max(10, input.recordCount))));

  const baseValue =
    ((input.qualityScore * 0.2 +
      uniquenessScore * 0.18 +
      input.completenessScore * 0.15 +
      accuracyScore * 0.15 +
      freshnessScore * 0.12 +
      commercialDemandScore * 0.2) /
      100) *
    280 *
    scaleFactor;

  const proposedSingleUseUsd = Math.round(Math.max(49, baseValue * 0.65 + deliveryCostUsd));
  const proposedNonExclusiveUsd = Math.round(Math.max(149, baseValue * 1.45 + deliveryCostUsd));
  const proposedSubscriptionMonthlyUsd = Math.round(Math.max(99, baseValue * 0.85));
  const proposedEnterpriseAnnualUsd = Math.round(Math.max(990, baseValue * 5.8));
  const proposedExclusiveUsd = Math.round(proposedEnterpriseAnnualUsd * exclusivityMultiplier);

  return {
    qualityScore: input.qualityScore,
    uniquenessScore,
    completenessScore: input.completenessScore,
    accuracyScore,
    freshnessScore,
    updateFrequencyScore,
    commercialDemandScore,
    rightsScopeScore,
    exclusivityMultiplier,
    deliveryCostUsd,
    comparableBenchmarkUsd: proposedNonExclusiveUsd,
    proposedSingleUseUsd,
    proposedNonExclusiveUsd,
    proposedSubscriptionMonthlyUsd,
    proposedEnterpriseAnnualUsd,
    proposedExclusiveUsd,
    valuationNote:
      'BAA retains underlying intellectual property ownership unless an explicit Owner-signed assignment contract is executed. Pricing reflects quality, freshness, non-PII verification, and licensing scope.',
    computedAt: new Date().toISOString()
  };
}

function initGdixSchemaAndSeed(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS gdix_assets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      source_system TEXT NOT NULL,
      original_source TEXT NOT NULL,
      ownership TEXT NOT NULL,
      collection_method TEXT NOT NULL,
      licence_name TEXT NOT NULL,
      permitted_purposes_json TEXT NOT NULL,
      restrictions_json TEXT NOT NULL,
      consent_status TEXT NOT NULL,
      geographic_restrictions TEXT NOT NULL,
      retention_days INTEGER NOT NULL DEFAULT 730,
      retention_expires_at TEXT NOT NULL,
      classification TEXT NOT NULL,
      rights_verification_status TEXT NOT NULL,
      rights_block_reason TEXT NOT NULL DEFAULT '',
      privacy_transform TEXT NOT NULL,
      last_verified_at TEXT,
      quality_score INTEGER NOT NULL DEFAULT 0,
      completeness_score INTEGER NOT NULL DEFAULT 0,
      freshness_iso TEXT NOT NULL,
      record_count INTEGER NOT NULL DEFAULT 0,
      fields_schema_json TEXT NOT NULL,
      sample_payload_json TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '1.0.0',
      version_history_json TEXT NOT NULL,
      provenance_hash_sha256 TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_refinery_runs (
      id TEXT PRIMARY KEY,
      asset_id TEXT NOT NULL,
      asset_title TEXT NOT NULL,
      records_scanned INTEGER NOT NULL,
      duplicates_removed INTEGER NOT NULL,
      missing_values_detected INTEGER NOT NULL,
      validation_issues_json TEXT NOT NULL,
      accuracy_score INTEGER NOT NULL,
      completeness_score INTEGER NOT NULL,
      quality_score INTEGER NOT NULL,
      standardized_formats_json TEXT NOT NULL,
      provenance_manifest_sha256 TEXT NOT NULL,
      executed_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (asset_id) REFERENCES gdix_assets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gdix_products (
      id TEXT PRIMARY KEY,
      source_asset_id TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      product_type TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      methodology TEXT NOT NULL,
      inherited_licence TEXT NOT NULL,
      inherited_restrictions_json TEXT NOT NULL,
      model_training_permitted INTEGER NOT NULL DEFAULT 0,
      redistribution_blocked INTEGER NOT NULL DEFAULT 1,
      supported_formats_json TEXT NOT NULL,
      license_model TEXT NOT NULL,
      price_usd REAL NOT NULL,
      price_ngn INTEGER NOT NULL,
      valuation_json TEXT NOT NULL,
      marketplace_section TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      owner_approved_for_sale INTEGER NOT NULL DEFAULT 1,
      licences_issued_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (source_asset_id) REFERENCES gdix_assets(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gdix_commissions (
      id TEXT PRIMARY KEY,
      requester_name TEXT NOT NULL,
      requester_org TEXT NOT NULL,
      requester_email TEXT NOT NULL,
      research_prompt TEXT NOT NULL,
      target_countries_json TEXT NOT NULL,
      target_sectors_json TEXT NOT NULL,
      delivery_format TEXT NOT NULL,
      status TEXT NOT NULL,
      assembled_legions_json TEXT NOT NULL,
      quoted_usd REAL NOT NULL DEFAULT 0,
      quoted_ngn INTEGER NOT NULL DEFAULT 0,
      invoice_id TEXT,
      methodology_note TEXT NOT NULL DEFAULT '',
      limitations_note TEXT NOT NULL DEFAULT '',
      source_citations_json TEXT NOT NULL DEFAULT '[]',
      findings_markdown TEXT NOT NULL DEFAULT '',
      verified_vs_projection_note TEXT NOT NULL DEFAULT '',
      research_date_iso TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_subscription_plans (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      cadence TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_usd REAL NOT NULL,
      price_ngn INTEGER NOT NULL,
      monthly_api_call_quota INTEGER NOT NULL,
      included_product_ids_json TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_customer_subscriptions (
      id TEXT PRIMARY KEY,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      customer_org TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      cadence TEXT NOT NULL,
      status TEXT NOT NULL,
      api_calls_used INTEGER NOT NULL DEFAULT 0,
      api_calls_limit INTEGER NOT NULL,
      next_renewal_at TEXT NOT NULL,
      invoice_id TEXT,
      licence_receipt_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_buyer_legions (
      id TEXT PRIMARY KEY,
      code_name TEXT NOT NULL,
      title TEXT NOT NULL,
      mandate TEXT NOT NULL,
      paused INTEGER NOT NULL DEFAULT 0,
      approval_requirement TEXT NOT NULL,
      last_run_at TEXT,
      tasks_completed INTEGER NOT NULL DEFAULT 0,
      tasks_failed INTEGER NOT NULL DEFAULT 0,
      tracked_api_cost_usd REAL NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_buyer_opportunities (
      id TEXT PRIMARY KEY,
      organization_name TEXT NOT NULL,
      normalized_org_key TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      industry TEXT NOT NULL DEFAULT '',
      contact_channel TEXT NOT NULL DEFAULT '',
      demand_evidence_summary TEXT NOT NULL,
      source_urls_json TEXT NOT NULL DEFAULT '[]',
      intent_signal_type TEXT NOT NULL,
      matched_product_ids_json TEXT NOT NULL DEFAULT '[]',
      proposed_licence_model TEXT NOT NULL,
      proposed_quote_usd REAL NOT NULL DEFAULT 0,
      pipeline_stage TEXT NOT NULL DEFAULT 'DISCOVERED',
      owner_approval_status TEXT NOT NULL DEFAULT 'pending_owner',
      discovered_by_legion TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_api_keys (
      id TEXT PRIMARY KEY,
      tenant_name TEXT NOT NULL,
      tenant_email TEXT NOT NULL,
      key_prefix TEXT NOT NULL,
      key_hash_sha256 TEXT NOT NULL UNIQUE,
      allowed_product_ids_json TEXT NOT NULL,
      rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
      monthly_quota INTEGER NOT NULL DEFAULT 2500,
      calls_used_this_month INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at TEXT NOT NULL,
      last_used_at TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_api_usage_logs (
      id TEXT PRIMARY KEY,
      api_key_id TEXT NOT NULL,
      tenant_name TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      product_id TEXT,
      status_code INTEGER NOT NULL,
      format_returned TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gdix_invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT NOT NULL UNIQUE,
      customer_org TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      item_title TEXT NOT NULL,
      licence_model TEXT NOT NULL,
      subtotal_usd REAL NOT NULL,
      tax_usd REAL NOT NULL,
      royalty_share_usd REAL NOT NULL,
      commission_usd REAL NOT NULL,
      total_usd REAL NOT NULL,
      total_ngn INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      payment_provider TEXT NOT NULL DEFAULT 'pending',
      payment_reference TEXT NOT NULL DEFAULT '',
      revenue_stage TEXT NOT NULL DEFAULT 'invoiced',
      licence_receipt_sha256 TEXT NOT NULL,
      issued_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS gdix_audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();

  // Seed 4 Buyer-Hunting Legions
  const insLegion = db.prepare(`
    INSERT OR IGNORE INTO gdix_buyer_legions (
      id, code_name, title, mandate, paused, approval_requirement,
      last_run_at, tasks_completed, tasks_failed, tracked_api_cost_usd, updated_at
    ) VALUES (?, ?, ?, ?, 0, ?, NULL, 0, 0, 0, ?)
  `);
  for (const l of BUYER_HUNTER_LEGIONS_SEED) {
    insLegion.run(l.id, l.codeName, l.title, l.mandate, l.approvalRequirement, now);
  }

  // Seed 7 Subscription Plans
  const insPlan = db.prepare(`
    INSERT OR IGNORE INTO gdix_subscription_plans (
      id, slug, name, cadence, category, description, price_usd, price_ngn,
      monthly_api_call_quota, included_product_ids_json, active, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of INITIAL_GDIX_SUBSCRIPTION_PLANS) {
    insPlan.run(
      p.id,
      p.slug,
      p.name,
      p.cadence,
      p.category,
      p.description,
      p.priceUsd,
      p.priceNgn,
      p.monthlyApiCallQuota,
      JSON.stringify(p.includedProductIds),
      p.active ? 1 : 0,
      now
    );
  }

  // Initial Authorized Non-PII Asset Discovery & Starter Catalog (strictly internal public/curriculum/aggregate records)
  const assetCount = (db.prepare('SELECT COUNT(*) as cnt FROM gdix_assets').get() as { cnt: number }).cnt;
  if (assetCount === 0) {
    discoverAndRegisterAuthorizedAssetsInternal(db, 'system-gdix-bootstrap');
  }
}

function appendAuditInternal(
  db: DatabaseSync,
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): GdixAuditEntry {
  const id = `gaud-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO gdix_audit_logs (id, actor, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, actor, action, targetType, targetId, details.slice(0, 1200), now);
  return { id, actor, action, targetType, targetId, details, createdAt: now };
}

export function appendGdixAudit(
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): GdixAuditEntry {
  return appendAuditInternal(getDb(), actor, action, targetType, targetId, details);
}

// ============================================================================
// AUTHORIZED INTERNAL ASSET DISCOVERY (ZERO PII / ZERO PRIVATE STUDENT DATA)
// ============================================================================
function discoverAndRegisterAuthorizedAssetsInternal(db: DatabaseSync, actor: string): number {
  const now = new Date().toISOString();
  const retentionExp = new Date(Date.now() + 86400000 * 730).toISOString();

  const publishedBooths = listPublishedBooths();
  const expStats = listVerifiedPublicStats();

  const starterSources: Array<{
    id: string;
    title: string;
    category: GdixAssetCategory;
    sourceSystem: GdixDataAsset['sourceSystem'];
    originalSource: string;
    ownership: string;
    collectionMethod: string;
    licenceName: string;
    permittedPurposes: string[];
    restrictions: string[];
    consentStatus: GdixDataAsset['consentStatus'];
    geographicRestrictions: string;
    classification: GdixDataAsset['classification'];
    privacyTransform: GdixDataAsset['privacyTransform'];
    fieldsSchema: string[];
    samplePayload: Record<string, unknown>[];
    recordCount: number;
    marketplaceSection: 'enterprise_research' | 'amin_africa' | 'ai_training' | 'subscriptions';
    productType: GdixCommercialProduct['productType'];
    modelTrainingPermitted: boolean;
  }> = [
    {
      id: 'asset-baa-academy-taxonomy',
      title: 'BAA 100-Course AI, Blockchain & Sovereign Skills Curriculum Corpus',
      category: 'Education Intelligence',
      sourceSystem: 'baa_academy',
      originalSource: 'Billionaires AI Academy Public Curriculum Registry (100 Courses)',
      ownership: 'Billionaires AI Academy & Africa Blockchain University (BAA)',
      collectionMethod: 'Direct non-PII curriculum metadata extraction from public catalog',
      licenceName: 'BAA Commercial Intelligence & Workforce Benchmark Licence',
      permittedPurposes: ['Workforce benchmarking', 'Enterprise L&D planning', 'Curriculum research'],
      restrictions: ['No student PII included', 'No unauthorized trademark resale'],
      consentStatus: 'not_required_non_pii',
      geographicRestrictions: 'Global',
      classification: 'licensed_commercial',
      privacyTransform: 'curriculum_public',
      fieldsSchema: ['courseId', 'title', 'category', 'level', 'moduleCount'],
      samplePayload: INITIAL_COURSES.slice(0, 12).map((c) => ({
        courseId: c.id,
        title: c.title,
        category: c.category,
        level: c.level,
        moduleCount: c.modules?.length || 1
      })),
      recordCount: INITIAL_COURSES.length,
      marketplaceSection: 'enterprise_research',
      productType: 'sector_report',
      modelTrainingPermitted: false
    },
    {
      id: 'asset-baa-future-tech-certifications',
      title: 'Future Tech Academy 6-School & 30-Certification Competency Dataset',
      category: 'Skills & Workforce Research',
      sourceSystem: 'baa_future_tech',
      originalSource: 'BAA Future Technologies & Professional Certification Academy Taxonomy',
      ownership: 'Billionaires AI Academy & Africa Blockchain University (BAA)',
      collectionMethod: 'Authorized institutional competency schema aggregation',
      licenceName: 'BAA Enterprise Skills Licensing Standard',
      permittedPurposes: ['Technical hiring benchmarks', 'AI evaluation taxonomy', 'Policy workforce modeling'],
      restrictions: ['Attribution to BAA required', 'No redistribution of full raw bundle'],
      consentStatus: 'institutional_licensed',
      geographicRestrictions: 'Global',
      classification: 'licensed_commercial',
      privacyTransform: 'curriculum_public',
      fieldsSchema: ['schoolCode', 'schoolName', 'courseId', 'title', 'certificationTier'],
      samplePayload: INITIAL_FLAGSHIP_COURSES.slice(0, 10).map((fc) => {
        const sch = ACADEMIC_SCHOOLS.find((s) => s.id === fc.schoolId);
        return {
          schoolCode: sch?.code || 'BAA',
          schoolName: sch?.shortName || 'Future Tech',
          courseId: fc.id,
          title: fc.title,
          certificationTier: fc.certificationTier
        };
      }),
      recordCount: INITIAL_FLAGSHIP_COURSES.length,
      marketplaceSection: 'enterprise_research',
      productType: 'market_entry_research',
      modelTrainingPermitted: false
    },
    {
      id: 'asset-baa-amin-africa-corridors',
      title: 'AMIN Pan-African Digital Infrastructure, Energy, AI & Innovation Matrix',
      category: 'African Market Research',
      sourceSystem: 'baa_amin',
      originalSource: 'BAA Africa Market Intelligence Network (AMIN) & 24 Global Exhibition Taxonomies',
      ownership: 'Billionaires AI Academy & Africa Blockchain University (BAA)',
      collectionMethod: 'Verified institutional sector taxonomy & regional infrastructure classification',
      licenceName: 'AMIN Enterprise Commercial & Investor Briefing Licence',
      permittedPurposes: ['Investor market-entry scoping', 'Country sector comparisons', 'Institutional policy research'],
      restrictions: ['Distinguish verified data from projections in external citations', 'Non-exclusive'],
      consentStatus: 'not_required_non_pii',
      geographicRestrictions: 'Global / Pan-African',
      classification: 'licensed_commercial',
      privacyTransform: 'aggregated_deidentified',
      fieldsSchema: ['programmeNumber', 'sector', 'programmeTitle', 'statusNotice', 'evidenceClassification'],
      samplePayload: INITIAL_GLOBAL_PROGRAMMES_SEED.slice(0, 12).map((gp) => ({
        programmeNumber: gp.programmeNumber,
        sector: gp.category,
        programmeTitle: gp.title,
        statusNotice: 'Verified BAA Global Taxonomy (Future Programme Coming Soon)',
        evidenceClassification: 'Verified Catalog Definition'
      })),
      recordCount: INITIAL_GLOBAL_PROGRAMMES_SEED.length,
      marketplaceSection: 'amin_africa',
      productType: 'amin_country_brief',
      modelTrainingPermitted: false
    },
    {
      id: 'asset-baa-expoverse-pavilions',
      title: 'BAA EXPOVERSE 12-City Ecosystem & Published Pavilion Directory Index',
      category: 'Innovation & Startup Intelligence',
      sourceSystem: 'baa_expoverse',
      originalSource: 'BAA EXPOVERSE Public 12 Exhibition Cities & Approved Published Pavilions (Non-PII)',
      ownership: 'Billionaires AI Academy & Africa Blockchain University (BAA)',
      collectionMethod: 'De-identified aggregate counts & approved public pavilion metadata (zero private leads)',
      licenceName: 'BAA EXPOVERSE Commercial Market Feed Licence',
      permittedPurposes: ['Innovation landscape mapping', 'Technology sector clustering', 'Exhibition intelligence'],
      restrictions: ['Zero personal visitor emails or private exhibitor leads exposed'],
      consentStatus: 'institutional_licensed',
      geographicRestrictions: 'Global',
      classification: 'licensed_commercial',
      privacyTransform: 'aggregated_deidentified',
      fieldsSchema: ['cityId', 'cityName', 'categoriesCount', 'publishedBoothsCount', 'gatewayHeadline'],
      samplePayload: EXHIBITION_CITIES.map((c) => ({
        cityId: c.id,
        cityName: c.name,
        categoriesCount: c.categories.length,
        publishedBoothsCount: publishedBooths.filter((b) => b.cityId === c.id).length,
        gatewayHeadline: c.gatewayHeadline
      })),
      recordCount: EXHIBITION_CITIES.length + expStats.publishedBoothsCount,
      marketplaceSection: 'amin_africa',
      productType: 'opportunity_dashboard',
      modelTrainingPermitted: false
    },
    {
      id: 'asset-baa-ai-training-multilingual-bench',
      title: 'BAA Structured African & Global AI Technical Benchmarking Corpus (Non-PII)',
      category: 'Licensed Training Datasets',
      sourceSystem: 'baa_ai_training',
      originalSource: 'BAA UADC Engineering Labs & Synthetic Verified Instruction Prompts',
      ownership: 'Billionaires AI Academy & Africa Blockchain University (BAA)',
      collectionMethod: 'Original BAA-authored technical prompts & documented synthetic evaluation pairs',
      licenceName: 'BAA Authorized AI Model Training & Fine-Tuning Licence',
      permittedPurposes: ['Commercial LLM fine-tuning', 'Safety evaluation benchmarking', 'Multilingual technical QA'],
      restrictions: ['Model weight attribution required', 'No re-packaging as competing raw dataset'],
      consentStatus: 'institutional_licensed',
      geographicRestrictions: 'Global',
      classification: 'licensed_commercial',
      privacyTransform: 'synthetic_documented',
      fieldsSchema: ['benchmarkId', 'domain', 'languageScope', 'generationMethod', 'licenseRight'],
      samplePayload: [
        {
          benchmarkId: 'BAA-BENCH-001',
          domain: 'Autonomous Agent Governance & Tool Safety',
          languageScope: 'English / Multilingual Technical Terms',
          generationMethod: 'Author-written & verified synthetic rubric',
          licenseRight: 'Model Training Permitted (Non-Exclusive)'
        },
        {
          benchmarkId: 'BAA-BENCH-002',
          domain: 'African Energy, Agritech & Digital Infrastructure Q&A',
          languageScope: 'English / Yoruba / Hausa / Igbo / Swahili terminology',
          generationMethod: 'Institutional structured synthesis (Zero PII)',
          licenseRight: 'Model Training Permitted (Non-Exclusive)'
        },
        {
          benchmarkId: 'BAA-BENCH-003',
          domain: 'Web3 Protocol Auditing & Cryptographic Compliance',
          languageScope: 'English',
          generationMethod: 'UADC Verified Technical Corpus',
          licenseRight: 'Model Training Permitted (Non-Exclusive)'
        }
      ],
      recordCount: 300,
      marketplaceSection: 'ai_training',
      productType: 'ai_training_corpus',
      modelTrainingPermitted: true
    }
  ];

  let added = 0;
  for (const src of starterSources) {
    const exists = db.prepare('SELECT id FROM gdix_assets WHERE id = ?').get(src.id);
    if (exists) continue;

    const qualityScore = 91;
    const completenessScore = 94;
    const rights = scanAssetRightsAndPii({
      ownership: src.ownership,
      licenceName: src.licenceName,
      consentStatus: src.consentStatus,
      classification: src.classification,
      fieldsSchema: src.fieldsSchema,
      samplePayload: src.samplePayload
    });

    const payloadStr = JSON.stringify(src.samplePayload);
    const provenanceHash = sha256Hex(`${src.id}|${src.ownership}|${payloadStr}`);
    const versionHistory: GdixAssetVersionEntry[] = [
      {
        version: '1.0.0',
        changedBy: actor,
        summary: 'Initial authorized discovery & rights registration',
        checksumSha256: provenanceHash,
        createdAt: now
      }
    ];

    db.prepare(`
      INSERT INTO gdix_assets (
        id, title, category, source_system, original_source, ownership, collection_method,
        licence_name, permitted_purposes_json, restrictions_json, consent_status,
        geographic_restrictions, retention_days, retention_expires_at, classification,
        rights_verification_status, rights_block_reason, privacy_transform, last_verified_at,
        quality_score, completeness_score, freshness_iso, record_count, fields_schema_json,
        sample_payload_json, version, version_history_json, provenance_hash_sha256,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 730, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1.0.0', ?, ?, ?, ?)
    `).run(
      src.id,
      src.title,
      src.category,
      src.sourceSystem,
      src.originalSource,
      src.ownership,
      src.collectionMethod,
      src.licenceName,
      JSON.stringify(src.permittedPurposes),
      JSON.stringify(src.restrictions),
      src.consentStatus,
      src.geographicRestrictions,
      retentionExp,
      src.classification,
      rights.status,
      rights.reason,
      src.privacyTransform,
      rights.status === 'verified_eligible' ? now : null,
      qualityScore,
      completenessScore,
      now,
      src.recordCount,
      JSON.stringify(src.fieldsSchema),
      payloadStr,
      JSON.stringify(versionHistory),
      provenanceHash,
      now,
      now
    );

    if (rights.status === 'verified_eligible') {
      const valuation = computeValuationIntelligence({
        qualityScore,
        completenessScore,
        recordCount: src.recordCount,
        category: src.category,
        freshnessIso: now
      });
      const prodId = `gprod-${src.id.replace('asset-', '')}`;
      const slug = prodId;
      const priceUsd = valuation.proposedNonExclusiveUsd;
      const priceNgn = Math.round(priceUsd * 1550);
      db.prepare(`
        INSERT OR IGNORE INTO gdix_products (
          id, source_asset_id, slug, title, product_type, category, summary, methodology,
          inherited_licence, inherited_restrictions_json, model_training_permitted,
          redistribution_blocked, supported_formats_json, license_model, price_usd, price_ngn,
          valuation_json, marketplace_section, is_published, owner_approved_for_sale,
          licences_issued_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'non_exclusive_commercial', ?, ?, ?, ?, 1, 1, 0, ?, ?)
      `).run(
        prodId,
        src.id,
        slug,
        src.title,
        src.productType,
        src.category,
        `${src.originalSource}. Refined, de-identified, and rights-verified for enterprise licensing.`,
        `Extracted via ${src.collectionMethod}. Privacy transform: ${src.privacyTransform}.`,
        src.licenceName,
        JSON.stringify(src.restrictions),
        src.modelTrainingPermitted ? 1 : 0,
        JSON.stringify(['CSV', 'JSON', 'XLSX', 'PARQUET', 'PDF', 'API']),
        priceUsd,
        priceNgn,
        JSON.stringify(valuation),
        src.marketplaceSection,
        now,
        now
      );
    }
    added += 1;
  }

  if (added > 0) {
    appendAuditInternal(
      db,
      actor,
      'gdix.authorized_asset_discovery',
      'gdix_assets',
      'bootstrap',
      `Discovered and verified ${added} non-PII BAA curriculum, AMIN, EXPOVERSE & AI training assets.`
    );
  }
  return added;
}

// ============================================================================
// ROW MAPPERS
// ============================================================================
function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  try {
    return JSON.parse(String(raw)) as T;
  } catch {
    return fallback;
  }
}

function mapAssetRow(r: Record<string, unknown>): GdixDataAsset {
  return {
    id: String(r.id),
    title: String(r.title),
    category: r.category as GdixAssetCategory,
    sourceSystem: r.source_system as GdixDataAsset['sourceSystem'],
    originalSource: String(r.original_source),
    ownership: String(r.ownership),
    collectionMethod: String(r.collection_method),
    licenceName: String(r.licence_name),
    permittedPurposes: parseJsonSafe<string[]>(r.permitted_purposes_json, []),
    restrictions: parseJsonSafe<string[]>(r.restrictions_json, []),
    consentStatus: r.consent_status as GdixDataAsset['consentStatus'],
    geographicRestrictions: String(r.geographic_restrictions),
    retentionDays: Number(r.retention_days || 730),
    retentionExpiresAt: String(r.retention_expires_at),
    classification: r.classification as GdixDataClassification,
    rightsVerificationStatus: r.rights_verification_status as GdixRightsStatus,
    rightsBlockReason: String(r.rights_block_reason || ''),
    privacyTransform: r.privacy_transform as GdixDataAsset['privacyTransform'],
    lastVerifiedAt: r.last_verified_at ? String(r.last_verified_at) : null,
    qualityScore: Number(r.quality_score || 0),
    completenessScore: Number(r.completeness_score || 0),
    freshnessIso: String(r.freshness_iso),
    recordCount: Number(r.record_count || 0),
    fieldsSchema: parseJsonSafe<string[]>(r.fields_schema_json, []),
    samplePayload: parseJsonSafe<Record<string, unknown>[]>(r.sample_payload_json, []),
    version: String(r.version || '1.0.0'),
    versionHistory: parseJsonSafe<GdixAssetVersionEntry[]>(r.version_history_json, []),
    provenanceHashSha256: String(r.provenance_hash_sha256),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapProductRow(r: Record<string, unknown>): GdixCommercialProduct {
  return {
    id: String(r.id),
    sourceAssetId: String(r.source_asset_id),
    slug: String(r.slug),
    title: String(r.title),
    productType: r.product_type as GdixCommercialProduct['productType'],
    category: r.category as GdixAssetCategory,
    summary: String(r.summary),
    methodology: String(r.methodology),
    inheritedLicence: String(r.inherited_licence),
    inheritedRestrictions: parseJsonSafe<string[]>(r.inherited_restrictions_json, []),
    modelTrainingPermitted: Boolean(r.model_training_permitted),
    redistributionBlocked: Boolean(r.redistribution_blocked),
    supportedFormats: parseJsonSafe<GdixExportFormat[]>(r.supported_formats_json, ['JSON', 'CSV']),
    licenseModel: r.license_model as GdixLicenseModel,
    priceUsd: Number(r.price_usd || 0),
    priceNgn: Number(r.price_ngn || 0),
    valuation: parseJsonSafe<GdixValuationBreakdown>(r.valuation_json, {} as GdixValuationBreakdown),
    marketplaceSection: r.marketplace_section as GdixCommercialProduct['marketplaceSection'],
    isPublished: Boolean(r.is_published),
    ownerApprovedForSale: Boolean(r.owner_approved_for_sale),
    licencesIssuedCount: Number(r.licences_issued_count || 0),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapCommissionRow(r: Record<string, unknown>): GdixResearchCommission {
  return {
    id: String(r.id),
    requesterName: String(r.requester_name),
    requesterOrg: String(r.requester_org),
    requesterEmail: String(r.requester_email),
    researchPrompt: String(r.research_prompt),
    targetCountries: parseJsonSafe<string[]>(r.target_countries_json, []),
    targetSectors: parseJsonSafe<string[]>(r.target_sectors_json, []),
    deliveryFormat: r.delivery_format as GdixExportFormat,
    status: r.status as GdixResearchCommission['status'],
    assembledLegions: parseJsonSafe<string[]>(r.assembled_legions_json, []),
    quotedUsd: Number(r.quoted_usd || 0),
    quotedNgn: Number(r.quoted_ngn || 0),
    invoiceId: r.invoice_id ? String(r.invoice_id) : null,
    methodologyNote: String(r.methodology_note || ''),
    limitationsNote: String(r.limitations_note || ''),
    sourceCitations: parseJsonSafe<string[]>(r.source_citations_json, []),
    findingsMarkdown: String(r.findings_markdown || ''),
    verifiedVsProjectionNote: String(r.verified_vs_projection_note || ''),
    researchDateIso: String(r.research_date_iso),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapBuyerRow(r: Record<string, unknown>): GdixBuyerOpportunity {
  return {
    id: String(r.id),
    organizationName: String(r.organization_name),
    normalizedOrgKey: String(r.normalized_org_key),
    websiteUrl: String(r.website_url || ''),
    country: String(r.country || ''),
    region: String(r.region || ''),
    industry: String(r.industry || ''),
    contactChannel: String(r.contact_channel || ''),
    demandEvidenceSummary: String(r.demand_evidence_summary || ''),
    sourceUrls: parseJsonSafe<string[]>(r.source_urls_json, []),
    intentSignalType: r.intent_signal_type as GdixBuyerOpportunity['intentSignalType'],
    matchedProductIds: parseJsonSafe<string[]>(r.matched_product_ids_json, []),
    proposedLicenceModel: r.proposed_licence_model as GdixLicenseModel,
    proposedQuoteUsd: Number(r.proposed_quote_usd || 0),
    pipelineStage: r.pipeline_stage as GdixBuyerOpportunity['pipelineStage'],
    ownerApprovalStatus: r.owner_approval_status as GdixBuyerOpportunity['ownerApprovalStatus'],
    discoveredByLegion: r.discovered_by_legion as GdixBuyerOpportunity['discoveredByLegion'],
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  };
}

function mapInvoiceRow(r: Record<string, unknown>): GdixInvoiceRecord {
  return {
    id: String(r.id),
    invoiceNumber: String(r.invoice_number),
    customerOrg: String(r.customer_org),
    customerEmail: String(r.customer_email),
    itemType: r.item_type as GdixInvoiceRecord['itemType'],
    itemId: String(r.item_id),
    itemTitle: String(r.item_title),
    licenceModel: r.licence_model as GdixLicenseModel,
    subtotalUsd: Number(r.subtotal_usd || 0),
    taxUsd: Number(r.tax_usd || 0),
    royaltyShareUsd: Number(r.royalty_share_usd || 0),
    commissionUsd: Number(r.commission_usd || 0),
    totalUsd: Number(r.total_usd || 0),
    totalNgn: Number(r.total_ngn || 0),
    currency: (String(r.currency || 'USD') as 'USD' | 'NGN'),
    paymentProvider: r.payment_provider as GdixInvoiceRecord['paymentProvider'],
    paymentReference: String(r.payment_reference || ''),
    revenueStage: r.revenue_stage as GdixInvoiceRecord['revenueStage'],
    licenceReceiptSha256: String(r.licence_receipt_sha256),
    issuedAt: String(r.issued_at),
    paidAt: r.paid_at ? String(r.paid_at) : null
  };
}

// ============================================================================
// PUBLIC & OWNER QUERY/MUTATION API
// ============================================================================
export function listAssets(includeBlocked = true): GdixDataAsset[] {
  const db = getDb();
  const rows = db
    .prepare(
      includeBlocked
        ? 'SELECT * FROM gdix_assets ORDER BY updated_at DESC'
        : "SELECT * FROM gdix_assets WHERE rights_verification_status = 'verified_eligible' ORDER BY updated_at DESC"
    )
    .all() as Array<Record<string, unknown>>;
  return rows.map(mapAssetRow);
}

export function getAssetById(assetId: string): GdixDataAsset | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM gdix_assets WHERE id = ?').get(assetId) as
    | Record<string, unknown>
    | undefined;
  return row ? mapAssetRow(row) : null;
}

export function registerDataAssetWithRightsCheck(input: {
  title: string;
  category: GdixAssetCategory;
  sourceSystem: GdixDataAsset['sourceSystem'];
  originalSource: string;
  ownership: string;
  collectionMethod: string;
  licenceName: string;
  permittedPurposes: string[];
  restrictions: string[];
  consentStatus: GdixDataAsset['consentStatus'];
  geographicRestrictions: string;
  classification: GdixDataClassification;
  privacyTransform: GdixDataAsset['privacyTransform'];
  fieldsSchema: string[];
  samplePayload: Record<string, unknown>[];
  recordCount: number;
  actor: string;
}): { asset: GdixDataAsset; rightsScan: { status: GdixRightsStatus; reason: string } } {
  const db = getDb();
  const now = new Date().toISOString();
  const retentionExp = new Date(Date.now() + 86400000 * 730).toISOString();
  const id = `gasset-${crypto.randomUUID().slice(0, 10)}`;

  const rightsScan = scanAssetRightsAndPii({
    ownership: input.ownership,
    licenceName: input.licenceName,
    consentStatus: input.consentStatus,
    classification: input.classification,
    fieldsSchema: input.fieldsSchema,
    samplePayload: input.samplePayload
  });

  const payloadStr = JSON.stringify(input.samplePayload.slice(0, 50));
  const provenanceHash = sha256Hex(`${id}|${input.ownership}|${payloadStr}`);
  const history: GdixAssetVersionEntry[] = [
    {
      version: '1.0.0',
      changedBy: input.actor,
      summary: `Registered asset (rights=${rightsScan.status})`,
      checksumSha256: provenanceHash,
      createdAt: now
    }
  ];

  db.prepare(`
    INSERT INTO gdix_assets (
      id, title, category, source_system, original_source, ownership, collection_method,
      licence_name, permitted_purposes_json, restrictions_json, consent_status,
      geographic_restrictions, retention_days, retention_expires_at, classification,
      rights_verification_status, rights_block_reason, privacy_transform, last_verified_at,
      quality_score, completeness_score, freshness_iso, record_count, fields_schema_json,
      sample_payload_json, version, version_history_json, provenance_hash_sha256,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 730, ?, ?, ?, ?, ?, ?, 86, 88, ?, ?, ?, ?, '1.0.0', ?, ?, ?, ?)
  `).run(
    id,
    input.title.trim(),
    input.category,
    input.sourceSystem,
    input.originalSource.trim(),
    input.ownership.trim(),
    input.collectionMethod.trim(),
    input.licenceName.trim(),
    JSON.stringify(input.permittedPurposes),
    JSON.stringify(input.restrictions),
    input.consentStatus,
    input.geographicRestrictions.trim() || 'Global',
    retentionExp,
    input.classification,
    rightsScan.status,
    rightsScan.reason,
    input.privacyTransform,
    rightsScan.status === 'verified_eligible' ? now : null,
    now,
    Math.max(0, Number(input.recordCount || input.samplePayload.length)),
    JSON.stringify(input.fieldsSchema),
    payloadStr,
    JSON.stringify(history),
    provenanceHash,
    now,
    now
  );

  appendAuditInternal(
    db,
    input.actor,
    rightsScan.status === 'verified_eligible' ? 'gdix_asset.verified' : 'gdix_asset.rights_blocked',
    'gdix_asset',
    id,
    `${input.title} -> ${rightsScan.status} (${rightsScan.reason})`
  );

  return { asset: getAssetById(id)!, rightsScan };
}

export function runAutonomousRefineryOnAsset(
  assetId: string,
  actor: string
): { ok: boolean; run?: GdixRefineryRun; asset?: GdixDataAsset; error?: string } {
  const db = getDb();
  const asset = getAssetById(assetId);
  if (!asset) return { ok: false, error: 'Data asset not found.' };
  if (asset.rightsVerificationStatus !== 'verified_eligible') {
    return {
      ok: false,
      error: `Refinery blocked: asset rights status is "${asset.rightsVerificationStatus}" (${asset.rightsBlockReason}).`
    };
  }

  // Deduplicate sample records deterministically, check missing values, validate schema fields
  const seen = new Set<string>();
  const cleaned: Record<string, unknown>[] = [];
  let duplicatesRemoved = 0;
  let missingValuesDetected = 0;
  const validationIssues: string[] = [];

  for (const row of asset.samplePayload) {
    const sig = JSON.stringify(row);
    if (seen.has(sig)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(sig);
    for (const field of asset.fieldsSchema) {
      if (row[field] === undefined || row[field] === null || row[field] === '') {
        missingValuesDetected += 1;
      }
    }
    cleaned.push(row);
  }

  if (asset.samplePayload.length === 0) {
    validationIssues.push('No sample rows provided; schema-only manifest compiled.');
  }

  const totalCells = Math.max(1, cleaned.length * Math.max(1, asset.fieldsSchema.length));
  const completenessScore = Math.max(55, Math.min(99, Math.round(100 - (missingValuesDetected / totalCells) * 100)));
  const accuracyScore = duplicatesRemoved === 0 ? 95 : Math.max(78, 95 - duplicatesRemoved * 3);
  const qualityScore = Math.round((completenessScore + accuracyScore) / 2);

  const now = new Date().toISOString();
  const nextMinor = (Number(asset.version.split('.')[1] || 0) + 1).toString();
  const nextVer = `${asset.version.split('.')[0]}.${nextMinor}.0`;
  const manifestSha = sha256Hex(`${asset.id}|${nextVer}|${JSON.stringify(cleaned)}`);
  const nextHistory: GdixAssetVersionEntry[] = [
    ...asset.versionHistory,
    {
      version: nextVer,
      changedBy: actor,
      summary: `Refinery pass: scanned ${asset.samplePayload.length} sample rows, removed ${duplicatesRemoved} duplicates, quality ${qualityScore}/100`,
      checksumSha256: manifestSha,
      createdAt: now
    }
  ];

  db.prepare(`
    UPDATE gdix_assets
    SET sample_payload_json = ?,
        quality_score = ?,
        completeness_score = ?,
        freshness_iso = ?,
        version = ?,
        version_history_json = ?,
        provenance_hash_sha256 = ?,
        updated_at = ?
    WHERE id = ?
  `).run(
    JSON.stringify(cleaned),
    qualityScore,
    completenessScore,
    now,
    nextVer,
    JSON.stringify(nextHistory),
    manifestSha,
    now,
    asset.id
  );

  const runId = `ref-${crypto.randomUUID().slice(0, 10)}`;
  const formats: GdixExportFormat[] = ['CSV', 'JSON', 'XLSX', 'PARQUET', 'PDF', 'API'];
  db.prepare(`
    INSERT INTO gdix_refinery_runs (
      id, asset_id, asset_title, records_scanned, duplicates_removed,
      missing_values_detected, validation_issues_json, accuracy_score,
      completeness_score, quality_score, standardized_formats_json,
      provenance_manifest_sha256, executed_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    runId,
    asset.id,
    asset.title,
    asset.samplePayload.length,
    duplicatesRemoved,
    missingValuesDetected,
    JSON.stringify(validationIssues),
    accuracyScore,
    completenessScore,
    qualityScore,
    JSON.stringify(formats),
    manifestSha,
    actor,
    now
  );

  appendAuditInternal(
    db,
    actor,
    'gdix_refinery.executed',
    'gdix_asset',
    asset.id,
    `Refined ${asset.title} to v${nextVer} (quality=${qualityScore}/100, dupRemoved=${duplicatesRemoved})`
  );

  return {
    ok: true,
    asset: getAssetById(asset.id)!,
    run: {
      id: runId,
      assetId: asset.id,
      assetTitle: asset.title,
      recordsScanned: asset.samplePayload.length,
      duplicatesRemoved,
      missingValuesDetected,
      validationIssues,
      accuracyScore,
      completenessScore,
      qualityScore,
      standardizedFormats: formats,
      provenanceManifestSha256: manifestSha,
      executedBy: actor,
      createdAt: now
    }
  };
}

export function multiplyProductFromVerifiedAsset(input: {
  sourceAssetId: string;
  title: string;
  productType: GdixCommercialProduct['productType'];
  summary: string;
  licenseModel: GdixLicenseModel;
  marketplaceSection: GdixCommercialProduct['marketplaceSection'];
  actor: string;
}): { ok: boolean; product?: GdixCommercialProduct; error?: string } {
  const db = getDb();
  const asset = getAssetById(input.sourceAssetId);
  if (!asset) return { ok: false, error: 'Source asset not found.' };
  if (asset.rightsVerificationStatus !== 'verified_eligible') {
    return {
      ok: false,
      error: `Multiplication Engine blocked: source asset "${asset.title}" is "${asset.rightsVerificationStatus}" (${asset.rightsBlockReason}).`
    };
  }

  const valuation = computeValuationIntelligence({
    qualityScore: asset.qualityScore,
    completenessScore: asset.completenessScore,
    recordCount: asset.recordCount,
    category: asset.category,
    freshnessIso: asset.freshnessIso
  });

  const priceUsd =
    input.licenseModel === 'single_use'
      ? valuation.proposedSingleUseUsd
      : input.licenseModel === 'subscription' || input.licenseModel === 'api_usage_plan'
      ? valuation.proposedSubscriptionMonthlyUsd
      : input.licenseModel === 'enterprise'
      ? valuation.proposedEnterpriseAnnualUsd
      : input.licenseModel === 'approved_exclusive'
      ? valuation.proposedExclusiveUsd
      : valuation.proposedNonExclusiveUsd;
  const priceNgn = Math.round(priceUsd * 1550);

  const id = `gprod-${crypto.randomUUID().slice(0, 10)}`;
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  const slug = `${slugBase}-${id.slice(-4)}`;
  const now = new Date().toISOString();
  const trainingOk =
    input.marketplaceSection === 'ai_training' && asset.sourceSystem === 'baa_ai_training';

  db.prepare(`
    INSERT INTO gdix_products (
      id, source_asset_id, slug, title, product_type, category, summary, methodology,
      inherited_licence, inherited_restrictions_json, model_training_permitted,
      redistribution_blocked, supported_formats_json, license_model, price_usd, price_ngn,
      valuation_json, marketplace_section, is_published, owner_approved_for_sale,
      licences_issued_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, 1, 1, 0, ?, ?)
  `).run(
    id,
    asset.id,
    slug,
    input.title.trim(),
    input.productType,
    asset.category,
    input.summary.trim(),
    `Derived from verified asset ${asset.id} (${asset.version}) via Data Product Multiplication Engine.`,
    asset.licenceName,
    JSON.stringify(asset.restrictions),
    trainingOk ? 1 : 0,
    JSON.stringify(['CSV', 'JSON', 'XLSX', 'PARQUET', 'PDF', 'API']),
    input.licenseModel,
    priceUsd,
    priceNgn,
    JSON.stringify(valuation),
    input.marketplaceSection,
    now,
    now
  );

  appendAuditInternal(
    db,
    input.actor,
    'gdix_product.multiplied',
    'gdix_product',
    id,
    `Created "${input.title}" (${input.productType}) inheriting licence "${asset.licenceName}"`
  );

  return {
    ok: true,
    product: mapProductRow(db.prepare('SELECT * FROM gdix_products WHERE id = ?').get(id) as Record<string, unknown>)
  };
}

export function listProducts(onlyPublished = false): GdixCommercialProduct[] {
  const db = getDb();
  const rows = db
    .prepare(
      onlyPublished
        ? 'SELECT * FROM gdix_products WHERE is_published = 1 AND owner_approved_for_sale = 1 ORDER BY updated_at DESC'
        : 'SELECT * FROM gdix_products ORDER BY updated_at DESC'
    )
    .all() as Array<Record<string, unknown>>;
  return rows.map(mapProductRow);
}

export function getProductByIdOrSlug(idOrSlug: string): GdixCommercialProduct | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM gdix_products WHERE id = ? OR slug = ? LIMIT 1')
    .get(idOrSlug, idOrSlug) as Record<string, unknown> | undefined;
  return row ? mapProductRow(row) : null;
}

// ============================================================================
// INVOICES, RECEIPTS, COMMISSION/ROYALTY & REVENUE SEPARATION
// ============================================================================
export function createGdixInvoiceRecord(input: {
  customerOrg: string;
  customerEmail: string;
  itemType: GdixInvoiceRecord['itemType'];
  itemId: string;
  itemTitle: string;
  licenceModel: GdixLicenseModel;
  subtotalUsd: number;
  currency?: 'USD' | 'NGN';
  paymentProvider?: GdixInvoiceRecord['paymentProvider'];
  paymentReference?: string;
  revenueStage?: GdixInvoiceRecord['revenueStage'];
  actor: string;
}): GdixInvoiceRecord {
  const db = getDb();
  const id = `ginv-${crypto.randomUUID().slice(0, 10)}`;
  const invoiceNumber = `BAA-GDIX-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const subtotal = Math.max(0, Number(input.subtotalUsd.toFixed(2)));
  const taxUsd = Number((subtotal * 0.075).toFixed(2));
  const totalUsd = Number((subtotal + taxUsd).toFixed(2));
  const totalNgn = Math.round(totalUsd * 1550);
  const royaltyShareUsd = Number((subtotal * 0.15).toFixed(2));
  const commissionUsd = Number((subtotal * 0.1).toFixed(2));
  const now = new Date().toISOString();
  const stage = input.revenueStage || 'invoiced';
  const receiptSha = sha256Hex(`${invoiceNumber}|${input.customerEmail}|${input.itemId}|${totalUsd}|${now}`);

  db.prepare(`
    INSERT INTO gdix_invoices (
      id, invoice_number, customer_org, customer_email, item_type, item_id, item_title,
      licence_model, subtotal_usd, tax_usd, royalty_share_usd, commission_usd,
      total_usd, total_ngn, currency, payment_provider, payment_reference,
      revenue_stage, licence_receipt_sha256, issued_at, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    invoiceNumber,
    input.customerOrg.trim(),
    input.customerEmail.trim().toLowerCase(),
    input.itemType,
    input.itemId,
    input.itemTitle,
    input.licenceModel,
    subtotal,
    taxUsd,
    royaltyShareUsd,
    commissionUsd,
    totalUsd,
    totalNgn,
    input.currency || 'USD',
    input.paymentProvider || 'pending',
    input.paymentReference || '',
    stage,
    receiptSha,
    now,
    stage === 'collected' ? now : null
  );

  appendAuditInternal(
    db,
    input.actor,
    'gdix_invoice.created',
    'gdix_invoice',
    id,
    `${invoiceNumber} for ${input.customerOrg}: $${totalUsd} USD (${stage})`
  );

  return mapInvoiceRow(db.prepare('SELECT * FROM gdix_invoices WHERE id = ?').get(id) as Record<string, unknown>);
}

export function settleGdixInvoiceIdempotent(input: {
  invoiceIdOrRef: string;
  paymentProvider: GdixInvoiceRecord['paymentProvider'];
  paymentReference: string;
  actor: string;
}): { ok: boolean; invoice?: GdixInvoiceRecord; alreadySettled?: boolean; error?: string } {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM gdix_invoices WHERE id = ? OR payment_reference = ? LIMIT 1')
    .get(input.invoiceIdOrRef, input.invoiceIdOrRef) as Record<string, unknown> | undefined;
  if (!row) return { ok: false, error: 'Invoice not found.' };
  const current = mapInvoiceRow(row);
  if (current.revenueStage === 'collected') {
    return { ok: true, invoice: current, alreadySettled: true };
  }
  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE gdix_invoices
      SET revenue_stage = 'collected',
          payment_provider = ?,
          payment_reference = ?,
          paid_at = ?
      WHERE id = ?
    `).run(input.paymentProvider, input.paymentReference, now, current.id);

    if (current.itemType === 'product_licence') {
      db.prepare(`UPDATE gdix_products SET licences_issued_count = licences_issued_count + 1 WHERE id = ?`).run(
        current.itemId
      );
    }
    if (current.itemType === 'subscription') {
      db.prepare(
        `UPDATE gdix_customer_subscriptions SET status = 'active', updated_at = ? WHERE invoice_id = ?`
      ).run(now, current.id);
    }
    if (current.itemType === 'custom_research') {
      db.prepare(`UPDATE gdix_commissions SET status = 'paid_approved', updated_at = ? WHERE id = ?`).run(
        now,
        current.itemId
      );
    }
    appendAuditInternal(
      db,
      input.actor,
      'gdix_invoice.collected',
      'gdix_invoice',
      current.id,
      `Settled ${current.invoiceNumber} via ${input.paymentProvider} (${input.paymentReference})`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    ok: true,
    alreadySettled: false,
    invoice: mapInvoiceRow(db.prepare('SELECT * FROM gdix_invoices WHERE id = ?').get(current.id) as Record<string, unknown>)
  };
}

export function markGdixInvoiceRefunded(invoiceId: string, actor: string, reason: string): GdixInvoiceRecord | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM gdix_invoices WHERE id = ?').get(invoiceId) as
    | Record<string, unknown>
    | undefined;
  if (!existing) return null;
  db.prepare(`UPDATE gdix_invoices SET revenue_stage = 'refunded' WHERE id = ?`).run(invoiceId);
  appendAuditInternal(db, actor, 'gdix_invoice.refunded', 'gdix_invoice', invoiceId, reason);
  return mapInvoiceRow(db.prepare('SELECT * FROM gdix_invoices WHERE id = ?').get(invoiceId) as Record<string, unknown>);
}

// ============================================================================
// CUSTOM RESEARCH COMMISSIONS & SUBSCRIPTIONS
// ============================================================================
export function createResearchCommissionRecord(input: {
  requesterName: string;
  requesterOrg: string;
  requesterEmail: string;
  researchPrompt: string;
  targetCountries: string[];
  targetSectors: string[];
  deliveryFormat: GdixExportFormat;
  assembledLegions: string[];
  quotedUsd: number;
  methodologyNote: string;
  limitationsNote: string;
  sourceCitations: string[];
  findingsMarkdown: string;
  verifiedVsProjectionNote: string;
}): GdixResearchCommission {
  const db = getDb();
  const id = `gres-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  const quotedUsd = Math.max(250, Math.round(input.quotedUsd));
  const quotedNgn = Math.round(quotedUsd * 1550);

  const inv = createGdixInvoiceRecord({
    customerOrg: input.requesterOrg,
    customerEmail: input.requesterEmail,
    itemType: 'custom_research',
    itemId: id,
    itemTitle: `Custom Intelligence Commission: ${input.researchPrompt.slice(0, 72)}`,
    licenceModel: 'custom_research',
    subtotalUsd: quotedUsd,
    revenueStage: 'invoiced',
    actor: input.requesterEmail
  });

  db.prepare(`
    INSERT INTO gdix_commissions (
      id, requester_name, requester_org, requester_email, research_prompt,
      target_countries_json, target_sectors_json, delivery_format, status,
      assembled_legions_json, quoted_usd, quoted_ngn, invoice_id, methodology_note,
      limitations_note, source_citations_json, findings_markdown,
      verified_vs_projection_note, research_date_iso, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'quoted_pending_approval', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.requesterName.trim(),
    input.requesterOrg.trim(),
    input.requesterEmail.trim().toLowerCase(),
    input.researchPrompt.trim(),
    JSON.stringify(input.targetCountries),
    JSON.stringify(input.targetSectors),
    input.deliveryFormat,
    JSON.stringify(input.assembledLegions),
    quotedUsd,
    quotedNgn,
    inv.id,
    input.methodologyNote,
    input.limitationsNote,
    JSON.stringify(input.sourceCitations),
    input.findingsMarkdown,
    input.verifiedVsProjectionNote,
    now,
    now,
    now
  );

  return mapCommissionRow(db.prepare('SELECT * FROM gdix_commissions WHERE id = ?').get(id) as Record<string, unknown>);
}

export function updateCommissionStatusByOwner(
  commissionId: string,
  status: GdixResearchCommission['status'],
  actor: string
): GdixResearchCommission | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM gdix_commissions WHERE id = ?').get(commissionId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare('UPDATE gdix_commissions SET status = ?, updated_at = ? WHERE id = ?').run(status, now, commissionId);
  appendAuditInternal(db, actor, 'gdix_commission.status', 'gdix_commission', commissionId, `Status=${status}`);
  return mapCommissionRow(
    db.prepare('SELECT * FROM gdix_commissions WHERE id = ?').get(commissionId) as Record<string, unknown>
  );
}

export function createCustomerSubscription(input: {
  planId: string;
  customerOrg: string;
  customerEmail: string;
}): { ok: boolean; subscription?: GdixCustomerSubscription; invoice?: GdixInvoiceRecord; error?: string } {
  const db = getDb();
  const plan = db
    .prepare('SELECT * FROM gdix_subscription_plans WHERE id = ? OR slug = ?')
    .get(input.planId, input.planId) as Record<string, unknown> | undefined;
  if (!plan) return { ok: false, error: 'Subscription plan not found.' };

  const id = `gsub-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  const nextRenewal = new Date(Date.now() + 86400000 * 30).toISOString();
  const inv = createGdixInvoiceRecord({
    customerOrg: input.customerOrg,
    customerEmail: input.customerEmail,
    itemType: 'subscription',
    itemId: String(plan.id),
    itemTitle: `Subscription: ${String(plan.name)}`,
    licenceModel: 'subscription',
    subtotalUsd: Number(plan.price_usd),
    revenueStage: 'invoiced',
    actor: input.customerEmail
  });

  db.prepare(`
    INSERT INTO gdix_customer_subscriptions (
      id, plan_id, plan_name, customer_org, customer_email, cadence,
      status, api_calls_used, api_calls_limit, next_renewal_at, invoice_id,
      licence_receipt_hash, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'pending_payment', 0, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(plan.id),
    String(plan.name),
    input.customerOrg.trim(),
    input.customerEmail.trim().toLowerCase(),
    String(plan.cadence),
    Number(plan.monthly_api_call_quota || 2500),
    nextRenewal,
    inv.id,
    inv.licenceReceiptSha256,
    now,
    now
  );

  const row = db.prepare('SELECT * FROM gdix_customer_subscriptions WHERE id = ?').get(id) as Record<string, unknown>;
  return {
    ok: true,
    invoice: inv,
    subscription: {
      id: String(row.id),
      planId: String(row.plan_id),
      planName: String(row.plan_name),
      customerOrg: String(row.customer_org),
      customerEmail: String(row.customer_email),
      cadence: row.cadence as GdixSubscriptionPlan['cadence'],
      status: row.status as GdixCustomerSubscription['status'],
      apiCallsUsed: Number(row.api_calls_used || 0),
      apiCallsLimit: Number(row.api_calls_limit || 0),
      nextRenewalAt: String(row.next_renewal_at),
      invoiceId: row.invoice_id ? String(row.invoice_id) : null,
      licenceReceiptHash: String(row.licence_receipt_hash),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at)
    }
  };
}

export function updateCustomerSubscriptionStatus(
  subId: string,
  status: GdixCustomerSubscription['status'],
  actor: string
): boolean {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM gdix_customer_subscriptions WHERE id = ?').get(subId);
  if (!existing) return false;
  db.prepare('UPDATE gdix_customer_subscriptions SET status = ?, updated_at = ? WHERE id = ?').run(
    status,
    new Date().toISOString(),
    subId
  );
  appendAuditInternal(db, actor, 'gdix_subscription.status', 'gdix_subscription', subId, `Set status=${status}`);
  return true;
}

// ============================================================================
// ENTERPRISE DATA API KEYS, TENANT ISOLATION & LOGGING
// ============================================================================
export function issueEnterpriseApiKey(input: {
  tenantName: string;
  tenantEmail: string;
  allowedProductIds: string[];
  rateLimitPerMin?: number;
  monthlyQuota?: number;
  validDays?: number;
  actor: string;
}): { apiKeyRecord: GdixEnterpriseApiKeyRecord; rawApiKey: string } {
  const db = getDb();
  const rawSecret = crypto.randomBytes(24).toString('base64url');
  const prefix = `gdix_live_${rawSecret.slice(0, 6)}`;
  const rawApiKey = `${prefix}.${rawSecret}`;
  const keyHash = sha256Hex(rawApiKey);
  const id = `gkey-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 86400000 * Math.max(7, input.validDays || 365)).toISOString();

  db.prepare(`
    INSERT INTO gdix_api_keys (
      id, tenant_name, tenant_email, key_prefix, key_hash_sha256,
      allowed_product_ids_json, rate_limit_per_min, monthly_quota,
      calls_used_this_month, status, expires_at, last_used_at, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'active', ?, NULL, ?, ?)
  `).run(
    id,
    input.tenantName.trim(),
    input.tenantEmail.trim().toLowerCase(),
    prefix,
    keyHash,
    JSON.stringify(input.allowedProductIds),
    Math.max(10, Math.min(600, Number(input.rateLimitPerMin || 60))),
    Math.max(100, Number(input.monthlyQuota || 5000)),
    expiresAt,
    input.actor,
    now
  );

  appendAuditInternal(
    db,
    input.actor,
    'gdix_api_key.issued',
    'gdix_api_key',
    id,
    `Issued Enterprise Data API key (${prefix}...) for ${input.tenantName}`
  );

  const row = db.prepare('SELECT * FROM gdix_api_keys WHERE id = ?').get(id) as Record<string, unknown>;
  return {
    rawApiKey,
    apiKeyRecord: {
      id: String(row.id),
      tenantName: String(row.tenant_name),
      tenantEmail: String(row.tenant_email),
      keyPrefix: String(row.key_prefix),
      keyHashSha256: String(row.key_hash_sha256),
      allowedProductIds: parseJsonSafe<string[]>(row.allowed_product_ids_json, []),
      rateLimitPerMin: Number(row.rate_limit_per_min),
      monthlyQuota: Number(row.monthly_quota),
      callsUsedThisMonth: Number(row.calls_used_this_month),
      status: row.status as GdixEnterpriseApiKeyRecord['status'],
      expiresAt: String(row.expires_at),
      lastUsedAt: row.last_used_at ? String(row.last_used_at) : null,
      createdBy: String(row.created_by),
      createdAt: String(row.created_at)
    }
  };
}

export function verifyEnterpriseApiKeyAndConsume(input: {
  rawKey: string;
  endpoint: string;
  productId?: string | null;
  formatReturned?: string;
}): {
  ok: boolean;
  statusCode: number;
  error?: string;
  keyRecord?: GdixEnterpriseApiKeyRecord;
} {
  const db = getDb();
  const keyHash = sha256Hex(input.rawKey.trim());
  const row = db.prepare('SELECT * FROM gdix_api_keys WHERE key_hash_sha256 = ?').get(keyHash) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    return { ok: false, statusCode: 401, error: 'Invalid Enterprise Data API key.' };
  }

  const record: GdixEnterpriseApiKeyRecord = {
    id: String(row.id),
    tenantName: String(row.tenant_name),
    tenantEmail: String(row.tenant_email),
    keyPrefix: String(row.key_prefix),
    keyHashSha256: String(row.key_hash_sha256),
    allowedProductIds: parseJsonSafe<string[]>(row.allowed_product_ids_json, []),
    rateLimitPerMin: Number(row.rate_limit_per_min),
    monthlyQuota: Number(row.monthly_quota),
    callsUsedThisMonth: Number(row.calls_used_this_month),
    status: row.status as GdixEnterpriseApiKeyRecord['status'],
    expiresAt: String(row.expires_at),
    lastUsedAt: row.last_used_at ? String(row.last_used_at) : null,
    createdBy: String(row.created_by),
    createdAt: String(row.created_at)
  };

  if (record.status !== 'active') {
    logApiUsageInternal(db, record, input.endpoint, input.productId || null, 403, 'DENIED');
    return { ok: false, statusCode: 403, error: `API key is ${record.status}.` };
  }

  if (new Date(record.expiresAt).getTime() <= Date.now()) {
    db.prepare("UPDATE gdix_api_keys SET status = 'expired' WHERE id = ?").run(record.id);
    logApiUsageInternal(db, record, input.endpoint, input.productId || null, 403, 'EXPIRED');
    return { ok: false, statusCode: 403, error: 'Enterprise Data API key has expired.' };
  }

  if (record.callsUsedThisMonth >= record.monthlyQuota) {
    logApiUsageInternal(db, record, input.endpoint, input.productId || null, 429, 'QUOTA_EXCEEDED');
    return { ok: false, statusCode: 429, error: 'Monthly Enterprise Data API quota exceeded.' };
  }

  // Per-minute rate check in log table
  const oneMinAgo = new Date(Date.now() - 60_000).toISOString();
  const minCalls = (
    db
      .prepare('SELECT COUNT(*) as cnt FROM gdix_api_usage_logs WHERE api_key_id = ? AND created_at >= ?')
      .get(record.id, oneMinAgo) as { cnt: number }
  ).cnt;
  if (Number(minCalls || 0) >= record.rateLimitPerMin) {
    logApiUsageInternal(db, record, input.endpoint, input.productId || null, 429, 'RATE_LIMIT');
    return { ok: false, statusCode: 429, error: 'Per-minute Enterprise Data API rate limit exceeded.' };
  }

  // Tenant licence product isolation check
  if (
    input.productId &&
    record.allowedProductIds.length > 0 &&
    !record.allowedProductIds.includes(input.productId)
  ) {
    logApiUsageInternal(db, record, input.endpoint, input.productId, 403, 'FORBIDDEN_PRODUCT');
    return {
      ok: false,
      statusCode: 403,
      error: 'Tenant licence does not authorize access to this data product.'
    };
  }

  const now = new Date().toISOString();
  db.prepare(
    'UPDATE gdix_api_keys SET calls_used_this_month = calls_used_this_month + 1, last_used_at = ? WHERE id = ?'
  ).run(now, record.id);
  logApiUsageInternal(
    db,
    record,
    input.endpoint,
    input.productId || null,
    200,
    input.formatReturned || 'JSON'
  );

  return { ok: true, statusCode: 200, keyRecord: { ...record, callsUsedThisMonth: record.callsUsedThisMonth + 1 } };
}

function logApiUsageInternal(
  db: DatabaseSync,
  keyRec: GdixEnterpriseApiKeyRecord,
  endpoint: string,
  productId: string | null,
  statusCode: number,
  formatReturned: string
): void {
  db.prepare(`
    INSERT INTO gdix_api_usage_logs (id, api_key_id, tenant_name, endpoint, product_id, status_code, format_returned, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    `glog-${crypto.randomUUID().slice(0, 10)}`,
    keyRec.id,
    keyRec.tenantName,
    endpoint,
    productId,
    statusCode,
    formatReturned,
    new Date().toISOString()
  );
}

export function setEnterpriseApiKeyStatus(
  keyId: string,
  status: GdixEnterpriseApiKeyRecord['status'],
  actor: string
): boolean {
  const db = getDb();
  const exists = db.prepare('SELECT id FROM gdix_api_keys WHERE id = ?').get(keyId);
  if (!exists) return false;
  db.prepare('UPDATE gdix_api_keys SET status = ? WHERE id = ?').run(status, keyId);
  appendAuditInternal(db, actor, `gdix_api_key.${status}`, 'gdix_api_key', keyId, `Key status set to ${status}`);
  return true;
}

// ============================================================================
// BUYER-HUNTING LEGIONS & OPPORTUNITIES (ZERO FABRICATED DEMAND)
// ============================================================================
export function toggleBuyerLegionPaused(
  legionId: GdixBuyerLegionId,
  paused: boolean,
  actor: string
): GdixBuyerLegionStatus | null {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM gdix_buyer_legions WHERE id = ?').get(legionId);
  if (!existing) return null;
  db.prepare('UPDATE gdix_buyer_legions SET paused = ?, updated_at = ? WHERE id = ?').run(
    paused ? 1 : 0,
    new Date().toISOString(),
    legionId
  );
  appendAuditInternal(
    db,
    actor,
    paused ? 'gdix_legion.paused' : 'gdix_legion.resumed',
    'gdix_buyer_legion',
    legionId,
    `${legionId} ${paused ? 'paused' : 'resumed'}`
  );
  return listBuyerLegions().find((l) => l.id === legionId) || null;
}

export function listBuyerLegions(): GdixBuyerLegionStatus[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM gdix_buyer_legions ORDER BY rowid ASC').all() as Array<
    Record<string, unknown>
  >;
  return rows.map((r) => ({
    id: r.id as GdixBuyerLegionId,
    codeName: String(r.code_name),
    title: String(r.title),
    mandate: String(r.mandate),
    paused: Boolean(r.paused),
    approvalRequirement: String(r.approval_requirement),
    lastRunAt: r.last_run_at ? String(r.last_run_at) : null,
    tasksCompleted: Number(r.tasks_completed || 0),
    tasksFailed: Number(r.tasks_failed || 0),
    trackedApiCostUsd: Number(r.tracked_api_cost_usd || 0),
    updatedAt: String(r.updated_at)
  }));
}

export function recordBuyerLegionTelemetry(
  legionId: GdixBuyerLegionId,
  success: boolean,
  costUsd = 0
): void {
  const db = getDb();
  const now = new Date().toISOString();
  if (success) {
    db.prepare(
      `UPDATE gdix_buyer_legions SET last_run_at = ?, tasks_completed = tasks_completed + 1, tracked_api_cost_usd = tracked_api_cost_usd + ?, updated_at = ? WHERE id = ?`
    ).run(now, costUsd, now, legionId);
  } else {
    db.prepare(
      `UPDATE gdix_buyer_legions SET last_run_at = ?, tasks_failed = tasks_failed + 1, tracked_api_cost_usd = tracked_api_cost_usd + ?, updated_at = ? WHERE id = ?`
    ).run(now, costUsd, now, legionId);
  }
}

export function upsertBuyerOpportunity(input: {
  organizationName: string;
  websiteUrl: string;
  country: string;
  region: string;
  industry: string;
  contactChannel: string;
  demandEvidenceSummary: string;
  sourceUrls: string[];
  intentSignalType: GdixBuyerOpportunity['intentSignalType'];
  matchedProductIds: string[];
  proposedLicenceModel: GdixLicenseModel;
  proposedQuoteUsd: number;
  discoveredByLegion: GdixBuyerOpportunity['discoveredByLegion'];
  actor: string;
}): GdixBuyerOpportunity {
  const db = getDb();
  const orgKey = input.organizationName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const now = new Date().toISOString();
  const id = `gbuy-${crypto.randomUUID().slice(0, 10)}`;

  db.prepare(`
    INSERT INTO gdix_buyer_opportunities (
      id, organization_name, normalized_org_key, website_url, country, region, industry,
      contact_channel, demand_evidence_summary, source_urls_json, intent_signal_type,
      matched_product_ids_json, proposed_licence_model, proposed_quote_usd,
      pipeline_stage, owner_approval_status, discovered_by_legion, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'QUOTATION_DRAFTED', 'pending_owner', ?, ?, ?)
  `).run(
    id,
    input.organizationName.trim(),
    orgKey,
    sanitizeAssetOrExternalUrl(input.websiteUrl, false) || '',
    input.country.trim() || 'Global',
    input.region.trim() || 'Global',
    input.industry.trim(),
    input.contactChannel.trim(),
    input.demandEvidenceSummary.trim(),
    JSON.stringify(input.sourceUrls),
    input.intentSignalType,
    JSON.stringify(input.matchedProductIds),
    input.proposedLicenceModel,
    Math.max(0, Math.round(input.proposedQuoteUsd)),
    input.discoveredByLegion,
    now,
    now
  );

  appendAuditInternal(
    db,
    input.actor,
    'gdix_buyer.discovered',
    'gdix_buyer',
    id,
    `Buyer opportunity "${input.organizationName}" (${input.intentSignalType}) queued pending Owner approval`
  );

  return mapBuyerRow(
    db.prepare('SELECT * FROM gdix_buyer_opportunities WHERE id = ?').get(id) as Record<string, unknown>
  );
}

export function decideBuyerOpportunityByOwner(
  buyerId: string,
  decision: 'approved' | 'rejected',
  nextStage: GdixBuyerOpportunity['pipelineStage'] | undefined,
  actor: string
): GdixBuyerOpportunity | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM gdix_buyer_opportunities WHERE id = ?').get(buyerId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const stage =
    nextStage || (decision === 'approved' ? 'OWNER_APPROVED' : 'DECLINED');
  const now = new Date().toISOString();
  db.prepare(
    'UPDATE gdix_buyer_opportunities SET owner_approval_status = ?, pipeline_stage = ?, updated_at = ? WHERE id = ?'
  ).run(decision, stage, now, buyerId);
  appendAuditInternal(
    db,
    actor,
    `gdix_buyer.${decision}`,
    'gdix_buyer',
    buyerId,
    `Owner set approval=${decision}, stage=${stage}`
  );
  return mapBuyerRow(db.prepare('SELECT * FROM gdix_buyer_opportunities WHERE id = ?').get(buyerId) as Record<string, unknown>);
}

// ============================================================================
// FULL ECONOMIC COMMAND OVERVIEW (SEPARATING PROJECTED/CONTRACTED/INVOICED/COLLECTED)
// ============================================================================
export function getGdixEconomicOverview(aegisConnected = true): GdixEconomicOverview {
  const db = getDb();
  const assets = listAssets(true);
  const products = listProducts(false);
  const refineryRuns = (
    db.prepare('SELECT * FROM gdix_refinery_runs ORDER BY created_at DESC LIMIT 40').all() as Array<
      Record<string, unknown>
    >
  ).map((r) => ({
    id: String(r.id),
    assetId: String(r.asset_id),
    assetTitle: String(r.asset_title),
    recordsScanned: Number(r.records_scanned || 0),
    duplicatesRemoved: Number(r.duplicates_removed || 0),
    missingValuesDetected: Number(r.missing_values_detected || 0),
    validationIssues: parseJsonSafe<string[]>(r.validation_issues_json, []),
    accuracyScore: Number(r.accuracy_score || 0),
    completenessScore: Number(r.completeness_score || 0),
    qualityScore: Number(r.quality_score || 0),
    standardizedFormats: parseJsonSafe<GdixExportFormat[]>(r.standardized_formats_json, []),
    provenanceManifestSha256: String(r.provenance_manifest_sha256),
    executedBy: String(r.executed_by),
    createdAt: String(r.created_at)
  }));

  const commissions = (
    db.prepare('SELECT * FROM gdix_commissions ORDER BY created_at DESC').all() as Array<Record<string, unknown>>
  ).map(mapCommissionRow);

  const subscriptionPlans = (
    db.prepare('SELECT * FROM gdix_subscription_plans ORDER BY rowid ASC').all() as Array<Record<string, unknown>>
  ).map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    cadence: r.cadence as GdixSubscriptionPlan['cadence'],
    category: r.category as GdixAssetCategory,
    description: String(r.description),
    priceUsd: Number(r.price_usd || 0),
    priceNgn: Number(r.price_ngn || 0),
    monthlyApiCallQuota: Number(r.monthly_api_call_quota || 0),
    includedProductIds: parseJsonSafe<string[]>(r.included_product_ids_json, []),
    active: Boolean(r.active),
    createdAt: String(r.created_at)
  }));

  const customerSubscriptions = (
    db.prepare('SELECT * FROM gdix_customer_subscriptions ORDER BY created_at DESC').all() as Array<
      Record<string, unknown>
    >
  ).map((r) => ({
    id: String(r.id),
    planId: String(r.plan_id),
    planName: String(r.plan_name),
    customerOrg: String(r.customer_org),
    customerEmail: String(r.customer_email),
    cadence: r.cadence as GdixCustomerSubscription['cadence'],
    status: r.status as GdixCustomerSubscription['status'],
    apiCallsUsed: Number(r.api_calls_used || 0),
    apiCallsLimit: Number(r.api_calls_limit || 0),
    nextRenewalAt: String(r.next_renewal_at),
    invoiceId: r.invoice_id ? String(r.invoice_id) : null,
    licenceReceiptHash: String(r.licence_receipt_hash),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at)
  }));

  const buyerLegions = listBuyerLegions();
  const buyerOpportunities = (
    db.prepare('SELECT * FROM gdix_buyer_opportunities ORDER BY updated_at DESC').all() as Array<
      Record<string, unknown>
    >
  ).map(mapBuyerRow);

  const apiKeys = (
    db.prepare('SELECT * FROM gdix_api_keys ORDER BY created_at DESC').all() as Array<Record<string, unknown>>
  ).map((r) => ({
    id: String(r.id),
    tenantName: String(r.tenant_name),
    tenantEmail: String(r.tenant_email),
    keyPrefix: String(rowVal(r.key_prefix)),
    keyHashSha256: String(r.key_hash_sha256),
    allowedProductIds: parseJsonSafe<string[]>(r.allowed_product_ids_json, []),
    rateLimitPerMin: Number(r.rate_limit_per_min),
    monthlyQuota: Number(r.monthly_quota),
    callsUsedThisMonth: Number(r.calls_used_this_month),
    status: r.status as GdixEnterpriseApiKeyRecord['status'],
    expiresAt: String(r.expires_at),
    lastUsedAt: r.last_used_at ? String(r.last_used_at) : null,
    createdBy: String(r.created_by),
    createdAt: String(r.created_at)
  }));

  const apiUsageLogs = (
    db.prepare('SELECT * FROM gdix_api_usage_logs ORDER BY created_at DESC LIMIT 80').all() as Array<
      Record<string, unknown>
    >
  ).map((r) => ({
    id: String(r.id),
    apiKeyId: String(r.api_key_id),
    tenantName: String(r.tenant_name),
    endpoint: String(r.endpoint),
    productId: r.product_id ? String(r.product_id) : null,
    statusCode: Number(r.status_code),
    formatReturned: String(r.format_returned),
    createdAt: String(r.created_at)
  }));

  const invoices = (
    db.prepare('SELECT * FROM gdix_invoices ORDER BY issued_at DESC').all() as Array<Record<string, unknown>>
  ).map(mapInvoiceRow);

  const auditLogs = (
    db.prepare('SELECT * FROM gdix_audit_logs ORDER BY created_at DESC LIMIT 100').all() as Array<
      Record<string, unknown>
    >
  ).map((r) => ({
    id: String(r.id),
    actor: String(r.actor),
    action: String(r.action),
    targetType: String(r.target_type),
    targetId: String(r.target_id),
    details: String(r.details),
    createdAt: String(r.created_at)
  }));

  const verifiedAssets = assets.filter((a) => a.rightsVerificationStatus === 'verified_eligible');
  const awaitingRights = assets.filter((a) => a.rightsVerificationStatus === 'pending_review');
  const blockedAssets = assets.filter(
    (a) => a.rightsVerificationStatus === 'blocked_pii_risk' || a.rightsVerificationStatus === 'blocked_unclear_rights'
  );

  const collectedInvoices = invoices.filter((i) => i.revenueStage === 'collected');
  const invoicedOutstanding = invoices.filter((i) => i.revenueStage === 'invoiced');
  const contractedInvoices = invoices.filter(
    (i) => i.revenueStage === 'contracted' || i.revenueStage === 'collected'
  );

  const activeSubs = customerSubscriptions.filter((s) => s.status === 'active');
  const mrrUsd = activeSubs.reduce((sum, s) => {
    const plan = subscriptionPlans.find((p) => p.id === s.planId);
    if (!plan) return sum;
    return sum + (plan.cadence === 'quarterly' ? plan.priceUsd / 3 : plan.priceUsd);
  }, 0);

  const projectedRevenueUsd = buyerOpportunities
    .filter((b) => b.pipelineStage !== 'DECLINED' && b.pipelineStage !== 'COLLECTED')
    .reduce((sum, b) => sum + b.proposedQuoteUsd, 0);

  const uniqueCustomers = new Set([
    ...collectedInvoices.map((i) => i.customerEmail),
    ...activeSubs.map((s) => s.customerEmail)
  ]);

  const regCounts = new Map<string, number>();
  for (const b of buyerOpportunities) {
    const k = b.region || b.country || 'Unspecified';
    regCounts.set(k, (regCounts.get(k) || 0) + 1);
  }

  const totalQuality = assets.reduce((sum, a) => sum + a.qualityScore, 0);
  const cancelledSubs = customerSubscriptions.filter((s) => s.status === 'cancelled').length;
  const totalSubsEndedOrActive = activeSubs.length + cancelledSubs;

  return {
    assets,
    products,
    refineryRuns,
    commissions,
    subscriptionPlans,
    customerSubscriptions,
    buyerLegions,
    buyerOpportunities,
    apiKeys,
    apiUsageLogs,
    invoices,
    auditLogs,
    metrics: {
      totalDataAssets: assets.length,
      verifiedCommercialAssets: verifiedAssets.length,
      awaitingRightsVerification: awaitingRights.length,
      blockedAssets: blockedAssets.length,
      productsAvailable: products.filter((p) => p.isPublished && p.ownerApprovedForSale).length,
      productsLicensedTotal: products.reduce((sum, p) => sum + p.licencesIssuedCount, 0),
      activeEnterpriseCustomers: uniqueCustomers.size,
      buyerOpportunitiesCount: buyerOpportunities.length,
      proposalsIssued: buyerOpportunities.filter(
        (b) => b.pipelineStage === 'QUOTATION_DRAFTED' || b.pipelineStage === 'PROPOSAL_SENT'
      ).length,
      contractsSecured: buyerOpportunities.filter(
        (b) => b.pipelineStage === 'CONTRACTED' || b.pipelineStage === 'COLLECTED'
      ).length,
      dataApiSubscribers: apiKeys.filter((k) => k.status === 'active').length,
      monthlyRecurringRevenueUsd: Number(mrrUsd.toFixed(2)),
      projectedRevenueUsd: Number(projectedRevenueUsd.toFixed(2)),
      contractedRevenueUsd: Number(contractedInvoices.reduce((s, i) => s + i.totalUsd, 0).toFixed(2)),
      invoicedOutstandingUsd: Number(invoicedOutstanding.reduce((s, i) => s + i.totalUsd, 0).toFixed(2)),
      actualCollectedRevenueUsd: Number(collectedInvoices.reduce((s, i) => s + i.totalUsd, 0).toFixed(2)),
      actualCollectedRevenueNgn: collectedInvoices.reduce((s, i) => s + i.totalNgn, 0),
      totalApiCallsLogged: apiKeys.reduce((s, k) => s + k.callsUsedThisMonth, 0),
      subscriptionRenewalsActive: activeSubs.length,
      customerRetentionPercent:
        totalSubsEndedOrActive > 0
          ? Math.round((activeSubs.length / totalSubsEndedOrActive) * 100)
          : null,
      averageAssetQualityScore: assets.length > 0 ? Math.round(totalQuality / assets.length) : 0,
      regionalBuyerDistribution: Array.from(regCounts.entries()).map(([region, count]) => ({
        region,
        count
      })),
      topSellingProducts: [...products]
        .sort((a, b) => b.licencesIssuedCount - a.licencesIssuedCount)
        .slice(0, 5)
        .map((p) => ({ productId: p.id, title: p.title, licencesIssued: p.licencesIssuedCount })),
      activeDataAgentsCount: buyerLegions.filter((l) => !l.paused).length
    },
    capabilities: {
      geminiConfigured: isGeminiConfigured(),
      paystackConfigured: isPaystackConfigured(),
      aegisConnected
    }
  };
}

function rowVal(v: unknown): string {
  return String(v ?? '');
}
