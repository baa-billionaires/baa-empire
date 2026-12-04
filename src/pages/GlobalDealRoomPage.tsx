import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Film,
  HelpCircle,
  Kanban,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Unlock,
  X
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';
import type {
  DealApprovalRequest,
  DealCommunicationRecord,
  DealDocumentRecord,
  DealRoomOrganization,
  DealRoomSettings,
  DealRoomStatePayload,
  DealVideoAttachment,
  DiscoveryAgentId,
  ExecutiveApprovalDecision,
  ExecutiveDeal,
  ExecutiveDealStage,
  OpportunityRecord
} from '../types/dealRoom';
import { ThreePanelOpportunityExplorer } from '../components/dealroom/ThreePanelOpportunityExplorer';
import { AutonomousDiscoverySwarmConsole } from '../components/dealroom/AutonomousDiscoverySwarmConsole';
import { FeatureExplainerWidget } from '../components/explainer/FeatureExplainerWidget';
import { ExecutivePipelineSection } from '../components/dealroom/ExecutivePipelineSection';
import {
  AnalyticsSection,
  ApprovalsSection,
  CommunicationsSection,
  DocumentsSection,
  OrganizationsSection,
  OverviewSection,
  PresentationsVideosSection,
  SettingsSection
} from '../components/dealroom/ExecutiveSections';
import { ExecutiveWorkspaceModal } from '../components/dealroom/ExecutiveWorkspaceModal';
import { ExecutiveAIAssistantDrawer } from '../components/dealroom/ExecutiveAIAssistantDrawer';
import {
  CreateDealModal,
  CreateOrganizationModal,
  ExecutiveAdminSignInModal
} from '../components/dealroom/ExecutiveCreateModals';

interface GlobalDealRoomPageProps {
  onNavigate?: (tab: string) => void;
}

type DealRoomSectionId =
  | 'overview'
  | 'opportunities'
  | 'pipeline'
  | 'organizations'
  | 'documents'
  | 'videos'
  | 'communications'
  | 'approvals'
  | 'analytics'
  | 'settings';

const EMPTY_STATE: DealRoomStatePayload = {
  deals: [],
  organizations: [],
  documents: [],
  videoAttachments: [],
  communications: [],
  approvals: [],
  auditLogs: [],
  notifications: [],
  settings: {
    requireAdminForApproval: true,
    requireAdminForExternalDispatch: true,
    defaultCurrency: 'USD',
    deadlineWarningDays: 14,
    enableAiAssistant: true,
    updatedBy: 'system',
    updatedAt: ''
  },
  metrics: {
    totalDeals: 0,
    pendingApproval: 0,
    activeNegotiations: 0,
    confirmedPartnerships: 0,
    completedDeals: 0,
    verifiedDealValueUsd: 0,
    estimatedPipelineValueUsd: 0,
    totalOrganizations: 0,
    totalDocuments: 0,
    totalVideoPresentations: 0,
    totalCommunications: 0,
    upcomingDeadlinesCount: 0
  },
  aiConfigured: false
};

