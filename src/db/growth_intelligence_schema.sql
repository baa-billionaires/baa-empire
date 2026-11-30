-- BILLIONAIRE AI ACADEMY — AUTONOMOUS GROWTH INTELLIGENCE SYSTEM (MODULES 1–16)
-- Additive PostgreSQL / Supabase migration preserving all existing tables (profiles, courses, enrollments, paystack_transactions, scout_leads, etc.)

create table if not exists growth_control_policies (
  id uuid primary key default gen_random_uuid(),
  autonomy_mode text not null default 'approval_based', -- manual | approval_based | limited_autonomous
  emergency_pause boolean not null default false,
  daily_comm_limit integer not null default 120,
  marketing_budget_cap_usd numeric not null default 1500,
  geo_restrictions jsonb not null default '[]'::jsonb,
  agent_permissions jsonb not null default '{}'::jsonb,
  require_human_approval_contracts boolean not null default true,
  require_human_approval_courses boolean not null default true,
  require_human_approval_broadcasts boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now()
);

create table if not exists growth_market_opportunities (
  id uuid primary key default gen_random_uuid(),
  segment text not null, -- Individual Student | University | Secondary School | Primary School | Vocational Institution | Training Centre | Business | Corporate | Educational NGO | International Market
  geography text not null,
  industry text not null,
  target_profile text not null,
  emerging_skills jsonb not null default '[]'::jsonb,
  competing_courses jsonb not null default '[]'::jsonb,
  demand_score integer not null default 0,
  estimated_opportunity_usd numeric not null default 0,
  rationale text,
  generation_mode text not null default 'structured_fallback', -- ai_live | structured_fallback
  created_at timestamptz not null default now()
);

create table if not exists growth_crm_leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text unique not null,
  full_name_or_org text not null,
  lead_type text not null, -- B2C | B2B | Institutional
  source_channel text not null,
  source_provenance text not null,
  email text,
  phone_whatsapp text,
  official_website text,
  geography text not null,
  learning_or_training_interest text not null,
  recommended_course_or_package text,
  lead_score integer not null default 50,
  qualification_status text not null default 'discovered', -- discovered | qualified | nurturing | proposal_sent | negotiation | converted | suppressed
  pipeline_stage text not null default 'New Prospect',
  estimated_value_usd numeric not null default 0,
  consent_status text not null default 'pending_opt_in', -- verified_opt_in | public_business_contact | voluntary_registration | pending_opt_in | opted_out
  consent_timestamp timestamptz,
  assigned_agent text not null default 'B2C Student Hunter',
  next_recommended_action text,
  follow_up_at timestamptz,
  contact_history jsonb not null default '[]'::jsonb,
  is_duplicate boolean not null default false,
  suppressed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists growth_outreach_logs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references growth_crm_leads(id) on delete cascade,
  channel text not null, -- email | whatsapp_business | sms | professional_network | website_enquiry
  subject text,
  message_body text not null,
  approval_status text not null default 'pending_approval', -- pending_approval | approved | dispatched | blocked | failed
  delivery_mode text not null default 'pending_provider_config', -- live_provider | simulated_sandbox | pending_provider_config
  provider_message_id text,
  unsubscribe_token text,
  stop_reason text,
  created_at timestamptz not null default now(),
  dispatched_at timestamptz
);

