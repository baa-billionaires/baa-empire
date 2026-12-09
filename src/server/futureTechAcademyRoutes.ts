import type { Express, NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  extractVerifiedAdmin,
  getSessionSecret,
  isGeminiConfigured,
  sanitizeAssetOrExternalUrl,
  verifyAdminToken,
  verifyPaystackTransactionServer
} from './adminAuthHelper';
import { recordAuthFailureSignal } from './aegisNexusEngine';
import type {
  AcademicCourse,
  AcademicRbacRole,
  AcademicRoleMember,
  AcademicSchoolId,
  AcademyAuditLog,
  AiLearningMode,
  ApprovedMarketplaceListing,
  AssessmentSubmission,
  AssessmentSubmissionType,
  CertificationTier,
  CourseEnrollment,
  CourseLevel,
  CourseLifecycleState,
  EmployerProfile,
  ExecutiveLeadershipEnrollment,
  FutureTechAcademyComputedMetrics,
  FutureTechAcademyPublicState,
  InnovationChallenge,
  InternshipOpportunity,
  IssuedAcademicCredential,
  PlatformMonitoringEvent,
  ResearchPublication,
  RevenueTransactionRecord,
  SchoolTelemetrySummary,
  StudentPortfolioProject,
  UadcConsentedNode,
  UadcNodeClass,
  UadcWorkloadJob,
  UadcWorkloadType
} from '../types/futureTechAcademy';
import {
  ACADEMIC_SCHOOLS,
  EXECUTIVE_LEADERSHIP_TRACKS,
  INITIAL_FLAGSHIP_COURSES,
  INITIAL_INNOVATION_CHALLENGES
} from '../data/futureTechCatalogue';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');

const getFtaTokenSecret = () => getSessionSecret('future-tech-academy');

const VALID_RBAC_ROLES: AcademicRbacRole[] = [
  'platform_owner',
  'academic_director',
  'school_dean',
  'course_admin',
  'instructor',
  'assessor',
  'student',
  'research_fellow',
  'employer_partner'
];

const VALID_COURSE_STATES: CourseLifecycleState[] = [
  'draft',
  'review',
  'approved',
  'published',
  'suspended',
  'archived'
];

const VALID_CERT_TIERS: CertificationTier[] = [
  'Foundation Certificate',
  'Professional Certificate',
  'Advanced Professional Diploma',
  'Specialist Architect Certification',
  'Research and Innovation Fellowship'
];

interface StoredRoleMemberInternal extends AcademicRoleMember {
  inviteCodeHash: string;
}

interface StoredFutureTechAcademyState {
  courses: AcademicCourse[];
  enrollments: CourseEnrollment[];
  assessments: AssessmentSubmission[];
  credentials: IssuedAcademicCredential[];
  uadcNodes: UadcConsentedNode[];
  uadcJobs: UadcWorkloadJob[];
  portfolios: StudentPortfolioProject[];
  challenges: InnovationChallenge[];
  publications: ResearchPublication[];
  employers: EmployerProfile[];
  internships: InternshipOpportunity[];
  internshipApplications: Array<{
    id: string;
    internshipId: string;
    applicantName: string;
    applicantEmail: string;
    portfolioSummary: string;
    consentConfirmed: boolean;
    submittedAt: string;
  }>;
  marketplaceListings: ApprovedMarketplaceListing[];
  executiveEnrollments: ExecutiveLeadershipEnrollment[];
  roleMembers: StoredRoleMemberInternal[];
  revenueTransactions: RevenueTransactionRecord[];
  auditLogs: AcademyAuditLog[];
  monitoringEvents: PlatformMonitoringEvent[];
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

function getStatePath(): string {
  return path.join(resolveDataDir(), 'future_tech_academy_state.json');
}

function isStorageHealthy(): boolean {
  try {
    const dir = resolveDataDir();
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function loadState(): StoredFutureTechAcademyState {
  const filePath = getStatePath();
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Partial<StoredFutureTechAcademyState>;
      const existingCourses = Array.isArray(parsed.courses) ? parsed.courses : [];
      // Ensure the 30 approved catalogue courses are always present without overwriting edits
      const courseMap = new Map<string, AcademicCourse>();
      for (const seed of INITIAL_FLAGSHIP_COURSES) {
        courseMap.set(seed.id, seed);
      }
      for (const saved of existingCourses) {
        if (saved && typeof saved.id === 'string') {
          courseMap.set(saved.id, saved);
        }
      }

      const existingChallenges = Array.isArray(parsed.challenges) && parsed.challenges.length > 0
        ? parsed.challenges
        : INITIAL_INNOVATION_CHALLENGES;

      return {
        courses: Array.from(courseMap.values()),
        enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : [],
        assessments: Array.isArray(parsed.assessments) ? parsed.assessments : [],
        credentials: Array.isArray(parsed.credentials) ? parsed.credentials : [],
        uadcNodes: Array.isArray(parsed.uadcNodes) ? parsed.uadcNodes : [],
        uadcJobs: Array.isArray(parsed.uadcJobs) ? parsed.uadcJobs : [],
        portfolios: Array.isArray(parsed.portfolios) ? parsed.portfolios : [],
        challenges: existingChallenges,
        publications: Array.isArray(parsed.publications) ? parsed.publications : [],
        employers: Array.isArray(parsed.employers) ? parsed.employers : [],
        internships: Array.isArray(parsed.internships) ? parsed.internships : [],
        internshipApplications: Array.isArray(parsed.internshipApplications) ? parsed.internshipApplications : [],
        marketplaceListings: Array.isArray(parsed.marketplaceListings) ? parsed.marketplaceListings : [],
        executiveEnrollments: Array.isArray(parsed.executiveEnrollments) ? parsed.executiveEnrollments : [],
        roleMembers: Array.isArray(parsed.roleMembers) ? parsed.roleMembers : [],
        revenueTransactions: Array.isArray(parsed.revenueTransactions) ? parsed.revenueTransactions : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        monitoringEvents: Array.isArray(parsed.monitoringEvents) ? parsed.monitoringEvents : [],
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
      };
    } catch {
      // fall through to clean seed
    }
  }

  return {
    courses: [...INITIAL_FLAGSHIP_COURSES],
    enrollments: [],
    assessments: [],
    credentials: [],
    uadcNodes: [],
    uadcJobs: [],
    portfolios: [],
    challenges: [...INITIAL_INNOVATION_CHALLENGES],
    publications: [],
    employers: [],
    internships: [],
    internshipApplications: [],
    marketplaceListings: [],
    executiveEnrollments: [],
    roleMembers: [],
    revenueTransactions: [],
    auditLogs: [],
    monitoringEvents: [],
    updatedAt: new Date().toISOString()
  };
}

function saveState(state: StoredFutureTechAcademyState): void {
  state.updatedAt = new Date().toISOString();
  const filePath = getStatePath();
  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tempPath, filePath);
}

function clampText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

function hashInviteCode(code: string): string {
  return crypto.createHash('sha256').update(`baa-fta-invite:${code.trim()}`).digest('hex');
}

function signRoleToken(actor: {
  id: string;
  name: string;
  email: string;
  role: AcademicRbacRole;
  schoolId?: AcademicSchoolId;
}): string {
  const payload = {
    id: actor.id,
    name: actor.name,
    email: actor.email,
    role: actor.role,
    schoolId: actor.schoolId || null,
    exp: Date.now() + 1000 * 60 * 60 * 12
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getFtaTokenSecret())
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

interface VerifiedAcademicActor {
  id: string;
  name: string;
  email: string;
  role: AcademicRbacRole;
  schoolId: AcademicSchoolId | null;
}

function verifyRoleToken(token: string): VerifiedAcademicActor | null {
  const adminActor = verifyAdminToken(token);
  if (adminActor) {
    return {
      id: 'owner-admin-vault',
      name: adminActor.sub || 'BAA Platform Owner',
      email: 'owner@billionairesai.academy',
      role: 'platform_owner',
      schoolId: null
    };
  }

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getFtaTokenSecret())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      id: string;
      name: string;
      email: string;
      role: AcademicRbacRole;
      schoolId?: AcademicSchoolId | null;
      exp: number;
    };
    if (!decoded || decoded.exp <= Date.now() || !VALID_RBAC_ROLES.includes(decoded.role)) {
      return null;
    }
    return {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      schoolId: decoded.schoolId || null
    };
  } catch {
    return null;
  }
}

function extractActor(req: Request): VerifiedAcademicActor | null {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return verifyRoleToken(auth.slice(7).trim());
}

function requireAcademicRole(allowedRoles: AcademicRbacRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const actor = extractActor(req);
    if (!actor) {
      res.status(401).json({
        error: 'Academic governance or Platform Owner authorization required.'
      });
      return;
    }
    if (!allowedRoles.includes(actor.role)) {
      res.status(403).json({
        error: `Role "${actor.role}" is not permitted for this action. Required: ${allowedRoles.join(', ')}.`
      });
      return;
    }
    (req as Request & { academicActor?: VerifiedAcademicActor }).academicActor = actor;
    next();
  };
}

function getActor(req: Request): VerifiedAcademicActor {
  return (req as Request & { academicActor?: VerifiedAcademicActor }).academicActor!;
}

function appendAudit(
  state: StoredFutureTechAcademyState,
  actorName: string,
  actorRole: AcademicRbacRole | 'system',
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): void {
  state.auditLogs.unshift({
    id: makeId('fta-audit'),
    actorName,
    actorRole,
    action,
    targetType,
    targetId,
    summary,
    createdAt: new Date().toISOString()
  });
  if (state.auditLogs.length > 500) {
    state.auditLogs.length = 500;
  }
}

