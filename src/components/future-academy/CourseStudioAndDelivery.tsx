import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FilePlus2,
  FlaskConical,
  PlayCircle,
  Send,
  ShieldAlert
} from 'lucide-react';
import type {
  AcademicCourse,
  AcademicRbacRole,
  AcademicSchoolId,
  AiLearningMode,
  AssessmentSubmissionType,
  CertificationTier,
  CourseLevel,
  CourseLifecycleState,
  FutureTechAcademyPublicState
} from '../../types/futureTechAcademy';

interface CourseStudioAndDeliveryProps {
  state: FutureTechAcademyPublicState;
  selectedCourseId: string;
  onSelectCourse: (courseId: string) => void;
  authToken: string | null;
  actorRole: AcademicRbacRole | null;
  onStateMutated: () => Promise<void>;
}

const AI_MODES: { id: AiLearningMode; label: string; placeholder: string }[] = [
  {
    id: 'course_tutor',
    label: 'AI Course Tutor',
    placeholder: 'Ask a technical question about any concept in this course...'
  },
  {
    id: 'study_plan',
    label: 'Personalized Study Plan',
    placeholder: 'Share your available weekly hours and background for a study schedule...'
  },
  {
    id: 'adaptive_quiz',
    label: 'Adaptive Practice Quiz',
    placeholder: 'Name a module or topic to generate practice questions...'
  },
  {
    id: 'assignment_feedback',
    label: 'Assignment Feedback',
    placeholder: 'Paste draft architecture notes or answers for formative feedback...'
  },
  {
    id: 'code_assistance',
    label: 'Code Assistance',
    placeholder: 'Paste a snippet or describe an implementation bug...'
  },
  {
    id: 'project_guidance',
    label: 'Capstone Guidance',
    placeholder: 'Describe your planned capstone design for milestone feedback...'
  },
  {
    id: 'learning_recommendations',
    label: 'Learning Recommendations',
    placeholder: 'Share what you completed so far to get recommended next steps...'
  },
  {
    id: 'instructor_support',
    label: 'Instructor Support',
    placeholder: 'Ask for seminar prompts, lab troubleshooting hints, or rubric clarifications...'
  },
  {
    id: 'progress_alerts',
    label: 'Progress Alerts & Recovery',
    placeholder: 'Describe blockers or missed milestones to get a recovery plan...'
  }
];