create table if not exists growth_marketing_assets (
  id uuid primary key default gen_random_uuid(),
  agent_role text not null, -- Marketing Strategist | Trend Researcher | Content Creator | Video Script Generator | Creative Director | SEO Agent | Social Media Agent | Email Marketing Agent | Campaign Manager | Marketing Analyst
  asset_type text not null, -- strategy | calendar_30d | blog | ad_copy | creative_brief | video_script | seo_cluster | social_post | email_sequence
  title text not null,
  channel text not null,
  scheduled_day integer,
  content_body text not null,
  approval_status text not null default 'pending_approval',
  estimated_budget_usd numeric not null default 0,
  attributed_revenue_usd numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists growth_broadcast_campaigns (
  id uuid primary key default gen_random_uuid(),
  campaign_type text not null, -- student_announcement | prospect_followup | institutional_notice | course_launch | newsletter | scholarship_campaign | promotional_offer | abandoned_checkout_recovery | student_reengagement
  title text not null,
  channel text not null, -- email | whatsapp_business | sms | multi_channel
  audience_segment text not null,
  recipient_count integer not null default 0,
  suppressed_count integer not null default 0,
  bounced_count integer not null default 0,
  opted_out_count integer not null default 0,
  provider_status text not null default 'pending_configuration',
  approval_status text not null default 'pending_approval',
  status text not null default 'draft', -- draft | queued | sent_live | simulated_run | paused
  scheduled_for timestamptz,
  executed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists growth_institutional_partnerships (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  institution_type text not null, -- University | School | Training Centre | Corporate | NGO | Tech Hub | Professional Dev Org
  official_website text,
  official_contact_channel text,
  department_focus text,
  relevance_score integer not null default 0,
  demand_score integer not null default 0,
  estimated_contract_usd numeric not null default 0,
  recommended_package text not null,
  seat_licences integer not null default 25,
  proposal_summary text,
  negotiation_stage text not null default 'Researched', -- Researched | Qualified | Proposal Drafted | Meeting Scheduled | Negotiation | Contract Pending Human Approval | Active Contract
  human_contract_approved boolean not null default false,
  approved_by text,
  meeting_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists growth_strategy_plans (
  id uuid primary key default gen_random_uuid(),
  strategy_tier text not null, -- Conservative | Base Case | Ambitious
  ai_recommended boolean not null default false,
  recommended_budget_usd numeric not null default 0,
  confidence_pct integer not null default 70,
  daily_actions jsonb not null default '[]'::jsonb,
  weekly_targets jsonb not null default '[]'::jsonb,
  monthly_campaigns jsonb not null default '[]'::jsonb,
  expected_revenue_range text,
  risk_notes text,
  created_at timestamptz not null default now()
);

create table if not exists growth_revenue_targets (
  id uuid primary key default gen_random_uuid(),
  period text not null, -- daily | weekly | monthly | quarterly | annual
  b2c_target_usd numeric not null default 0,
  b2b_target_usd numeric not null default 0,
  institutional_target_usd numeric not null default 0,
  course_sales_target_usd numeric not null default 0,
  subscription_target_usd numeric not null default 0,
  marketing_spend_usd numeric not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists growth_verified_transactions (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  source_stream text not null, -- b2c_course | subscription | b2b_licence | institutional_contract
  course_id text,
  buyer_label text not null,
  amount_usd numeric not null,
  currency text not null default 'USD',
  verification_source text not null, -- paystack_webhook | verified_internal_ledger | signed_contract_invoice
  verified boolean not null default true,
  recorded_at timestamptz not null default now()
);

create table if not exists growth_ai_course_drafts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  target_segment text not null,
  demand_signal text not null,
  suggested_price_usd numeric not null default 99,
  curriculum_outline jsonb not null default '[]'::jsonb,
  quizzes jsonb not null default '[]'::jsonb,
  assignments jsonb not null default '[]'::jsonb,
  video_scripts jsonb not null default '[]'::jsonb,
  marketing_description text,
  review_status text not null default 'pending_human_review', -- pending_human_review | approved_for_catalog | rejected
  reviewed_by text,
  published_course_id text,
  created_at timestamptz not null default now()
);

create table if not exists growth_student_retention (
  id uuid primary key default gen_random_uuid(),
  student_label text not null,
  student_email text not null,
  course_id text not null,
  course_title text not null,
  progress_pct integer not null default 0,
  days_inactive integer not null default 0,
  risk_level text not null default 'healthy', -- healthy | watch | at_risk
  recommended_next_course text,
  certificate_status text not null default 'in_progress', -- in_progress | eligible | issued
  alumni_referral_code text,
  last_nudge_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists growth_agent_tasks (
  id uuid primary key default gen_random_uuid(),
  job_type text not null,
  assigned_agent text not null,
  status text not null default 'pending', -- pending | running | completed | failed
  payload jsonb not null default '{}'::jsonb,
  result_summary text,
  retries integer not null default 0,
  max_retries integer not null default 3,
  error_log text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists growth_chief_reports (
  id uuid primary key default gen_random_uuid(),
  report_period text not null default 'daily',
  executive_summary text not null,
  escalations jsonb not null default '[]'::jsonb,
  agent_scores jsonb not null default '{}'::jsonb,
  recommended_adjustments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists growth_audit_logs (
  id uuid primary key default gen_random_uuid(),
  module_id text not null,
  actor text not null,
  action text not null,
  detail text not null,
  created_at timestamptz not null default now()
);
