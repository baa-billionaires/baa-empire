import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Filter,
  GraduationCap,
  Search,
  Sparkles,
  Users
} from 'lucide-react';
import type {
  AcademicCourse,
  AcademicSchoolId,
  CertificationTier,
  CourseLevel,
  CourseLifecycleState,
  FutureTechAcademyPublicState
} from '../../types/futureTechAcademy';

interface AcademyOverviewAndSchoolsProps {
  state: FutureTechAcademyPublicState;
  selectedSchoolId: AcademicSchoolId | 'all';
  onSelectSchool: (schoolId: AcademicSchoolId | 'all') => void;
  onInspectCourse: (courseId: string) => void;
}

const CERTIFICATION_TIERS: CertificationTier[] = [
  'Foundation Certificate',
  'Professional Certificate',
  'Advanced Professional Diploma',
  'Specialist Architect Certification',
  'Research and Innovation Fellowship'
];

export const AcademyOverviewAndSchools: React.FC<AcademyOverviewAndSchoolsProps> = ({
  state,
  selectedSchoolId,
  onSelectSchool,
  onInspectCourse
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<CourseLevel | 'all'>('all');
  const [tierFilter, setTierFilter] = useState<CertificationTier | 'all'>('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<CourseLifecycleState | 'all'>('published');

  const activeSchool = useMemo(
    () =>
      selectedSchoolId === 'all'
        ? null
        : state.schools.find((s) => s.id === selectedSchoolId) || null,
    [selectedSchoolId, state.schools]
  );

  const activeSchoolSummary = useMemo(
    () =>
      activeSchool
        ? state.metrics.schoolSummaries.find((s) => s.schoolId === activeSchool.id) || null
        : null,
    [activeSchool, state.metrics.schoolSummaries]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.courses.filter((course: AcademicCourse) => {
      if (selectedSchoolId !== 'all' && course.schoolId !== selectedSchoolId) return false;
      if (levelFilter !== 'all' && course.level !== levelFilter) return false;
      if (tierFilter !== 'all' && course.certificationTier !== tierFilter) return false;
      if (lifecycleFilter !== 'all' && course.lifecycleState !== lifecycleFilter) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.specialization.toLowerCase().includes(q) ||
        course.certificationTitle.toLowerCase().includes(q)
      );
    });
  }, [state.courses, selectedSchoolId, levelFilter, tierFilter, lifecycleFilter, searchQuery]);

  const schoolPublications = useMemo(() => {
    if (!activeSchool) return [];
    return state.publications.filter((p) => p.schoolId === activeSchool.id);
  }, [activeSchool, state.publications]);

  const schoolPortfolios = useMemo(() => {
    if (!activeSchool) return [];
    return state.portfolios.filter((p) => p.schoolId === activeSchool.id);
  }, [activeSchool, state.portfolios]);

  return (
    <div className="space-y-8">
      {/* Real-Record Telemetry KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Academic Schools
          </div>
          <div className="text-2xl font-heading font-bold text-white mt-1">
            {state.schools.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Independent faculties</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Published Courses
          </div>
          <div className="text-2xl font-heading font-bold text-[#38BDF8] mt-1">
            {state.metrics.publishedCourses}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Of {state.metrics.totalCourses} total curricula
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Actual Enrolments
          </div>
          <div className="text-2xl font-heading font-bold text-[#FFD700] mt-1">
            {state.metrics.actualStudentEnrollments}
          </div>
          <div className="text-xs text-slate-500 mt-1">Recorded learner records</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Completion Rate
          </div>
          <div className="text-2xl font-heading font-bold text-emerald-400 mt-1">
            {state.metrics.completionRatePercent}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {state.metrics.completedEnrollments} completed
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Verified Credentials
          </div>
          <div className="text-2xl font-heading font-bold text-white mt-1">
            {state.metrics.issuedCredentialsCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">BAA-issued credentials</div>
        </div>

        <div className="p-4 rounded-xl bg-[#0D111A] border border-[#1B2436]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Recorded Revenue
          </div>
          <div className="text-2xl font-heading font-bold text-emerald-400 mt-1">
            ${state.metrics.actualRevenueCollectedUsd.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">Verified collections</div>
        </div>
      </div>

      {/* Six Academic Schools Selector Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#FFD700]" />
              <span>Six Interconnected Academic Schools</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Select a school to open its dedicated academic dashboard, enrolled metrics, faculty, research, and flagship certifications.
            </p>
          </div>
          {selectedSchoolId !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectSchool('all')}
              className="px-3.5 py-2 rounded-lg bg-[#0D111A] border border-[#243047] hover:border-[#38BDF8] text-xs font-medium text-slate-200 cursor-pointer self-start sm:self-auto"
            >
              Show All 6 Schools
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.schools.map((school) => {
            const summary = state.metrics.schoolSummaries.find((s) => s.schoolId === school.id);
            const isSelected = selectedSchoolId === school.id;
            return (
              <button
                key={school.id}
                type="button"
                onClick={() => onSelectSchool(isSelected ? 'all' : school.id)}
                className={`text-left p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'bg-[#11192A] border-[#FFD700]'
                    : 'bg-[#0D111A] border-[#1B2436] hover:border-[#2F3D59]'
                }`}
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between tabular-nums">
                    <span style={{ color: school.accentColor }}>{school.code}</span>
                    <span>
                      {summary?.publishedCourseCount ?? 0} courses · {summary?.actualEnrollments ?? 0}{' '}
                      enrolled
                    </span>
                  </div>
                  <h3 className="text-base font-heading font-bold text-white leading-snug">
                    {school.name}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{school.tagline}</p>
                </div>

                <div className="pt-3 border-t border-[#182235] flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>Dean: {school.deanName}</span>
                  <span className="text-slate-300 font-medium">
                    {summary?.completionRatePercent ?? 0}% completion
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dedicated Selected School Dashboard */}
      {activeSchool && activeSchoolSummary && (
        <section className="p-6 rounded-2xl bg-[#0D111A] border border-[#243047] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[#182235] pb-5">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono text-[#38BDF8]">
                School Dashboard · {activeSchool.code} · Institutional Curriculum Faculty
              </div>
              <h3 className="text-2xl font-heading font-bold text-white">{activeSchool.name}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeSchool.description}</p>
            </div>
            <div className="text-xs font-mono text-slate-300 space-y-1 shrink-0 bg-[#080C15] p-4 rounded-xl border border-[#182235]">
              <div>
                <span className="text-slate-500">School Dean:</span> {activeSchool.deanName}
              </div>
              <div>
                <span className="text-slate-500">Assigned AI Tutor:</span> {activeSchool.aiTutorName}
              </div>
              <div>
                <span className="text-slate-500">Credential Notice:</span> BAA Institutional Tracks
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Courses & Certs</div>
              <div className="text-lg font-bold text-white mt-0.5">
                {activeSchoolSummary.courseCount}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Enrolled Students</div>
              <div className="text-lg font-bold text-[#FFD700] mt-0.5">
                {activeSchoolSummary.actualEnrollments}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Completion Rate</div>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">
                {activeSchoolSummary.completionRatePercent}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Pending Exams</div>
              <div className="text-lg font-bold text-[#38BDF8] mt-0.5">
                {activeSchoolSummary.pendingAssessments}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Practical Projects</div>
              <div className="text-lg font-bold text-white mt-0.5">
                {activeSchoolSummary.practicalProjects}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235]">
              <div className="text-[11px] text-slate-400">Approved Research</div>
              <div className="text-lg font-bold text-emerald-400 mt-0.5">
                {activeSchoolSummary.approvedPublications}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase">Core Curriculum Pillars</div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeSchool.focusAreas.map((area) => (
                  <li key={area} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase">
                School Research & Student Builds ({schoolPublications.length} papers ·{' '}
                {schoolPortfolios.length} portfolios)
              </div>
              {schoolPublications.length === 0 && schoolPortfolios.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No submitted research publications or portfolio builds recorded in this school yet. Submit via Innovation & Career Economy.
                </p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto text-xs">
                  {schoolPublications.map((pub) => (
                    <div key={pub.id} className="pb-2 border-b border-[#182235] text-slate-300">
                      <span className="text-white font-semibold">{pub.title}</span> · {pub.authors} ·{' '}
                      <span className="text-[#38BDF8]">{pub.status}</span>
                    </div>
                  ))}
                  {schoolPortfolios.map((port) => (
                    <div key={port.id} className="pb-2 border-b border-[#182235] text-slate-300">
                      <span className="text-white font-semibold">{port.projectTitle}</span> ·{' '}
                      {port.learnerName} · <span className="text-[#FFD700]">{port.reviewStatus}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 30 Flagship Certifications & Course Directory */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#38BDF8]" />
              <span>Academic Catalogue &amp; 30 Flagship Certifications</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Approved BAA Institutional Curricula · Click any programme to open modules, laboratories, AI tutor, and enrollment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, title, cert..."
                className="pl-8 pr-3 py-2 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as CourseLevel | 'all')}
              aria-label="Filter by difficulty level"
              className="px-3 py-2 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs text-slate-200 focus:outline-none focus:border-[#38BDF8]"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as CertificationTier | 'all')}
              aria-label="Filter by certification tier"
              className="px-3 py-2 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs text-slate-200 focus:outline-none focus:border-[#38BDF8]"
            >
              <option value="all">All 5 Credential Tiers</option>
              {CERTIFICATION_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>

            <select
              value={lifecycleFilter}
              onChange={(e) => setLifecycleFilter(e.target.value as CourseLifecycleState | 'all')}
              aria-label="Filter by lifecycle status"
              className="px-3 py-2 rounded-lg bg-[#0D111A] border border-[#1B2436] text-xs text-slate-200 focus:outline-none focus:border-[#38BDF8]"
            >
              <option value="published">Published Only</option>
              <option value="all">All States</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="approved">Approved</option>
              <option value="suspended">Suspended</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => {
            const school = state.schools.find((s) => s.id === course.schoolId);
            const enrolledCount = state.enrollments.filter(
              (e) => e.courseId === course.id
            ).length;
            return (
              <article
                key={course.id}
                className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] hover:border-[#38BDF8]/60 transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between gap-2 tabular-nums">
                    <span className="text-[#FFD700] font-semibold">
                      {course.code} · {course.level}
                    </span>
                    <span>
                      {course.durationWeeks}w · {course.learningHours}h
                    </span>
                  </div>

                  <h3 className="text-base font-heading font-bold text-white leading-snug">
                    {course.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {course.description}
                  </p>

                  <div className="text-[11px] text-slate-300 pt-1">
                    <span className="text-slate-500">School:</span> {school?.shortName} ·{' '}
                    <span className="text-slate-500">Credential:</span>{' '}
                    <span className="text-[#38BDF8]">{course.certificationTier}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#182235] flex items-center justify-between gap-3 tabular-nums">
                  <div className="text-xs text-slate-400">
                    <span className="text-white font-semibold">${course.tuitionUsd}</span> ·{' '}
                    {enrolledCount} enrolled · {course.lifecycleState}
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectCourse(course.id)}
                    className="px-3.5 py-2 rounded-lg bg-[#162136] hover:bg-[#1E2D49] border border-[#2B3D5E] text-xs font-semibold text-white cursor-pointer shrink-0"
                  >
                    Open Course
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filteredCourses.length === 0 && (
          <div className="p-8 rounded-xl bg-[#0D111A] border border-[#1B2436] text-center text-sm text-slate-400">
            No courses match your current school/level/lifecycle filter.
          </div>
        )}
      </section>
    </div>
  );
};
