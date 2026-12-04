import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  FlaskConical,
  ShieldCheck
} from 'lucide-react';
import type {
  FlagshipProgrammeId,
  NyaieComputedMetrics,
  ScholarshipPool,
  StudentProjectRecord,
  TalentOpportunity,
  TrainingCohort
} from '../types/nyaie';
import { YouthHeroAndPrograms } from '../components/nyaie/YouthHeroAndPrograms';
import { ProgramDetailViews } from '../components/nyaie/ProgramDetailViews';
import { LabsAndWorkforceSection } from '../components/nyaie/LabsAndWorkforceSection';
import { AdmissionsAndPartnersSection } from '../components/nyaie/AdmissionsAndPartnersSection';
import { CoordinatorAndCommandSection } from '../components/nyaie/CoordinatorAndCommandSection';

interface GlobalYouthFlagshipPageProps {
  initialProgramme?: FlagshipProgrammeId;
  initialSection?: 'overview' | 'programmes' | 'labs' | 'admissions' | 'partners' | 'command';
  onNavigateEcosystem: (page: string) => void;
}

const DEFAULT_METRICS: NyaieComputedMetrics = {
  nyaieTargetCount: 50000,
  totalApplications: 0,
  pendingApplications: 0,
  approvedApplications: 0,
  enrolledLearners: 0,
  activeCohorts: 0,
  verifiedProjectsCount: 0,
  activeProjectsCount: 0,
  pendingProjectsCount: 0,
  totalProjectsCount: 0,
  innovationMilestonesCount: 0,
  totalProjectSubmissionsCount: 0,
  issuedCredentialsCount: 0,
  confirmedPartnersCount: 0,
  proposedPartnersCount: 0,
  proposedFundingUsd: 0,
  pledgedFundingUsd: 0,
  confirmedFundingUsd: 0,
  receivedFundingUsd: 0,
  labSubmissionsCount: 0,
  protectedChildrenEnrolledCount: 0
};

