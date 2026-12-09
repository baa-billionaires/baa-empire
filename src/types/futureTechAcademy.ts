export type AcademicSchoolId =
  | 'school-ai-gen'
  | 'school-agents-cog'
  | 'school-blockchain-web3'
  | 'school-uadc-eng'
  | 'school-iot-robotics'
  | 'school-regenerative-frontier';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export type CourseLifecycleState =
  | 'draft'
  | 'review'
  | 'approved'
  | 'published'
  | 'suspended'
  | 'archived';

export type CertificationTier =
  | 'Foundation Certificate'
  | 'Professional Certificate'
  | 'Advanced Professional Diploma'
  | 'Specialist Architect Certification'
  | 'Research and Innovation Fellowship';

export type AcademicRbacRole =
  | 'platform_owner'
  | 'academic_director'
  | 'school_dean'
  | 'course_admin'
  | 'instructor'
  | 'assessor'
  | 'student'
  | 'research_fellow'
  | 'employer_partner';

export interface AcademicSchool {
  id: AcademicSchoolId;
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  deanName: string;
  aiTutorName: string;
  focusAreas: string[];
  accentColor: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  durationMinutes: number;
  lessonType: 'video' | 'reading' | 'lab_brief' | 'quiz_check';
  summary: string;
  videoUrl?: string;
  downloadableMaterialTitle?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  estimatedHours: number;
  summary: string;
  lessons: CourseLesson[];
}

export interface AcademicCourse {
  id: string;
  code: string;
  schoolId: AcademicSchoolId;
  specialization: string;
  title: string;
  description: string;
  learningObjectives: string[];
  learningOutcomes: string[];
  entryRequirements: string[];
  prerequisites: string[];
  level: CourseLevel;
  durationWeeks: number;
  learningHours: number;
  instructorName: string;
  aiTutorName: string;
  modules: CourseModule[];
  interactiveAssessmentSummary: string;
  practicalLab: {
    title: string;
    environment: string;
    deliverables: string[];
  };
  capstoneProject: {
    title: string;
    brief: string;
    evaluationFocus: string[];
  };
  examRubric: {
    passingScore: number;
    maxScore: number;
    format: string;
    criteria: { label: string; weightPercent: number }[];
  };
  certificationId: string;
  certificationTitle: string;
  certificationTier: CertificationTier;
  eligibilityRequirements: string[];
  careerPathways: string[];
  relatedCourseIds: string[];
  tuitionUsd: number;
  lifecycleState: CourseLifecycleState;
  isCurriculumTemplate: boolean;
  createdBy: string;
  approvedBy?: string;
  publishedAt?: string;
  updatedAt: string;
}

export interface CourseEnrollment {
  id: string;
  courseId: string;
  learnerId: string;
  learnerName: string;
  learnerEmail: string;
  programmeTrack: string;
  enrollmentStatus: 'active' | 'completed' | 'withdrawn';
  completedModuleIds: string[];
  completedLessonIds: string[];
  labCompleted: boolean;
  capstoneSubmitted: boolean;
  tuitionPaidUsd: number;
  enrolledAt: string;
  updatedAt: string;
}

export type AssessmentSubmissionType =
  | 'quiz'
  | 'assignment'
  | 'practical_lab'
  | 'capstone'
  | 'final_exam';

export type AssessmentVerificationStatus =
  | 'pending_review'
  | 'passed'
  | 'revision_required'
  | 'failed';

export interface AssessmentSubmission {
  id: string;
  enrollmentId: string;
  courseId: string;
  schoolId: AcademicSchoolId;
  learnerName: string;
  learnerEmail: string;
  submissionType: AssessmentSubmissionType;
  answersOrArtifact: string;
  artifactUrl?: string;
  maxScore: number;
  verifiedScore?: number;
  passingScore: number;
  status: AssessmentVerificationStatus;
  assessorFeedback?: string;
  assessorId?: string;
  assessorRole?: AcademicRbacRole;
  submittedAt: string;
  verifiedAt?: string;
}

export interface IssuedAcademicCredential {
  id: string;
  verificationId: string;
  verificationHash: string;
  enrollmentId: string;
  courseId: string;
  schoolId: AcademicSchoolId;
  learnerName: string;
  learnerEmail: string;
  programmeTitle: string;
  certificationTitle: string;
  certificationTier: CertificationTier;
  credentialIssuer: string;
  assessmentStatus: 'verified_passed';
  verifiedScore: number;
  issuedBy: string;
  issuedAt: string;
  revokedAt?: string;
}

export type UadcNodeClass =
  | 'sandbox_emulator'
  | 'workstation_gpu'
  | 'edge_sbc'
  | 'authorized_partner_server'
  | 'mobile_edge_test';

export interface UadcConsentedNode {
  id: string;
  ownerName: string;
  ownerEmail: string;
  deviceLabel: string;
  nodeClass: UadcNodeClass;
  cpuCores: number;
  gpuVramGb: number;
  storageGb: number;
  region: string;
  explicitInformedConsent: true;
  isolationSandboxEnabled: boolean;
  status: 'online' | 'draining' | 'isolated' | 'offline';
  faultRecoveryMode: string;
  registeredAt: string;
}

export type UadcWorkloadType =
  | 'edge_ai_inference'
  | 'federated_learning_round'
  | 'distributed_storage_shard'
  | 'depin_telemetry_check'
  | 'fault_recovery_drill';

