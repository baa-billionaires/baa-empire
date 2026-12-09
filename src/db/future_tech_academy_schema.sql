-- =============================================================================
-- BAA FUTURE TECHNOLOGIES & PROFESSIONAL CERTIFICATION ACADEMY
-- Relational SQL Schema & Row-Level Security (RLS) Migration
-- =============================================================================
-- Preserves existing BAA tables; adds independent academic schools, 30 flagship
-- certifications, lifecycle-governed course delivery, UADC sandbox labs,
-- student innovation/career economy, special programmes & 9-role RBAC.
-- Strictly avoids inventing external accreditations or degrees.
-- =============================================================================

CREATE TABLE IF NOT EXISTS academic_schools (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  dean_name TEXT NOT NULL,
  ai_tutor_name TEXT NOT NULL,
  focus_areas JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_courses (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  specialization TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  learning_objectives JSONB NOT NULL DEFAULT '[]',
  learning_outcomes JSONB NOT NULL DEFAULT '[]',
  entry_requirements JSONB NOT NULL DEFAULT '[]',
  prerequisites JSONB NOT NULL DEFAULT '[]',
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  duration_weeks INTEGER NOT NULL CHECK (duration_weeks > 0),
  learning_hours INTEGER NOT NULL CHECK (learning_hours > 0),
  instructor_name TEXT NOT NULL,
  ai_tutor_name TEXT NOT NULL,
  modules JSONB NOT NULL DEFAULT '[]',
  practical_lab JSONB NOT NULL,
  capstone_project JSONB NOT NULL,
  exam_rubric JSONB NOT NULL,
  certification_id TEXT NOT NULL,
  certification_title TEXT NOT NULL,
  certification_tier TEXT NOT NULL CHECK (
    certification_tier IN (
      'Foundation Certificate',
      'Professional Certificate',
      'Advanced Professional Diploma',
      'Specialist Architect Certification',
      'Research and Innovation Fellowship'
    )
  ),
  eligibility_requirements JSONB NOT NULL DEFAULT '[]',
  career_pathways JSONB NOT NULL DEFAULT '[]',
  related_course_ids JSONB NOT NULL DEFAULT '[]',
  tuition_usd NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tuition_usd >= 0),
  lifecycle_state TEXT NOT NULL DEFAULT 'draft' CHECK (
    lifecycle_state IN ('draft', 'review', 'approved', 'published', 'suspended', 'archived')
  ),
  is_curriculum_template BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT NOT NULL,
  approved_by TEXT,
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academic_courses_school ON academic_courses(school_id);
CREATE INDEX IF NOT EXISTS idx_academic_courses_state ON academic_courses(lifecycle_state);

CREATE TABLE IF NOT EXISTS course_enrollments (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES academic_courses(id) ON DELETE CASCADE,
  learner_id TEXT NOT NULL,
  learner_name TEXT NOT NULL,
  learner_email TEXT NOT NULL,
  programme_track TEXT NOT NULL DEFAULT 'general_academy',
  enrollment_status TEXT NOT NULL DEFAULT 'active' CHECK (
    enrollment_status IN ('active', 'completed', 'withdrawn')
  ),
  completed_module_ids JSONB NOT NULL DEFAULT '[]',
  completed_lesson_ids JSONB NOT NULL DEFAULT '[]',
  lab_completed BOOLEAN NOT NULL DEFAULT FALSE,
  capstone_submitted BOOLEAN NOT NULL DEFAULT FALSE,
  tuition_paid_usd NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tuition_paid_usd >= 0),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_course_enrollments_course ON course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_learner ON course_enrollments(learner_email);

CREATE TABLE IF NOT EXISTS assessment_submissions (
  id TEXT PRIMARY KEY,
  enrollment_id TEXT NOT NULL REFERENCES course_enrollments(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES academic_courses(id) ON DELETE CASCADE,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  learner_name TEXT NOT NULL,
  learner_email TEXT NOT NULL,
  submission_type TEXT NOT NULL CHECK (submission_type IN ('quiz', 'assignment', 'practical_lab', 'capstone', 'final_exam')),
  answers_or_artifact TEXT NOT NULL,
  artifact_url TEXT,
  max_score INTEGER NOT NULL DEFAULT 100 CHECK (max_score > 0),
  verified_score INTEGER CHECK (verified_score >= 0),
  passing_score INTEGER NOT NULL DEFAULT 70,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (
    status IN ('pending_review', 'passed', 'revision_required', 'failed')
  ),
  assessor_feedback TEXT,
  assessor_id TEXT,
  assessor_role TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_assessment_submissions_status ON assessment_submissions(status);

CREATE TABLE IF NOT EXISTS issued_credentials (
  id TEXT PRIMARY KEY,
  verification_id TEXT UNIQUE NOT NULL,
  verification_hash TEXT NOT NULL,
  enrollment_id TEXT NOT NULL REFERENCES course_enrollments(id) ON DELETE RESTRICT,
  course_id TEXT NOT NULL REFERENCES academic_courses(id) ON DELETE RESTRICT,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  learner_name TEXT NOT NULL,
  learner_email TEXT NOT NULL,
  programme_title TEXT NOT NULL,
  certification_title TEXT NOT NULL,
  certification_tier TEXT NOT NULL,
  credential_issuer TEXT NOT NULL DEFAULT 'Billionaires AI Academy & Africa Blockchain University (Institutional Credential)',
  assessment_status TEXT NOT NULL CHECK (assessment_status = 'verified_passed'),
  verified_score INTEGER NOT NULL,
  issued_by TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_issued_credentials_verif ON issued_credentials(verification_id);

CREATE TABLE IF NOT EXISTS uadc_consented_nodes (
  id TEXT PRIMARY KEY,
  owner_name TEXT NOT NULL,
  owner_email TEXT NOT NULL,
  device_label TEXT NOT NULL,
  node_class TEXT NOT NULL CHECK (node_class IN ('sandbox_emulator', 'workstation_gpu', 'edge_sbc', 'authorized_partner_server', 'mobile_edge_test')),
  cpu_cores INTEGER NOT NULL CHECK (cpu_cores > 0),
  gpu_vram_gb INTEGER NOT NULL DEFAULT 0 CHECK (gpu_vram_gb >= 0),
  storage_gb INTEGER NOT NULL CHECK (storage_gb > 0),
  region TEXT NOT NULL,
  explicit_informed_consent BOOLEAN NOT NULL CHECK (explicit_informed_consent = TRUE),
  isolation_sandbox_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'online' CHECK (status IN ('online', 'draining', 'isolated', 'offline')),
  fault_recovery_mode TEXT NOT NULL DEFAULT 'automatic_checkpoint',
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uadc_workload_jobs (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL REFERENCES uadc_consented_nodes(id) ON DELETE CASCADE,
  lab_topic TEXT NOT NULL,
  workload_type TEXT NOT NULL CHECK (workload_type IN ('edge_ai_inference', 'federated_learning_round', 'distributed_storage_shard', 'depin_telemetry_check', 'fault_recovery_drill')),
  scheduled_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('queued', 'running', 'completed', 'recovered')),
  latency_ms INTEGER NOT NULL DEFAULT 0,
  execution_summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_portfolios (
  id TEXT PRIMARY KEY,
  learner_name TEXT NOT NULL,
  learner_email TEXT NOT NULL,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  project_title TEXT NOT NULL,
  summary TEXT NOT NULL,
  repository_or_demo_url TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (
    review_status IN ('pending_review', 'approved', 'revision_requested')
  ),
  reviewer_notes TEXT,
  reviewed_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  abstract TEXT NOT NULL,
  document_url TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'published', 'rejected')),
  approved_by TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employer_profiles (
  id TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  industry TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  verified_partner BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS internship_opportunities (
  id TEXT PRIMARY KEY,
  employer_id TEXT NOT NULL REFERENCES employer_profiles(id) ON DELETE CASCADE,
  school_id TEXT NOT NULL REFERENCES academic_schools(id) ON DELETE RESTRICT,
  role_title TEXT NOT NULL,
  location_mode TEXT NOT NULL,
  compensation_note TEXT NOT NULL,
  required_course_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'open', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS marketplace_listings (
  id TEXT PRIMARY KEY,
  portfolio_id TEXT NOT NULL REFERENCES student_portfolios(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  creator_name TEXT NOT NULL,
  creator_email TEXT NOT NULL,
  ip_license TEXT NOT NULL,
  ownership_declared BOOLEAN NOT NULL CHECK (ownership_declared = TRUE),
  price_usd NUMERIC(12, 2) NOT NULL CHECK (price_usd >= 0),
  approval_status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (
    approval_status IN ('pending_approval', 'approved', 'rejected', 'suspended')
  ),
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS executive_leadership_enrollments (
  id TEXT PRIMARY KEY,
  leader_name TEXT NOT NULL,
  organization TEXT NOT NULL,
  role_title TEXT NOT NULL,
  email TEXT NOT NULL,
  focus_track TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'active_briefing', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_role_members (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (
    role IN (
      'platform_owner',
      'academic_director',
      'school_dean',
      'course_admin',
      'instructor',
      'assessor',
      'student',
      'research_fellow',
      'employer_partner'
    )
  ),
  school_id TEXT,
  invite_code_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  assigned_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS revenue_transactions (
  id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL CHECK (source_type IN ('course_tuition', 'executive_programme', 'approved_marketplace_license')),
  reference_id TEXT NOT NULL,
  payer_email TEXT NOT NULL,
  amount_usd NUMERIC(12, 2) NOT NULL CHECK (amount_usd >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'recorded' CHECK (status IN ('recorded', 'verified', 'refunded')),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academy_audit_logs (
  id TEXT PRIMARY KEY,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row-Level Security across sensitive learner, credential, and governance tables
ALTER TABLE course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE issued_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE uadc_consented_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_role_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE academy_audit_logs ENABLE ROW LEVEL SECURITY;
