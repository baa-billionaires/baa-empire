import type { Express, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  isGeminiConfigured,
  requireAdminAuth,
  verifyAdminToken,
  sanitizeAssetOrExternalUrl
} from './adminAuthHelper';
import type {
  DealApprovalRequest,
  DealCommunicationRecord,
  DealDocumentRecord,
  DealRoomAuditRecord,
  DealRoomComputedMetrics,
  DealRoomNotification,
  DealRoomOrganization,
  DealRoomSettings,
  DealRoomStatePayload,
  DealVideoAttachment,
  ExecutiveApprovalDecision,
  ExecutiveDeal,
  ExecutiveDealStage
} from '../types/dealRoom';
import { EXECUTIVE_STAGE_META } from '../types/dealRoom';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const DEAL_DOCS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'uploads', 'deal-docs');

interface StoredDealRoomState {
  deals: ExecutiveDeal[];
  organizations: DealRoomOrganization[];
  documents: DealDocumentRecord[];
  videoAttachments: DealVideoAttachment[];
  communications: DealCommunicationRecord[];
  approvals: DealApprovalRequest[];
  auditLogs: DealRoomAuditRecord[];
  settings: DealRoomSettings;
  updatedAt: string;
}

function resolveDataDir(): string {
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

function getDealRoomStatePath(): string {
  return path.join(resolveDataDir(), 'deal_room_state.json');
}

function ensureDealDocsDir(): void {
  if (!fs.existsSync(DEAL_DOCS_DIR)) {
    fs.mkdirSync(DEAL_DOCS_DIR, { recursive: true });
  }
}

function defaultSettings(): DealRoomSettings {
  return {
    requireAdminForApproval: true,
    requireAdminForExternalDispatch: true,
    defaultCurrency: 'USD',
    deadlineWarningDays: 14,
    enableAiAssistant: true,
    updatedBy: 'system',
    updatedAt: new Date().toISOString()
  };
}

function loadOrInitState(): StoredDealRoomState {
  ensureDealDocsDir();
  const statePath = getDealRoomStatePath();
  if (fs.existsSync(statePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(statePath, 'utf-8')) as StoredDealRoomState;
      if (parsed && Array.isArray(parsed.deals)) {
        return {
          deals: parsed.deals,
          organizations: Array.isArray(parsed.organizations) ? parsed.organizations : [],
          documents: Array.isArray(parsed.documents) ? parsed.documents : [],
          videoAttachments: Array.isArray(parsed.videoAttachments) ? parsed.videoAttachments : [],
          communications: Array.isArray(parsed.communications) ? parsed.communications : [],
          approvals: Array.isArray(parsed.approvals) ? parsed.approvals : [],
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
          settings: parsed.settings || defaultSettings(),
          updatedAt: parsed.updatedAt || new Date().toISOString()
        };
      }
    } catch {
      // Rebuild cleanly on corrupt JSON
    }
  }

  // Zero fictional deals, zero fabricated revenue, clean initial executive ledger
  const initial: StoredDealRoomState = {
    deals: [],
    organizations: [],
    documents: [],
    videoAttachments: [],
    communications: [],
    approvals: [],
    auditLogs: [],
    settings: defaultSettings(),
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(statePath, JSON.stringify(initial, null, 2), 'utf-8');
  return initial;
}

function saveState(state: StoredDealRoomState): void {
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(getDealRoomStatePath(), JSON.stringify(state, null, 2), 'utf-8');
}

function getAuthenticatedAdmin(req: Request): string | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const verified = verifyAdminToken(auth.slice(7).trim());
  return verified ? verified.sub : null;
}