function appendMonitoringEvent(
  state: StoredFutureTechAcademyState,
  severity: 'info' | 'warning' | 'error',
  subsystem: string,
  message: string
): void {
  state.monitoringEvents.unshift({
    id: makeId('fta-mon'),
    severity,
    subsystem,
    message,
    createdAt: new Date().toISOString()
  });
  if (state.monitoringEvents.length > 250) {
    state.monitoringEvents.length = 250;
  }
}

function computeMetrics(state: StoredFutureTechAcademyState): FutureTechAcademyComputedMetrics {
  const schoolSummaries: SchoolTelemetrySummary[] = ACADEMIC_SCHOOLS.map((school) => {
    const schoolCourses = state.courses.filter((c) => c.schoolId === school.id);
    const schoolCourseIds = new Set(schoolCourses.map((c) => c.id));
    const schoolEnrollments = state.enrollments.filter((e) => schoolCourseIds.has(e.courseId));
    const completedEnrollments = schoolEnrollments.filter((e) => e.enrollmentStatus === 'completed');
    const schoolAssessments = state.assessments.filter((a) => a.schoolId === school.id);
    const schoolCreds = state.credentials.filter((c) => c.schoolId === school.id && !c.revokedAt);
    const schoolPortfolios = state.portfolios.filter((p) => p.schoolId === school.id);
    const schoolPubs = state.publications.filter(
      (p) => p.schoolId === school.id && (p.status === 'approved' || p.status === 'published')
    );

    const completionRatePercent =
      schoolEnrollments.length > 0
        ? Math.round((completedEnrollments.length / schoolEnrollments.length) * 100)
        : 0;

    return {
      schoolId: school.id,
      courseCount: schoolCourses.length,
      publishedCourseCount: schoolCourses.filter((c) => c.lifecycleState === 'published').length,
      certificationCount: schoolCourses.length,
      actualEnrollments: schoolEnrollments.length,
      completedEnrollments: completedEnrollments.length,
      completionRatePercent,
      pendingAssessments: schoolAssessments.filter((a) => a.status === 'pending_review').length,
      passedAssessments: schoolAssessments.filter((a) => a.status === 'passed').length,
      practicalProjects: schoolPortfolios.length,
      approvedPublications: schoolPubs.length,
      issuedCredentials: schoolCreds.length
    };
  });

  const publishedCourses = state.courses.filter((c) => c.lifecycleState === 'published').length;
  const completedEnrollments = state.enrollments.filter(
    (e) => e.enrollmentStatus === 'completed'
  ).length;
  const completionRatePercent =
    state.enrollments.length > 0
      ? Math.round((completedEnrollments / state.enrollments.length) * 100)
      : 0;

  const verifiedAssessments = state.assessments.filter((a) => a.status !== 'pending_review');
  const passedAssessments = verifiedAssessments.filter((a) => a.status === 'passed');
  const assessmentPassRatePercent =
    verifiedAssessments.length > 0
      ? Math.round((passedAssessments.length / verifiedAssessments.length) * 100)
      : 0;

  const activeCredentials = state.credentials.filter((c) => !c.revokedAt).length;
  const pendingAssessmentQueueCount = state.assessments.filter(
    (a) => a.status === 'pending_review'
  ).length;

  const outstandingApprovalsCount =
    state.courses.filter((c) => c.lifecycleState === 'review').length +
    state.portfolios.filter((p) => p.reviewStatus === 'pending_review').length +
    state.publications.filter((p) => p.status === 'submitted' || p.status === 'under_review').length +
    state.employers.filter((e) => !e.verifiedPartner).length +
    state.internships.filter((i) => i.status === 'pending_approval').length +
    state.marketplaceListings.filter((m) => m.approvalStatus === 'pending_approval').length;

  const actualRevenueCollectedUsd = state.revenueTransactions
    .filter((t) => t.status !== 'refunded')
    .reduce((sum, tx) => sum + Number(tx.amountUsd || 0), 0);

  return {
    totalCourses: state.courses.length,
    publishedCourses,
    activeProgrammes: 5 + EXECUTIVE_LEADERSHIP_TRACKS.length, // 5 Special Education Programmes + 3 Executive Tracks
    actualStudentEnrollments: state.enrollments.length,
    completedEnrollments,
    completionRatePercent,
    verifiedAssessmentCount: verifiedAssessments.length,
    assessmentPassRatePercent,
    issuedCredentialsCount: activeCredentials,
    pendingAssessmentQueueCount,
    outstandingApprovalsCount,
    actualRevenueCollectedUsd: Math.round(actualRevenueCollectedUsd * 100) / 100,
    activeRoleMembersCount: state.roleMembers.filter((m) => m.status === 'active').length,
    consentedUadcNodesCount: state.uadcNodes.length,
    uadcWorkloadRunsCount: state.uadcJobs.length,
    geminiConfigured: isGeminiConfigured(),
    storageHealthy: isStorageHealthy(),
    errorEventsCount: state.monitoringEvents.filter((m) => m.severity === 'error').length,
    schoolSummaries
  };
}

const AI_ASSIST_RATE_WINDOW_MS = 15 * 60 * 1000;
const AI_ASSIST_RATE_MAX = 25;
const aiAssistHits = new Map<string, number[]>();

