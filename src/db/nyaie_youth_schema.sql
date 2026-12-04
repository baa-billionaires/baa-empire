-- BAA Flagship Initiative: Global Youth AI Engineering, Innovation & Workforce Development System
-- Relational Schema Specification (NYAIE, Africa Youth AI, International Youth AI & Protected Children's Discovery)
-- Note: Children's safeguarding records are strictly isolated from adult commercial & monetization tables.

CREATE TABLE IF NOT EXISTS youth_programmes (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  region_scope TEXT NOT NULL CHECK (region_scope IN ('nigeria', 'africa', 'international', 'global_children')),
  target_audience TEXT NOT NULL,
  age_min INTEGER NOT NULL,
  age_max INTEGER,
  target_enrollment_goal INTEGER,
  safeguarding_tier TEXT NOT NULL CHECK (safeguarding_tier IN ('standard_adult', 'protected_minor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_tracks (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  level TEXT NOT NULL,
  duration_weeks INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS programme_curricula (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL REFERENCES programme_tracks(id) ON DELETE CASCADE,
  version TEXT NOT NULL DEFAULT '2026.1',
  objectives_json JSONB NOT NULL,
  capstone_requirement TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_modules (
  id TEXT PRIMARY KEY,
  curriculum_id TEXT NOT NULL REFERENCES programme_curricula(id) ON DELETE CASCADE,
  module_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  lab_id TEXT,
  deliverable TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS programme_applications (
  id TEXT PRIMARY KEY,
  tracking_code TEXT UNIQUE NOT NULL,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  track_id TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT NOT NULL,
  state_or_region TEXT,
  age INTEGER NOT NULL CHECK (age >= 18),
  education_level TEXT NOT NULL,
  preferred_mode TEXT NOT NULL CHECK (preferred_mode IN ('online', 'live_virtual', 'physical_centre', 'hybrid')),
  timezone TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('draft', 'submitted', 'under_review', 'assessment_required', 'approved', 'waitlisted', 'declined', 'enrolled')
  ),
  assigned_cohort_id TEXT,
  reviewed_by TEXT,
  review_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- STRICTLY SEPARATED SAFEGUARDING TABLES FOR MINORS (AGES 6-17)
CREATE TABLE IF NOT EXISTS guardian_consents (
  id TEXT PRIMARY KEY,
  guardian_access_code TEXT UNIQUE NOT NULL,
  guardian_full_name TEXT NOT NULL,
  guardian_email TEXT NOT NULL,
  guardian_phone TEXT NOT NULL,
  guardian_relationship TEXT NOT NULL,
  consent_data_safety BOOLEAN NOT NULL CHECK (consent_data_safety = TRUE),
  consent_supervised_sandbox BOOLEAN NOT NULL CHECK (consent_supervised_sandbox = TRUE),
  consent_no_financial_speculation BOOLEAN NOT NULL CHECK (consent_no_financial_speculation = TRUE),
  consent_guardian_authority BOOLEAN NOT NULL CHECK (consent_guardian_authority = TRUE),
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS protected_child_profiles (
  id TEXT PRIMARY KEY,
  guardian_consent_id TEXT NOT NULL REFERENCES guardian_consents(id) ON DELETE CASCADE,
  child_first_name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 6 AND 17),
  age_band TEXT NOT NULL CHECK (age_band IN ('6-8', '9-11', '12-14', '15-17')),
  country TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'English',
  public_profile_enabled BOOLEAN NOT NULL DEFAULT FALSE CHECK (public_profile_enabled = FALSE),
  messaging_enabled BOOLEAN NOT NULL DEFAULT FALSE CHECK (messaging_enabled = FALSE),
  financial_rewards_enabled BOOLEAN NOT NULL DEFAULT FALSE CHECK (financial_rewards_enabled = FALSE),
  learning_paused BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS safeguarding_incidents (
  id TEXT PRIMARY KEY,
  child_profile_id TEXT REFERENCES protected_child_profiles(id),
  reported_by TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'escalated' CHECK (status IN ('escalated', 'under_review', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_profiles (
  id TEXT PRIMARY KEY,
  application_id TEXT UNIQUE REFERENCES programme_applications(id),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  state_or_region TEXT,
  verified_status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS training_centres (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL,
  state_or_city TEXT NOT NULL,
  delivery_type TEXT NOT NULL CHECK (delivery_type IN ('online', 'live_virtual', 'physical_hub', 'university_hub', 'hybrid')),
  capacity INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'maintenance'))
);

CREATE TABLE IF NOT EXISTS training_cohorts (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  centre_id TEXT REFERENCES training_centres(id),
  title TEXT NOT NULL,
  region_or_state TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Africa/Lagos',
  delivery_mode TEXT NOT NULL,
  start_date DATE NOT NULL,
  capacity INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'enrolling', 'active', 'completed'))
);

CREATE TABLE IF NOT EXISTS student_enrolments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  track_id TEXT,
  cohort_id TEXT REFERENCES training_cohorts(id),
  pipeline_stage TEXT NOT NULL DEFAULT 'Admit',
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coordinator_assignments (
  id TEXT PRIMARY KEY,
  invite_code TEXT UNIQUE NOT NULL,
  invitee_name TEXT,
  invitee_email TEXT NOT NULL,
  role_title TEXT NOT NULL CHECK (role_title IN ('national_director', 'program_coordinator', 'state_coordinator', 'regional_coordinator', 'instructor', 'mentor', 'safeguarding_officer')),
  scope_region TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'active', 'revoked')),
  invited_by TEXT NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS instructors (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS mentors (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  domain TEXT NOT NULL,
  region TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS course_progress (
  id TEXT PRIMARY KEY,
  enrolment_id TEXT NOT NULL REFERENCES student_enrolments(id) ON DELETE CASCADE,
  lab_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  cohort_id TEXT NOT NULL REFERENCES training_cohorts(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  attended BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS assessments (
  id TEXT PRIMARY KEY,
  enrolment_id TEXT NOT NULL REFERENCES student_enrolments(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL,
  score NUMERIC(5,2),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  assessed_by TEXT NOT NULL,
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lab_submissions (
  id TEXT PRIMARY KEY,
  lab_id TEXT NOT NULL,
  programme_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_email TEXT,
  title TEXT NOT NULL,
  artifact_text TEXT NOT NULL,
  is_child_safe_sandbox BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_projects (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  track_id TEXT NOT NULL,
  title TEXT NOT NULL,
  problem_statement TEXT NOT NULL,
  target_users TEXT NOT NULL,
  technical_architecture TEXT NOT NULL,
  team_members TEXT NOT NULL,
  mentor_name TEXT,
  readiness_stage TEXT NOT NULL CHECK (readiness_stage IN ('concept', 'early_prototype', 'tested_prototype', 'pilot_ready')),
  ip_license TEXT NOT NULL DEFAULT 'Open Educational MIT / Institutional Attribution',
  verified_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (verified_status IN ('pending_review', 'approved', 'revision_requested')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_submissions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES student_projects(id) ON DELETE CASCADE,
  version_tag TEXT NOT NULL DEFAULT 'v1.0',
  summary TEXT NOT NULL,
  verified_status TEXT NOT NULL DEFAULT 'pending_review' CHECK (verified_status IN ('pending_review', 'approved', 'revision_requested')),
  reviewed_by TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_reviews (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES student_projects(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'revision_requested')),
  feedback TEXT NOT NULL,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credentials (
  id TEXT PRIMARY KEY,
  verification_code TEXT UNIQUE NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  track_title TEXT NOT NULL,
  credential_type TEXT NOT NULL,
  completion_evidence TEXT NOT NULL,
  verification_hash TEXT NOT NULL,
  issued_by TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS institutional_partners (
  id TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  partner_type TEXT NOT NULL CHECK (partner_type IN ('government_agency', 'university', 'school_network', 'tech_firm', 'ngo_foundation', 'donor_sponsor', 'compute_provider', 'employer')),
  country TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'under_discussion', 'confirmed', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS partnership_proposals (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES institutional_partners(id) ON DELETE CASCADE,
  scope_summary TEXT NOT NULL,
  seats_sponsored INTEGER NOT NULL DEFAULT 0,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scholarship_programmes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  sponsor_name TEXT NOT NULL,
  funding_stage TEXT NOT NULL CHECK (funding_stage IN ('proposed', 'pledged', 'confirmed', 'received')),
  total_seats INTEGER NOT NULL DEFAULT 0,
  amount_usd NUMERIC(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS scholarship_applications (
  id TEXT PRIMARY KEY,
  scholarship_id TEXT REFERENCES scholarship_programmes(id),
  applicant_name TEXT NOT NULL,
  applicant_email TEXT NOT NULL,
  country TEXT NOT NULL,
  state_or_region TEXT,
  need_statement TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'approved', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsorship_records (
  id TEXT PRIMARY KEY,
  sponsor_name TEXT NOT NULL,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  amount_usd NUMERIC(14,2) NOT NULL DEFAULT 0,
  stage TEXT NOT NULL CHECK (stage IN ('proposed', 'pledged', 'confirmed', 'received')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_budgets (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES youth_programmes(id),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  amount_usd NUMERIC(14,2) NOT NULL DEFAULT 0,
  funding_stage TEXT NOT NULL CHECK (funding_stage IN ('proposed', 'pledged', 'confirmed', 'received')),
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_expenses (
  id TEXT PRIMARY KEY,
  budget_id TEXT NOT NULL REFERENCES programme_budgets(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  amount_usd NUMERIC(14,2) NOT NULL DEFAULT 0,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'declined')),
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employment_opportunities (
  id TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  title TEXT NOT NULL,
  opportunity_type TEXT NOT NULL CHECK (opportunity_type IN ('apprenticeship', 'internship', 'project_contract', 'junior_role', 'incubator_grant')),
  region TEXT NOT NULL,
  description TEXT NOT NULL,
  adult_only BOOLEAN NOT NULL DEFAULT TRUE CHECK (adult_only = TRUE),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS talent_applications (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL REFERENCES employment_opportunities(id) ON DELETE CASCADE,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT NOT NULL,
  portfolio_project_id TEXT REFERENCES student_projects(id),
  consent_granted BOOLEAN NOT NULL CHECK (consent_granted = TRUE),
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_reports (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL,
  report_title TEXT NOT NULL,
  summary TEXT NOT NULL,
  generated_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
