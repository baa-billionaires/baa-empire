import type { Express, NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  getSessionSecret,
  isGeminiConfigured,
  requireAdminAuth,
  verifyAdminToken
} from './adminAuthHelper';
import type {
  ApplicationStatus,
  BudgetLineRecord,
  ChildAgeBand,
  CoordinatorMember,
  CoordinatorRole,
  DeliveryMode,
  FlagshipProgrammeId,
  FundingStage,
  InstitutionalPartnerRecord,
  IssuedCredential,
  LabSubmission,
  NyaieAuditLog,
  NyaieComputedMetrics,
  ProgrammeApplication,
  ProjectSubmissionRecord,
  ProtectedChildEnrollment,
  SafeguardingIncidentReport,
  ScholarshipApplication,
  ScholarshipPool,
  StudentProjectRecord,
  TalentCandidateApplication,
  TalentOpportunity,
  TrainingCohort
} from '../types/nyaie';
import {
  AI_PROGRAMME_AGENTS,
  ENGINEERING_LABS,
  FLAGSHIP_PROGRAMMES,
  PROGRAMME_TRACKS
} from '../types/nyaie';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');

const getCoordTokenSecret = () => getSessionSecret('nyaie-coord');

interface StoredNyaieAdultState {
  applications: ProgrammeApplication[];
  cohorts: TrainingCohort[];
  labSubmissions: LabSubmission[];
  projects: StudentProjectRecord[];
  projectSubmissions: ProjectSubmissionRecord[];
  credentials: IssuedCredential[];
  partners: InstitutionalPartnerRecord[];
  scholarships: ScholarshipPool[];
  scholarshipApplications: ScholarshipApplication[];
  budgets: BudgetLineRecord[];
  opportunities: TalentOpportunity[];
  talentApplications: TalentCandidateApplication[];
  coordinators: CoordinatorMember[];
  auditLogs: NyaieAuditLog[];
  updatedAt: string;
}

interface StoredProtectedChildrenState {
  children: ProtectedChildEnrollment[];
  safeLabCreations: LabSubmission[];
  safeguardingIncidents: SafeguardingIncidentReport[];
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

function getAdultStatePath(): string {
  return path.join(resolveDataDir(), 'nyaie_state.json');
}

function getProtectedChildrenStatePath(): string {
  return path.join(resolveDataDir(), 'nyaie_children_protected.json');
}

function loadAdultState(): StoredNyaieAdultState {
  const filePath = getAdultStatePath();
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<StoredNyaieAdultState>;
      return {
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        cohorts: Array.isArray(parsed.cohorts) ? parsed.cohorts : [],
        labSubmissions: Array.isArray(parsed.labSubmissions) ? parsed.labSubmissions : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        projectSubmissions: Array.isArray(parsed.projectSubmissions) ? parsed.projectSubmissions : [],
        credentials: Array.isArray(parsed.credentials) ? parsed.credentials : [],
        partners: Array.isArray(parsed.partners) ? parsed.partners : [],
        scholarships: Array.isArray(parsed.scholarships) ? parsed.scholarships : [],
        scholarshipApplications: Array.isArray(parsed.scholarshipApplications) ? parsed.scholarshipApplications : [],
        budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
        opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities : [],
        talentApplications: Array.isArray(parsed.talentApplications) ? parsed.talentApplications : [],
        coordinators: Array.isArray(parsed.coordinators) ? parsed.coordinators : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
      };
    } catch {
      // fall through to clean zero state
    }
  }
  const clean: StoredNyaieAdultState = {
    applications: [],
    cohorts: [],
    labSubmissions: [],
    projects: [],
    projectSubmissions: [],
    credentials: [],
    partners: [],
    scholarships: [],
    scholarshipApplications: [],
    budgets: [],
    opportunities: [],
    talentApplications: [],
    coordinators: [],
    auditLogs: [],
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(filePath, JSON.stringify(clean, null, 2), 'utf-8');
  return clean;
}

function saveAdultState(state: StoredNyaieAdultState): void {
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(getAdultStatePath(), JSON.stringify(state, null, 2), 'utf-8');
}

function loadChildrenState(): StoredProtectedChildrenState {
  const filePath = getProtectedChildrenStatePath();
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<StoredProtectedChildrenState>;
      return {
        children: Array.isArray(parsed.children) ? parsed.children : [],
        safeLabCreations: Array.isArray(parsed.safeLabCreations) ? parsed.safeLabCreations : [],
        safeguardingIncidents: Array.isArray(parsed.safeguardingIncidents) ? parsed.safeguardingIncidents : [],
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
      };
    } catch {
      // rebuild clean isolated minor store
    }
  }
  const clean: StoredProtectedChildrenState = {
    children: [],
    safeLabCreations: [],
    safeguardingIncidents: [],
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(filePath, JSON.stringify(clean, null, 2), 'utf-8');
  return clean;
}

function saveChildrenState(state: StoredProtectedChildrenState): void {
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(getProtectedChildrenStatePath(), JSON.stringify(state, null, 2), 'utf-8');
}