export const CourseStudioAndDelivery: React.FC<CourseStudioAndDeliveryProps> = ({
  state,
  selectedCourseId,
  onSelectCourse,
  authToken,
  actorRole,
  onStateMutated
}) => {
  const course = useMemo(
    () => state.courses.find((c) => c.id === selectedCourseId) || state.courses[0],
    [state.courses, selectedCourseId]
  );

  const school = useMemo(
    () => state.schools.find((s) => s.id === course?.schoolId),
    [state.schools, course]
  );

  // Enrollment form
  const [learnerName, setLearnerName] = useState('');
  const [learnerEmail, setLearnerEmail] = useState('');
  const [programmeTrack, setProgrammeTrack] = useState('general_academy');
  const [tuitionPaidUsd, setTuitionPaidUsd] = useState<number>(0);
  const [enrollStatus, setEnrollStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [activeEnrollmentId, setActiveEnrollmentId] = useState<string>('');

  // Assessment submission
  const [submissionType, setSubmissionType] = useState<AssessmentSubmissionType>('practical_lab');
  const [answersOrArtifact, setAnswersOrArtifact] = useState('');
  const [artifactUrl, setArtifactUrl] = useState('');
  const [submitMsg, setSubmitMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // AI Learning Assistant
  const [aiMode, setAiMode] = useState<AiLearningMode>('course_tutor');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<{ reply: string; notice: string } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Governance Course Creation & Lifecycle
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSchoolId, setNewSchoolId] = useState<AcademicSchoolId>('school-ai-gen');
  const [newSpec, setNewSpec] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLevel, setNewLevel] = useState<CourseLevel>('intermediate');
  const [newHours, setNewHours] = useState(48);
  const [newCertTitle, setNewCertTitle] = useState('');
  const [newCertTier, setNewCertTier] = useState<CertificationTier>('Professional Certificate');
  const [newTuition, setNewTuition] = useState(99);
  const [govMsg, setGovMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const courseEnrollments = useMemo(
    () => state.enrollments.filter((e) => e.courseId === course?.id),
    [state.enrollments, course]
  );

  const activeEnrollment = useMemo(
    () =>
      courseEnrollments.find((e) => e.id === activeEnrollmentId) || courseEnrollments[0] || null,
    [courseEnrollments, activeEnrollmentId]
  );

  const courseSubmissions = useMemo(() => {
    if (!activeEnrollment) return [];
    return state.assessments.filter((a) => a.enrollmentId === activeEnrollment.id);
  }, [state.assessments, activeEnrollment]);

  if (!course) {
    return null;
  }

  const totalCourseLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

  const handleDownloadStudyPack = (materialTitle: string) => {
    const content = [
      `BILLIONAIRES AI ACADEMY & AFRICA BLOCKCHAIN UNIVERSITY`,
      `Course: ${course.code} — ${course.title}`,
      `School: ${school?.name || course.schoolId}`,
      `Credential Tier: ${course.certificationTier} (${course.certificationTitle})`,
      `Material: ${materialTitle}`,
      ``,
      `LEARNING OBJECTIVES:`,
      ...course.learningObjectives.map((o, idx) => `${idx + 1}. ${o}`),
      ``,
      `PRACTICAL LABORATORY:`,
      `${course.practicalLab.title} (${course.practicalLab.environment})`,
      ...course.practicalLab.deliverables.map((d) => `- ${d}`),
      ``,
      `CAPSTONE PROJECT:`,
      `${course.capstoneProject.title}: ${course.capstoneProject.brief}`,
      ``,
      `EXAMINATION RUBRIC (Passing: ${course.examRubric.passingScore}/${course.examRubric.maxScore}):`,
      ...course.examRubric.criteria.map((c) => `- ${c.label}: ${c.weightPercent}%`)
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = materialTitle;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollStatus(null);
    try {
      const res = await fetch('/api/future-academy/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: course.id,
          learnerName,
          learnerEmail,
          programmeTrack,
          tuitionPaidUsd
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Enrollment failed');
      setActiveEnrollmentId(data.enrollment.id);
      setLearnerName('');
      setLearnerEmail('');
      setEnrollStatus({
        type: 'ok',
        text: `Enrolled in ${course.code}. Enrollment ID: ${data.enrollment.id}`
      });
      await onStateMutated();
    } catch (err: any) {
      setEnrollStatus({ type: 'err', text: err?.message || 'Enrollment error' });
    }
  };

  const handleMarkLesson = async (lessonId: string) => {
    if (!activeEnrollment) return;
    const res = await fetch(`/api/future-academy/enrollments/${activeEnrollment.id}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId })
    });
    if (res.ok) {
      await onStateMutated();
    }
  };

  const handleSubmitAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEnrollment) return;
    setSubmitMsg(null);
    try {
      const res = await fetch('/api/future-academy/assessments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enrollmentId: activeEnrollment.id,
          submissionType,
          answersOrArtifact,
          artifactUrl: artifactUrl.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setAnswersOrArtifact('');
      setArtifactUrl('');
      setSubmitMsg({
        type: 'ok',
        text: `Submitted ${submissionType} (${data.submission.id}) for verified human assessor review.`
      });
      await onStateMutated();
    } catch (err: any) {
      setSubmitMsg({ type: 'err', text: err?.message || 'Submission failed' });
    }
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/future-academy/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: aiMode,
          courseId: course.id,
          prompt: aiPrompt,
          learnerName: activeEnrollment?.learnerName || 'BAA Learner'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI request failed');
      setAiResponse({ reply: data.reply, notice: data.guardrailNotice });
    } catch (err: any) {
      setAiError(err?.message || 'AI Learning Assistant unavailable');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setGovMsg(null);
    if (!authToken) {
      setGovMsg({
        type: 'err',
        text: 'Authorize via Governance & Owner Command tab to author courses.'
      });
      return;
    }
    try {
      const res = await fetch('/api/future-academy/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          code: newCode,
          title: newTitle,
          schoolId: newSchoolId,
          specialization: newSpec,
          description: newDesc,
          level: newLevel,
          learningHours: newHours,
          certificationTitle: newCertTitle,
          certificationTier: newCertTier,
          tuitionUsd: newTuition,
          initialState: 'review'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create course');
      setNewCode('');
      setNewTitle('');
      setNewSpec('');
      setNewDesc('');
      setNewCertTitle('');
      setShowCreateCourse(false);
      onSelectCourse(data.course.id);
      setGovMsg({ type: 'ok', text: `Created ${data.course.code} in review state.` });
      await onStateMutated();
    } catch (err: any) {
      setGovMsg({ type: 'err', text: err?.message || 'Course creation failed' });
    }
  };

  const handleLifecycleChange = async (nextState: CourseLifecycleState) => {
    setGovMsg(null);
    if (!authToken) {
      setGovMsg({
        type: 'err',
        text: 'Authorize via Governance & Owner Command tab to change lifecycle state.'
      });
      return;
    }
    try {
      const res = await fetch(`/api/future-academy/courses/${course.id}/state`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ lifecycleState: nextState })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lifecycle transition denied');
      setGovMsg({ type: 'ok', text: `${course.code} transitioned to "${nextState}".` });
      await onStateMutated();
    } catch (err: any) {
      setGovMsg({ type: 'err', text: err?.message || 'Lifecycle update failed' });
    }
  };

  const canGovernCourses =
    actorRole &&
    ['platform_owner', 'academic_director', 'school_dean', 'course_admin', 'instructor'].includes(
      actorRole
    );

  return (
    <div className="space-y-8">
      {/* Course Switcher & Governance Authoring Bar */}
      <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <label htmlFor="course-studio-select" className="text-xs font-mono text-slate-400 shrink-0">
            Active Course Curriculum:
          </label>
          <select
            id="course-studio-select"
            value={course.id}
            onChange={(e) => onSelectCourse(e.target.value)}
            className="w-full max-w-xl px-3.5 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs font-medium text-white focus:outline-none focus:border-[#38BDF8]"
          >
            {state.courses.map((c: AcademicCourse) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.title} [{c.lifecycleState}]
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canGovernCourses && (
            <button
              type="button"
              onClick={() => setShowCreateCourse(!showCreateCourse)}
              className="px-3.5 py-2 rounded-lg bg-[#162136] hover:bg-[#1E2D49] border border-[#2B3D5E] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#FFD700]" />
              <span>{showCreateCourse ? 'Close Authoring' : 'New Course Draft'}</span>
            </button>
          )}
        </div>
      </div>

      {govMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            govMsg.type === 'ok'
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
              : 'bg-red-950/30 border-red-500/40 text-red-300'
          }`}
        >
          {govMsg.text}
        </div>
      )}

      {/* Course Creation Form (Authorized Roles Only) */}
      {showCreateCourse && (
        <form
          onSubmit={handleCreateCourse}
          className="p-6 rounded-2xl bg-[#0D111A] border border-[#FFD700]/40 space-y-4"
        >
          <h3 className="text-base font-heading font-bold text-white">
            Create New Curriculum Course (Lifecycle: Draft / Review)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="Course Code (e.g. SAAI-601)"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <select
              value={newSchoolId}
              onChange={(e) => setNewSchoolId(e.target.value as AcademicSchoolId)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {state.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              required
              value={newSpec}
              onChange={(e) => setNewSpec(e.target.value)}
              placeholder="Specialization"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Course Title"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <input
              required
              value={newCertTitle}
              onChange={(e) => setNewCertTitle(e.target.value)}
              placeholder="BAA Credential Title"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>
          <textarea
            required
            rows={3}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Course description and academic scope..."
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as CourseLevel)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <select
              value={newCertTier}
              onChange={(e) => setNewCertTier(e.target.value as CertificationTier)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              <option value="Foundation Certificate">Foundation Certificate</option>
              <option value="Professional Certificate">Professional Certificate</option>
              <option value="Advanced Professional Diploma">Advanced Professional Diploma</option>
              <option value="Specialist Architect Certification">Specialist Architect Certification</option>
              <option value="Research and Innovation Fellowship">Research and Innovation Fellowship</option>
            </select>
            <input
              type="number"
              min={4}
              value={newHours}
              onChange={(e) => setNewHours(Number(e.target.value))}
              placeholder="Learning Hours"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <input
              type="number"
              min={0}
              value={newTuition}
              onChange={(e) => setNewTuition(Number(e.target.value))}
              placeholder="Tuition USD"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#FFD700] text-black font-bold text-xs cursor-pointer"
          >
            Submit Course to Academic Review
          </button>
        </form>
      )}

      {/* Main Split: Syllabus & Course Player (Left 7 cols) + Enrollment & AI Tutor (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Course Specification Card */}
          <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <span>
                {course.code} · {school?.name} · {course.specialization}
              </span>
              <span className="text-[#FFD700]">
                Lifecycle: {course.lifecycleState} · ${course.tuitionUsd} USD
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-heading font-bold text-white">{course.title}</h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">{course.description}</p>
            </div>

            {canGovernCourses && (
              <div className="p-3.5 rounded-xl bg-[#080C15] border border-[#182235] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  Workflow Controls ({actorRole}):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(['draft', 'review', 'approved', 'published', 'suspended', 'archived'] as CourseLifecycleState[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleLifecycleChange(st)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                          course.lifecycleState === st
                            ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]'
                            : 'bg-[#0D111A] border-[#243047] text-slate-400 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
              <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
                <div className="text-slate-500">Level</div>
                <div className="text-white font-semibold capitalize mt-0.5">{course.level}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
                <div className="text-slate-500">Duration</div>
                <div className="text-white font-semibold mt-0.5">
                  {course.durationWeeks} weeks · {course.learningHours}h
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
                <div className="text-slate-500">Instructor</div>
                <div className="text-white font-semibold mt-0.5">{course.instructorName}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#080C15] border border-[#182235]">
                <div className="text-slate-500">AI Tutor</div>
                <div className="text-[#38BDF8] font-semibold mt-0.5">{course.aiTutorName}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2">
                <div className="font-mono text-slate-400 uppercase">Learning Objectives</div>
                <ul className="space-y-1.5 text-slate-300">
                  {course.learningObjectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2">
                <div className="font-mono text-slate-400 uppercase">Prerequisites & Career Paths</div>
                <div className="text-slate-300">
                  <strong className="text-white">Prerequisites:</strong> {course.prerequisites.join(' · ')}
                </div>
                <div className="text-slate-300 pt-1">
                  <strong className="text-white">Career Pathways:</strong>{' '}
                  {course.careerPathways.join(' · ')}
                </div>
                <div className="text-slate-300 pt-1">
                  <strong className="text-white">Credential:</strong> {course.certificationTitle} (
                  {course.certificationTier})
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Modules, Lessons & Study Materials */}
          <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-heading font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#FFD700]" />
                <span>Curriculum Modules &amp; Learning Materials</span>
              </h3>
              {activeEnrollment && (
                <span className="text-xs font-mono text-emerald-400 tabular-nums">
                  {activeEnrollment.completedLessonIds.length}/{totalCourseLessons} lessons completed
                </span>
              )}
            </div>

            <div className="space-y-3">
              {course.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-heading font-bold text-white">{mod.title}</h4>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {mod.estimatedHours}h
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{mod.summary}</p>

                  <div className="space-y-2 pt-1">
                    {mod.lessons.map((lesson) => {
                      const isDone =
                        activeEnrollment?.completedLessonIds.includes(lesson.id) ?? false;
                      return (
                        <div
                          key={lesson.id}
                          className="p-3 rounded-lg bg-[#0D111A] border border-[#1B2436] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-white flex items-center gap-2">
                              <PlayCircle className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                              <span>{lesson.title}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {lesson.lessonType} · {lesson.durationMinutes} min · {lesson.summary}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {lesson.downloadableMaterialTitle && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadStudyPack(lesson.downloadableMaterialTitle!)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#121A2B] hover:bg-[#19243B] border border-[#243047] text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3 text-[#38BDF8]" />
                                <span>Workbook</span>
                              </button>
                            )}
                            {activeEnrollment && (
                              <button
                                type="button"
                                disabled={isDone}
                                onClick={() => handleMarkLesson(lesson.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                                  isDone
                                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 cursor-default'
                                    : 'bg-[#162136] border-[#2B3D5E] text-white hover:border-[#FFD700]'
                                }`}
                              >
                                {isDone ? 'Completed' : 'Mark Complete'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Practical Lab, Capstone & Exam Rubric */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-2.5">
              <div className="text-xs font-mono text-[#38BDF8] flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Practical Laboratory</span>
              </div>
              <h4 className="text-sm font-heading font-bold text-white">
                {course.practicalLab.title}
              </h4>
              <p className="text-xs text-slate-400">{course.practicalLab.environment}</p>
              <ul className="text-xs text-slate-300 space-y-1 pt-1">
                {course.practicalLab.deliverables.map((d) => (
                  <li key={d}>· {d}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-2.5">
              <div className="text-xs font-mono text-[#FFD700] flex items-center gap-1.5">
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>Capstone &amp; Exam Rubric</span>
              </div>
              <h4 className="text-sm font-heading font-bold text-white">
                {course.capstoneProject.title}
              </h4>
              <p className="text-xs text-slate-400">{course.capstoneProject.brief}</p>
              <div className="text-xs text-slate-300 pt-1 tabular-nums">
                Passing Score: {course.examRubric.passingScore}/{course.examRubric.maxScore} ·{' '}
                {course.examRubric.criteria.map((c) => `${c.label} (${c.weightPercent}%)`).join(' · ')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Enrollment, Assessment Submission & Server-Side AI Tutor */}
        <div className="lg:col-span-5 space-y-6">
          {/* Learner Enrolment Form */}
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
            <h3 className="text-base font-heading font-bold text-white">
              Learner Enrolment &amp; Active Workspace
            </h3>

            {courseEnrollments.length > 0 && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400">
                  Switch Active Enrolled Learner ({courseEnrollments.length}):
                </label>
                <select
                  value={activeEnrollment?.id || ''}
                  onChange={(e) => setActiveEnrollmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                >
                  {courseEnrollments.map((enr) => (
                    <option key={enr.id} value={enr.id}>
                      {enr.learnerName} ({enr.learnerEmail}) · {enr.enrollmentStatus}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form onSubmit={handleEnroll} className="space-y-3 pt-1 border-t border-[#182235]">
              <div className="text-xs font-medium text-slate-300">Enroll a Learner in {course.code}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  value={learnerName}
                  onChange={(e) => setLearnerName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                />
                <input
                  required
                  type="email"
                  value={learnerEmail}
                  onChange={(e) => setLearnerEmail(e.target.value)}
                  placeholder="Learner Email"
                  className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={programmeTrack}
                  onChange={(e) => setProgrammeTrack(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                >
                  <option value="general_academy">Future Tech Academy Track</option>
                  <option value="nyaie">NYAIE Nigeria Pipeline</option>
                  <option value="africa_youth">Africa Youth AI</option>
                  <option value="intl_youth">International Youth AI</option>
                  <option value="executive_leadership">Executive Leadership</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={tuitionPaidUsd}
                  onChange={(e) => setTuitionPaidUsd(Number(e.target.value))}
                  placeholder="Verified Tuition Paid ($)"
                  className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                />
              </div>
              {enrollStatus && (
                <div
                  className={`text-xs p-2.5 rounded-lg border ${
                    enrollStatus.type === 'ok'
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-950/30 border-red-500/40 text-red-300'
                  }`}
                >
                  {enrollStatus.text}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
              >
                Confirm Course Enrolment
              </button>
            </form>
          </div>

          {/* Assessment, Lab, Capstone & Final Exam Submission */}
          {activeEnrollment && (
            <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-heading font-bold text-white">
                  Submit Work for Verified Grading
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  {activeEnrollment.learnerName}
                </span>
              </div>

              <form onSubmit={handleSubmitAssessment} className="space-y-3">
                <select
                  value={submissionType}
                  onChange={(e) => setSubmissionType(e.target.value as AssessmentSubmissionType)}
                  className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                >
                  <option value="practical_lab">Practical Laboratory Submission</option>
                  <option value="capstone">Capstone Project Submission</option>
                  <option value="final_exam">Final Competency Exam Defense</option>
                  <option value="assignment">Module Assignment</option>
                  <option value="quiz">Structured Assessment</option>
                </select>

                <textarea
                  required
                  rows={3}
                  value={answersOrArtifact}
                  onChange={(e) => setAnswersOrArtifact(e.target.value)}
                  placeholder="Describe your solution, architecture verification, or exam defense..."
                  className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                />

                <input
                  value={artifactUrl}
                  onChange={(e) => setArtifactUrl(e.target.value)}
                  placeholder="Optional repository or demo URL (https://...)"
                  className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
                />

                {submitMsg && (
                  <div
                    className={`text-xs p-2.5 rounded-lg border ${
                      submitMsg.type === 'ok'
                        ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                        : 'bg-red-950/30 border-red-500/40 text-red-300'
                    }`}
                  >
                    {submitMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#162136] hover:bg-[#1E2D49] border border-[#2B3D5E] text-white font-semibold text-xs cursor-pointer"
                >
                  Submit to Human Assessor Queue
                </button>
              </form>

              {courseSubmissions.length > 0 && (
                <div className="pt-3 border-t border-[#182235] space-y-2 text-xs">
                  <div className="font-mono text-slate-400">Recorded Submissions:</div>
                  {courseSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-2.5 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2 tabular-nums"
                    >
                      <div>
                        <span className="text-white font-semibold">{sub.submissionType}</span> ·{' '}
                        <span className="text-slate-400">{sub.status}</span>
                      </div>
                      <span className="font-mono text-[#38BDF8]">
                        {sub.verifiedScore !== undefined
                          ? `${sub.verifiedScore}/${sub.maxScore}`
                          : 'Awaiting Assessor'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Server-Side Gemini AI Learning Suite (9 Modes, Strictly Guarded) */}
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-[#243047] space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#38BDF8]" />
                  <span>AI Learning Suite ({course.aiTutorName})</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Powered server-side via Gemini · Supports all 9 tutoring, study-plan, quiz &amp; code modes.
                </p>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#080C15] border border-[#182235] flex items-start gap-2 text-[11px] text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Integrity Guardrail: AI tutors provide advisory study guidance only and cannot award qualifications, pass exams, or override assessor verification.
              </span>
            </div>

            <form onSubmit={handleAskAi} className="space-y-3">
              <select
                value={aiMode}
                onChange={(e) => setAiMode(e.target.value as AiLearningMode)}
                className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              >
                {AI_MODES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              <textarea
                required
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={AI_MODES.find((m) => m.id === aiMode)?.placeholder}
                className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full py-2.5 rounded-lg bg-[#38BDF8] hover:brightness-110 text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{aiLoading ? 'Generating Guidance...' : 'Ask AI Learning Assistant'}</span>
              </button>
            </form>

            {aiError && (
              <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/40 text-xs text-red-300">
                {aiError}
              </div>
            )}

            {aiResponse && (
              <div className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2 text-xs">
                <div className="text-[11px] font-mono text-amber-300">{aiResponse.notice}</div>
                <div className="text-slate-200 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                  {aiResponse.reply}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