export const GlobalYouthFlagshipPage: React.FC<GlobalYouthFlagshipPageProps> = ({
  initialProgramme = 'nyaie',
  initialSection = 'overview',
  onNavigateEcosystem
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialSection);
  const [activeProgramme, setActiveProgramme] = useState<FlagshipProgrammeId>(initialProgramme);
  const [selectedLabId, setSelectedLabId] = useState<string>('lab-01-prompt');
  const [preselectedTrackId, setPreselectedTrackId] = useState<string | undefined>(undefined);

  const [metrics, setMetrics] = useState<NyaieComputedMetrics>(DEFAULT_METRICS);
  const [cohorts, setCohorts] = useState<TrainingCohort[]>([]);
  const [showcaseProjects, setShowcaseProjects] = useState<StudentProjectRecord[]>([]);
  const [publicProjectOptions, setPublicProjectOptions] = useState<
    Array<{
      id: string;
      title: string;
      programmeId: FlagshipProgrammeId;
      verifiedStatus: string;
    }>
  >([]);
  const [recentProjectMilestones, setRecentProjectMilestones] = useState<
    Array<{
      id: string;
      projectId: string;
      projectTitle: string;
      programmeId: FlagshipProgrammeId;
      versionTag: string;
      summary: string;
      verifiedStatus: string;
      submittedAt: string;
    }>
  >([]);
  const [scholarships, setScholarships] = useState<ScholarshipPool[]>([]);
  const [opportunities, setOpportunities] = useState<TalentOpportunity[]>([]);
  const [publicPartners, setPublicPartners] = useState<
    Array<{
      id: string;
      organizationName: string;
      partnerType: string;
      country: string;
      scopeSummary: string;
      seatsSponsored: number;
    }>
  >([]);
  const [recentLabArtifacts, setRecentLabArtifacts] = useState<
    Array<{
      id: string;
      labId: string;
      programmeId: FlagshipProgrammeId;
      authorName: string;
      title: string;
      status: string;
      createdAt: string;
    }>
  >([]);

  const fetchPublicState = useCallback(async () => {
    try {
      const res = await fetch('/api/nyaie/state');
      if (!res.ok) return;
      const data = await res.json();
      if (data.metrics) setMetrics(data.metrics);
      setCohorts(data.cohorts || []);
      setShowcaseProjects(data.showcaseProjects || []);
      setPublicProjectOptions(data.publicProjectOptions || []);
      setRecentProjectMilestones(data.recentProjectMilestones || []);
      setScholarships(data.scholarships || []);
      setOpportunities(data.opportunities || []);
      setPublicPartners(data.publicPartners || []);
      setRecentLabArtifacts(data.recentPublicLabArtifacts || []);
    } catch {
      // preserve current state cleanly
    }
  }, []);

  useEffect(() => {
    fetchPublicState();
    const onFocus = () => {
      fetchPublicState();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [fetchPublicState]);

  useEffect(() => {
    setActiveProgramme(initialProgramme);
  }, [initialProgramme]);

  const navTabs = [
    { id: 'overview', label: 'Flagship Overview', icon: Compass },
    { id: 'programmes', label: '4 Programmes & Children Safe Hub', icon: BookOpen },
    { id: 'labs', label: '14 Engineering Labs & Portfolio', icon: FlaskConical },
    { id: 'admissions', label: 'Admissions & Partnerships', icon: ClipboardCheck },
    { id: 'command', label: 'Coordinator Command & Verify', icon: ShieldCheck }
  ];

  const handleNavigateSection = (tab: string) => {
    if (tab === 'partners') {
      setActiveTab('admissions');
    } else {
      setActiveTab(tab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100">
      {/* Sub-navigation bar */}
      <div className="border-b border-[#1A2233] bg-[#080C15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-heading font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                    isActive
                      ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                      : 'bg-[#0D111A] text-slate-300 border-[#1E273B] hover:border-[#38BDF8] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveProgramme('children-ai');
              setActiveTab('programmes');
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Guardian &amp; Children Safe Portal (6–17)</span>
          </button>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'overview' && (
          <YouthHeroAndPrograms
            metrics={metrics}
            activeProgramme={activeProgramme}
            onSelectProgramme={setActiveProgramme}
            onNavigateSection={handleNavigateSection}
          />
        )}

        {activeTab === 'programmes' && (
          <ProgramDetailViews
            activeProgramme={activeProgramme}
            onSelectProgramme={setActiveProgramme}
            onApplyForTrack={(progId, trackId) => {
              setActiveProgramme(progId);
              setPreselectedTrackId(trackId);
              setActiveTab('admissions');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLab={(labId) => {
              setSelectedLabId(labId);
              setActiveTab('labs');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStateMutated={fetchPublicState}
          />
        )}

        {activeTab === 'labs' && (
          <LabsAndWorkforceSection
            initialLabId={selectedLabId}
            metrics={metrics}
            showcaseProjects={showcaseProjects}
            publicProjectOptions={publicProjectOptions}
            recentProjectMilestones={recentProjectMilestones}
            recentLabArtifacts={recentLabArtifacts}
            onStateMutated={fetchPublicState}
          />
        )}

        {activeTab === 'admissions' && (
          <AdmissionsAndPartnersSection
            defaultProgramme={activeProgramme}
            defaultTrackId={preselectedTrackId}
            cohorts={cohorts}
            scholarships={scholarships}
            publicPartners={publicPartners}
            onRedirectToChildrenPortal={() => {
              setActiveProgramme('children-ai');
              setActiveTab('programmes');
            }}
            onStateMutated={fetchPublicState}
          />
        )}

        {activeTab === 'command' && (
          <CoordinatorAndCommandSection
            metrics={metrics}
            opportunities={opportunities}
            onNavigateEcosystem={onNavigateEcosystem}
            onStateMutated={fetchPublicState}
          />
        )}
      </div>
    </div>
  );
};

export default GlobalYouthFlagshipPage;
