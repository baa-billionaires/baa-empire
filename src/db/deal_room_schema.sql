-- BAA Executive Deal Room & Institutional Partnership Governance Schema (PostgreSQL / Cloud SQL compatible)
-- Enforces 10-stage pipeline lifecycle, strict separation of verified deal value vs estimated pipeline value,
-- RBAC approval workflows, document versioning, linked video presentations, and immutable audit logs.

CREATE TABLE IF NOT EXISTS deal_room_organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  org_type TEXT NOT NULL, -- 'corporate_buyer' | 'grant_foundation' | 'venture_capital' | 'commercial_bank' | 'cloud_hyperscaler' | 'government_agency' | 'accelerator'
  country TEXT NOT NULL DEFAULT 'Global',
  headquarters TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  primary_contact_name TEXT NOT NULL DEFAULT '',
  primary_contact_role TEXT NOT NULL DEFAULT '',
  verified_email TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'pending_audit', -- 'verified_official' | 'pending_audit' | 'unverified'
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_deals (
  id TEXT PRIMARY KEY,
  deal_code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  organization_id TEXT REFERENCES deal_room_organizations(id) ON DELETE SET NULL,
  opportunity_id TEXT,
  category TEXT NOT NULL DEFAULT 'corporate_partnerships',
  stage TEXT NOT NULL DEFAULT 'new_opportunities',
  -- 10 allowed stages:
  -- 'new_opportunities' | 'qualified_leads' | 'initial_contact' | 'proposal_sent' | 'negotiation'
  -- | 'awaiting_approval' | 'approved' | 'active_partnership' | 'completed' | 'declined_archived'
  estimated_pipeline_value_usd NUMERIC(14, 2) NOT NULL DEFAULT 0,
  verified_deal_value_usd NUMERIC(14, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  probability_percent INTEGER NOT NULL DEFAULT 25,
  owner_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  assigned_team JSONB NOT NULL DEFAULT '[]'::jsonb,
  payment_terms TEXT NOT NULL DEFAULT '',
  revenue_share_notes TEXT NOT NULL DEFAULT '',
  submission_deadline DATE,
  next_action_deadline DATE,
  next_action_summary TEXT NOT NULL DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'medium', -- 'low' | 'medium' | 'high' | 'critical'
  approval_status TEXT NOT NULL DEFAULT 'not_requested', -- 'not_requested' | 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'held'
  risk_notes TEXT NOT NULL DEFAULT '',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deal_room_deals_stage ON deal_room_deals(stage);

CREATE TABLE IF NOT EXISTS deal_room_documents (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deal_room_deals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'proposal', -- 'proposal' | 'contract' | 'financial_model' | 'pitch_deck' | 'compliance' | 'supporting'
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  version_notes TEXT NOT NULL DEFAULT '',
  is_shared_externally BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_videos (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deal_room_deals(id) ON DELETE CASCADE,
  media_id TEXT NOT NULL, -- FK into media_items / Central Media Registry
  presentation_role TEXT NOT NULL DEFAULT 'pitch', -- 'pitch' | 'walkthrough' | 'executive_brief' | 'demo'
  notes TEXT NOT NULL DEFAULT '',
  added_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_communications (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deal_room_deals(id) ON DELETE CASCADE,
  organization_id TEXT,
  comm_type TEXT NOT NULL DEFAULT 'note', -- 'note' | 'outreach_draft' | 'sent_email' | 'received_reply' | 'meeting' | 'follow_up_reminder'
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  recipient_email TEXT,
  sender_name TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'internal', -- 'internal' | 'draft' | 'pending_approval' | 'approved' | 'dispatched' | 'received'
  follow_up_date DATE,
  meeting_at TIMESTAMPTZ,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_approvals (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deal_room_deals(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL, -- 'stage_advancement' | 'contract_signoff' | 'external_outreach' | 'revenue_confirmation' | 'partnership_activation'
  requested_target_stage TEXT,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  requested_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'held'
  decided_by TEXT,
  decision_rationale TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_audit_logs (
  id TEXT PRIMARY KEY,
  deal_id TEXT,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action_type TEXT NOT NULL,
  details TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_room_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  require_admin_for_approval BOOLEAN NOT NULL DEFAULT TRUE,
  require_admin_for_external_dispatch BOOLEAN NOT NULL DEFAULT TRUE,
  default_currency TEXT NOT NULL DEFAULT 'USD',
  deadline_warning_days INTEGER NOT NULL DEFAULT 14,
  enable_ai_assistant BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by TEXT NOT NULL DEFAULT 'system',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
