import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Globe2,
  GraduationCap,
  Server,
  Shield
} from 'lucide-react';
import { useHomepageSpotlight } from '../context/HomepageSpotlightContext';
import type {
  AcademicRbacRole,
  AcademicSchoolId,
  FutureTechAcademyPublicState
} from '../types/futureTechAcademy';
import { AcademyOverviewAndSchools } from '../components/future-academy/AcademyOverviewAndSchools';
import { CourseStudioAndDelivery } from '../components/future-academy/CourseStudioAndDelivery';
import { CertificationRegistrySection } from '../components/future-academy/CertificationRegistrySection';
import { UadcEngineeringAcademySection } from '../components/future-academy/UadcEngineeringAcademySection';
import { InnovationCareerEconomySection } from '../components/future-academy/InnovationCareerEconomySection';
import { SpecialProgrammesHubSection } from '../components/future-academy/SpecialProgrammesHubSection';
import { OwnerCommandAndRbacSection } from '../components/future-academy/OwnerCommandAndRbacSection';

type AcademyTab =
  | 'schools'
  | 'course-studio'
  | 'certifications'
  | 'uadc'
  | 'economy'
  | 'programmes'
  | 'command';

interface FutureTechAcademyPageProps {
  onNavigateEcosystem: (page: string) => void;
  onOpenAdminLogin: () => void;
}

const TABS: { id: AcademyTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'schools', label: '6 Schools & 30 Certs', icon: Building2 },
  { id: 'course-studio', label: 'Course Studio & AI Tutor', icon: BookOpen },
  { id: 'certifications', label: 'Certifications & Verifier', icon: Award },
  { id: 'uadc', label: 'UADC Engineering Academy', icon: Server },
  { id: 'economy', label: 'Innovation & Careers', icon: Briefcase },
  { id: 'programmes', label: '5 Special Programmes', icon: Globe2 },
  { id: 'command', label: 'Owner Command & RBAC', icon: Shield }
];

export const FutureTechAcademyPage: React.FC<FutureTechAcademyPageProps> = ({
  onNavigateEcosystem,
  onOpenAdminLogin
}) => {
  const { adminToken } = useHomepageSpotlight();
  const [state, setState] = useState<FutureTechAcademyPublicState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AcademyTab>('schools');
  const [selectedSchoolId, setSelectedSchoolId] = useState<AcademicSchoolId | 'all'>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ftc-ai-01');

  // Role token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [roleSession, setRoleSession] = useState<{
    token: string;
    role: AcademicRbacRole;
    name: string;
  } | null>(null);

  const activeToken = roleSession?.token || adminToken || null;
  const activeRole: AcademicRbacRole | null =
    roleSession?.role || (adminToken ? 'platform_owner' : null);
  const activeActorName: string | null =
    roleSession?.name || (adminToken ? 'BAA Platform Owner' : null);

  const fetchAcademyState = useCallback(async () => {
    try {
      const res = await fetch('/api/future-academy/state');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as FutureTechAcademyPublicState;
      setState(data);
      setLoadError(null);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to load Future Technologies Academy state.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAcademyState();
  }, [fetchAcademyState]);

  const handleInspectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setActiveTab('course-studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Institutional Header */}
        <header className="p-6 sm:p-8 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                Billionaires AI Academy &amp; Africa Blockchain University
              </div>
              <h1 className="text-2xl sm:text-4xl font-heading font-black text-white tracking-tight flex items-center gap-3">
                <GraduationCap className="w-8 h-8 text-[#FFD700] shrink-0 hidden sm:block" />
                <span>Future Technologies &amp; Professional Certification Academy</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Six interconnected academic schools, 30 flagship professional certifications, sandboxed UADC distributed compute laboratories, verified human assessor grading, and five special education tracks. Credentials are issued exclusively by BAA upon verified completion and examination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateEcosystem('university')}
                className="px-3.5 py-2 rounded-lg bg-[#080C15] hover:bg-[#141D2F] border border-[#243047] text-xs font-medium text-slate-200 cursor-pointer"
              >
                ABAU Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('certifications')}
                className="px-3.5 py-2 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
              >
                Verify a Credential
              </button>
            </div>
          </div>

          {/* Interactive Tab Switcher */}
          <nav
            aria-label="Future Technologies Academy sections"
            className="flex flex-wrap gap-2 pt-3 border-t border-[#182235]"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border transition cursor-pointer ${
                    isActive
                      ? 'bg-[#162136] border-[#FFD700] text-white'
                      : 'bg-[#080C15] border-[#1B2436] text-slate-400 hover:text-white hover:border-[#2B3D5E]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#FFD700]' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Loading / Error / Main Workspace */}
        {loading && !state ? (
          <div className="p-12 rounded-2xl bg-[#0D111A] border border-[#1B2436] text-center text-sm text-slate-400">
            Loading academic catalogue and verified telemetry...
          </div>
        ) : loadError && !state ? (
          <div className="p-8 rounded-2xl bg-red-950/30 border border-red-500/40 text-center space-y-3">
            <div className="text-sm text-red-200">{loadError}</div>
            <button
              type="button"
              onClick={fetchAcademyState}
              className="px-4 py-2 rounded-lg bg-red-500 text-black font-bold text-xs cursor-pointer"
            >
              Retry Load
            </button>
          </div>
        ) : state ? (
          <>
            {activeTab === 'schools' && (
              <AcademyOverviewAndSchools
                state={state}
                selectedSchoolId={selectedSchoolId}
                onSelectSchool={setSelectedSchoolId}
                onInspectCourse={handleInspectCourse}
              />
            )}

            {activeTab === 'course-studio' && (
              <CourseStudioAndDelivery
                state={state}
                selectedCourseId={selectedCourseId}
                onSelectCourse={setSelectedCourseId}
                authToken={activeToken}
                actorRole={activeRole}
                onStateMutated={fetchAcademyState}
              />
            )}

            {activeTab === 'certifications' && (
              <CertificationRegistrySection
                state={state}
                authToken={activeToken}
                actorRole={activeRole}
                onStateMutated={fetchAcademyState}
              />
            )}

            {activeTab === 'uadc' && (
              <UadcEngineeringAcademySection
                state={state}
                onStateMutated={fetchAcademyState}
              />
            )}

            {activeTab === 'economy' && (
              <InnovationCareerEconomySection
                state={state}
                authToken={activeToken}
                actorRole={activeRole}
                onStateMutated={fetchAcademyState}
              />
            )}

            {activeTab === 'programmes' && (
              <SpecialProgrammesHubSection
                state={state}
                onNavigatePage={onNavigateEcosystem}
                onStateMutated={fetchAcademyState}
              />
            )}

            {activeTab === 'command' && (
              <OwnerCommandAndRbacSection
                state={state}
                authToken={activeToken}
                actorRole={activeRole}
                actorName={activeActorName}
                onSetRoleSession={setRoleSession}
                onOpenAdminLogin={onOpenAdminLogin}
                onStateMutated={fetchAcademyState}
              />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
};

export default FutureTechAcademyPage;