export const GlobalDealRoomPage: React.FC<GlobalDealRoomPageProps> = ({ onNavigate }) => {
  const {
    profile,
    discoveryAgents,
    dealOpportunities,
    sourceConnectors,
    isDiscoverySwarmRunning,
    runDiscoverySwarmCycle,
    runDiscoveryAgent
  } = useEcosystem();
  const { adminToken } = useHomepageSpotlight();

  const [state, setState] = useState<DealRoomStatePayload>(EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<DealRoomSectionId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [createDealOpen, setCreateDealOpen] = useState(false);
  const [createOrgOpen, setCreateOrgOpen] = useState(false);
  const [adminSignInOpen, setAdminSignInOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiInitialDealId, setAiInitialDealId] = useState<string | undefined>(undefined);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showSwarmConsole, setShowSwarmConsole] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isAdminAuthenticated = Boolean(adminToken);

  const notifyToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const authHeaders = useCallback((): Record<string, string> => {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminToken) h.Authorization = `Bearer ${adminToken}`;
    return h;
  }, [adminToken]);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch('/api/deal-room/state');
      if (res.ok) {
        const data = (await res.json()) as DealRoomStatePayload;
        setState(data);
      }
    } catch {
      // Retain existing state if network drops temporarily
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchState();
  }, [fetchState]);

  const selectedDeal = state.deals.find((d) => d.id === selectedDealId) || null;

  const createDeal = async (payload: Partial<ExecutiveDeal>) => {
    const res = await fetch('/api/deal-room/deals', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        ...payload,
        actorId: profile?.id || 'member',
        actorName: profile?.full_name || 'BAA Deal Member'
      })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Failed to create deal.' };
    if (data.state) setState(data.state);
    if (data.deal) setSelectedDealId(data.deal.id);
    return { success: true };
  };

  const convertOpportunityToDeal = async (opp: OpportunityRecord) => {
    const existing = state.deals.find((d) => d.opportunityId === opp.id);
    if (existing) {
      setSelectedDealId(existing.id);
      notifyToast(`Opened existing Deal Room record ${existing.dealCode}`);
      return;
    }
    const res = await createDeal({
      title: opp.title,
      organizationName: opp.providerName,
      opportunityId: opp.id,
      category: opp.category,
      stage: 'new_opportunities',
      estimatedPipelineValueUsd: opp.maxFundingUsd,
      currency: opp.currency,
      submissionDeadline: opp.deadline,
      summary: opp.summary || `Imported from Opportunities explorer (${opp.providerName}).`
    });
    if (res.success) {
      notifyToast(`Imported "${opp.title}" into 10-Stage Deal Pipeline.`);
      setActiveSection('pipeline');
    }
  };

  const updateDeal = async (dealId: string, patch: Partial<ExecutiveDeal>) => {
    const res = await fetch(`/api/deal-room/deals/${encodeURIComponent(dealId)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ ...patch, actorName: profile?.full_name || 'Member' })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Failed to update deal.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const moveStage = async (dealId: string, targetStage: ExecutiveDealStage, rationale?: string) => {
    const res = await fetch(`/api/deal-room/deals/${encodeURIComponent(dealId)}/stage`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ targetStage, rationale, actorName: profile?.full_name || 'Member' })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Stage move blocked.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const createOrganization = async (payload: Partial<DealRoomOrganization>) => {
    const res = await fetch('/api/deal-room/organizations', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Could not add organization.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const uploadDocument = async (
    dealId: string,
    payload: {
      title: string;
      category: DealDocumentRecord['category'];
      fileName?: string;
      dataBase64?: string;
      mimeType?: string;
      versionNotes?: string;
      isSharedExternally?: boolean;
    }
  ) => {
    const res = await fetch(`/api/deal-room/deals/${encodeURIComponent(dealId)}/documents`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, uploadedBy: profile?.full_name || 'BAA Member' })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Upload failed.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const toggleDocShare = async (docId: string, isSharedExternally: boolean) => {
    if (!adminToken) {
      setAdminSignInOpen(true);
      return { success: false, error: 'Owner Sign-In required to toggle external sharing.' };
    }
    const res = await fetch(`/api/deal-room/documents/${encodeURIComponent(docId)}/share`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isSharedExternally })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Failed to update sharing.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const attachVideo = async (
    dealId: string,
    mediaId: string,
    presentationRole: DealVideoAttachment['presentationRole'],
    notes?: string
  ) => {
    const res = await fetch(`/api/deal-room/deals/${encodeURIComponent(dealId)}/videos`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ mediaId, presentationRole, notes, addedBy: profile?.full_name || 'Member' })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Failed to attach video.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const detachVideo = async (dealId: string, attachmentId: string) => {
    const res = await fetch(
      `/api/deal-room/deals/${encodeURIComponent(dealId)}/videos/${encodeURIComponent(attachmentId)}`,
      { method: 'DELETE', headers: authHeaders() }
    );
    const data = await res.json();
    if (res.ok && data.state) setState(data.state);
  };

  const addCommunication = async (
    dealId: string,
    payload: {
      commType: DealCommunicationRecord['commType'];
      subject: string;
      body: string;
      recipientEmail?: string;
      followUpDate?: string;
    }
  ) => {
    const res = await fetch(`/api/deal-room/deals/${encodeURIComponent(dealId)}/communications`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, senderName: profile?.full_name || 'BAA Member' })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Could not log communication.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const dispatchOutreach = async (commId: string) => {
    if (!adminToken) {
      setAdminSignInOpen(true);
      return { success: false, error: 'Owner Sign-In required.' };
    }
    const res = await fetch(`/api/deal-room/communications/${encodeURIComponent(commId)}/dispatch`, {
      method: 'POST',
      headers: authHeaders()
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Dispatch failed.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const requestApproval = async (
    dealId: string,
    payload: {
      requestType: DealApprovalRequest['requestType'];
      requestedTargetStage?: ExecutiveDealStage;
      title: string;
      summary: string;
    }
  ) => {
    const res = await fetch('/api/deal-room/approvals/request', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        dealId,
        ...payload,
        requestedBy: profile?.full_name || 'BAA Member'
      })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Approval submission failed.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const decideApproval = async (
    approvalId: string,
    decision: ExecutiveApprovalDecision,
    rationale: string,
    verifiedDealValueUsd?: number
  ) => {
    if (!adminToken) {
      setAdminSignInOpen(true);
      return { success: false, error: 'Executive sign-in required.' };
    }
    const res = await fetch(`/api/deal-room/approvals/${encodeURIComponent(approvalId)}/decide`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ decision, rationale, verifiedDealValueUsd })
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Decision failed.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const saveSettings = async (patch: Partial<DealRoomSettings>) => {
    if (!adminToken) {
      setAdminSignInOpen(true);
      return { success: false, error: 'Owner sign-in required.' };
    }
    const res = await fetch('/api/deal-room/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(patch)
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data.error || 'Failed to update settings.' };
    if (data.state) setState(data.state);
    return { success: true };
  };

  const navItems: Array<{
    id: DealRoomSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'opportunities', label: 'Opportunities', icon: Compass, badge: dealOpportunities.length },
    { id: 'pipeline', label: 'Pipeline', icon: Kanban, badge: state.deals.length },
    { id: 'organizations', label: 'Organizations', icon: Building2, badge: state.organizations.length },
    { id: 'documents', label: 'Documents', icon: FileText, badge: state.documents.length },
    { id: 'videos', label: 'Presentations & Videos', icon: Film, badge: state.videoAttachments.length },
    { id: 'communications', label: 'Communications', icon: MessageSquare, badge: state.communications.length },
    { id: 'approvals', label: 'Approvals', icon: ShieldCheck, badge: state.metrics.pendingApproval },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#070E1C] text-slate-100 flex flex-col">
      {/* Executive Header */}
      <header className="bg-[#0A1326] border-b border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-white">
                BAA DEAL ROOM
              </h1>
              {isAdminAuthenticated ? (
                <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-600/50 text-emerald-300 text-[10px] font-mono flex items-center gap-1">
                  <Unlock className="w-3 h-3" /> Executive Owner Mode
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setAdminSignInOpen(true)}
                  className="px-2 py-0.5 rounded bg-[#081020] border border-slate-700 hover:border-[#D4AF37] text-slate-300 text-[10px] font-mono flex items-center gap-1"
                >
                  <Lock className="w-3 h-3 text-[#D4AF37]" /> Member View · Owner Sign-In
                </button>
              )}
            </div>
            <p className="text-xs font-mono text-[#D4AF37]">
              Institutional Partnerships • Strategic Opportunities • Business Development • Revenue Intelligence
            </p>
            <p className="text-xs text-slate-400">
              Central executive workspace for structuring partnerships, reviewing proposals, and tracking verified outcomes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals, partners..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((p) => !p)}
                className="p-2 rounded-lg bg-[#081020] border border-slate-700 text-slate-300 hover:text-white relative"
                title="Notifications & Deadlines"
              >
                <Bell className="w-4 h-4" />
                {state.notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4AF37] text-black text-[9px] font-bold flex items-center justify-center">
                    {state.notifications.length}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#0B152A] border border-slate-700 shadow-2xl p-3 z-40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-white">
                    <span>Executive Alerts ({state.notifications.length})</span>
                    <button type="button" onClick={() => setNotificationsOpen(false)} className="text-slate-400">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {state.notifications.length === 0 ? (
                    <div className="text-xs text-slate-400 py-2">No pending alerts or approaching deadlines.</div>
                  ) : (
                    state.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          if (n.dealId) setSelectedDealId(n.dealId);
                        }}
                        className="w-full p-2.5 rounded-lg bg-[#081020] border border-slate-800 text-left space-y-0.5 hover:border-[#D4AF37]/50"
                      >
                        <div className="text-xs font-semibold text-white">{n.title}</div>
                        <div className="text-[11px] text-slate-400">{n.detail}</div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Help Guide */}
            <button
              type="button"
              onClick={() => setHelpOpen((p) => !p)}
              className="p-2 rounded-lg bg-[#081020] border border-slate-700 text-slate-300 hover:text-white"
              title="Deal Room Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* AI Assistant */}
            <button
              type="button"
              onClick={() => {
                setAiInitialDealId(undefined);
                setAiDrawerOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#11203B] hover:bg-[#172B4D] border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>AI Assistant</span>
            </button>

            {/* Create Deal CTA */}
            <button
              type="button"
              onClick={() => setCreateDealOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Deal</span>
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-3 py-1.5 rounded-lg bg-[#081020] border border-slate-700 text-xs text-slate-300 hover:text-white"
              >
                Portal
              </button>
            )}
          </div>
        </div>
      </header>

      {toastMsg && (
        <div className="bg-[#0D1A33] border-b border-[#D4AF37]/40 px-6 py-2 text-xs font-mono text-[#D4AF37]">
          {toastMsg}
        </div>
      )}

      {helpOpen && (
        <div className="bg-[#0B1427] border-b border-slate-800 px-6 py-4">
          <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-300">
            <div className="space-y-1">
              <div className="font-semibold text-white">Executive Deal Room Workflow Guide</div>
              <p>
                1. Discover or add opportunities in <strong>Opportunities</strong> or <strong>Create New Deal</strong>. 2. Advance deals across the 10-stage <strong>Pipeline</strong> and attach documents or pitch videos inside each <strong>Deal Workspace</strong>. 3. Submit completed packages to <strong>Approvals</strong> where Executive Owners verify deal value and approve outreach.
              </p>
            </div>
            <button type="button" onClick={() => setHelpOpen(false)} className="text-slate-400 hover:text-white shrink-0">
              Close Guide
            </button>
          </div>
        </div>
      )}

      {/* Main Executive Workspace Layout (Collapsible Sidebar + Content Canvas) */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
        <aside
          className={`hidden lg:flex flex-col shrink-0 bg-[#081020] border-r border-slate-800 transition-all ${
            sidebarCollapsed ? 'w-16' : 'w-60'
          }`}
        >
          <div className="p-3 border-b border-slate-800 flex items-center justify-between">
            {!sidebarCollapsed && (
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Workspace</span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="p-1.5 rounded bg-[#0D1628] border border-slate-800 text-slate-400 hover:text-white ml-auto"
              title="Toggle sidebar"
            >
              {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
          </div>

          <nav className="p-2 space-y-1 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  title={item.label}
                  className={`w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition ${
                    active
                      ? 'bg-[#D4AF37] text-black font-semibold'
                      : 'text-slate-300 hover:bg-[#0D1628] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${
                        active ? 'bg-black/20 text-black' : 'bg-[#0D1628] border border-slate-700 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Section Selector Strip */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 bg-[#081020] border-b border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap flex items-center gap-1.5 ${
                  active ? 'bg-[#D4AF37] text-black font-semibold' : 'bg-[#0D1628] text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Canvas */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-6">
          <FeatureExplainerWidget featureId="deal-room" compact />

          {loading ? (
            <div className="p-10 rounded-xl bg-[#0D1628] border border-slate-800 text-center text-xs font-mono text-slate-400">
              Loading Executive Deal Room workspace...
            </div>
          ) : (
            <>
              {activeSection === 'overview' && (
                <OverviewSection
                  state={state}
                  onSelectDeal={(d) => setSelectedDealId(d.id)}
                  onOpenCreateDeal={() => setCreateDealOpen(true)}
                  onNavigateSection={(sec) => setActiveSection(sec)}
                />
              )}

              {activeSection === 'opportunities' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-white">Institutional &amp; Grant Opportunities</h2>
                      <p className="text-xs text-slate-400">
                        Review discovered grants, tenders, and partner notices, then convert any record into a tracked Deal Room deal.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSwarmConsole((v) => !v)}
                      className="px-3 py-1.5 rounded-lg bg-[#0D1628] border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{showSwarmConsole ? 'Hide Discovery Swarm' : 'Show 12-Agent Discovery Swarm'}</span>
                    </button>
                  </div>

                  {showSwarmConsole && (
                    <AutonomousDiscoverySwarmConsole
                      agents={discoveryAgents}
                      connectors={sourceConnectors}
                      onTriggerAgentRun={(id) => runDiscoveryAgent(id as DiscoveryAgentId)}
                      onTriggerSwarmCycle={runDiscoverySwarmCycle}
                      isSwarmRunning={isDiscoverySwarmRunning}
                    />
                  )}

                  <ThreePanelOpportunityExplorer
                    opportunities={dealOpportunities}
                    agents={discoveryAgents}
                    connectors={sourceConnectors}
                    isSwarmRunning={isDiscoverySwarmRunning}
                    onTriggerSwarmCycle={runDiscoverySwarmCycle}
                    onSelectForOutreach={(opp) => void convertOpportunityToDeal(opp)}
                    onSelectForFundingStudio={(opp) => void convertOpportunityToDeal(opp)}
                    onSelectForBidWorkflow={(opp) => void convertOpportunityToDeal(opp)}
                    onAddDealToPipeline={(opp) => void convertOpportunityToDeal(opp)}
                    isAdmin={isAdminAuthenticated}
                  />
                </div>
              )}

              {activeSection === 'pipeline' && (
                <ExecutivePipelineSection
                  deals={state.deals}
                  searchQuery={searchQuery}
                  onSelectDeal={(d) => setSelectedDealId(d.id)}
                  onMoveStage={moveStage}
                  onOpenNewDeal={() => setCreateDealOpen(true)}
                />
              )}

              {activeSection === 'organizations' && (
                <OrganizationsSection
                  state={state}
                  searchQuery={searchQuery}
                  onOpenCreateOrg={() => setCreateOrgOpen(true)}
                />
              )}

              {activeSection === 'documents' && (
                <DocumentsSection
                  state={state}
                  onSelectDealById={(id) => setSelectedDealId(id)}
                />
              )}

              {activeSection === 'videos' && <PresentationsVideosSection state={state} />}

              {activeSection === 'communications' && (
                <CommunicationsSection
                  state={state}
                  isAdminAuthenticated={isAdminAuthenticated}
                  onDispatchOutreach={dispatchOutreach}
                  onOpenAdminSignIn={() => setAdminSignInOpen(true)}
                  onSelectDealById={(id) => setSelectedDealId(id)}
                />
              )}

              {activeSection === 'approvals' && (
                <ApprovalsSection
                  state={state}
                  isAdminAuthenticated={isAdminAuthenticated}
                  onDecideApproval={decideApproval}
                  onOpenAdminSignIn={() => setAdminSignInOpen(true)}
                />
              )}

              {activeSection === 'analytics' && <AnalyticsSection state={state} />}

              {activeSection === 'settings' && (
                <SettingsSection
                  settings={state.settings}
                  isAdminAuthenticated={isAdminAuthenticated}
                  onSaveSettings={saveSettings}
                  onOpenAdminSignIn={() => setAdminSignInOpen(true)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Isolated Deal Workspace Modal */}
      {selectedDeal && (
        <ExecutiveWorkspaceModal
          deal={selectedDeal}
          organizations={state.organizations}
          documents={state.documents}
          videoAttachments={state.videoAttachments}
          communications={state.communications}
          approvals={state.approvals}
          auditLogs={state.auditLogs}
          isAdminAuthenticated={isAdminAuthenticated}
          onClose={() => setSelectedDealId(null)}
          onUpdateDeal={updateDeal}
          onMoveStage={moveStage}
          onUploadDocument={uploadDocument}
          onToggleDocShare={toggleDocShare}
          onAttachVideo={attachVideo}
          onDetachVideo={detachVideo}
          onAddCommunication={addCommunication}
          onDispatchOutreach={dispatchOutreach}
          onRequestApproval={requestApproval}
          onAskAiForDeal={(dealId) => {
            setAiInitialDealId(dealId);
            setAiDrawerOpen(true);
          }}
          onOpenAdminSignIn={() => setAdminSignInOpen(true)}
        />
      )}

      {createDealOpen && (
        <CreateDealModal
          organizations={state.organizations}
          onClose={() => setCreateDealOpen(false)}
          onCreate={createDeal}
        />
      )}

      {createOrgOpen && (
        <CreateOrganizationModal
          onClose={() => setCreateOrgOpen(false)}
          onCreate={createOrganization}
        />
      )}

      {adminSignInOpen && (
        <ExecutiveAdminSignInModal
          onClose={() => setAdminSignInOpen(false)}
          onSuccess={() => void fetchState()}
        />
      )}

      <ExecutiveAIAssistantDrawer
        isOpen={aiDrawerOpen}
        aiConfigured={state.aiConfigured}
        deals={state.deals}
        initialDealId={aiInitialDealId}
        onClose={() => setAiDrawerOpen(false)}
      />
    </div>
  );
};

export default GlobalDealRoomPage;