function appendAudit(
  state: StoredDealRoomState,
  params: {
    dealId?: string;
    actorId: string;
    actorName: string;
    actorRole: 'admin' | 'member' | 'system';
    actionType: string;
    details: string;
  }
): void {
  const entry: DealRoomAuditRecord = {
    id: `aud_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    dealId: params.dealId,
    actorId: params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    actionType: params.actionType,
    details: params.details,
    createdAt: new Date().toISOString()
  };
  state.auditLogs.unshift(entry);
  if (state.auditLogs.length > 500) {
    state.auditLogs = state.auditLogs.slice(0, 500);
  }
}

function computeNotifications(state: StoredDealRoomState): DealRoomNotification[] {
  const list: DealRoomNotification[] = [];
  const warningDays = state.settings?.deadlineWarningDays ?? 14;
  const now = Date.now();

  for (const appReq of state.approvals.filter((a) => a.status === 'pending')) {
    list.push({
      id: `notif-app-${appReq.id}`,
      severity: 'action_required',
      title: `Approval Pending: ${appReq.title}`,
      detail: `${appReq.dealTitle} requested by ${appReq.requestedBy}`,
      dealId: appReq.dealId,
      createdAt: appReq.createdAt
    });
  }

  for (const deal of state.deals) {
    if (deal.stage === 'declined_archived' || deal.stage === 'completed') continue;
    const deadlineStr = deal.submissionDeadline || deal.nextActionDeadline;
    if (deadlineStr) {
      const ts = Date.parse(deadlineStr);
      if (!Number.isNaN(ts)) {
        const diffDays = Math.ceil((ts - now) / (1000 * 60 * 60 * 24));
        if (diffDays <= warningDays && diffDays >= -7) {
          list.push({
            id: `notif-dl-${deal.id}`,
            severity: diffDays <= 3 ? 'action_required' : 'warning',
            title:
              diffDays < 0
                ? `Overdue Action (${Math.abs(diffDays)}d): ${deal.title}`
                : `Deadline in ${diffDays}d: ${deal.title}`,
            detail: deal.nextActionSummary || `Target date: ${deadlineStr}`,
            dealId: deal.id,
            createdAt: deal.updatedAt
          });
        }
      }
    }
  }

  return list.slice(0, 25);
}

function computeMetrics(state: StoredDealRoomState, notifications: DealRoomNotification[]): DealRoomComputedMetrics {
  const totalDeals = state.deals.length;
  const pendingApproval =
    state.approvals.filter((a) => a.status === 'pending').length +
    state.deals.filter(
      (d) =>
        d.stage === 'awaiting_approval' &&
        !state.approvals.some((a) => a.dealId === d.id && a.status === 'pending')
    ).length;
  const activeNegotiations = state.deals.filter((d) =>
    ['initial_contact', 'proposal_sent', 'negotiation'].includes(d.stage)
  ).length;
  const confirmedPartnerships = state.deals.filter((d) =>
    ['approved', 'active_partnership', 'completed'].includes(d.stage)
  ).length;
  const completedDeals = state.deals.filter((d) => d.stage === 'completed').length;

  const verifiedDealValueUsd = state.deals.reduce(
    (sum, d) => sum + Math.max(0, Number(d.verifiedDealValueUsd || 0)),
    0
  );
  const estimatedPipelineValueUsd = state.deals
    .filter((d) => d.stage !== 'declined_archived')
    .reduce((sum, d) => sum + Math.max(0, Number(d.estimatedPipelineValueUsd || 0)), 0);

  return {
    totalDeals,
    pendingApproval,
    activeNegotiations,
    confirmedPartnerships,
    completedDeals,
    verifiedDealValueUsd,
    estimatedPipelineValueUsd,
    totalOrganizations: state.organizations.length,
    totalDocuments: state.documents.length,
    totalVideoPresentations: state.videoAttachments.length,
    totalCommunications: state.communications.length,
    upcomingDeadlinesCount: notifications.filter((n) => n.id.startsWith('notif-dl-')).length
  };
}

function buildPayload(state: StoredDealRoomState): DealRoomStatePayload {
  const notifications = computeNotifications(state);
  const metrics = computeMetrics(state, notifications);
  return {
    deals: state.deals,
    organizations: state.organizations,
    documents: state.documents,
    videoAttachments: state.videoAttachments,
    communications: state.communications,
    approvals: state.approvals,
    auditLogs: state.auditLogs,
    notifications,
    settings: state.settings,
    metrics,
    aiConfigured: isGeminiConfigured()
  };
}

function isStageProtected(stage: ExecutiveDealStage): boolean {
  return EXECUTIVE_STAGE_META.some((s) => s.id === stage && s.requiresAdminToEnter);
}

export function registerDealRoomRoutes(app: Express): void {
  ensureDealDocsDir();

  app.get('/api/deal-room/state', (_req: Request, res: Response) => {
    const state = loadOrInitState();
    res.status(200).json(buildPayload(state));
  });

  // Create Deal (with optional new organization linking)
  app.post('/api/deal-room/deals', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<ExecutiveDeal> & {
      actorName?: string;
      actorId?: string;
    };
    const title = String(body.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Deal title is required.' });
      return;
    }

    const state = loadOrInitState();
    const adminActor = getAuthenticatedAdmin(req);
    const requestedStage: ExecutiveDealStage = body.stage || 'new_opportunities';
    const stage: ExecutiveDealStage =
      isStageProtected(requestedStage) && !adminActor ? 'awaiting_approval' : requestedStage;

    const org = body.organizationId
      ? state.organizations.find((o) => o.id === body.organizationId)
      : undefined;

    const now = new Date().toISOString();
    const dealId = `deal_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const dealCode = `DR-${String(state.deals.length + 101).padStart(4, '0')}`;

    const verifiedVal =
      adminActor && typeof body.verifiedDealValueUsd === 'number'
        ? Math.max(0, body.verifiedDealValueUsd)
        : 0;

    const newDeal: ExecutiveDeal = {
      id: dealId,
      dealCode,
      title: title.slice(0, 160),
      summary: String(body.summary || '').trim().slice(0, 2000),
      organizationId: org?.id,
      organizationName: org?.name || String(body.organizationName || 'Unassigned Partner').trim(),
      opportunityId: body.opportunityId,
      category: body.category || 'corporate_partnerships',
      stage,
      estimatedPipelineValueUsd: Math.max(0, Number(body.estimatedPipelineValueUsd || 0)),
      verifiedDealValueUsd: verifiedVal,
      currency: body.currency || state.settings.defaultCurrency || 'USD',
      probabilityPercent: Math.min(100, Math.max(0, Number(body.probabilityPercent ?? 25))),
      ownerId: String(body.actorId || 'member').slice(0, 80),
      ownerName: adminActor || String(body.actorName || 'Deal Room Member').slice(0, 80),
      assignedTeam: Array.isArray(body.assignedTeam) ? body.assignedTeam.slice(0, 12) : [],
      paymentTerms: String(body.paymentTerms || '').trim().slice(0, 400),
      revenueShareNotes: String(body.revenueShareNotes || '').trim().slice(0, 600),
      submissionDeadline: body.submissionDeadline || undefined,
      nextActionDeadline: body.nextActionDeadline || undefined,
      nextActionSummary: String(body.nextActionSummary || 'Initial qualification review').trim().slice(0, 300),
      priority: body.priority || 'medium',
      approvalStatus: stage === 'approved' ? 'approved' : stage === 'awaiting_approval' ? 'pending' : 'not_requested',
      riskNotes: String(body.riskNotes || '').trim().slice(0, 600),
      tags: Array.isArray(body.tags) ? body.tags.slice(0, 10) : [],
      tasks: Array.isArray(body.tasks) ? body.tasks : [],
      createdAt: now,
      updatedAt: now
    };

    state.deals.unshift(newDeal);
    appendAudit(state, {
      dealId: newDeal.id,
      actorId: adminActor || newDeal.ownerId,
      actorName: newDeal.ownerName,
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'deal_created',
      details: `Created deal ${dealCode} "${newDeal.title}" in stage "${stage}".`
    });
    saveState(state);

    res.status(201).json({ success: true, deal: newDeal, state: buildPayload(state) });
  });

  // Update Deal metadata / tasks / financials
  app.put('/api/deal-room/deals/:id', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === req.params.id);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }

    const adminActor = getAuthenticatedAdmin(req);
    const body = req.body as Partial<ExecutiveDeal> & { actorName?: string };

    if (
      typeof body.verifiedDealValueUsd === 'number' &&
      body.verifiedDealValueUsd !== deal.verifiedDealValueUsd &&
      !adminActor
    ) {
      res.status(403).json({
        error: 'Administrator authorization required to certify Verified Deal Value.'
      });
      return;
    }

    if (typeof body.title === 'string' && body.title.trim()) deal.title = body.title.trim().slice(0, 160);
    if (typeof body.summary === 'string') deal.summary = body.summary.slice(0, 2000);
    if (body.organizationId !== undefined) {
      const org = state.organizations.find((o) => o.id === body.organizationId);
      deal.organizationId = org?.id;
      if (org) deal.organizationName = org.name;
    } else if (typeof body.organizationName === 'string' && body.organizationName.trim()) {
      deal.organizationName = body.organizationName.trim();
    }
    if (body.category) deal.category = body.category;
    if (typeof body.estimatedPipelineValueUsd === 'number') {
      deal.estimatedPipelineValueUsd = Math.max(0, body.estimatedPipelineValueUsd);
    }
    if (typeof body.verifiedDealValueUsd === 'number' && adminActor) {
      deal.verifiedDealValueUsd = Math.max(0, body.verifiedDealValueUsd);
    }
    if (body.currency) deal.currency = body.currency;
    if (typeof body.probabilityPercent === 'number') {
      deal.probabilityPercent = Math.min(100, Math.max(0, body.probabilityPercent));
    }
    if (Array.isArray(body.assignedTeam)) deal.assignedTeam = body.assignedTeam;
    if (typeof body.paymentTerms === 'string') deal.paymentTerms = body.paymentTerms;
    if (typeof body.revenueShareNotes === 'string') deal.revenueShareNotes = body.revenueShareNotes;
    if (body.submissionDeadline !== undefined) deal.submissionDeadline = body.submissionDeadline || undefined;
    if (body.nextActionDeadline !== undefined) deal.nextActionDeadline = body.nextActionDeadline || undefined;
    if (typeof body.nextActionSummary === 'string') deal.nextActionSummary = body.nextActionSummary;
    if (body.priority) deal.priority = body.priority;
    if (typeof body.riskNotes === 'string') deal.riskNotes = body.riskNotes;
    if (Array.isArray(body.tags)) deal.tags = body.tags;
    if (Array.isArray(body.tasks)) deal.tasks = body.tasks;

    deal.updatedAt = new Date().toISOString();
    appendAudit(state, {
      dealId: deal.id,
      actorId: adminActor || 'member',
      actorName: adminActor || body.actorName || 'Deal Room Member',
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'deal_updated',
      details: `Updated deal ${deal.dealCode} details.`
    });
    saveState(state);

    res.status(200).json({ success: true, deal, state: buildPayload(state) });
  });

  // 10-Stage Transition Endpoint with RBAC Enforcement
  app.post('/api/deal-room/deals/:id/stage', requireAdminAuth, (req: Request, res: Response) => {
    const { targetStage, rationale, actorName } = req.body as {
      targetStage?: ExecutiveDealStage;
      rationale?: string;
      actorName?: string;
    };
    if (!targetStage || !EXECUTIVE_STAGE_META.some((s) => s.id === targetStage)) {
      res.status(400).json({ error: 'Valid target pipeline stage is required.' });
      return;
    }

    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === req.params.id);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }

    const adminActor = getAuthenticatedAdmin(req);
    if (isStageProtected(targetStage) && state.settings.requireAdminForApproval && !adminActor) {
      res.status(403).json({
        error: `Stage "${targetStage}" requires Executive / Administrator authorization. Submit an approval request instead.`
      });
      return;
    }

    const prevStage = deal.stage;
    deal.stage = targetStage;
    if (targetStage === 'approved' || targetStage === 'active_partnership' || targetStage === 'completed') {
      deal.approvalStatus = 'approved';
    } else if (targetStage === 'awaiting_approval') {
      deal.approvalStatus = 'pending';
    } else if (targetStage === 'declined_archived') {
      deal.approvalStatus = 'rejected';
    }
    deal.updatedAt = new Date().toISOString();

    appendAudit(state, {
      dealId: deal.id,
      actorId: adminActor || 'member',
      actorName: adminActor || actorName || 'Deal Room Member',
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'stage_transition',
      details: `Moved ${deal.dealCode} from "${prevStage}" to "${targetStage}".${rationale ? ` Rationale: ${rationale}` : ''}`
    });
    saveState(state);

    res.status(200).json({ success: true, deal, state: buildPayload(state) });
  });

  // Organizations CRUD
  app.post('/api/deal-room/organizations', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<DealRoomOrganization>;
    const name = String(body.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Organization name is required.' });
      return;
    }
    const state = loadOrInitState();
    const adminActor = getAuthenticatedAdmin(req);
    const now = new Date().toISOString();
    const org: DealRoomOrganization = {
      id: `org_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      name: name.slice(0, 140),
      orgType: body.orgType || 'corporate_buyer',
      country: String(body.country || 'Global').slice(0, 80),
      headquarters: String(body.headquarters || '').slice(0, 120),
      website: sanitizeAssetOrExternalUrl(body.website, false) || '',
      primaryContactName: String(body.primaryContactName || '').slice(0, 100),
      primaryContactRole: String(body.primaryContactRole || '').slice(0, 100),
      verifiedEmail: String(body.verifiedEmail || '').slice(0, 140),
      verificationStatus: adminActor ? body.verificationStatus || 'verified_official' : 'pending_audit',
      notes: String(body.notes || '').slice(0, 1000),
      createdAt: now,
      updatedAt: now
    };
    state.organizations.unshift(org);
    appendAudit(state, {
      actorId: adminActor || 'member',
      actorName: adminActor || 'Deal Room Member',
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'organization_added',
      details: `Added organization "${org.name}" (${org.orgType}).`
    });
    saveState(state);
    res.status(201).json({ success: true, organization: org, state: buildPayload(state) });
  });

  // Secure Document Upload (base64 encoded JSON payload stored safely under DEAL_DOCS_DIR)
  app.post('/api/deal-room/deals/:id/documents', requireAdminAuth, (req: Request, res: Response) => {
    const { title, category, fileName, dataBase64, mimeType, versionNotes, isSharedExternally, uploadedBy } =
      req.body as {
        title?: string;
        category?: DealDocumentRecord['category'];
        fileName?: string;
        dataBase64?: string;
        mimeType?: string;
        versionNotes?: string;
        isSharedExternally?: boolean;
        uploadedBy?: string;
      };

    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === req.params.id);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }
    if (!title?.trim()) {
      res.status(400).json({ error: 'Document title is required.' });
      return;
    }

    ensureDealDocsDir();
    const docId = `doc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const safeOrigName = path.basename(String(fileName || `${title.trim()}.txt`)).replace(/[^a-zA-Z0-9._-]/g, '_');
    const storedFileName = `${docId}_${safeOrigName}`;
    const resolvedPath = path.resolve(DEAL_DOCS_DIR, storedFileName);
    if (!resolvedPath.startsWith(DEAL_DOCS_DIR + path.sep)) {
      res.status(400).json({ error: 'Unsafe file name.' });
      return;
    }

    let fileSizeBytes = 0;
    if (typeof dataBase64 === 'string' && dataBase64.trim()) {
      const cleanB64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
      const buf = Buffer.from(cleanB64, 'base64');
      if (buf.length > 25 * 1024 * 1024) {
        res.status(400).json({ error: 'Document file cannot exceed 25 MB.' });
        return;
      }
      fs.writeFileSync(resolvedPath, buf);
      fileSizeBytes = buf.length;
    } else {
      const textBody = `${title.trim()}\nDeal: ${deal.dealCode} — ${deal.title}\nNotes: ${versionNotes || 'Uploaded record'}\nTimestamp: ${new Date().toISOString()}\n`;
      fs.writeFileSync(resolvedPath, textBody, 'utf-8');
      fileSizeBytes = Buffer.byteLength(textBody, 'utf-8');
    }

    const existingSameTitle = state.documents.filter(
      (d) => d.dealId === deal.id && d.title.toLowerCase() === title.trim().toLowerCase()
    );
    const nextVersion = existingSameTitle.length + 1;
    const adminActor = getAuthenticatedAdmin(req);

    const record: DealDocumentRecord = {
      id: docId,
      dealId: deal.id,
      title: title.trim().slice(0, 140),
      category: category || 'proposal',
      fileName: storedFileName,
      mimeType: String(mimeType || 'application/octet-stream').slice(0, 120),
      fileSizeBytes,
      downloadUrl: `/api/deal-room/documents/${docId}/file`,
      version: nextVersion,
      versionNotes: String(versionNotes || `v${nextVersion}.0 uploaded`).slice(0, 300),
      isSharedExternally: Boolean(isSharedExternally && adminActor),
      uploadedBy: adminActor || String(uploadedBy || 'Deal Room Member').slice(0, 80),
      createdAt: new Date().toISOString()
    };

    state.documents.unshift(record);
    appendAudit(state, {
      dealId: deal.id,
      actorId: adminActor || 'member',
      actorName: record.uploadedBy,
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'document_uploaded',
      details: `Uploaded "${record.title}" v${record.version} (${record.fileSizeBytes} bytes) to ${deal.dealCode}.`
    });
    saveState(state);

    res.status(201).json({ success: true, document: record, state: buildPayload(state) });
  });

  // Confined secure document download / preview
  app.get('/api/deal-room/documents/:docId/file', (req: Request, res: Response) => {
    const state = loadOrInitState();
    const doc = state.documents.find((d) => d.id === req.params.docId);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    if (!doc.isSharedExternally && !getAuthenticatedAdmin(req)) {
      res.status(401).json({ error: 'Authentication required to access internal deal room document.' });
      return;
    }
    const resolved = path.resolve(DEAL_DOCS_DIR, path.basename(doc.fileName));
    if (!resolved.startsWith(DEAL_DOCS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Document file missing on disk.' });
      return;
    }
    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(doc.fileName)}"`);
    fs.createReadStream(resolved).pipe(res);
  });

  // Toggle external sharing on document (Admin RBAC)
  app.patch('/api/deal-room/documents/:docId/share', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const doc = state.documents.find((d) => d.id === req.params.docId);
    if (!doc) {
      res.status(404).json({ error: 'Document not found.' });
      return;
    }
    doc.isSharedExternally = Boolean(req.body?.isSharedExternally);
    const adminActor = (req as Request & { adminActor?: string }).adminActor || 'Admin';
    appendAudit(state, {
      dealId: doc.dealId,
      actorId: adminActor,
      actorName: adminActor,
      actorRole: 'admin',
      actionType: 'document_sharing_toggled',
      details: `${doc.isSharedExternally ? 'Enabled' : 'Disabled'} external sharing for "${doc.title}" v${doc.version}.`
    });
    saveState(state);
    res.status(200).json({ success: true, document: doc, state: buildPayload(state) });
  });

  // Attach / detach Media Registry Video Presentations to Deal (Admin RBAC)
  app.post('/api/deal-room/deals/:id/videos', requireAdminAuth, (req: Request, res: Response) => {
    const { mediaId, presentationRole, notes, addedBy } = req.body as {
      mediaId?: string;
      presentationRole?: DealVideoAttachment['presentationRole'];
      notes?: string;
      addedBy?: string;
    };
    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === req.params.id);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }
    if (!mediaId?.trim()) {
      res.status(400).json({ error: 'mediaId from Central Media Registry is required.' });
      return;
    }
    const adminActor = getAuthenticatedAdmin(req);
    const attachment: DealVideoAttachment = {
      id: `dvid_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      dealId: deal.id,
      mediaId: mediaId.trim(),
      presentationRole: presentationRole || 'pitch',
      notes: String(notes || '').slice(0, 400),
      addedBy: adminActor || String(addedBy || 'Deal Room Admin').slice(0, 80),
      createdAt: new Date().toISOString()
    };
    state.videoAttachments.unshift(attachment);
    appendAudit(state, {
      dealId: deal.id,
      actorId: adminActor || 'admin',
      actorName: attachment.addedBy,
      actorRole: 'admin',
      actionType: 'video_presentation_linked',
      details: `Attached media "${attachment.mediaId}" (${attachment.presentationRole}) to ${deal.dealCode}.`
    });
    saveState(state);
    res.status(201).json({ success: true, attachment, state: buildPayload(state) });
  });

  app.delete('/api/deal-room/deals/:id/videos/:attachmentId', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const before = state.videoAttachments.length;
    state.videoAttachments = state.videoAttachments.filter(
      (v) => !(v.id === req.params.attachmentId && v.dealId === req.params.id)
    );
    if (state.videoAttachments.length === before) {
      res.status(404).json({ error: 'Video attachment not found.' });
      return;
    }
    saveState(state);
    res.status(200).json({ success: true, state: buildPayload(state) });
  });

  // Communications & Outreach Logs (Admin RBAC)
  app.post('/api/deal-room/deals/:id/communications', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<DealCommunicationRecord>;
    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === req.params.id);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }
    if (!body.body?.trim()) {
      res.status(400).json({ error: 'Communication content is required.' });
      return;
    }

    const adminActor = getAuthenticatedAdmin(req);
    const commType = body.commType || 'note';
    const record: DealCommunicationRecord = {
      id: `comm_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      dealId: deal.id,
      organizationId: deal.organizationId,
      commType,
      subject: String(body.subject || `${deal.dealCode} Update`).trim().slice(0, 180),
      body: body.body.trim().slice(0, 4000),
      recipientEmail: body.recipientEmail?.trim(),
      senderName: adminActor || String(body.senderName || 'Deal Room Member').slice(0, 80),
      deliveryStatus:
        commType === 'note' || commType === 'meeting' || commType === 'follow_up_reminder'
          ? 'internal'
          : commType === 'received_reply'
          ? 'received'
          : 'pending_approval',
      followUpDate: body.followUpDate || undefined,
      meetingAt: body.meetingAt || undefined,
      createdAt: new Date().toISOString()
    };

    state.communications.unshift(record);
    appendAudit(state, {
      dealId: deal.id,
      actorId: adminActor || 'member',
      actorName: record.senderName,
      actorRole: adminActor ? 'admin' : 'member',
      actionType: 'communication_logged',
      details: `Logged ${record.commType}: "${record.subject}" (${record.deliveryStatus}).`
    });
    saveState(state);
    res.status(201).json({ success: true, communication: record, state: buildPayload(state) });
  });

  // Approval-gated External Outreach Dispatch
  app.post('/api/deal-room/communications/:commId/dispatch', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const comm = state.communications.find((c) => c.id === req.params.commId);
    if (!comm) {
      res.status(404).json({ error: 'Communication record not found.' });
      return;
    }
    const adminActor = (req as Request & { adminActor?: string }).adminActor || 'Executive Admin';
    const now = new Date().toISOString();
    comm.deliveryStatus = 'dispatched';
    comm.approvedBy = adminActor;
    comm.approvedAt = now;

    appendAudit(state, {
      dealId: comm.dealId,
      actorId: adminActor,
      actorName: adminActor,
      actorRole: 'admin',
      actionType: 'outreach_approved_dispatched',
      details: `Approved and marked outreach "${comm.subject}" ready/dispatched to ${comm.recipientEmail || 'partner contact'}.`
    });
    saveState(state);
    res.status(200).json({ success: true, communication: comm, state: buildPayload(state) });
  });

  // Request Executive Approval
  app.post('/api/deal-room/approvals/request', requireAdminAuth, (req: Request, res: Response) => {
    const { dealId, requestType, requestedTargetStage, title, summary, requestedBy } = req.body as {
      dealId?: string;
      requestType?: DealApprovalRequest['requestType'];
      requestedTargetStage?: ExecutiveDealStage;
      title?: string;
      summary?: string;
      requestedBy?: string;
    };
    const state = loadOrInitState();
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal) {
      res.status(404).json({ error: 'Deal not found.' });
      return;
    }

    const reqRecord: DealApprovalRequest = {
      id: `apr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      dealId: deal.id,
      dealTitle: deal.title,
      requestType: requestType || 'stage_advancement',
      requestedTargetStage: requestedTargetStage || 'approved',
      title: String(title || `Approval Request for ${deal.dealCode}`).trim().slice(0, 160),
      summary: String(summary || deal.summary || 'Ready for executive review.').slice(0, 1000),
      requestedBy: String(requestedBy || deal.ownerName || 'Deal Room Member').slice(0, 80),
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    deal.stage = 'awaiting_approval';
    deal.approvalStatus = 'pending';
    deal.updatedAt = new Date().toISOString();
    state.approvals.unshift(reqRecord);

    appendAudit(state, {
      dealId: deal.id,
      actorId: 'member',
      actorName: reqRecord.requestedBy,
      actorRole: 'member',
      actionType: 'approval_requested',
      details: `Submitted ${deal.dealCode} for executive approval: "${reqRecord.title}".`
    });
    saveState(state);
    res.status(201).json({ success: true, approval: reqRecord, state: buildPayload(state) });
  });

  // Executive Approval Decision Centre (RBAC Protected)
  app.post('/api/deal-room/approvals/:id/decide', requireAdminAuth, (req: Request, res: Response) => {
    const { decision, rationale, verifiedDealValueUsd } = req.body as {
      decision?: ExecutiveApprovalDecision;
      rationale?: string;
      verifiedDealValueUsd?: number;
    };
    if (!decision || !['approve', 'reject', 'request_changes', 'hold'].includes(decision)) {
      res.status(400).json({ error: 'Valid decision (approve, reject, request_changes, hold) is required.' });
      return;
    }

    const state = loadOrInitState();
    const approval = state.approvals.find((a) => a.id === req.params.id);
    if (!approval) {
      res.status(404).json({ error: 'Approval request not found.' });
      return;
    }
    const deal = state.deals.find((d) => d.id === approval.dealId);
    const adminActor = (req as Request & { adminActor?: string }).adminActor || 'BAA Executive';
    const now = new Date().toISOString();

    const mappedStatus =
      decision === 'approve'
        ? 'approved'
        : decision === 'reject'
        ? 'rejected'
        : decision === 'request_changes'
        ? 'changes_requested'
        : 'held';

    approval.status = mappedStatus;
    approval.decidedBy = adminActor;
    approval.decisionRationale = String(rationale || '').trim();
    approval.decidedAt = now;

    if (deal) {
      deal.approvalStatus = mappedStatus;
      if (decision === 'approve') {
        deal.stage = approval.requestedTargetStage || 'approved';
        if (typeof verifiedDealValueUsd === 'number' && verifiedDealValueUsd >= 0) {
          deal.verifiedDealValueUsd = verifiedDealValueUsd;
        }
      } else if (decision === 'reject') {
        deal.stage = 'declined_archived';
      } else if (decision === 'request_changes') {
        deal.stage = 'negotiation';
      }
      deal.updatedAt = now;
    }

    appendAudit(state, {
      dealId: approval.dealId,
      actorId: adminActor,
      actorName: adminActor,
      actorRole: 'admin',
      actionType: `approval_${decision}`,
      details: `Decision "${mappedStatus.toUpperCase()}" on "${approval.title}" by ${adminActor}.${approval.decisionRationale ? ` Rationale: ${approval.decisionRationale}` : ''}`
    });
    saveState(state);

    res.status(200).json({ success: true, approval, deal, state: buildPayload(state) });
  });

  // Contextual Deal Room AI Assistant (Verified Facts vs AI Recommendations)
  app.post('/api/deal-room/ai/assist', requireAdminAuth, async (req: Request, res: Response) => {
    const { prompt, dealId, mode } = req.body as {
      prompt?: string;
      dealId?: string;
      mode?: 'summarize' | 'draft_outreach' | 'risk_check' | 'compare' | 'general';
    };

    const state = loadOrInitState();
    if (!state.settings.enableAiAssistant) {
      res.status(403).json({ error: 'Deal Room AI Assistant is disabled in Settings.' });
      return;
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({
        configured: false,
        error: 'GEMINI_API_KEY is not configured in server environment. Configure GEMINI_API_KEY to enable the Deal Room AI Assistant.'
      });
      return;
    }

    const userPrompt = String(prompt || '').trim();
    if (!userPrompt) {
      res.status(400).json({ error: 'Assistant prompt is required.' });
      return;
    }

    // Refuse autonomous approvals / commitments / payments upfront cleanly
    if (/\b(approve deal|transfer funds|send money|wire money|sign contract autonomously)\b/i.test(userPrompt)) {
      res.status(200).json({
        configured: true,
        refusedAutonomousAction: true,
        verifiedFacts: ['Governance policy requires explicit human executive authorization for approvals, commitments, and disbursements.'],
        aiRecommendations: ['Use the Approvals tab or External Outreach approval gate for signed executive decisions.'],
        risksAndGaps: [],
        replyText:
          'I cannot autonomously approve deals, transfer funds, or commit Billionaires AI Academy to contracts. Please use the Executive Approval & Decision Centre.'
      });
      return;
    }

    const focusDeal = dealId ? state.deals.find((d) => d.id === dealId) : undefined;
    const focusDocs = focusDeal ? state.documents.filter((d) => d.dealId === focusDeal.id) : [];
    const focusComms = focusDeal ? state.communications.filter((c) => c.dealId === focusDeal.id) : [];

    const contextSnapshot = focusDeal
      ? {
          deal: focusDeal,
          documents: focusDocs.map((d) => ({ title: d.title, category: d.category, version: d.version })),
          communicationsCount: focusComms.length,
          recentComms: focusComms.slice(0, 5).map((c) => ({ type: c.commType, subject: c.subject, status: c.deliveryStatus }))
        }
      : {
          pipelineCount: state.deals.length,
          dealsSummary: state.deals.slice(0, 15).map((d) => ({
            code: d.dealCode,
            title: d.title,
            stage: d.stage,
            estUsd: d.estimatedPipelineValueUsd,
            verifiedUsd: d.verifiedDealValueUsd,
            deadline: d.submissionDeadline || d.nextActionDeadline
          }))
        };

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are the BAA Executive Deal Room AI Assistant.
STRICT RULES:
1. NEVER invent deal numbers, revenue, contacts, or facts not present in the Context JSON.
2. Strictly separate VERIFIED FACTS from AI RECOMMENDATIONS.
3. Never perform approvals, disbursements, or contractual commitments.
4. Return strict JSON matching:
{
  "verifiedFacts": string[],
  "aiRecommendations": string[],
  "risksAndGaps": string[],
  "draftOutput": string,
  "replyText": string
}

Mode: ${mode || 'general'}
Context JSON: ${JSON.stringify(contextSnapshot)}
User Request: "${userPrompt}"`,
        config: { responseMimeType: 'application/json' }
      });

      const parsed = JSON.parse(response.text || '{}') as {
        verifiedFacts?: string[];
        aiRecommendations?: string[];
        risksAndGaps?: string[];
        draftOutput?: string;
        replyText?: string;
      };

      res.status(200).json({
        configured: true,
        verifiedFacts: Array.isArray(parsed.verifiedFacts) ? parsed.verifiedFacts : [],
        aiRecommendations: Array.isArray(parsed.aiRecommendations) ? parsed.aiRecommendations : [],
        risksAndGaps: Array.isArray(parsed.risksAndGaps) ? parsed.risksAndGaps : [],
        draftOutput: typeof parsed.draftOutput === 'string' ? parsed.draftOutput : '',
        replyText: typeof parsed.replyText === 'string' ? parsed.replyText : 'Analysis complete.'
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Deal Room AI Assistant encountered an error.'
      });
    }
  });

  // Admin Settings Update
  app.put('/api/deal-room/settings', requireAdminAuth, (req: Request, res: Response) => {
    const state = loadOrInitState();
    const adminActor = (req as Request & { adminActor?: string }).adminActor || 'Admin';
    const body = req.body as Partial<DealRoomSettings>;
    state.settings = {
      ...state.settings,
      requireAdminForApproval:
        typeof body.requireAdminForApproval === 'boolean'
          ? body.requireAdminForApproval
          : state.settings.requireAdminForApproval,
      requireAdminForExternalDispatch:
        typeof body.requireAdminForExternalDispatch === 'boolean'
          ? body.requireAdminForExternalDispatch
          : state.settings.requireAdminForExternalDispatch,
      defaultCurrency: body.defaultCurrency || state.settings.defaultCurrency,
      deadlineWarningDays:
        typeof body.deadlineWarningDays === 'number'
          ? Math.max(1, Math.min(90, body.deadlineWarningDays))
          : state.settings.deadlineWarningDays,
      enableAiAssistant:
        typeof body.enableAiAssistant === 'boolean'
          ? body.enableAiAssistant
          : state.settings.enableAiAssistant,
      updatedBy: adminActor,
      updatedAt: new Date().toISOString()
    };
    appendAudit(state, {
      actorId: adminActor,
      actorName: adminActor,
      actorRole: 'admin',
      actionType: 'settings_updated',
      details: 'Updated Deal Room governance settings.'
    });
    saveState(state);
    res.status(200).json({ success: true, settings: state.settings, state: buildPayload(state) });
  });
}