export interface UadcWorkloadJob {
  id: string;
  nodeId: string;
  labTopic: string;
  workloadType: UadcWorkloadType;
  scheduledBy: string;
  status: 'queued' | 'running' | 'completed' | 'recovered';
  latencyMs: number;
  executionSummary: string;
  createdAt: string;
}

export interface StudentPortfolioProject {
  id: string;
  learnerName: string;
  learnerEmail: string;
  schoolId: AcademicSchoolId;
  projectTitle: string;
  summary: string;
  repositoryOrDemoUrl?: string;
  reviewStatus: 'pending_review' | 'approved' | 'revision_requested';
  reviewerNotes?: string;
  reviewedBy?: string;
  createdAt: string;
}

export interface InnovationChallenge {
  id: string;
  title: string;
  schoolId: AcademicSchoolId;
  brief: string;
  status: 'open' | 'evaluating' | 'closed';
  submissionCount: number;
  createdAt: string;
}

export interface ResearchPublication {
  id: string;
  title: string;
  authors: string;
  schoolId: AcademicSchoolId;
  abstract: string;
  documentUrl?: string;
  status: 'submitted' | 'under_review' | 'approved' | 'published' | 'rejected';
  approvedBy?: string;
  submittedAt: string;
}

export interface EmployerProfile {
  id: string;
  organizationName: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  verifiedPartner: boolean;
  approvedBy?: string;
  createdAt: string;
}

export interface InternshipOpportunity {
  id: string;
  employerId: string;
  organizationName: string;
  schoolId: AcademicSchoolId;
  roleTitle: string;
  locationMode: string;
  compensationNote: string;
  requiredCourseId?: string;
  status: 'pending_approval' | 'open' | 'closed';
  applicantCount: number;
  createdAt: string;
}

export interface ApprovedMarketplaceListing {
  id: string;
  portfolioId: string;
  title: string;
  creatorName: string;
  creatorEmail: string;
  ipLicense: string;
  ownershipDeclared: true;
  priceUsd: number;
  approvalStatus: 'pending_approval' | 'approved' | 'rejected' | 'suspended';
  approvedBy?: string;
  createdAt: string;
}

export interface ExecutiveLeadershipEnrollment {
  id: string;
  leaderName: string;
  organization: string;
  roleTitle: string;
  email: string;
  focusTrack: string;
  status: 'enrolled' | 'active_briefing' | 'completed';
  createdAt: string;
}

export interface AcademicRoleMember {
  id: string;
  fullName: string;
  email: string;
  role: AcademicRbacRole;
  schoolId?: AcademicSchoolId;
  status: 'active' | 'suspended';
  assignedBy: string;
  createdAt: string;
}

export interface RevenueTransactionRecord {
  id: string;
  sourceType: 'course_tuition' | 'executive_programme' | 'approved_marketplace_license';
  referenceId: string;
  payerEmail: string;
  amountUsd: number;
  currency: string;
  status: 'recorded' | 'verified' | 'refunded';
  recordedAt: string;
}

export interface AcademyAuditLog {
  id: string;
  actorName: string;
  actorRole: AcademicRbacRole | 'system';
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface PlatformMonitoringEvent {
  id: string;
  severity: 'info' | 'warning' | 'error';
  subsystem: string;
  message: string;
  createdAt: string;
}

export type AiLearningMode =
  | 'course_tutor'
  | 'study_plan'
  | 'adaptive_quiz'
  | 'learning_recommendations'
  | 'assignment_feedback'
  | 'code_assistance'
  | 'project_guidance'
  | 'instructor_support'
  | 'progress_alerts';

export interface SchoolTelemetrySummary {
  schoolId: AcademicSchoolId;
  courseCount: number;
  publishedCourseCount: number;
  certificationCount: number;
  actualEnrollments: number;
  completedEnrollments: number;
  completionRatePercent: number;
  pendingAssessments: number;
  passedAssessments: number;
  practicalProjects: number;
  approvedPublications: number;
  issuedCredentials: number;
}

export interface FutureTechAcademyComputedMetrics {
  totalCourses: number;
  publishedCourses: number;
  activeProgrammes: number;
  actualStudentEnrollments: number;
  completedEnrollments: number;
  completionRatePercent: number;
  verifiedAssessmentCount: number;
  assessmentPassRatePercent: number;
  issuedCredentialsCount: number;
  pendingAssessmentQueueCount: number;
  outstandingApprovalsCount: number;
  actualRevenueCollectedUsd: number;
  activeRoleMembersCount: number;
  consentedUadcNodesCount: number;
  uadcWorkloadRunsCount: number;
  geminiConfigured: boolean;
  storageHealthy: boolean;
  errorEventsCount: number;
  schoolSummaries: SchoolTelemetrySummary[];
}

export interface FutureTechAcademyPublicState {
  schools: AcademicSchool[];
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
  marketplaceListings: ApprovedMarketplaceListing[];
  executiveEnrollments: ExecutiveLeadershipEnrollment[];
  roleMembers: AcademicRoleMember[];
  revenueTransactions: RevenueTransactionRecord[];
  auditLogs: AcademyAuditLog[];
  monitoringEvents: PlatformMonitoringEvent[];
  metrics: FutureTechAcademyComputedMetrics;
  updatedAt: string;
}