function cleanText(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function appendAudit(
  state: StoredNyaieAdultState,
  actor: string,
  actorRole: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): void {
  state.auditLogs.unshift({
    id: `aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    actor,
    actorRole,
    action,
    targetType,
    targetId,
    details,
    createdAt: new Date().toISOString()
  });
  if (state.auditLogs.length > 250) {
    state.auditLogs = state.auditLogs.slice(0, 250);
  }
}

function signCoordinatorToken(coord: CoordinatorMember): string {
  const payload = {
    sub: coord.email,
    name: coord.fullName,
    role: coord.roleTitle,
    scope: coord.scopeRegion,
    coordId: coord.id,
    exp: Date.now() + 1000 * 60 * 60 * 12
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getCoordTokenSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyCoordinatorToken(token: string): {
  sub: string;
  name: string;
  role: CoordinatorRole;
  scope: string;
  coordId: string;
} | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getCoordTokenSecret())
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      sub: string;
      name: string;
      role: CoordinatorRole;
      scope: string;
      coordId: string;
      exp: number;
    };
    if (!decoded || decoded.exp <= Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

interface AuthActorRequest extends Request {
  governanceActor?: { name: string; role: string; isAdmin: boolean };
}

function requireGovernanceAuth(req: AuthActorRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Governance authorization (Admin or Invited Coordinator token) required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const admin = verifyAdminToken(token);
  if (admin) {
    req.governanceActor = { name: admin.sub, role: 'super_admin', isAdmin: true };
    next();
    return;
  }
  const coord = verifyCoordinatorToken(token);
  if (coord) {
    const state = loadAdultState();
    const record = state.coordinators.find((c) => c.id === coord.coordId && c.status === 'active');
    if (record) {
      req.governanceActor = { name: record.fullName || record.email, role: record.roleTitle, isAdmin: false };
      next();
      return;
    }
  }
  res.status(401).json({ error: 'Session expired or invalid governance authorization token.' });
}

function hasGovernanceOrApplicantAccess(req: Request, adult: StoredNyaieAdultState): boolean {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (verifyAdminToken(token)) return true;
    const coord = verifyCoordinatorToken(token);
    if (coord && adult.coordinators.some((c) => c.id === coord.coordId && c.status === 'active')) {
      return true;
    }
  }
  const trackingCode = cleanText(req.body?.trackingCode, 60).toUpperCase();
  const applicantEmail = cleanText(req.body?.applicantEmail, 160).toLowerCase();
  if (trackingCode && applicantEmail) {
    return adult.applications.some(
      (a) =>
        a.trackingCode.toUpperCase() === trackingCode &&
        a.email.toLowerCase() === applicantEmail &&
        a.status !== 'declined'
    );
  }
  return false;
}

function computeMetrics(
  adult: StoredNyaieAdultState,
  children: StoredProtectedChildrenState
): NyaieComputedMetrics {
  const pendingStatuses: ApplicationStatus[] = ['submitted', 'under_review', 'assessment_required', 'waitlisted'];
  const sumStage = (stage: FundingStage) => {
    const budgetAmt = adult.budgets
      .filter((b) => b.fundingStage === stage && b.approvalStatus !== 'declined')
      .reduce((acc, b) => acc + Number(b.amountUsd || 0), 0);
    const scholAmt = adult.scholarships
      .filter((s) => s.fundingStage === stage)
      .reduce((acc, s) => acc + Number(s.amountUsd || 0), 0);
    return budgetAmt + scholAmt;
  };

  const activeProjectsCount = adult.projects.filter((p) => p.verifiedStatus === 'approved').length;
  const pendingProjectsCount = adult.projects.filter((p) => p.verifiedStatus === 'pending_review').length;
  const approvedProjectIds = new Set(
    adult.projects.filter((p) => p.verifiedStatus === 'approved').map((p) => p.id)
  );
  const innovationMilestonesCount = adult.projectSubmissions.filter(
    (s) => s.verifiedStatus === 'approved' && approvedProjectIds.has(s.projectId)
  ).length;

  return {
    nyaieTargetCount: 50000,
    totalApplications: adult.applications.length,
    pendingApplications: adult.applications.filter((a) => pendingStatuses.includes(a.status)).length,
    approvedApplications: adult.applications.filter((a) => a.status === 'approved' || a.status === 'enrolled').length,
    enrolledLearners: adult.applications.filter((a) => a.status === 'enrolled').length,
    activeCohorts: adult.cohorts.filter((c) => c.status === 'enrolling' || c.status === 'active').length,
    verifiedProjectsCount: activeProjectsCount,
    activeProjectsCount,
    pendingProjectsCount,
    totalProjectsCount: adult.projects.length,
    innovationMilestonesCount,
    totalProjectSubmissionsCount: adult.projectSubmissions.length,
    issuedCredentialsCount: adult.credentials.length,
    confirmedPartnersCount: adult.partners.filter((p) => p.status === 'confirmed').length,
    proposedPartnersCount: adult.partners.filter((p) => p.status !== 'confirmed' && p.status !== 'declined').length,
    proposedFundingUsd: sumStage('proposed'),
    pledgedFundingUsd: sumStage('pledged'),
    confirmedFundingUsd: sumStage('confirmed'),
    receivedFundingUsd: sumStage('received'),
    labSubmissionsCount: adult.labSubmissions.length,
    protectedChildrenEnrolledCount: children.children.length
  };
}

function getAgeBandForAge(age: number): ChildAgeBand {
  if (age <= 8) return '6-8';
  if (age <= 11) return '9-11';
  if (age <= 14) return '12-14';
  return '15-17';
}

export function registerNyaieRoutes(app: Express): void {
  // 1. Public Read State (strictly zero PII leakage & zero child profiles exposed publicly)
  app.get('/api/nyaie/state', (_req: Request, res: Response) => {
    const adult = loadAdultState();
    const children = loadChildrenState();
    const metrics = computeMetrics(adult, children);
    const projectMap = new Map(adult.projects.map((p) => [p.id, p]));

    res.status(200).json({
      success: true,
      metrics,
      cohorts: adult.cohorts,
      showcaseProjects: adult.projects.filter((p) => p.verifiedStatus === 'approved'),
      publicProjectOptions: adult.projects.map((p) => ({
        id: p.id,
        title: p.title,
        programmeId: p.programmeId,
        verifiedStatus: p.verifiedStatus
      })),
      recentProjectMilestones: adult.projectSubmissions
        .filter((s) => {
          const parent = projectMap.get(s.projectId);
          return s.verifiedStatus === 'approved' && parent?.verifiedStatus === 'approved';
        })
        .slice(0, 12)
        .map((s) => {
          const parent = projectMap.get(s.projectId);
          return {
            id: s.id,
            projectId: s.projectId,
            projectTitle: parent?.title || 'Student Project',
            programmeId: parent?.programmeId || 'nyaie',
            versionTag: s.versionTag,
            summary: s.summary,
            verifiedStatus: s.verifiedStatus,
            submittedAt: s.submittedAt
          };
        }),
      pendingShowcaseCount: adult.projects.filter((p) => p.verifiedStatus === 'pending_review').length,
      scholarships: adult.scholarships,
      opportunities: adult.opportunities.filter((o) => o.status === 'open'),
      publicPartners: adult.partners
        .filter((p) => p.status === 'confirmed')
        .map((p) => ({
          id: p.id,
          organizationName: p.organizationName,
          partnerType: p.partnerType,
          country: p.country,
          scopeSummary: p.scopeSummary,
          seatsSponsored: p.seatsSponsored,
          status: p.status
        })),
      recentPublicLabArtifacts: adult.labSubmissions.slice(0, 12).map((s) => ({
        id: s.id,
        labId: s.labId,
        programmeId: s.programmeId,
        authorName: s.authorName,
        title: s.title,
        status: s.status,
        createdAt: s.createdAt
      })),
      programmes: FLAGSHIP_PROGRAMMES,
      updatedAt: adult.updatedAt
    });
  });

  // 2. Adult/Youth (18+) Programme Application Submission
  app.post('/api/nyaie/applications', (req: Request, res: Response) => {
    const programmeId = cleanText(req.body?.programmeId, 40) as FlagshipProgrammeId;
    const trackId = cleanText(req.body?.trackId, 40);
    const fullName = cleanText(req.body?.fullName, 140);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const phone = cleanText(req.body?.phone, 40);
    const country = cleanText(req.body?.country, 80);
    const stateOrRegion = cleanText(req.body?.stateOrRegion, 100);
    const age = Number(req.body?.age);
    const educationLevel = cleanText(req.body?.educationLevel, 80) || 'Secondary / Tertiary';
    const preferredMode = (cleanText(req.body?.preferredMode, 30) || 'online') as DeliveryMode;
    const timezone = cleanText(req.body?.timezone, 60) || 'Africa/Lagos';
    const motivation = cleanText(req.body?.motivation, 1200);

    if (programmeId === 'children-ai' || (Number.isFinite(age) && age < 18)) {
      return res.status(400).json({
        error:
          'Learners under 18 or applying to Children AI Discovery must register through the Parent/Guardian Consent Portal (/api/nyaie/children/register).',
        requiresGuardianConsent: true
      });
    }

    if (!['nyaie', 'africa-youth-ai', 'intl-youth-ai'].includes(programmeId)) {
      return res.status(400).json({ error: 'Valid adult youth programmeId required.' });
    }
    if (!fullName || !isValidEmail(email) || !country || !motivation || !Number.isFinite(age) || age < 18 || age > 95) {
      return res.status(400).json({ error: 'Valid full name, email, country, age (18+), and statement of motivation are required.' });
    }

    const adult = loadAdultState();
    const trackingCode = `NYAIE-APP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    const application: ProgrammeApplication = {
      id: `app-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      trackingCode,
      programmeId,
      trackId: trackId || `${programmeId === 'nyaie' ? 'nyaie-a' : programmeId === 'africa-youth-ai' ? 'africa-a' : 'intl-a'}`,
      fullName,
      email,
      phone,
      country,
      stateOrRegion: stateOrRegion || 'General',
      age,
      educationLevel,
      preferredMode: ['online', 'live_virtual', 'physical_centre', 'hybrid'].includes(preferredMode) ? preferredMode : 'online',
      timezone,
      motivation,
      status: 'submitted',
      createdAt: now,
      updatedAt: now
    };

    adult.applications.unshift(application);
    appendAudit(adult, fullName, 'applicant', 'application_submitted', 'application', application.id, `${programmeId} · ${trackingCode}`);
    saveAdultState(adult);

    return res.status(201).json({
      success: true,
      message: `Application received (${trackingCode}). Use your tracking code to follow admissions review.`,
      application: {
        id: application.id,
        trackingCode: application.trackingCode,
        programmeId: application.programmeId,
        trackId: application.trackId,
        status: application.status,
        createdAt: application.createdAt
      }
    });
  });

  // 3. Public Application Status Tracker (requires exact tracking code; minimal status only)
  app.get('/api/nyaie/applications/track/:query', (req: Request, res: Response) => {
    const q = cleanText(req.params.query, 160).toLowerCase();
    if (!q) {
      return res.status(400).json({ error: 'Application tracking code is required.' });
    }
    const adult = loadAdultState();
    const matches = adult.applications.filter(
      (a) => a.trackingCode.toLowerCase() === q
    );
    if (matches.length === 0) {
      return res.status(404).json({ error: 'No matching application found for that tracking code.' });
    }
    return res.status(200).json({
      success: true,
      records: matches.map((m) => ({
        id: m.id,
        trackingCode: m.trackingCode,
        programmeId: m.programmeId,
        trackId: m.trackId,
        country: m.country,
        stateOrRegion: m.stateOrRegion,
        status: m.status,
        assignedCohortId: m.assignedCohortId,
        updatedAt: m.updatedAt
      }))
    });
  });

  // 4. PROTECTED CHILDREN'S DISCOVERY REGISTRATION (STRICT GUARDIAN CONSENT & ISOLATED STORAGE)
  app.post('/api/nyaie/children/register', (req: Request, res: Response) => {
    const guardianFullName = cleanText(req.body?.guardianFullName, 140);
    const guardianEmail = cleanText(req.body?.guardianEmail, 160).toLowerCase();
    const guardianPhone = cleanText(req.body?.guardianPhone, 40);
    const guardianRelationship = cleanText(req.body?.guardianRelationship, 60) || 'Parent / Legal Guardian';
    const childFirstName = cleanText(req.body?.childFirstName, 80);
    const age = Number(req.body?.age);
    const country = cleanText(req.body?.country, 80);
    const preferredLanguage = cleanText(req.body?.preferredLanguage, 40) || 'English';

    const consentDataSafety = req.body?.consentDataSafety === true;
    const consentSupervisedSandbox = req.body?.consentSupervisedSandbox === true;
    const consentNoFinancialSpeculation = req.body?.consentNoFinancialSpeculation === true;
    const consentGuardianAuthority = req.body?.consentGuardianAuthority === true;

    if (!consentDataSafety || !consentSupervisedSandbox || !consentNoFinancialSpeculation || !consentGuardianAuthority) {
      return res.status(400).json({
        error: 'All four verifiable parent/guardian safety and non-commercial consent confirmations are mandatory.'
      });
    }

    if (!guardianFullName || !isValidEmail(guardianEmail) || !guardianPhone || !childFirstName || !country || !Number.isFinite(age) || age < 6 || age > 17) {
      return res.status(400).json({
        error: 'Valid guardian details, child first name, country, and child age (6–17) are required.'
      });
    }

    const childrenState = loadChildrenState();
    const guardianAccessCode = `BAA-GRD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();

    const childRecord: ProtectedChildEnrollment = {
      id: `ch-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      guardianAccessCode,
      guardianFullName,
      guardianRelationship,
      childFirstName,
      age,
      ageBand: getAgeBandForAge(age),
      country,
      preferredLanguage,
      consentVerifiedAt: now,
      publicProfileEnabled: false,
      messagingEnabled: false,
      financialFeaturesDisabled: true,
      learningPaused: false,
      guardianReviewRequired: true,
      completedSafeActivities: 0,
      createdAt: now
    };

    childrenState.children.unshift(childRecord);
    saveChildrenState(childrenState);

    return res.status(201).json({
      success: true,
      message: `Protected learner enrolled under guardian oversight. Save your Guardian Access Code: ${guardianAccessCode}`,
      guardianAccessCode,
      child: childRecord
    });
  });

  // 5. Guardian Portal Lookup (via Guardian Access Code)
  app.get('/api/nyaie/children/guardian/:accessCode', (req: Request, res: Response) => {
    const code = cleanText(req.params.accessCode, 40).toUpperCase();
    if (!code) {
      return res.status(400).json({ error: 'Guardian access code is required.' });
    }
    const childrenState = loadChildrenState();
    const matched = childrenState.children.filter((c) => c.guardianAccessCode.toUpperCase() === code);
    if (matched.length === 0) {
      return res.status(404).json({ error: 'No guardian protection record found for that access code.' });
    }
    const childIds = new Set(matched.map((m) => m.id));
    return res.status(200).json({
      success: true,
      children: matched,
      safeLabCreations: childrenState.safeLabCreations.filter((l) => l.isChildSafeSandbox && childIds.has(l.authorName)),
      safeguardingIncidents: childrenState.safeguardingIncidents.filter((i) => i.childId && childIds.has(i.childId))
    });
  });

  // 6. Guardian Safety Control Toggle (Guardian Access Code OR Admin/Safeguarding Officer)
  app.patch('/api/nyaie/children/:childId/safety', (req: AuthActorRequest, res: Response) => {
    const childId = cleanText(req.params.childId, 80);
    const guardianAccessCode = cleanText(req.body?.guardianAccessCode, 40).toUpperCase();
    const authHeader = req.headers.authorization || '';
    const admin = authHeader.startsWith('Bearer ') ? verifyAdminToken(authHeader.slice(7).trim()) : null;

    const childrenState = loadChildrenState();
    const idx = childrenState.children.findIndex((c) => c.id === childId);
    if (idx === -1) {
      return res.status(404).json({ error: 'Protected learner record not found.' });
    }

    const record = childrenState.children[idx];
    if (!admin && record.guardianAccessCode.toUpperCase() !== guardianAccessCode) {
      return res.status(401).json({ error: 'Verified Guardian Access Code or Safeguarding Admin authorization required.' });
    }

    if (typeof req.body?.learningPaused === 'boolean') {
      record.learningPaused = req.body.learningPaused;
    }
    if (typeof req.body?.guardianReviewRequired === 'boolean') {
      record.guardianReviewRequired = req.body.guardianReviewRequired;
    }
    // Invariant safety locks (never mutable)
    record.publicProfileEnabled = false;
    record.messagingEnabled = false;
    record.financialFeaturesDisabled = true;

    saveChildrenState(childrenState);
    return res.status(200).json({
      success: true,
      child: record
    });
  });

  // 7. Safeguarding Escalation Report
  app.post('/api/nyaie/children/safeguarding-report', (req: Request, res: Response) => {
    const childId = cleanText(req.body?.childId, 80) || undefined;
    const reportedBy = cleanText(req.body?.reportedBy, 120) || 'Guardian / Educator';
    const category = cleanText(req.body?.category, 80) || 'Content Moderation';
    const description = cleanText(req.body?.description, 1000);
    const severity = (['low', 'medium', 'high', 'critical'].includes(cleanText(req.body?.severity, 20))
      ? cleanText(req.body?.severity, 20)
      : 'high') as SafeguardingIncidentReport['severity'];

    if (!description) {
      return res.status(400).json({ error: 'Incident description is required.' });
    }

    const childrenState = loadChildrenState();
    const report: SafeguardingIncidentReport = {
      id: `saf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      childId,
      reportedBy,
      category,
      description,
      severity,
      status: 'escalated',
      createdAt: new Date().toISOString()
    };
    childrenState.safeguardingIncidents.unshift(report);
    saveChildrenState(childrenState);

    return res.status(201).json({
      success: true,
      message: 'Safeguarding escalation logged for Safeguarding Officer review.',
      report
    });
  });

  // 8. Admin/Safeguarding Protected Children Overview
  app.get('/api/nyaie/admin/children', requireGovernanceAuth, (_req: Request, res: Response) => {
    const childrenState = loadChildrenState();
    res.status(200).json({
      success: true,
      children: childrenState.children,
      safeguardingIncidents: childrenState.safeguardingIncidents,
      safeCreationsCount: childrenState.safeLabCreations.length
    });
  });

  // 9. Governance Invitation Management (Admin Only to Invite, Invite Token to Accept)
  app.post('/api/nyaie/admin/coordinators/invite', requireAdminAuth, (req: Request, res: Response) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const fullName = cleanText(req.body?.fullName, 120);
    const roleTitle = cleanText(req.body?.roleTitle, 50) as CoordinatorRole;
    const scopeRegion = cleanText(req.body?.scopeRegion, 120) || 'National';

    const allowedRoles: CoordinatorRole[] = [
      'national_director',
      'program_coordinator',
      'state_coordinator',
      'regional_coordinator',
      'instructor',
      'mentor',
      'safeguarding_officer'
    ];
    if (!isValidEmail(email) || !allowedRoles.includes(roleTitle)) {
      return res.status(400).json({ error: 'Valid invitee email and authorized coordinator roleTitle are required.' });
    }

    const adult = loadAdultState();
    const inviteCode = `BAA-INV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const actor = (req as Request & { adminActor?: string }).adminActor || 'Admin';

    const member: CoordinatorMember = {
      id: `coord-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      inviteCode,
      fullName: fullName || email,
      email,
      roleTitle,
      scopeRegion,
      status: 'invited',
      invitedBy: actor,
      createdAt: new Date().toISOString()
    };

    adult.coordinators.unshift(member);
    appendAudit(adult, actor, 'super_admin', 'coordinator_invited', 'coordinator', member.id, `${email} as ${roleTitle} (${scopeRegion})`);
    saveAdultState(adult);

    return res.status(201).json({
      success: true,
      coordinator: member
    });
  });

  app.post('/api/nyaie/coordinators/accept-invite', (req: Request, res: Response) => {
    const inviteCode = cleanText(req.body?.inviteCode, 50).toUpperCase();
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const fullName = cleanText(req.body?.fullName, 120);

    if (!inviteCode || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Valid inviteCode and invited email are required.' });
    }

    const adult = loadAdultState();
    const idx = adult.coordinators.findIndex(
      (c) => c.inviteCode.toUpperCase() === inviteCode && c.email.toLowerCase() === email && c.status !== 'revoked'
    );
    if (idx === -1) {
      return res.status(403).json({ error: 'Invitation not found, email mismatch, or invitation revoked.' });
    }

    const member = adult.coordinators[idx];
    if (fullName) member.fullName = fullName;
    member.status = 'active';
    member.acceptedAt = member.acceptedAt || new Date().toISOString();

    const coordinatorToken = signCoordinatorToken(member);
    appendAudit(adult, member.fullName, member.roleTitle, 'coordinator_accepted', 'coordinator', member.id, `${member.roleTitle} (${member.scopeRegion})`);
    saveAdultState(adult);

    return res.status(200).json({
      success: true,
      coordinatorToken,
      coordinator: member
    });
  });

  // 10. Governance Command Overview (Admin or Active Invited Coordinator)
  app.get('/api/nyaie/coordinator/overview', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const adult = loadAdultState();
    const children = loadChildrenState();
    const metrics = computeMetrics(adult, children);

    res.status(200).json({
      success: true,
      actor: req.governanceActor,
      metrics,
      applications: adult.applications,
      cohorts: adult.cohorts,
      labSubmissions: adult.labSubmissions,
      projects: adult.projects,
      projectSubmissions: adult.projectSubmissions,
      credentials: adult.credentials,
      partners: adult.partners,
      scholarships: adult.scholarships,
      scholarshipApplications: adult.scholarshipApplications,
      budgets: adult.budgets,
      opportunities: adult.opportunities,
      talentApplications: adult.talentApplications,
      coordinators: adult.coordinators,
      auditLogs: adult.auditLogs
    });
  });

  // 11. Admissions Review Decision (Governance Required)
  app.post('/api/nyaie/applications/:id/decision', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const id = cleanText(req.params.id, 80);
    const decision = cleanText(req.body?.status, 40) as ApplicationStatus;
    const assignedCohortId = cleanText(req.body?.assignedCohortId, 80);
    const reviewNotes = cleanText(req.body?.reviewNotes, 500);

    const allowedStatuses: ApplicationStatus[] = [
      'under_review',
      'assessment_required',
      'approved',
      'waitlisted',
      'declined',
      'enrolled'
    ];
    if (!allowedStatuses.includes(decision)) {
      return res.status(400).json({ error: 'Invalid admissions status transition.' });
    }

    const adult = loadAdultState();
    const idx = adult.applications.findIndex((a) => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Application not found.' });
    }

    const appRecord = adult.applications[idx];
    const previousStatus = appRecord.status;
    appRecord.status = decision;
    appRecord.reviewedBy = req.governanceActor?.name || 'Coordinator';
    if (reviewNotes) appRecord.reviewNotes = reviewNotes;
    if (assignedCohortId) appRecord.assignedCohortId = assignedCohortId;
    appRecord.updatedAt = new Date().toISOString();

    if (decision === 'enrolled' && previousStatus !== 'enrolled' && assignedCohortId) {
      const cohort = adult.cohorts.find((c) => c.id === assignedCohortId);
      if (cohort) {
        cohort.enrolledCount += 1;
      }
    }

    appendAudit(
      adult,
      req.governanceActor?.name || 'Coordinator',
      req.governanceActor?.role || 'coordinator',
      'application_decision',
      'application',
      appRecord.id,
      `${appRecord.trackingCode}: ${previousStatus} -> ${decision}`
    );
    saveAdultState(adult);

    return res.status(200).json({
      success: true,
      application: appRecord
    });
  });

  // 12. Cohorts & Training Centres Creation
  app.post('/api/nyaie/cohorts', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const programmeId = cleanText(req.body?.programmeId, 40) as FlagshipProgrammeId;
    const title = cleanText(req.body?.title, 140);
    const regionOrState = cleanText(req.body?.regionOrState, 100);
    const centreName = cleanText(req.body?.centreName, 140) || 'Virtual BAA Engineering Studio';
    const deliveryMode = (cleanText(req.body?.deliveryMode, 30) || 'online') as DeliveryMode;
    const timezone = cleanText(req.body?.timezone, 60) || 'Africa/Lagos';
    const startDate = cleanText(req.body?.startDate, 30) || new Date().toISOString().slice(0, 10);
    const capacity = Math.max(5, Math.min(10000, Number(req.body?.capacity) || 100));

    if (!['nyaie', 'africa-youth-ai', 'intl-youth-ai', 'children-ai'].includes(programmeId) || !title || !regionOrState) {
      return res.status(400).json({ error: 'Valid programmeId, title, and regionOrState are required.' });
    }

    const adult = loadAdultState();
    const cohort: TrainingCohort = {
      id: `coh-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      programmeId,
      title,
      regionOrState,
      centreName,
      deliveryMode: ['online', 'live_virtual', 'physical_centre', 'hybrid'].includes(deliveryMode) ? deliveryMode : 'online',
      timezone,
      startDate,
      capacity,
      enrolledCount: 0,
      status: 'enrolling',
      createdAt: new Date().toISOString()
    };

    adult.cohorts.unshift(cohort);
    appendAudit(adult, req.governanceActor?.name || 'Coordinator', req.governanceActor?.role || 'coordinator', 'cohort_created', 'cohort', cohort.id, `${programmeId} · ${title}`);
    saveAdultState(adult);

    return res.status(201).json({ success: true, cohort });
  });

  // 13. Lab Submissions (Text Artifact Stored Safely — Never Executed on Server)
  app.post('/api/nyaie/labs/submit', (req: Request, res: Response) => {
    const labId = cleanText(req.body?.labId, 60);
    const programmeId = (cleanText(req.body?.programmeId, 40) || 'nyaie') as FlagshipProgrammeId;
    const authorName = cleanText(req.body?.authorName, 100);
    const title = cleanText(req.body?.title, 140);
    const artifactText = cleanText(req.body?.artifactText, 8000);
    const guardianAccessCode = cleanText(req.body?.guardianAccessCode, 40).toUpperCase();

    const labMeta = ENGINEERING_LABS.find((l) => l.id === labId);
    if (!labMeta || !authorName || !title || !artifactText) {
      return res.status(400).json({ error: 'Valid labId, authorName, title, and artifactText are required.' });
    }

    const isChildSafe = labId === 'lab-14-children-safe' || programmeId === 'children-ai';
    if (isChildSafe) {
      const childrenState = loadChildrenState();
      const verifiedChild = childrenState.children.find(
        (c) =>
          (c.id === authorName || c.childFirstName.toLowerCase() === authorName.toLowerCase()) &&
          c.guardianAccessCode.toUpperCase() === guardianAccessCode
      );
      if (!verifiedChild) {
        return res.status(403).json({
          error: 'Children Safe Sandbox submissions require a verified Guardian Access Code matching an enrolled learner.'
        });
      }
      if (verifiedChild.learningPaused) {
        return res.status(403).json({ error: 'Guardian has temporarily paused learning activity for this learner.' });
      }
      const childCreation: LabSubmission = {
        id: `clab-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        labId,
        programmeId: 'children-ai',
        authorName: verifiedChild.id,
        title,
        artifactText,
        isChildSafeSandbox: true,
        status: 'submitted',
        createdAt: new Date().toISOString()
      };
      verifiedChild.completedSafeActivities += 1;
      childrenState.safeLabCreations.unshift(childCreation);
      saveChildrenState(childrenState);
      return res.status(201).json({ success: true, submission: childCreation });
    }

    const adult = loadAdultState();
    if (!hasGovernanceOrApplicantAccess(req, adult)) {
      return res.status(401).json({
        error: 'Verified applicant (trackingCode + applicantEmail) or Governance authorization required to submit adult lab artifacts.'
      });
    }
    const submission: LabSubmission = {
      id: `labsub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      labId,
      programmeId,
      authorName,
      title,
      artifactText,
      isChildSafeSandbox: false,
      status: 'submitted',
      createdAt: new Date().toISOString()
    };
    adult.labSubmissions.unshift(submission);
    saveAdultState(adult);

    return res.status(201).json({ success: true, submission });
  });

  // 14. Student Projects & Portfolio Showcase + Mentor Review
  app.post('/api/nyaie/projects', (req: Request, res: Response) => {
    const programmeId = cleanText(req.body?.programmeId, 40) as FlagshipProgrammeId;
    const trackId = cleanText(req.body?.trackId, 40);
    const title = cleanText(req.body?.title, 160);
    const problemStatement = cleanText(req.body?.problemStatement, 800);
    const targetUsers = cleanText(req.body?.targetUsers, 400);
    const technicalArchitecture = cleanText(req.body?.technicalArchitecture, 1200);
    const teamMembers = cleanText(req.body?.teamMembers, 300);
    const mentorName = cleanText(req.body?.mentorName, 120) || 'Assigned Programme Mentor';
    const readinessStage = (cleanText(req.body?.readinessStage, 40) || 'early_prototype') as StudentProjectRecord['readinessStage'];
    const ipLicense = cleanText(req.body?.ipLicense, 140) || 'MIT Open Source / Institutional Attribution';

    if (programmeId === 'children-ai') {
      return res.status(400).json({
        error: 'Minors projects remain inside the private guardian portal and are never published to public adult portfolios.'
      });
    }

    if (!['nyaie', 'africa-youth-ai', 'intl-youth-ai'].includes(programmeId) || !title || !problemStatement || !technicalArchitecture || !teamMembers) {
      return res.status(400).json({ error: 'Programme, project title, problem statement, architecture, and team details are required.' });
    }

    const adult = loadAdultState();
    if (!hasGovernanceOrApplicantAccess(req, adult)) {
      return res.status(401).json({
        error: 'Verified applicant (trackingCode + applicantEmail) or Governance authorization required to register a student project.'
      });
    }
    const now = new Date().toISOString();
    const project: StudentProjectRecord = {
      id: `prj-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      programmeId,
      trackId: trackId || 'nyaie-a',
      title,
      problemStatement,
      targetUsers: targetUsers || 'Local community & SME users',
      technicalArchitecture,
      teamMembers,
      mentorName,
      readinessStage: ['concept', 'early_prototype', 'tested_prototype', 'pilot_ready'].includes(readinessStage)
        ? readinessStage
        : 'early_prototype',
      ipLicense,
      verifiedStatus: 'pending_review',
      createdAt: now
    };

    const initialMilestone: ProjectSubmissionRecord = {
      id: `psub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      projectId: project.id,
      versionTag: 'v1.0',
      summary: `Initial ${project.readinessStage.replace('_', ' ')} registration: ${problemStatement.slice(0, 220)}`,
      verifiedStatus: 'pending_review',
      submittedAt: now
    };

    adult.projects.unshift(project);
    adult.projectSubmissions.unshift(initialMilestone);
    saveAdultState(adult);
    return res.status(201).json({ success: true, project, milestone: initialMilestone });
  });

  app.post('/api/nyaie/projects/:id/review', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const id = cleanText(req.params.id, 80);
    const verifiedStatus = cleanText(req.body?.verifiedStatus, 40) as StudentProjectRecord['verifiedStatus'];
    const reviewFeedback = cleanText(req.body?.reviewFeedback, 600);

    if (!['approved', 'revision_requested'].includes(verifiedStatus)) {
      return res.status(400).json({ error: 'Decision must be approved or revision_requested.' });
    }

    const adult = loadAdultState();
    const project = adult.projects.find((p) => p.id === id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const reviewer = req.governanceActor?.name || 'BAA Technical Mentor';
    project.verifiedStatus = verifiedStatus;
    project.reviewFeedback = reviewFeedback || 'Reviewed by BAA Technical Mentor.';

    // Synchronize pending milestone submissions for this project when mentor verifies the project
    adult.projectSubmissions.forEach((sub) => {
      if (sub.projectId === project.id && sub.verifiedStatus === 'pending_review') {
        sub.verifiedStatus = verifiedStatus;
        sub.reviewedBy = reviewer;
      }
    });

    appendAudit(adult, reviewer, req.governanceActor?.role || 'mentor', 'project_reviewed', 'project', project.id, `${project.title}: ${verifiedStatus}`);
    saveAdultState(adult);

    return res.status(200).json({ success: true, project });
  });

  // 14B. Innovation Milestones (project_submissions table) + Mentor Verification
  app.post('/api/nyaie/projects/:id/submissions', (req: Request, res: Response) => {
    const projectId = cleanText(req.params.id, 80);
    const versionTag = cleanText(req.body?.versionTag, 32) || 'v1.1';
    const summary = cleanText(req.body?.summary, 800);

    if (!projectId || !summary) {
      return res.status(400).json({ error: 'Valid project ID and milestone summary are required.' });
    }

    const adult = loadAdultState();
    if (!hasGovernanceOrApplicantAccess(req, adult)) {
      return res.status(401).json({
        error: 'Verified applicant (trackingCode + applicantEmail) or Governance authorization required to log project milestones.'
      });
    }
    const project = adult.projects.find((p) => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: 'Parent student project not found.' });
    }

    const submission: ProjectSubmissionRecord = {
      id: `psub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      projectId: project.id,
      versionTag,
      summary,
      verifiedStatus: 'pending_review',
      submittedAt: new Date().toISOString()
    };

    adult.projectSubmissions.unshift(submission);
    saveAdultState(adult);
    return res.status(201).json({ success: true, submission });
  });

  app.post('/api/nyaie/project-submissions/:submissionId/review', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const submissionId = cleanText(req.params.submissionId, 80);
    const verifiedStatus = cleanText(req.body?.verifiedStatus, 40) as ProjectSubmissionRecord['verifiedStatus'];

    if (!['approved', 'revision_requested'].includes(verifiedStatus)) {
      return res.status(400).json({ error: 'Decision must be approved or revision_requested.' });
    }

    const adult = loadAdultState();
    const submission = adult.projectSubmissions.find((s) => s.id === submissionId);
    if (!submission) {
      return res.status(404).json({ error: 'Project milestone submission not found.' });
    }

    const reviewer = req.governanceActor?.name || 'BAA Technical Mentor';
    submission.verifiedStatus = verifiedStatus;
    submission.reviewedBy = reviewer;

    appendAudit(
      adult,
      reviewer,
      req.governanceActor?.role || 'mentor',
      'milestone_reviewed',
      'project_submission',
      submission.id,
      `${submission.versionTag} (${submission.projectId}): ${verifiedStatus}`
    );
    saveAdultState(adult);
    return res.status(200).json({ success: true, submission });
  });

  // 15. Credential Issuance & Public SHA-256 Verification
  app.post('/api/nyaie/credentials/issue', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const recipientName = cleanText(req.body?.recipientName, 140);
    const recipientEmail = cleanText(req.body?.recipientEmail, 160).toLowerCase();
    const programmeId = cleanText(req.body?.programmeId, 40) as FlagshipProgrammeId;
    const trackTitle = cleanText(req.body?.trackTitle, 140);
    const credentialType = cleanText(req.body?.credentialType, 100) || 'Verified Programme Completion Certificate';
    const completionEvidence = cleanText(req.body?.completionEvidence, 400);

    if (!recipientName || !isValidEmail(recipientEmail) || !trackTitle || !completionEvidence) {
      return res.status(400).json({
        error: 'Recipient name, email, track title, and concrete completion evidence are mandatory before issuing a credential.'
      });
    }

    const verificationCode = `BAA-CERT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const issuedAt = new Date().toISOString();
    const issuer = req.governanceActor?.name || 'BAA Academic Registry';
    const verificationHash = crypto
      .createHash('sha256')
      .update(`${verificationCode}|${recipientEmail}|${trackTitle}|${completionEvidence}|${issuedAt}`)
      .digest('hex');

    const adult = loadAdultState();
    const credential: IssuedCredential = {
      id: `cert-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      verificationCode,
      recipientName,
      recipientEmail,
      programmeId: ['nyaie', 'africa-youth-ai', 'intl-youth-ai', 'children-ai'].includes(programmeId) ? programmeId : 'nyaie',
      trackTitle,
      credentialType,
      completionEvidence,
      verificationHash,
      issuedBy: issuer,
      issuedAt
    };

    adult.credentials.unshift(credential);
    appendAudit(adult, issuer, req.governanceActor?.role || 'coordinator', 'credential_issued', 'credential', verificationCode, `${recipientName} · ${trackTitle}`);
    saveAdultState(adult);

    return res.status(201).json({ success: true, credential });
  });

  app.get('/api/nyaie/credentials/verify/:verifyCode', (req: Request, res: Response) => {
    const verifyCode = cleanText(req.params.verifyCode, 60).toUpperCase();
    if (!verifyCode) {
      return res.status(400).json({ error: 'Certificate verification code is required.' });
    }
    const adult = loadAdultState();
    const cert = adult.credentials.find((c) => c.verificationCode.toUpperCase() === verifyCode);
    if (!cert) {
      return res.status(404).json({ verified: false, error: 'Certificate verification ID not found in BAA official registry.' });
    }
    return res.status(200).json({
      verified: true,
      credential: {
        verificationCode: cert.verificationCode,
        recipientName: cert.recipientName,
        programmeId: cert.programmeId,
        trackTitle: cert.trackTitle,
        credentialType: cert.credentialType,
        completionEvidence: cert.completionEvidence,
        verificationHash: cert.verificationHash,
        issuedBy: cert.issuedBy,
        issuedAt: cert.issuedAt
      }
    });
  });

  // 16. Institutional Partnerships & Sponsorship CRM (Proposed vs Admin-Confirmed)
  app.post('/api/nyaie/partnerships', (req: Request, res: Response) => {
    const organizationName = cleanText(req.body?.organizationName, 160);
    const partnerType = cleanText(req.body?.partnerType, 40) as InstitutionalPartnerRecord['partnerType'];
    const country = cleanText(req.body?.country, 80);
    const contactName = cleanText(req.body?.contactName, 120);
    const contactEmail = cleanText(req.body?.contactEmail, 160).toLowerCase();
    const scopeSummary = cleanText(req.body?.scopeSummary, 700);
    const seatsSponsored = Math.max(0, Number(req.body?.seatsSponsored) || 0);

    if (!organizationName || !country || !contactName || !isValidEmail(contactEmail) || !scopeSummary) {
      return res.status(400).json({ error: 'Organization, country, contact details, and collaboration scope are required.' });
    }

    const adult = loadAdultState();
    const record: InstitutionalPartnerRecord = {
      id: `prt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      organizationName,
      partnerType: [
        'government_agency',
        'university',
        'school_network',
        'tech_firm',
        'ngo_foundation',
        'donor_sponsor',
        'compute_provider',
        'employer'
      ].includes(partnerType)
        ? partnerType
        : 'university',
      country,
      contactName,
      contactEmail,
      scopeSummary,
      seatsSponsored,
      status: 'proposed', // Strictly proposed until explicitly verified by Admin
      createdAt: new Date().toISOString()
    };

    adult.partners.unshift(record);
    appendAudit(adult, contactName, 'external_proposer', 'partnership_proposed', 'partner', record.id, `${organizationName} (${country})`);
    saveAdultState(adult);

    return res.status(201).json({
      success: true,
      message: 'Partnership inquiry recorded as Proposed. Institutional Governance reviews and confirms formal agreements.',
      partner: record
    });
  });

  app.post('/api/nyaie/partnerships/:id/status', requireAdminAuth, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80);
    const status = cleanText(req.body?.status, 30) as InstitutionalPartnerRecord['status'];
    if (!['under_discussion', 'confirmed', 'declined'].includes(status)) {
      return res.status(400).json({ error: 'Valid partner status required.' });
    }
    const adult = loadAdultState();
    const partner = adult.partners.find((p) => p.id === id);
    if (!partner) {
      return res.status(404).json({ error: 'Partner record not found.' });
    }
    partner.status = status;
    const actor = (req as Request & { adminActor?: string }).adminActor || 'Admin';
    appendAudit(adult, actor, 'super_admin', 'partnership_status_updated', 'partner', partner.id, `${partner.organizationName} -> ${status}`);
    saveAdultState(adult);
    return res.status(200).json({ success: true, partner });
  });

  // 17. Scholarships & Funding Pools + Budget Approval Ledger
  app.post('/api/nyaie/scholarships/pool', requireAdminAuth, (req: Request, res: Response) => {
    const title = cleanText(req.body?.title, 140);
    const programmeId = (cleanText(req.body?.programmeId, 40) || 'nyaie') as FlagshipProgrammeId;
    const sponsorName = cleanText(req.body?.sponsorName, 140);
    const fundingStage = (cleanText(req.body?.fundingStage, 30) || 'pledged') as FundingStage;
    const totalSeats = Math.max(1, Number(req.body?.totalSeats) || 10);
    const amountUsd = Math.max(0, Number(req.body?.amountUsd) || 0);

    if (!title || !sponsorName || !['proposed', 'pledged', 'confirmed', 'received'].includes(fundingStage)) {
      return res.status(400).json({ error: 'Title, sponsorName, and valid fundingStage required.' });
    }
    const adult = loadAdultState();
    const pool: ScholarshipPool = {
      id: `sch-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      title,
      programmeId,
      sponsorName,
      fundingStage,
      totalSeats,
      amountUsd,
      createdAt: new Date().toISOString()
    };
    adult.scholarships.unshift(pool);
    const actor = (req as Request & { adminActor?: string }).adminActor || 'Admin';
    appendAudit(adult, actor, 'super_admin', 'scholarship_pool_recorded', 'scholarship', pool.id, `${title} (${fundingStage} $${amountUsd})`);
    saveAdultState(adult);
    return res.status(201).json({ success: true, scholarship: pool });
  });

  app.post('/api/nyaie/scholarships/apply', (req: Request, res: Response) => {
    const scholarshipId = cleanText(req.body?.scholarshipId, 80) || undefined;
    const applicantName = cleanText(req.body?.applicantName, 140);
    const applicantEmail = cleanText(req.body?.applicantEmail, 160).toLowerCase();
    const country = cleanText(req.body?.country, 80);
    const stateOrRegion = cleanText(req.body?.stateOrRegion, 100);
    const needStatement = cleanText(req.body?.needStatement, 900);

    if (!applicantName || !isValidEmail(applicantEmail) || !country || !needStatement) {
      return res.status(400).json({ error: 'Applicant name, email, country, and scholarship statement are required.' });
    }
    const adult = loadAdultState();
    const appRec: ScholarshipApplication = {
      id: `schapp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      scholarshipId,
      applicantName,
      applicantEmail,
      country,
      stateOrRegion: stateOrRegion || 'General',
      needStatement,
      status: 'submitted',
      createdAt: new Date().toISOString()
    };
    adult.scholarshipApplications.unshift(appRec);
    saveAdultState(adult);
    return res.status(201).json({ success: true, application: appRec });
  });

  app.post('/api/nyaie/budgets', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const programmeId = (cleanText(req.body?.programmeId, 40) || 'nyaie') as FlagshipProgrammeId;
    const title = cleanText(req.body?.title, 140);
    const category = cleanText(req.body?.category, 80) || 'Training & Labs';
    const amountUsd = Math.max(0, Number(req.body?.amountUsd) || 0);
    const fundingStage = (cleanText(req.body?.fundingStage, 30) || 'proposed') as FundingStage;

    if (!title || !['proposed', 'pledged', 'confirmed', 'received'].includes(fundingStage)) {
      return res.status(400).json({ error: 'Budget title and valid fundingStage required.' });
    }
    const adult = loadAdultState();
    const line: BudgetLineRecord = {
      id: `bud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      programmeId,
      title,
      category,
      amountUsd,
      fundingStage,
      approvalStatus: 'pending',
      expensesApprovedUsd: 0,
      createdAt: new Date().toISOString()
    };
    adult.budgets.unshift(line);
    appendAudit(adult, req.governanceActor?.name || 'Coordinator', req.governanceActor?.role || 'coordinator', 'budget_proposed', 'budget', line.id, `${title} ($${amountUsd} · ${fundingStage})`);
    saveAdultState(adult);
    return res.status(201).json({ success: true, budget: line });
  });

  app.post('/api/nyaie/budgets/:id/approve', requireAdminAuth, (req: Request, res: Response) => {
    const id = cleanText(req.params.id, 80);
    const approvalStatus = cleanText(req.body?.approvalStatus, 20) as 'approved' | 'declined';
    const fundingStage = cleanText(req.body?.fundingStage, 30) as FundingStage | '';
    if (!['approved', 'declined'].includes(approvalStatus)) {
      return res.status(400).json({ error: 'approvalStatus must be approved or declined.' });
    }
    const adult = loadAdultState();
    const line = adult.budgets.find((b) => b.id === id);
    if (!line) {
      return res.status(404).json({ error: 'Budget item not found.' });
    }
    line.approvalStatus = approvalStatus;
    if (fundingStage && ['proposed', 'pledged', 'confirmed', 'received'].includes(fundingStage)) {
      line.fundingStage = fundingStage;
    }
    const actor = (req as Request & { adminActor?: string }).adminActor || 'Admin';
    appendAudit(adult, actor, 'super_admin', 'budget_approval_updated', 'budget', line.id, `${line.title} -> ${approvalStatus} (${line.fundingStage})`);
    saveAdultState(adult);
    return res.status(200).json({ success: true, budget: line });
  });

  // 18. Consent-Based Adult Talent & Opportunity Exchange (Minors Strictly Excluded)
  app.post('/api/nyaie/talent/opportunities', requireGovernanceAuth, (req: AuthActorRequest, res: Response) => {
    const organizationName = cleanText(req.body?.organizationName, 140);
    const title = cleanText(req.body?.title, 140);
    const opportunityType = (cleanText(req.body?.opportunityType, 40) || 'apprenticeship') as TalentOpportunity['opportunityType'];
    const region = cleanText(req.body?.region, 100);
    const description = cleanText(req.body?.description, 900);

    if (!organizationName || !title || !region || !description) {
      return res.status(400).json({ error: 'Organization, role title, region, and description are required.' });
    }
    const adult = loadAdultState();
    const opp: TalentOpportunity = {
      id: `opp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      organizationName,
      title,
      opportunityType: ['apprenticeship', 'internship', 'project_contract', 'junior_role', 'incubator_grant'].includes(opportunityType)
        ? opportunityType
        : 'apprenticeship',
      region,
      description,
      adultOnly: true,
      status: 'open',
      applicantsCount: 0,
      createdAt: new Date().toISOString()
    };
    adult.opportunities.unshift(opp);
    appendAudit(adult, req.governanceActor?.name || 'Coordinator', req.governanceActor?.role || 'coordinator', 'opportunity_posted', 'opportunity', opp.id, `${title} @ ${organizationName}`);
    saveAdultState(adult);
    return res.status(201).json({ success: true, opportunity: opp });
  });

  app.post('/api/nyaie/talent/apply', (req: Request, res: Response) => {
    const opportunityId = cleanText(req.body?.opportunityId, 80);
    const candidateName = cleanText(req.body?.candidateName, 140);
    const candidateEmail = cleanText(req.body?.candidateEmail, 160).toLowerCase();
    const portfolioSummary = cleanText(req.body?.portfolioSummary, 700);
    const age = Number(req.body?.age);
    const consentGranted = req.body?.consentGranted === true;

    if (!consentGranted) {
      return res.status(400).json({ error: 'Explicit candidate consent is required to share profile details with a partner.' });
    }
    if (!Number.isFinite(age) || age < 18) {
      return res.status(403).json({ error: 'Minors under 18 are strictly excluded from the Workforce & Talent Exchange.' });
    }
    if (!opportunityId || !candidateName || !isValidEmail(candidateEmail) || !portfolioSummary) {
      return res.status(400).json({ error: 'Opportunity, candidate details, and portfolio summary are required.' });
    }

    const adult = loadAdultState();
    const opp = adult.opportunities.find((o) => o.id === opportunityId && o.status === 'open');
    if (!opp) {
      return res.status(404).json({ error: 'Open opportunity not found.' });
    }
    const appRec: TalentCandidateApplication = {
      id: `tal-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      opportunityId,
      candidateName,
      candidateEmail,
      portfolioSummary,
      consentGranted: true,
      createdAt: new Date().toISOString()
    };
    opp.applicantsCount += 1;
    adult.talentApplications.unshift(appRec);
    saveAdultState(adult);

    return res.status(201).json({
      success: true,
      message: 'Consented talent submission delivered for partner review.'
    });
  });

  // 19. Server-Side Gemini AI Tutor & Specialized Programme Intelligence Agents
  const nyaieAiRateWindowMs = 15 * 60 * 1000;
  const nyaieAiRateMax = 25;
  const nyaieAiHits = new Map<string, number[]>();

  app.post('/api/nyaie/ai/assist', async (req: Request, res: Response) => {
    const clientIp = String(req.ip || req.socket?.remoteAddress || 'unknown');
    const nowTs = Date.now();
    const recentHits = (nyaieAiHits.get(clientIp) || []).filter((ts) => nowTs - ts < nyaieAiRateWindowMs);
    if (recentHits.length >= nyaieAiRateMax) {
      nyaieAiHits.set(clientIp, recentHits);
      return res.status(429).json({
        error: 'Rate limit reached for AI Tutor requests. Please wait a few minutes before retrying.'
      });
    }
    recentHits.push(nowTs);
    nyaieAiHits.set(clientIp, recentHits);

    const mode = cleanText(req.body?.mode, 40) || 'lab_tutor';
    const agentId = cleanText(req.body?.agentId, 40) || 'agent-03';
    const promptInput = cleanText(req.body?.prompt, 2500);
    const contextLabel = cleanText(req.body?.contextLabel, 180) || 'General AI Engineering';
    const isChildSafe = req.body?.isChildSafe === true;

    if (!promptInput) {
      return res.status(400).json({ error: 'Prompt or question is required.' });
    }

    if (!isGeminiConfigured()) {
      return res.status(503).json({
        error: 'Gemini AI Tutor is currently offline because GEMINI_API_KEY is not configured on the server.'
      });
    }

    const agentMeta = AI_PROGRAMME_AGENTS.find((a) => a.id === agentId) || AI_PROGRAMME_AGENTS[2];
    const adult = loadAdultState();
    const children = loadChildrenState();
    const metrics = computeMetrics(adult, children);

    const systemDirective = isChildSafe
      ? 'You are a warm, encouraging, strictly child-safe educational tutor for ages 6-17. Explain concepts with simple analogies, never ask for personal information, never discuss money/crypto/financial speculation, and guide thinking with questions rather than doing homework for the child.'
      : mode === 'executive_agent'
      ? `You are ${agentMeta.name} (${agentMeta.department}) for Billionaires AI Academy's Global Youth AI Initiative. Base EVERY quantitative claim strictly on these verified live metrics: NYAIE Target=${metrics.nyaieTargetCount}, Total Applications=${metrics.totalApplications}, Enrolled=${metrics.enrolledLearners}, Active Projects (student_projects)=${metrics.activeProjectsCount} (${metrics.totalProjectsCount} total, ${metrics.pendingProjectsCount} pending review), Innovation Milestones (project_submissions)=${metrics.innovationMilestonesCount} (${metrics.totalProjectSubmissionsCount} total), Issued Credentials=${metrics.issuedCredentialsCount}, Confirmed Funding=$${metrics.confirmedFundingUsd}, Protected Children=${metrics.protectedChildrenEnrolledCount}. Never invent students, sponsors, or partnerships. Clearly label advisory recommendations for human coordinator approval.`
      : `You are ${agentMeta.name}, an expert engineering mentor in BAA's 14 AI Engineering Laboratories (${contextLabel}). Coach the learner clearly on architecture, edge cases, safety boundaries, and verification rubrics without writing graded submissions for them.`;

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });

      const trackContext = PROGRAMME_TRACKS.slice(0, 6)
        .map((t) => `${t.code}: ${t.title}`)
        .join(' | ');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${systemDirective}\n\nCurriculum Reference: ${trackContext}\nContext: ${contextLabel}\n\nLearner / Coordinator Query:\n${promptInput}`
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({ error: 'AI service returned an empty response.' });
      }

      return res.status(200).json({
        success: true,
        agentName: agentMeta.name,
        approvalGate: agentMeta.approvalGate,
        reply: replyText,
        generatedAt: new Date().toISOString()
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI assistant request failed.';
      return res.status(500).json({ error: msg });
    }
  });
}