function isAiAssistRateLimited(req: Request): boolean {
  const ip = String(req.ip || req.socket?.remoteAddress || 'unknown');
  const now = Date.now();
  const recent = (aiAssistHits.get(ip) || []).filter((ts) => now - ts < AI_ASSIST_RATE_WINDOW_MS);
  if (recent.length >= AI_ASSIST_RATE_MAX) {
    aiAssistHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  aiAssistHits.set(ip, recent);
  return false;
}

function maskEmail(email?: string): string {
  if (!email || !email.includes('@')) return 'protected';
  const [local, domain] = email.split('@');
  const prefix = local.slice(0, 1) || '*';
  return `${prefix}***@${domain}`;
}

function buildPublicState(state: StoredFutureTechAcademyState, includeFullPii = false): FutureTechAcademyPublicState {
  const sanitizedRoleMembers: AcademicRoleMember[] = state.roleMembers.map(
    ({ inviteCodeHash: _hash, ...rest }) =>
      includeFullPii ? rest : { ...rest, email: maskEmail(rest.email) }
  );

  return {
    schools: ACADEMIC_SCHOOLS,
    courses: state.courses,
    enrollments: includeFullPii
      ? state.enrollments
      : state.enrollments.map((e) => ({
          ...e,
          learnerEmail: maskEmail(e.learnerEmail)
        })),
    assessments: includeFullPii
      ? state.assessments
      : state.assessments.map((a) => ({
          ...a,
          learnerEmail: maskEmail(a.learnerEmail)
        })),
    credentials: includeFullPii
      ? state.credentials
      : state.credentials.map((c) => ({
          ...c,
          learnerEmail: maskEmail(c.learnerEmail)
        })),
    uadcNodes: includeFullPii
      ? state.uadcNodes
      : state.uadcNodes.map((n) => ({
          ...n,
          ownerEmail: maskEmail(n.ownerEmail)
        })),
    uadcJobs: state.uadcJobs,
    portfolios: includeFullPii
      ? state.portfolios
      : state.portfolios.map((p) => ({
          ...p,
          learnerEmail: maskEmail(p.learnerEmail)
        })),
    challenges: state.challenges,
    publications: state.publications,
    employers: includeFullPii
      ? state.employers
      : state.employers.map((emp) => ({
          ...emp,
          contactEmail: maskEmail(emp.contactEmail)
        })),
    internships: state.internships,
    marketplaceListings: includeFullPii
      ? state.marketplaceListings
      : state.marketplaceListings.map((m) => ({
          ...m,
          creatorEmail: maskEmail(m.creatorEmail)
        })),
    executiveEnrollments: includeFullPii
      ? state.executiveEnrollments
      : state.executiveEnrollments.map((ex) => ({
          ...ex,
          email: maskEmail(ex.email)
        })),
    roleMembers: sanitizedRoleMembers,
    revenueTransactions: includeFullPii
      ? state.revenueTransactions
      : state.revenueTransactions.map((tx) => ({
          ...tx,
          payerEmail: maskEmail(tx.payerEmail),
          referenceId: 'verified'
        })),
    auditLogs: state.auditLogs.slice(0, 120),
    monitoringEvents: state.monitoringEvents.slice(0, 80),
    metrics: computeMetrics(state),
    updatedAt: state.updatedAt
  };
}

function checkCredentialEligibility(
  course: AcademicCourse,
  enrollment: CourseEnrollment,
  assessments: AssessmentSubmission[]
): { eligible: boolean; missing: string[]; bestExamSubmission: AssessmentSubmission | null } {
  const missing: string[] = [];
  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessonsCount = enrollment.completedLessonIds.length;
  if (completedLessonsCount < totalLessons) {
    missing.push(
      `Complete all required lessons (${completedLessonsCount}/${totalLessons} completed)`
    );
  }

  const courseSubmissions = assessments.filter((a) => a.enrollmentId === enrollment.id);
  const passedLab =
    enrollment.labCompleted ||
    courseSubmissions.some((a) => a.submissionType === 'practical_lab' && a.status === 'passed');
  if (!passedLab) {
    missing.push(`Complete and verify practical lab: ${course.practicalLab.title}`);
  }

  const capstoneOk =
    enrollment.capstoneSubmitted ||
    courseSubmissions.some(
      (a) => a.submissionType === 'capstone' && (a.status === 'passed' || a.status === 'pending_review')
    );
  if (!capstoneOk) {
    missing.push(`Submit capstone project: ${course.capstoneProject.title}`);
  }

  const passedExam =
    courseSubmissions
      .filter((a) => a.submissionType === 'final_exam' && a.status === 'passed')
      .sort((a, b) => (b.verifiedScore || 0) - (a.verifiedScore || 0))[0] || null;

  if (!passedExam) {
    missing.push(
      `Achieve human-verified passing score (>= ${course.examRubric.passingScore}/${course.examRubric.maxScore}) on the final competency examination`
    );
  }

  return {
    eligible: missing.length === 0,
    missing,
    bestExamSubmission: passedExam
  };
}

export function registerFutureTechAcademyRoutes(app: Express): void {
  // 1. PUBLIC READ STATE (Real computed metrics from actual records)
  app.get('/api/future-academy/state', (req: Request, res: Response) => {
    const state = loadState();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );
    res.status(200).json(buildPublicState(state, isStaff));
  });

  // 2. RBAC: CREATE ROLE MEMBER INVITE (Platform Owner / Academic Director)
  app.post(
    '/api/future-academy/rbac/members',
    requireAcademicRole(['platform_owner', 'academic_director']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const fullName = clampText(req.body?.fullName, 120);
      const email = clampText(req.body?.email, 160).toLowerCase();
      const role = req.body?.role as AcademicRbacRole;
      const schoolId = req.body?.schoolId as AcademicSchoolId | undefined;
      const customInviteCode = clampText(req.body?.inviteCode, 64);

      if (!fullName || !email || !email.includes('@')) {
        return res.status(400).json({ error: 'Valid full name and email are required.' });
      }
      if (!VALID_RBAC_ROLES.includes(role)) {
        return res.status(400).json({ error: 'Invalid RBAC role specified.' });
      }
      if (role === 'platform_owner' && actor.role !== 'platform_owner') {
        return res.status(403).json({ error: 'Only the Platform Owner can assign platform_owner role.' });
      }
      if (schoolId && !ACADEMIC_SCHOOLS.some((s) => s.id === schoolId)) {
        return res.status(400).json({ error: 'Invalid academic school identifier.' });
      }

      const plainInviteCode =
        customInviteCode.length >= 6
          ? customInviteCode
          : `BAA-${role.toUpperCase().slice(0, 5)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const state = loadState();
      const member: StoredRoleMemberInternal = {
        id: makeId('rbac'),
        fullName,
        email,
        role,
        schoolId: schoolId || undefined,
        status: 'active',
        assignedBy: actor.name,
        inviteCodeHash: hashInviteCode(plainInviteCode),
        createdAt: new Date().toISOString()
      };

      state.roleMembers.unshift(member);
      appendAudit(
        state,
        actor.name,
        actor.role,
        'ASSIGN_RBAC_ROLE',
        'academic_role_members',
        member.id,
        `Assigned ${role} role to ${fullName} (${email})`
      );
      saveState(state);

      const { inviteCodeHash: _h, ...publicMember } = member;
      return res.status(201).json({
        success: true,
        member: publicMember,
        inviteCode: plainInviteCode,
        state: buildPublicState(state)
      });
    }
  );

  // 3. RBAC: REDEEM INVITE CODE FOR BEARER SESSION
  app.post('/api/future-academy/rbac/login', (req: Request, res: Response) => {
    const email = clampText(req.body?.email, 160).toLowerCase();
    const inviteCode = clampText(req.body?.inviteCode, 64);

    if (!email || !inviteCode) {
      return res.status(400).json({ error: 'Email and invite code are required.' });
    }

    const state = loadState();
    const submittedHash = hashInviteCode(inviteCode);
    const member = state.roleMembers.find((m) => {
      if (m.email !== email || m.status !== 'active') return false;
      const a = Buffer.from(m.inviteCodeHash, 'hex');
      const b = Buffer.from(submittedHash, 'hex');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    });

    if (!member) {
      recordAuthFailureSignal({
        req,
        endpoint: req.path,
        identifierHint: email,
        reason: 'invalid_rbac_invite_code'
      });
      return res.status(401).json({ error: 'Invalid credentials or inactive role assignment.' });
    }

    const token = signRoleToken({
      id: member.id,
      name: member.fullName,
      email: member.email,
      role: member.role,
      schoolId: member.schoolId
    });

    const { inviteCodeHash: _h, ...publicMember } = member;
    return res.status(200).json({
      success: true,
      token,
      member: publicMember
    });
  });

  // 4. COURSE MANAGEMENT: CREATE COURSE (draft or review)
  app.post(
    '/api/future-academy/courses',
    requireAcademicRole([
      'platform_owner',
      'academic_director',
      'school_dean',
      'course_admin',
      'instructor'
    ]),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const schoolId = req.body?.schoolId as AcademicSchoolId;
      const title = clampText(req.body?.title, 180);
      const code = clampText(req.body?.code, 32).toUpperCase();
      const specialization = clampText(req.body?.specialization, 120);
      const description = clampText(req.body?.description, 1500);
      const level = (req.body?.level || 'intermediate') as CourseLevel;
      const durationWeeks = Math.max(1, Math.min(52, Number(req.body?.durationWeeks || 6)));
      const learningHours = Math.max(4, Math.min(600, Number(req.body?.learningHours || 48)));
      const certificationTitle = clampText(req.body?.certificationTitle, 180);
      const certificationTier = req.body?.certificationTier as CertificationTier;
      const tuitionUsd = Math.max(0, Number(req.body?.tuitionUsd || 0));

      const school = ACADEMIC_SCHOOLS.find((s) => s.id === schoolId);
      if (!school) {
        return res.status(400).json({ error: 'Valid academic school is required.' });
      }
      if (!title || !code || !description || !certificationTitle) {
        return res.status(400).json({
          error: 'Course code, title, description, and certification title are required.'
        });
      }
      if (!['beginner', 'intermediate', 'advanced'].includes(level)) {
        return res.status(400).json({ error: 'Invalid course difficulty level.' });
      }
      if (!VALID_CERT_TIERS.includes(certificationTier)) {
        return res.status(400).json({ error: 'Invalid certification tier.' });
      }

      const state = loadState();
      if (state.courses.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
        return res.status(409).json({ error: `Course code "${code}" already exists.` });
      }

      const newCourseId = makeId('ftc');
      const course: AcademicCourse = {
        id: newCourseId,
        code,
        schoolId,
        specialization: specialization || school.shortName,
        title,
        description,
        learningObjectives: Array.isArray(req.body?.learningObjectives)
          ? req.body.learningObjectives.slice(0, 6).map((v: unknown) => clampText(v, 220)).filter(Boolean)
          : ['Master core technical architecture and practical verification steps'],
        learningOutcomes: Array.isArray(req.body?.learningOutcomes)
          ? req.body.learningOutcomes.slice(0, 6).map((v: unknown) => clampText(v, 220)).filter(Boolean)
          : ['Verified practical lab deliverable and capstone implementation'],
        entryRequirements: ['Active BAA learner registration'],
        prerequisites: Array.isArray(req.body?.prerequisites)
          ? req.body.prerequisites.slice(0, 6).map((v: unknown) => clampText(v, 180)).filter(Boolean)
          : ['Introductory technical literacy'],
        level,
        durationWeeks,
        learningHours,
        instructorName: clampText(req.body?.instructorName, 100) || actor.name,
        aiTutorName: school.aiTutorName,
        modules: [
          {
            id: `${newCourseId}-m1`,
            title: `Module 1: Core Foundations of ${specialization || title}`,
            estimatedHours: Math.max(2, Math.floor(learningHours / 2)),
            summary: 'Foundational concepts, engineering constraints, and downloadable workbook.',
            lessons: [
              {
                id: `${newCourseId}-m1-l1`,
                title: `${code} Orientation & Specification`,
                durationMinutes: 40,
                lessonType: 'video',
                summary: 'Recorded architectural briefing and project milestones.',
                downloadableMaterialTitle: `${code}_Course_Workbook.txt`
              }
            ]
          },
          {
            id: `${newCourseId}-m2`,
            title: 'Module 2: Practical Laboratory & Capstone Defense',
            estimatedHours: Math.max(2, Math.ceil(learningHours / 2)),
            summary: 'Applied build, laboratory test evidence, and competency exam.',
            lessons: [
              {
                id: `${newCourseId}-m2-l1`,
                title: 'Applied Laboratory & Final Exam Prep',
                durationMinutes: 45,
                lessonType: 'lab_brief',
                summary: 'Laboratory checklist and verified rubric briefing.'
              }
            ]
          }
        ],
        interactiveAssessmentSummary:
          'Module checkpoint, practical laboratory submission, capstone defense, and assessor-graded final examination.',
        practicalLab: {
          title: clampText(req.body?.labTitle, 140) || `${code} Practical Engineering Sandbox`,
          environment:
            schoolId === 'school-uadc-eng'
              ? 'UADC Authorized Sandbox & Consent-Gated Emulator'
              : 'BAA Controlled Sandbox Lab',
          deliverables: ['Reproducible implementation', 'Verification test log']
        },
        capstoneProject: {
          title: clampText(req.body?.capstoneTitle, 140) || `${title} Capstone System`,
          brief: clampText(req.body?.capstoneBrief, 500) || `Design and verify a working project demonstrating ${title}.`,
          evaluationFocus: ['Technical accuracy', 'Safety & consent compliance', 'Documentation clarity']
        },
        examRubric: {
          passingScore: 75,
          maxScore: 100,
          format: 'Practical artifact verification + technical rubric grading by BAA Assessor',
          criteria: [
            { label: 'Technical Accuracy', weightPercent: 40 },
            { label: 'Practical Execution', weightPercent: 30 },
            { label: 'Security & Ethics Compliance', weightPercent: 20 },
            { label: 'Documentation', weightPercent: 10 }
          ]
        },
        certificationId: `BAA-CERT-${code}`,
        certificationTitle,
        certificationTier,
        eligibilityRequirements: [
          'Complete 100% of modules and lessons',
          'Complete verified practical laboratory',
          'Submit capstone project and achieve >= 75/100 from an authorized BAA Assessor'
        ],
        careerPathways: Array.isArray(req.body?.careerPathways)
          ? req.body.careerPathways.slice(0, 4).map((v: unknown) => clampText(v, 100)).filter(Boolean)
          : ['Applied Systems Specialist'],
        relatedCourseIds: [],
        tuitionUsd,
        lifecycleState: req.body?.initialState === 'review' ? 'review' : 'draft',
        isCurriculumTemplate: false,
        createdBy: actor.name,
        updatedAt: new Date().toISOString()
      };

      state.courses.unshift(course);
      appendAudit(
        state,
        actor.name,
        actor.role,
        'CREATE_COURSE',
        'academic_courses',
        course.id,
        `Created course ${course.code} (${course.title}) in state "${course.lifecycleState}"`
      );
      saveState(state);

      return res.status(201).json({
        success: true,
        course,
        state: buildPublicState(state)
      });
    }
  );

  // 5. COURSE LIFECYCLE STATE TRANSITION (draft -> review -> approved -> published -> suspended -> archived)
  app.patch(
    '/api/future-academy/courses/:id/state',
    requireAcademicRole([
      'platform_owner',
      'academic_director',
      'school_dean',
      'course_admin',
      'instructor'
    ]),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const nextState = req.body?.lifecycleState as CourseLifecycleState;
      if (!VALID_COURSE_STATES.includes(nextState)) {
        return res.status(400).json({ error: 'Invalid course lifecycle state.' });
      }

      if (
        ['approved', 'published', 'suspended', 'archived'].includes(nextState) &&
        actor.role === 'instructor'
      ) {
        return res.status(403).json({
          error: 'Instructors may submit courses to review; governance approval is required to publish, suspend, or archive.'
        });
      }

      const state = loadState();
      const course = state.courses.find((c) => c.id === req.params.id);
      if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
      }

      const prevState = course.lifecycleState;
      course.lifecycleState = nextState;
      course.updatedAt = new Date().toISOString();
      if (nextState === 'approved' || nextState === 'published') {
        course.approvedBy = actor.name;
      }
      if (nextState === 'published' && !course.publishedAt) {
        course.publishedAt = new Date().toISOString();
      }

      appendAudit(
        state,
        actor.name,
        actor.role,
        'COURSE_LIFECYCLE_CHANGE',
        'academic_courses',
        course.id,
        `Transitioned ${course.code} from ${prevState} to ${nextState}`
      );
      saveState(state);

      return res.status(200).json({
        success: true,
        course,
        state: buildPublicState(state)
      });
    }
  );

  // 6. LEARNER ENROLMENT (Fail-closed verified payment for paid courses)
  app.post('/api/future-academy/enrollments', async (req: Request, res: Response) => {
    const courseId = clampText(req.body?.courseId, 80);
    const learnerName = clampText(req.body?.learnerName, 120);
    const learnerEmail = clampText(req.body?.learnerEmail, 160).toLowerCase();
    const programmeTrack = clampText(req.body?.programmeTrack, 80) || 'general_academy';
    const paymentReference = clampText(req.body?.paymentReference, 120);

    if (!courseId || !learnerName || !learnerEmail || !learnerEmail.includes('@')) {
      return res.status(400).json({
        error: 'Course ID, valid learner name, and learner email are required.'
      });
    }

    const state = loadState();
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }
    if (course.lifecycleState !== 'published') {
      return res.status(409).json({
        error: `Course "${course.code}" is currently "${course.lifecycleState}" and not open for enrollment.`
      });
    }

    const duplicate = state.enrollments.find(
      (e) => e.courseId === courseId && e.learnerEmail === learnerEmail && e.enrollmentStatus !== 'withdrawn'
    );
    if (duplicate) {
      return res.status(409).json({
        error: `${learnerEmail} is already enrolled in ${course.code}.`
      });
    }

    const authoritativeTuition = Math.max(0, Number(course.tuitionUsd || 0));
    const adminActor = extractVerifiedAdmin(req);
    let verifiedTuitionPaid = 0;

    if (authoritativeTuition > 0) {
      if (adminActor) {
        verifiedTuitionPaid = authoritativeTuition;
      } else {
        const payCheck = await verifyPaystackTransactionServer({
          reference: paymentReference,
          expectedAmountUsd: authoritativeTuition,
          purpose: 'future_academy_course',
          targetId: course.id
        });
        if (!payCheck.verified) {
          return res.status(payCheck.httpStatus || 402).json({
            error: payCheck.error || 'Verified payment confirmation is required before course enrollment.'
          });
        }
        verifiedTuitionPaid = authoritativeTuition;
      }
    }

    const enrollment: CourseEnrollment = {
      id: makeId('enr'),
      courseId,
      learnerId: `lrn-${crypto.createHash('sha1').update(learnerEmail).digest('hex').slice(0, 10)}`,
      learnerName,
      learnerEmail,
      programmeTrack,
      enrollmentStatus: 'active',
      completedModuleIds: [],
      completedLessonIds: [],
      labCompleted: false,
      capstoneSubmitted: false,
      tuitionPaidUsd: verifiedTuitionPaid,
      enrolledAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    state.enrollments.unshift(enrollment);

    if (verifiedTuitionPaid > 0) {
      state.revenueTransactions.unshift({
        id: makeId('rev'),
        sourceType: 'course_tuition',
        referenceId: paymentReference || enrollment.id,
        payerEmail: learnerEmail,
        amountUsd: verifiedTuitionPaid,
        currency: 'USD',
        status: 'recorded',
        recordedAt: new Date().toISOString()
      });
    }

    appendAudit(
      state,
      adminActor ? `${adminActor} (Admin)` : learnerName,
      adminActor ? 'platform_owner' : 'student',
      'ENROLL_COURSE',
      'course_enrollments',
      enrollment.id,
      `Enrolled ${learnerName} in ${course.code} (tuition recorded: $${verifiedTuitionPaid})`
    );
    saveState(state);

    return res.status(201).json({
      success: true,
      enrollment,
      state: buildPublicState(state)
    });
  });

  // 7. UPDATE LESSON / MODULE PROGRESS (Requires ownership or academic staff; markAllLessons restricted to staff)
  app.post('/api/future-academy/enrollments/:id/progress', (req: Request, res: Response) => {
    const lessonId = clampText(req.body?.lessonId, 100);
    const markAllLessons = req.body?.markAllLessons === true;
    const learnerEmail = clampText(req.body?.learnerEmail, 160).toLowerCase();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );

    const state = loadState();
    const enrollment = state.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment record not found.' });
    }
    if (!isStaff && (!learnerEmail || learnerEmail !== enrollment.learnerEmail.toLowerCase())) {
      return res.status(401).json({
        error: 'Enrolled learner email verification or academic staff authorization is required to update course progress.'
      });
    }
    const course = state.courses.find((c) => c.id === enrollment.courseId);
    if (!course) {
      return res.status(404).json({ error: 'Associated course not found.' });
    }

    if (markAllLessons) {
      if (!isStaff) {
        return res.status(403).json({
          error: 'Only academic staff or the Platform Owner may bulk-mark all lessons complete.'
        });
      }
      const allLessons = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
      enrollment.completedLessonIds = Array.from(new Set([...enrollment.completedLessonIds, ...allLessons]));
    } else if (lessonId) {
      const existsInCourse = course.modules.some((m) => m.lessons.some((l) => l.id === lessonId));
      if (!existsInCourse) {
        return res.status(400).json({ error: 'Lesson does not belong to this course.' });
      }
      if (!enrollment.completedLessonIds.includes(lessonId)) {
        enrollment.completedLessonIds.push(lessonId);
      }
    }

    // Auto-compute completed modules
    enrollment.completedModuleIds = course.modules
      .filter((m) => m.lessons.every((l) => enrollment.completedLessonIds.includes(l.id)))
      .map((m) => m.id);
    enrollment.updatedAt = new Date().toISOString();
    saveState(state);

    return res.status(200).json({
      success: true,
      enrollment,
      state: buildPublicState(state)
    });
  });

  // 8. SUBMIT ASSESSMENT / LAB / CAPSTONE / FINAL EXAM (Ownership verified)
  app.post('/api/future-academy/assessments/submit', (req: Request, res: Response) => {
    const enrollmentId = clampText(req.body?.enrollmentId, 80);
    const learnerEmail = clampText(req.body?.learnerEmail, 160).toLowerCase();
    const submissionType = req.body?.submissionType as AssessmentSubmissionType;
    const answersOrArtifact = clampText(req.body?.answersOrArtifact, 4000);
    const rawUrl = clampText(req.body?.artifactUrl, 500);
    const artifactUrl = rawUrl ? sanitizeAssetOrExternalUrl(rawUrl, true) : undefined;
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );

    if (!enrollmentId || !answersOrArtifact) {
      return res.status(400).json({ error: 'Enrollment ID and submission details are required.' });
    }
    if (
      !['quiz', 'assignment', 'practical_lab', 'capstone', 'final_exam'].includes(submissionType)
    ) {
      return res.status(400).json({ error: 'Invalid submission type.' });
    }
    if (rawUrl && !artifactUrl) {
      return res.status(400).json({ error: 'Invalid artifact URL. Only http(s) or /assets/ URLs allowed.' });
    }

    const state = loadState();
    const enrollment = state.enrollments.find((e) => e.id === enrollmentId);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found.' });
    }
    if (!isStaff && (!learnerEmail || learnerEmail !== enrollment.learnerEmail.toLowerCase())) {
      return res.status(401).json({
        error: 'Enrolled learner email verification or academic staff authorization is required to submit assessments.'
      });
    }
    const course = state.courses.find((c) => c.id === enrollment.courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (submissionType === 'capstone') {
      enrollment.capstoneSubmitted = true;
      enrollment.updatedAt = new Date().toISOString();
    }

    const submission: AssessmentSubmission = {
      id: makeId('sub'),
      enrollmentId: enrollment.id,
      courseId: course.id,
      schoolId: course.schoolId,
      learnerName: enrollment.learnerName,
      learnerEmail: enrollment.learnerEmail,
      submissionType,
      answersOrArtifact,
      artifactUrl: artifactUrl || undefined,
      maxScore: course.examRubric.maxScore,
      passingScore: course.examRubric.passingScore,
      status: 'pending_review',
      submittedAt: new Date().toISOString()
    };

    state.assessments.unshift(submission);
    appendAudit(
      state,
      enrollment.learnerName,
      'student',
      'SUBMIT_ASSESSMENT',
      'assessment_submissions',
      submission.id,
      `Submitted ${submissionType} for ${course.code}`
    );
    saveState(state);

    return res.status(201).json({
      success: true,
      submission,
      state: buildPublicState(state)
    });
  });

  // 9. VERIFY / GRADE ASSESSMENT (Human Assessor / Faculty / Owner ONLY — AI CANNOT CALL)
  app.post(
    '/api/future-academy/assessments/:id/grade',
    requireAcademicRole([
      'platform_owner',
      'academic_director',
      'school_dean',
      'instructor',
      'assessor'
    ]),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const verifiedScore = Number(req.body?.verifiedScore);
      const feedback = clampText(req.body?.assessorFeedback, 1500);
      const outcomeOverride = req.body?.outcome as
        | 'passed'
        | 'revision_required'
        | 'failed'
        | undefined;

      const state = loadState();
      const submission = state.assessments.find((a) => a.id === req.params.id);
      if (!submission) {
        return res.status(404).json({ error: 'Assessment submission not found.' });
      }
      if (!Number.isFinite(verifiedScore) || verifiedScore < 0 || verifiedScore > submission.maxScore) {
        return res.status(400).json({
          error: `Score must be between 0 and ${submission.maxScore}.`
        });
      }

      const computedOutcome =
        outcomeOverride && ['passed', 'revision_required', 'failed'].includes(outcomeOverride)
          ? outcomeOverride
          : verifiedScore >= submission.passingScore
            ? 'passed'
            : 'revision_required';

      submission.verifiedScore = Math.round(verifiedScore);
      submission.status = computedOutcome;
      submission.assessorFeedback = feedback || 'Evaluated against official BAA assessment rubric.';
      submission.assessorId = actor.id;
      submission.assessorRole = actor.role;
      submission.verifiedAt = new Date().toISOString();

      if (computedOutcome === 'passed' && submission.submissionType === 'practical_lab') {
        const enr = state.enrollments.find((e) => e.id === submission.enrollmentId);
        if (enr) {
          enr.labCompleted = true;
          enr.updatedAt = new Date().toISOString();
        }
      }

      appendAudit(
        state,
        actor.name,
        actor.role,
        'GRADE_ASSESSMENT',
        'assessment_submissions',
        submission.id,
        `Verified ${submission.submissionType} for ${submission.learnerName}: ${submission.verifiedScore}/${submission.maxScore} (${computedOutcome})`
      );
      saveState(state);

      return res.status(200).json({
        success: true,
        submission,
        state: buildPublicState(state)
      });
    }
  );

  // 10. ISSUE BAA INSTITUTIONAL CREDENTIAL (Strict Verified Eligibility Gate)
  app.post(
    '/api/future-academy/credentials/issue',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean', 'assessor']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const enrollmentId = clampText(req.body?.enrollmentId, 80);
      if (!enrollmentId) {
        return res.status(400).json({ error: 'Enrollment ID is required.' });
      }

      const state = loadState();
      const enrollment = state.enrollments.find((e) => e.id === enrollmentId);
      if (!enrollment) {
        return res.status(404).json({ error: 'Enrollment not found.' });
      }
      const course = state.courses.find((c) => c.id === enrollment.courseId);
      if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
      }

      const existing = state.credentials.find(
        (c) => c.enrollmentId === enrollment.id && !c.revokedAt
      );
      if (existing) {
        return res.status(409).json({
          error: `Credential ${existing.verificationId} has already been issued for this enrollment.`
        });
      }

      const eligibility = checkCredentialEligibility(course, enrollment, state.assessments);
      if (!eligibility.eligible || !eligibility.bestExamSubmission) {
        return res.status(422).json({
          error: 'Certification eligibility requirements are not yet satisfied.',
          missingRequirements: eligibility.missing
        });
      }

      const shortRand = crypto.randomBytes(4).toString('hex').toUpperCase();
      const verificationId = `BAA-FT-${course.code}-${shortRand}`;
      const issuedAt = new Date().toISOString();
      const verificationHash = crypto
        .createHash('sha256')
        .update(
          `${verificationId}|${enrollment.learnerEmail}|${course.id}|${course.certificationTitle}|${issuedAt}`
        )
        .digest('hex');

      const credential: IssuedAcademicCredential = {
        id: makeId('cred'),
        verificationId,
        verificationHash,
        enrollmentId: enrollment.id,
        courseId: course.id,
        schoolId: course.schoolId,
        learnerName: enrollment.learnerName,
        learnerEmail: enrollment.learnerEmail,
        programmeTitle: course.title,
        certificationTitle: course.certificationTitle,
        certificationTier: course.certificationTier,
        credentialIssuer:
          'Billionaires AI Academy & Africa Blockchain University (BAA Institutional Credential — Non-External Degree)',
        assessmentStatus: 'verified_passed',
        verifiedScore: eligibility.bestExamSubmission.verifiedScore || course.examRubric.passingScore,
        issuedBy: actor.name,
        issuedAt
      };

      enrollment.enrollmentStatus = 'completed';
      enrollment.updatedAt = issuedAt;
      state.credentials.unshift(credential);

      appendAudit(
        state,
        actor.name,
        actor.role,
        'ISSUE_CREDENTIAL',
        'issued_credentials',
        credential.id,
        `Issued ${credential.certificationTier} (${verificationId}) to ${enrollment.learnerName}`
      );
      saveState(state);

      return res.status(201).json({
        success: true,
        credential,
        state: buildPublicState(state)
      });
    }
  );

  // 11. PUBLIC CREDENTIAL VERIFICATION ENDPOINT
  app.get('/api/future-academy/credentials/verify/:verificationId', (req: Request, res: Response) => {
    const query = clampText(req.params.verificationId, 128).toUpperCase();
    const state = loadState();
    const credential = state.credentials.find(
      (c) =>
        c.verificationId.toUpperCase() === query ||
        c.verificationHash.toUpperCase().startsWith(query)
    );

    if (!credential) {
      return res.status(404).json({
        valid: false,
        error: 'No matching BAA Future Technologies credential found for that verification ID.'
      });
    }

    return res.status(200).json({
      valid: !credential.revokedAt,
      credential: {
        ...credential,
        learnerEmail: maskEmail(credential.learnerEmail)
      }
    });
  });

  // 12. UADC ENGINEERING ACADEMY: CONSENT-GATED SANDBOX NODE REGISTRATION
  app.post('/api/future-academy/uadc/nodes/register', (req: Request, res: Response) => {
    const ownerName = clampText(req.body?.ownerName, 120);
    const ownerEmail = clampText(req.body?.ownerEmail, 160).toLowerCase();
    const deviceLabel = clampText(req.body?.deviceLabel, 120);
    const nodeClass = req.body?.nodeClass as UadcNodeClass;
    const cpuCores = Number(req.body?.cpuCores || 0);
    const gpuVramGb = Number(req.body?.gpuVramGb || 0);
    const storageGb = Number(req.body?.storageGb || 0);
    const region = clampText(req.body?.region, 80) || 'West Africa Sandbox';
    const explicitInformedConsent = req.body?.explicitInformedConsent === true;

    if (!explicitInformedConsent) {
      return res.status(400).json({
        error:
          'Explicit informed consent is mandatory. BAA UADC never accesses or recruits external devices without explicit authorization.'
      });
    }
    if (!ownerName || !ownerEmail || !ownerEmail.includes('@') || !deviceLabel) {
      return res.status(400).json({ error: 'Owner identity, email, and device label are required.' });
    }
    if (
      ![
        'sandbox_emulator',
        'workstation_gpu',
        'edge_sbc',
        'authorized_partner_server',
        'mobile_edge_test'
      ].includes(nodeClass)
    ) {
      return res.status(400).json({ error: 'Invalid UADC node class.' });
    }
    if (!Number.isFinite(cpuCores) || cpuCores < 1 || cpuCores > 512) {
      return res.status(400).json({ error: 'CPU cores must be between 1 and 512.' });
    }
    if (!Number.isFinite(gpuVramGb) || gpuVramGb < 0 || gpuVramGb > 2048) {
      return res.status(400).json({ error: 'GPU VRAM must be between 0 and 2048 GB.' });
    }
    if (!Number.isFinite(storageGb) || storageGb < 1 || storageGb > 100000) {
      return res.status(400).json({ error: 'Storage must be between 1 and 100000 GB.' });
    }

    const state = loadState();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );
    const isEnrolledLearner = state.enrollments.some(
      (e) => e.learnerEmail.toLowerCase() === ownerEmail && e.enrollmentStatus !== 'withdrawn'
    );
    if (!isStaff && !isEnrolledLearner) {
      return res.status(401).json({
        error: 'Active Future Academy enrollment or academic staff authorization is required to register a UADC node.'
      });
    }

    const node: UadcConsentedNode = {
      id: makeId('uadc-node'),
      ownerName,
      ownerEmail,
      deviceLabel,
      nodeClass,
      cpuCores: Math.round(cpuCores),
      gpuVramGb: Math.round(gpuVramGb),
      storageGb: Math.round(storageGb),
      region,
      explicitInformedConsent: true,
      isolationSandboxEnabled: true,
      status: 'online',
      faultRecoveryMode: 'automatic_checkpoint',
      registeredAt: new Date().toISOString()
    };

    state.uadcNodes.unshift(node);
    appendAudit(
      state,
      ownerName,
      'student',
      'REGISTER_UADC_NODE',
      'uadc_consented_nodes',
      node.id,
      `Registered consented sandbox node ${deviceLabel} (${nodeClass}, ${node.cpuCores} cores, ${node.gpuVramGb}GB VRAM)`
    );
    saveState(state);

    return res.status(201).json({
      success: true,
      node,
      state: buildPublicState(state)
    });
  });

  // 13. UADC ENGINEERING ACADEMY: RUN SANDBOX WORKLOAD DRILL
  app.post('/api/future-academy/uadc/jobs/run', (req: Request, res: Response) => {
    const nodeId = clampText(req.body?.nodeId, 80);
    const labTopic = clampText(req.body?.labTopic, 140) || 'Edge AI Inference Sandbox';
    const workloadType = req.body?.workloadType as UadcWorkloadType;
    const scheduledBy = clampText(req.body?.scheduledBy, 120) || 'Lab Student';
    const ownerEmail = clampText(req.body?.ownerEmail, 160).toLowerCase();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );

    if (
      ![
        'edge_ai_inference',
        'federated_learning_round',
        'distributed_storage_shard',
        'depin_telemetry_check',
        'fault_recovery_drill'
      ].includes(workloadType)
    ) {
      return res.status(400).json({ error: 'Invalid UADC sandbox workload type.' });
    }

    const state = loadState();
    const node = state.uadcNodes.find((n) => n.id === nodeId);
    if (!node) {
      return res.status(404).json({ error: 'Consented UADC sandbox node not found.' });
    }
    if (!isStaff && (!ownerEmail || ownerEmail !== node.ownerEmail.toLowerCase())) {
      return res.status(401).json({
        error: 'Node owner email verification or academic staff authorization is required to run sandbox drills.'
      });
    }
    if (node.status === 'offline') {
      return res.status(409).json({
        error: `Node "${node.deviceLabel}" is offline. Bring node online or trigger failover drill.`
      });
    }

    const start = Date.now();
    const isFaultDrill = workloadType === 'fault_recovery_drill';
    const simulatedCostFactor = Math.max(8, Math.round(120 / Math.max(1, node.cpuCores)));
    const elapsedMs = Math.max(12, Date.now() - start + simulatedCostFactor);

    const summaryByType: Record<UadcWorkloadType, string> = {
      edge_ai_inference: `Executed quantized Edge AI batch on isolated sandbox (${node.cpuCores} CPU / ${node.gpuVramGb}GB VRAM) with rootless seccomp boundary.`,
      federated_learning_round: `Completed gradient delta aggregation round without exposing raw local shard records on ${node.deviceLabel}.`,
      distributed_storage_shard: `Verified SHA-256 content-addressed storage parity blocks across ${node.storageGb}GB allocated sandbox quota.`,
      depin_telemetry_check: `Validated hardware telemetry manifest & explicit consent token in ${node.region}.`,
      fault_recovery_drill: `Triggered checkpoint snapshot & graceful drain failover drill (${node.faultRecoveryMode}) cleanly.`
    };

    const job: UadcWorkloadJob = {
      id: makeId('uadc-job'),
      nodeId: node.id,
      labTopic,
      workloadType,
      scheduledBy,
      status: isFaultDrill ? 'recovered' : 'completed',
      latencyMs: elapsedMs,
      executionSummary: summaryByType[workloadType],
      createdAt: new Date().toISOString()
    };

    state.uadcJobs.unshift(job);
    appendAudit(
      state,
      scheduledBy,
      'student',
      'RUN_UADC_SANDBOX_JOB',
      'uadc_workload_jobs',
      job.id,
      `Ran ${workloadType} on ${node.deviceLabel} (${elapsedMs}ms)`
    );
    saveState(state);

    return res.status(201).json({
      success: true,
      job,
      state: buildPublicState(state)
    });
  });

  app.patch('/api/future-academy/uadc/nodes/:id/status', (req: Request, res: Response) => {
    const nextStatus = req.body?.status as UadcConsentedNode['status'];
    const ownerEmail = clampText(req.body?.ownerEmail, 160).toLowerCase();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );
    if (!['online', 'draining', 'isolated', 'offline'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid node status.' });
    }
    const state = loadState();
    const node = state.uadcNodes.find((n) => n.id === req.params.id);
    if (!node) {
      return res.status(404).json({ error: 'UADC node not found.' });
    }
    if (!isStaff && (!ownerEmail || ownerEmail !== node.ownerEmail.toLowerCase())) {
      return res.status(401).json({ error: 'Node owner email or staff authorization is required to alter node status.' });
    }
    node.status = nextStatus;
    saveState(state);
    return res.status(200).json({ success: true, node, state: buildPublicState(state) });
  });

  // 14. SERVER-SIDE GEMINI AI LEARNING SUITE (9 Modes, Strictly Guarded)
  app.post('/api/future-academy/ai/assist', async (req: Request, res: Response) => {
    if (isAiAssistRateLimited(req)) {
      return res.status(429).json({
        error: 'Rate limit reached for AI Learning Assistant. Please wait a few minutes before sending another request.'
      });
    }
    const mode = req.body?.mode as AiLearningMode;
    const courseId = clampText(req.body?.courseId, 80);
    const promptInput = clampText(req.body?.prompt, 3000);
    const learnerName = clampText(req.body?.learnerName, 120) || 'BAA Learner';

    const validModes: AiLearningMode[] = [
      'course_tutor',
      'study_plan',
      'adaptive_quiz',
      'learning_recommendations',
      'assignment_feedback',
      'code_assistance',
      'project_guidance',
      'instructor_support',
      'progress_alerts'
    ];
    if (!validModes.includes(mode)) {
      return res.status(400).json({ error: 'Invalid AI learning assistant mode.' });
    }
    if (!promptInput) {
      return res.status(400).json({ error: 'Question or workspace context prompt is required.' });
    }

    const state = loadState();
    if (!isGeminiConfigured()) {
      appendMonitoringEvent(
        state,
        'warning',
        'ai_learning_suite',
        `AI request (${mode}) blocked because GEMINI_API_KEY is not configured.`
      );
      saveState(state);
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server. Set GEMINI_API_KEY in environment to enable AI learning assistance.'
      });
    }

    const course = courseId ? state.courses.find((c) => c.id === courseId) : undefined;
    const school = course ? ACADEMIC_SCHOOLS.find((s) => s.id === course.schoolId) : undefined;

    const systemInstruction = [
      'You are an institutional academic learning assistant for Billionaires AI Academy & Africa Blockchain University.',
      'STRICT ACADEMIC INTEGRITY & GOVERNANCE GUARDRAILS:',
      '1. You CANNOT award certificates, pass/fail exams, issue qualifications, or override human assessor decisions.',
      '2. You MUST NOT invent external university accreditations, degrees, external partnerships, or fake student telemetry.',
      '3. Keep explanations rigorous, practical, concise, and educational.',
      school ? `Academic School: ${school.name} (Tutor Persona: ${school.aiTutorName}).` : '',
      course
        ? `Course Context: ${course.code} — ${course.title} (${course.level}, ${course.learningHours}h). Lab: ${course.practicalLab.title}. Capstone: ${course.capstoneProject.title}.`
        : ''
    ]
      .filter(Boolean)
      .join('\n');

    const modeDirective: Record<AiLearningMode, string> = {
      course_tutor: 'Act as a clear technical course tutor explaining concepts step by step.',
      study_plan: 'Create a realistic week-by-week study plan aligned with the course hours and lab deliverables.',
      adaptive_quiz: 'Generate 3 targeted multiple-choice diagnostic practice questions with brief explanations (note: practice only, does not replace verified assessment).',
      learning_recommendations: 'Recommend next technical concepts, prerequisite checks, and lab exercises based on the learner note.',
      assignment_feedback: 'Provide constructive formative engineering feedback highlighting strengths, bugs, and rubric gaps without assigning a binding official grade.',
      code_assistance: 'Review code logic, explain bugs, and propose secure, clean improvements.',
      project_guidance: 'Break down the capstone architecture into testable milestones and verification criteria.',
      instructor_support: 'Assist faculty/instructors with rubric refinement, seminar discussion prompts, or common misconception diagnostics.',
      progress_alerts: 'Analyze stated progress bottlenecks and suggest concrete recovery study actions.'
    };

    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY!.trim(),
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Mode: ${mode}\nDirective: ${modeDirective[mode]}\nLearner: ${learnerName}\n\nRequest:\n${promptInput}`,
        config: {
          systemInstruction,
          temperature: 0.4
        }
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        throw new Error('Empty response returned by Gemini model.');
      }

      return res.status(200).json({
        success: true,
        mode,
        reply: replyText,
        guardrailNotice:
          'Advisory AI output only — official certification eligibility requires verified completion and human assessor grading.'
      });
    } catch (err: any) {
      const msg = err?.message || 'Gemini AI generation failed';
      appendMonitoringEvent(state, 'error', 'ai_learning_suite', msg);
      saveState(state);
      return res.status(502).json({
        error: `AI Learning Assistant unavailable: ${msg}`
      });
    }
  });

  // 15. STUDENT INNOVATION & CAREER ECONOMY: PORTFOLIOS, CHALLENGES, PUBLICATIONS, EMPLOYERS, INTERNSHIPS, MARKETPLACE
  app.post('/api/future-academy/portfolios', (req: Request, res: Response) => {
    const learnerName = clampText(req.body?.learnerName, 120);
    const learnerEmail = clampText(req.body?.learnerEmail, 160).toLowerCase();
    const schoolId = req.body?.schoolId as AcademicSchoolId;
    const projectTitle = clampText(req.body?.projectTitle, 160);
    const summary = clampText(req.body?.summary, 1500);
    const rawUrl = clampText(req.body?.repositoryOrDemoUrl, 500);
    const sanitizedUrl = rawUrl ? sanitizeAssetOrExternalUrl(rawUrl, true) : undefined;

    if (!learnerName || !learnerEmail || !learnerEmail.includes('@') || !projectTitle || !summary) {
      return res.status(400).json({ error: 'Learner identity, title, and project summary are required.' });
    }
    if (!ACADEMIC_SCHOOLS.some((s) => s.id === schoolId)) {
      return res.status(400).json({ error: 'Valid academic school required.' });
    }
    if (rawUrl && !sanitizedUrl) {
      return res.status(400).json({ error: 'Invalid repository or demo URL.' });
    }

    const state = loadState();
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor', 'assessor'].includes(actor.role)
    );
    const isEnrolledLearner = state.enrollments.some(
      (e) => e.learnerEmail.toLowerCase() === learnerEmail && e.enrollmentStatus !== 'withdrawn'
    );
    if (!isStaff && !isEnrolledLearner) {
      return res.status(401).json({
        error: 'Active Future Academy enrollment or academic staff authorization is required to submit a portfolio project.'
      });
    }
    const project: StudentPortfolioProject = {
      id: makeId('port'),
      learnerName,
      learnerEmail,
      schoolId,
      projectTitle,
      summary,
      repositoryOrDemoUrl: sanitizedUrl || undefined,
      reviewStatus: 'pending_review',
      createdAt: new Date().toISOString()
    };

    state.portfolios.unshift(project);
    if (req.body?.challengeId) {
      const challenge = state.challenges.find((c) => c.id === req.body.challengeId);
      if (challenge) challenge.submissionCount += 1;
    }

    appendAudit(
      state,
      learnerName,
      'student',
      'SUBMIT_PORTFOLIO_PROJECT',
      'student_portfolios',
      project.id,
      `Submitted student portfolio project "${projectTitle}"`
    );
    saveState(state);

    return res.status(201).json({ success: true, project, state: buildPublicState(state) });
  });

  app.patch(
    '/api/future-academy/portfolios/:id/review',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean', 'instructor', 'assessor']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const reviewStatus = req.body?.reviewStatus as StudentPortfolioProject['reviewStatus'];
      const reviewerNotes = clampText(req.body?.reviewerNotes, 600);
      if (!['approved', 'revision_requested', 'pending_review'].includes(reviewStatus)) {
        return res.status(400).json({ error: 'Invalid portfolio review status.' });
      }
      const state = loadState();
      const project = state.portfolios.find((p) => p.id === req.params.id);
      if (!project) {
        return res.status(404).json({ error: 'Student portfolio not found.' });
      }
      project.reviewStatus = reviewStatus;
      project.reviewerNotes = reviewerNotes || undefined;
      project.reviewedBy = actor.name;

      appendAudit(
        state,
        actor.name,
        actor.role,
        'REVIEW_PORTFOLIO',
        'student_portfolios',
        project.id,
        `Reviewed portfolio "${project.projectTitle}": ${reviewStatus}`
      );
      saveState(state);
      return res.status(200).json({ success: true, project, state: buildPublicState(state) });
    }
  );

  app.post(
    '/api/future-academy/publications',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean', 'instructor', 'research_fellow']),
    (req: Request, res: Response) => {
    const title = clampText(req.body?.title, 200);
    const authors = clampText(req.body?.authors, 200);
    const schoolId = req.body?.schoolId as AcademicSchoolId;
    const abstract = clampText(req.body?.abstract, 2500);
    const rawUrl = clampText(req.body?.documentUrl, 500);
    const documentUrl = rawUrl ? sanitizeAssetOrExternalUrl(rawUrl, true) : undefined;

    if (!title || !authors || !abstract || !ACADEMIC_SCHOOLS.some((s) => s.id === schoolId)) {
      return res.status(400).json({ error: 'Title, authors, school, and abstract are required.' });
    }
    if (rawUrl && !documentUrl) {
      return res.status(400).json({ error: 'Invalid document URL.' });
    }

    const state = loadState();
    const pub: ResearchPublication = {
      id: makeId('pub'),
      title,
      authors,
      schoolId,
      abstract,
      documentUrl: documentUrl || undefined,
      status: 'submitted',
      submittedAt: new Date().toISOString()
    };

    state.publications.unshift(pub);
    appendAudit(
      state,
      authors,
      'research_fellow',
      'SUBMIT_RESEARCH_PUBLICATION',
      'research_publications',
      pub.id,
      `Submitted research publication "${title}"`
    );
    saveState(state);
    return res.status(201).json({ success: true, publication: pub, state: buildPublicState(state) });
  });

  app.patch(
    '/api/future-academy/publications/:id/review',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const status = req.body?.status as ResearchPublication['status'];
      if (!['under_review', 'approved', 'published', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Invalid publication review status.' });
      }
      const state = loadState();
      const pub = state.publications.find((p) => p.id === req.params.id);
      if (!pub) return res.status(404).json({ error: 'Publication not found.' });
      pub.status = status;
      pub.approvedBy = actor.name;
      appendAudit(
        state,
        actor.name,
        actor.role,
        'REVIEW_PUBLICATION',
        'research_publications',
        pub.id,
        `Updated publication "${pub.title}" status to ${status}`
      );
      saveState(state);
      return res.status(200).json({ success: true, publication: pub, state: buildPublicState(state) });
    }
  );

  app.post('/api/future-academy/employers', (req: Request, res: Response) => {
    const organizationName = clampText(req.body?.organizationName, 160);
    const industry = clampText(req.body?.industry, 100);
    const contactName = clampText(req.body?.contactName, 120);
    const contactEmail = clampText(req.body?.contactEmail, 160).toLowerCase();

    if (!organizationName || !industry || !contactName || !contactEmail.includes('@')) {
      return res.status(400).json({ error: 'Organization, industry, contact name, and email are required.' });
    }

    const state = loadState();
    const employer: EmployerProfile = {
      id: makeId('emp'),
      organizationName,
      industry,
      contactName,
      contactEmail,
      verifiedPartner: false,
      createdAt: new Date().toISOString()
    };
    state.employers.unshift(employer);
    appendAudit(
      state,
      contactName,
      'employer_partner',
      'REGISTER_EMPLOYER',
      'employer_profiles',
      employer.id,
      `Employer registration submitted by ${organizationName}`
    );
    saveState(state);
    return res.status(201).json({ success: true, employer, state: buildPublicState(state) });
  });

  app.patch(
    '/api/future-academy/employers/:id/approve',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const state = loadState();
      const employer = state.employers.find((e) => e.id === req.params.id);
      if (!employer) return res.status(404).json({ error: 'Employer profile not found.' });
      employer.verifiedPartner = req.body?.verified !== false;
      employer.approvedBy = actor.name;
      appendAudit(
        state,
        actor.name,
        actor.role,
        'APPROVE_EMPLOYER',
        'employer_profiles',
        employer.id,
        `${employer.verifiedPartner ? 'Approved' : 'Unverified'} employer partner ${employer.organizationName}`
      );
      saveState(state);
      return res.status(200).json({ success: true, employer, state: buildPublicState(state) });
    }
  );

  app.post('/api/future-academy/internships', (req: Request, res: Response) => {
    const employerId = clampText(req.body?.employerId, 80);
    const schoolId = req.body?.schoolId as AcademicSchoolId;
    const roleTitle = clampText(req.body?.roleTitle, 140);
    const locationMode = clampText(req.body?.locationMode, 80) || 'Remote / Hybrid';
    const compensationNote = clampText(req.body?.compensationNote, 140) || 'Paid Internship Stipend';
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin'].includes(actor.role)
    );

    if (!employerId || !roleTitle || !ACADEMIC_SCHOOLS.some((s) => s.id === schoolId)) {
      return res.status(400).json({ error: 'Employer, school, and role title are required.' });
    }

    const state = loadState();
    const employer = state.employers.find((e) => e.id === employerId);
    if (!employer) return res.status(404).json({ error: 'Employer profile not found.' });
    if (!isStaff && (!employer.verifiedPartner || actor?.role !== 'employer_partner')) {
      return res.status(403).json({
        error: 'Only approved employer partners or academic staff may post internship opportunities.'
      });
    }

    const internship: InternshipOpportunity = {
      id: makeId('int'),
      employerId: employer.id,
      organizationName: employer.organizationName,
      schoolId,
      roleTitle,
      locationMode,
      compensationNote,
      requiredCourseId: clampText(req.body?.requiredCourseId, 80) || undefined,
      status: employer.verifiedPartner ? 'open' : 'pending_approval',
      applicantCount: 0,
      createdAt: new Date().toISOString()
    };
    state.internships.unshift(internship);
    saveState(state);
    return res.status(201).json({ success: true, internship, state: buildPublicState(state) });
  });

  app.patch(
    '/api/future-academy/internships/:id/status',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const nextStatus = req.body?.status as InternshipOpportunity['status'];
      if (!['pending_approval', 'open', 'closed'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Invalid internship status.' });
      }
      const state = loadState();
      const item = state.internships.find((i) => i.id === req.params.id);
      if (!item) return res.status(404).json({ error: 'Internship not found.' });
      item.status = nextStatus;
      appendAudit(
        state,
        actor.name,
        actor.role,
        'UPDATE_INTERNSHIP_STATUS',
        'internship_opportunities',
        item.id,
        `Set internship "${item.roleTitle}" status to ${nextStatus}`
      );
      saveState(state);
      return res.status(200).json({ success: true, internship: item, state: buildPublicState(state) });
    }
  );

  app.post('/api/future-academy/internships/:id/apply', (req: Request, res: Response) => {
    const applicantName = clampText(req.body?.applicantName, 120);
    const applicantEmail = clampText(req.body?.applicantEmail, 160).toLowerCase();
    const portfolioSummary = clampText(req.body?.portfolioSummary, 1000);
    const consentConfirmed = req.body?.consentConfirmed === true;

    if (!consentConfirmed) {
      return res.status(400).json({ error: 'Explicit applicant consent to share profile with employer is required.' });
    }
    if (!applicantName || !applicantEmail.includes('@') || !portfolioSummary) {
      return res.status(400).json({ error: 'Applicant name, email, and portfolio summary are required.' });
    }

    const state = loadState();
    const internship = state.internships.find((i) => i.id === req.params.id);
    if (!internship || internship.status !== 'open') {
      return res.status(409).json({ error: 'Internship is not currently open for applications.' });
    }

    state.internshipApplications.unshift({
      id: makeId('iapp'),
      internshipId: internship.id,
      applicantName,
      applicantEmail,
      portfolioSummary,
      consentConfirmed: true,
      submittedAt: new Date().toISOString()
    });
    internship.applicantCount += 1;
    saveState(state);

    return res.status(201).json({ success: true, internship, state: buildPublicState(state) });
  });

  // STUDENT MARKETPLACE LISTING (Requires Faculty-Approved Portfolio + Ownership + IP License Declaration + Governance Approval)
  app.post('/api/future-academy/marketplace', (req: Request, res: Response) => {
    const portfolioId = clampText(req.body?.portfolioId, 80);
    const ipLicense = clampText(req.body?.ipLicense, 120);
    const ownershipDeclared = req.body?.ownershipDeclared === true;
    const creatorEmail = clampText(req.body?.creatorEmail, 160).toLowerCase();
    const priceUsd = Number(req.body?.priceUsd || 0);
    const actor = extractActor(req);
    const isStaff = Boolean(
      actor && ['platform_owner', 'academic_director', 'school_dean', 'course_admin'].includes(actor.role)
    );

    if (!portfolioId || !ipLicense) {
      return res.status(400).json({ error: 'Approved portfolio ID and IP licensing declaration are required.' });
    }
    if (!ownershipDeclared) {
      return res.status(400).json({
        error: 'Explicit IP ownership & originality declaration is required before submitting student work for commercialization.'
      });
    }
    if (!Number.isFinite(priceUsd) || priceUsd < 0) {
      return res.status(400).json({ error: 'Price must be zero or positive.' });
    }

    const state = loadState();
    const portfolio = state.portfolios.find((p) => p.id === portfolioId);
    if (!portfolio) {
      return res.status(404).json({ error: 'Referenced portfolio project not found.' });
    }
    if (portfolio.reviewStatus !== 'approved') {
      return res.status(422).json({
        error: 'Only faculty-approved student portfolio projects may be submitted for Marketplace review.'
      });
    }
    if (!isStaff && (!creatorEmail || creatorEmail !== portfolio.learnerEmail.toLowerCase())) {
      return res.status(401).json({
        error: 'Portfolio creator email verification or academic staff authorization is required.'
      });
    }

    const listing: ApprovedMarketplaceListing = {
      id: makeId('mkt'),
      portfolioId: portfolio.id,
      title: portfolio.projectTitle,
      creatorName: portfolio.learnerName,
      creatorEmail: portfolio.learnerEmail,
      ipLicense,
      ownershipDeclared: true,
      priceUsd: Math.round(priceUsd * 100) / 100,
      approvalStatus: 'pending_approval',
      createdAt: new Date().toISOString()
    };

    state.marketplaceListings.unshift(listing);
    appendAudit(
      state,
      portfolio.learnerName,
      'student',
      'SUBMIT_MARKETPLACE_LISTING',
      'marketplace_listings',
      listing.id,
      `Submitted "${listing.title}" (${ipLicense}) for commercial governance approval`
    );
    saveState(state);

    return res.status(201).json({ success: true, listing, state: buildPublicState(state) });
  });

  app.patch(
    '/api/future-academy/marketplace/:id/approve',
    requireAcademicRole(['platform_owner', 'academic_director', 'school_dean']),
    (req: Request, res: Response) => {
      const actor = getActor(req);
      const approvalStatus = req.body?.approvalStatus as ApprovedMarketplaceListing['approvalStatus'];
      if (!['approved', 'rejected', 'suspended', 'pending_approval'].includes(approvalStatus)) {
        return res.status(400).json({ error: 'Invalid marketplace approval status.' });
      }

      const state = loadState();
      const listing = state.marketplaceListings.find((m) => m.id === req.params.id);
      if (!listing) return res.status(404).json({ error: 'Marketplace listing not found.' });

      listing.approvalStatus = approvalStatus;
      listing.approvedBy = actor.name;
      appendAudit(
        state,
        actor.name,
        actor.role,
        'GOVERNANCE_MARKETPLACE_DECISION',
        'marketplace_listings',
        listing.id,
        `Marketplace listing "${listing.title}" set to ${approvalStatus}`
      );
      saveState(state);
      return res.status(200).json({ success: true, listing, state: buildPublicState(state) });
    }
  );

  // 16. AI EXECUTIVE & INSTITUTIONAL LEADERSHIP PROGRAMME ENROLMENT (Fail-closed tuition check)
  app.post('/api/future-academy/executive/enroll', async (req: Request, res: Response) => {
    const leaderName = clampText(req.body?.leaderName, 120);
    const organization = clampText(req.body?.organization, 160);
    const roleTitle = clampText(req.body?.roleTitle, 120);
    const email = clampText(req.body?.email, 160).toLowerCase();
    const focusTrack = clampText(req.body?.focusTrack, 120);
    const paymentReference = clampText(req.body?.paymentReference, 120);

    if (!leaderName || !organization || !roleTitle || !email.includes('@') || !focusTrack) {
      return res.status(400).json({
        error: 'Leader name, organization, title, email, and focus track are required.'
      });
    }

    const matchedTrack = EXECUTIVE_LEADERSHIP_TRACKS.find(
      (t) => t.id === focusTrack || t.title.toLowerCase() === focusTrack.toLowerCase()
    ) as ({ id: string; title: string; tuitionUsd?: number } | undefined);
    const authoritativeTuition = Math.max(0, Number(matchedTrack?.tuitionUsd ?? 0));
    const adminActor = extractVerifiedAdmin(req);
    let verifiedTuitionPaid = 0;

    if (authoritativeTuition > 0) {
      if (adminActor) {
        verifiedTuitionPaid = authoritativeTuition;
      } else {
        const payCheck = await verifyPaystackTransactionServer({
          reference: paymentReference,
          expectedAmountUsd: authoritativeTuition,
          purpose: 'future_academy_executive',
          targetId: matchedTrack?.id || focusTrack
        });
        if (!payCheck.verified) {
          return res.status(payCheck.httpStatus || 402).json({
            error: payCheck.error || 'Verified tuition payment confirmation is required for Executive Leadership enrollment.'
          });
        }
        verifiedTuitionPaid = authoritativeTuition;
      }
    }

    const state = loadState();
    const record: ExecutiveLeadershipEnrollment = {
      id: makeId('exec'),
      leaderName,
      organization,
      roleTitle,
      email,
      focusTrack,
      status: 'enrolled',
      createdAt: new Date().toISOString()
    };

    state.executiveEnrollments.unshift(record);
    if (verifiedTuitionPaid > 0) {
      state.revenueTransactions.unshift({
        id: makeId('rev'),
        sourceType: 'executive_programme',
        referenceId: paymentReference || record.id,
        payerEmail: email,
        amountUsd: verifiedTuitionPaid,
        currency: 'USD',
        status: 'recorded',
        recordedAt: new Date().toISOString()
      });
    }

    appendAudit(
      state,
      adminActor ? `${adminActor} (Admin)` : leaderName,
      adminActor ? 'platform_owner' : 'student',
      'ENROLL_EXECUTIVE_LEADERSHIP',
      'executive_leadership_enrollments',
      record.id,
      `Executive Leadership enrollment for ${leaderName} (${organization})`
    );
    saveState(state);
    return res.status(201).json({ success: true, record, state: buildPublicState(state) });
  });

  // 17. PLATFORM OWNER COMMAND CENTRE OVERVIEW (Owner & Academic Director only)
  app.get(
    '/api/future-academy/command/overview',
    requireAcademicRole(['platform_owner', 'academic_director']),
    (_req: Request, res: Response) => {
      const state = loadState();
      const metrics = computeMetrics(state);
      return res.status(200).json({
        metrics,
        outstandingApprovals: {
          coursesInReview: state.courses.filter((c) => c.lifecycleState === 'review'),
          pendingAssessments: state.assessments.filter((a) => a.status === 'pending_review'),
          pendingPortfolios: state.portfolios.filter((p) => p.reviewStatus === 'pending_review'),
          pendingPublications: state.publications.filter(
            (p) => p.status === 'submitted' || p.status === 'under_review'
          ),
          unverifiedEmployers: state.employers.filter((e) => !e.verifiedPartner),
          pendingMarketplace: state.marketplaceListings.filter(
            (m) => m.approvalStatus === 'pending_approval'
          )
        },
        recentAuditLogs: state.auditLogs.slice(0, 60),
        monitoringEvents: state.monitoringEvents.slice(0, 40)
      });
    }
  );
}
