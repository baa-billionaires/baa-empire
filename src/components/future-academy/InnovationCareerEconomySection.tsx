import React, { useState } from 'react';
import { Briefcase, FileText, FlaskConical, ShieldCheck, Store, Trophy } from 'lucide-react';
import type {
  AcademicRbacRole,
  AcademicSchoolId,
  FutureTechAcademyPublicState
} from '../../types/futureTechAcademy';

interface InnovationCareerEconomySectionProps {
  state: FutureTechAcademyPublicState;
  authToken: string | null;
  actorRole: AcademicRbacRole | null;
  onStateMutated: () => Promise<void>;
}

export const InnovationCareerEconomySection: React.FC<InnovationCareerEconomySectionProps> = ({
  state,
  authToken,
  actorRole,
  onStateMutated
}) => {
  // Student Portfolio Form
  const [pName, setPName] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pSchool, setPSchool] = useState<AcademicSchoolId>('school-ai-gen');
  const [pTitle, setPTitle] = useState('');
  const [pSummary, setPSummary] = useState('');
  const [pUrl, setPUrl] = useState('');
  const [pChallenge, setPChallenge] = useState('');
  const [pMsg, setPMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Research Publication Form
  const [pubTitle, setPubTitle] = useState('');
  const [pubAuthors, setPubAuthors] = useState('');
  const [pubSchool, setPubSchool] = useState<AcademicSchoolId>('school-regenerative-frontier');
  const [pubAbstract, setPubAbstract] = useState('');
  const [pubUrl, setPubUrl] = useState('');
  const [pubMsg, setPubMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Employer & Internship
  const [empOrg, setEmpOrg] = useState('');
  const [empInd, setEmpInd] = useState('');
  const [empContact, setEmpContact] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empMsg, setEmpMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Marketplace Submission (Approved portfolios only + Ownership + License)
  const [mktPortfolioId, setMktPortfolioId] = useState('');
  const [mktLicense, setMktLicense] = useState('Commercial Single-Tenant BAA License v1');
  const [mktPrice, setMktPrice] = useState(49);
  const [mktOwnership, setMktOwnership] = useState(false);
  const [mktMsg, setMktMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Internship application
  const [applyInternshipId, setApplyInternshipId] = useState('');
  const [applyName, setApplyName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applySummary, setApplySummary] = useState('');
  const [applyConsent, setApplyConsent] = useState(false);
  const [applyMsg, setApplyMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const approvedPortfolios = state.portfolios.filter((p) => p.reviewStatus === 'approved');
  const canReview =
    actorRole &&
    ['platform_owner', 'academic_director', 'school_dean', 'instructor', 'assessor'].includes(
      actorRole
    );

  const handleSubmitPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    setPMsg(null);
    try {
      const res = await fetch('/api/future-academy/portfolios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          learnerName: pName,
          learnerEmail: pEmail,
          schoolId: pSchool,
          projectTitle: pTitle,
          summary: pSummary,
          repositoryOrDemoUrl: pUrl.trim() || undefined,
          challengeId: pChallenge || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setPTitle('');
      setPSummary('');
      setPUrl('');
      setPMsg({ type: 'ok', text: `Portfolio "${data.project.projectTitle}" submitted for review.` });
      await onStateMutated();
    } catch (err: any) {
      setPMsg({ type: 'err', text: err?.message || 'Submission failed' });
    }
  };

  const handleReviewPortfolio = async (id: string, reviewStatus: 'approved' | 'revision_requested') => {
    if (!authToken) return;
    const res = await fetch(`/api/future-academy/portfolios/${id}/review`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ reviewStatus })
    });
    if (res.ok) await onStateMutated();
  };

  const handleSubmitPublication = async (e: React.FormEvent) => {
    e.preventDefault();
    setPubMsg(null);
    try {
      const res = await fetch('/api/future-academy/publications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pubTitle,
          authors: pubAuthors,
          schoolId: pubSchool,
          abstract: pubAbstract,
          documentUrl: pubUrl.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      setPubTitle('');
      setPubAbstract('');
      setPubUrl('');
      setPubMsg({ type: 'ok', text: `Submitted "${data.publication.title}" for peer review.` });
      await onStateMutated();
    } catch (err: any) {
      setPubMsg({ type: 'err', text: err?.message || 'Submission failed' });
    }
  };

  const handleRegisterEmployer = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmpMsg(null);
    try {
      const res = await fetch('/api/future-academy/employers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationName: empOrg,
          industry: empInd,
          contactName: empContact,
          contactEmail: empEmail
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setEmpOrg('');
      setEmpInd('');
      setEmpContact('');
      setEmpEmail('');
      setEmpMsg({
        type: 'ok',
        text: `Employer partner "${data.employer.organizationName}" registered pending verification.`
      });
      await onStateMutated();
    } catch (err: any) {
      setEmpMsg({ type: 'err', text: err?.message || 'Employer registration failed' });
    }
  };

  const handleSubmitMarketplace = async (e: React.FormEvent) => {
    e.preventDefault();
    setMktMsg(null);
    try {
      const res = await fetch('/api/future-academy/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolioId: mktPortfolioId || approvedPortfolios[0]?.id || '',
          ipLicense: mktLicense,
          ownershipDeclared: mktOwnership,
          priceUsd: mktPrice
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Marketplace request rejected');
      setMktOwnership(false);
      setMktMsg({
        type: 'ok',
        text: `Submitted "${data.listing.title}" for Governance commercialization approval.`
      });
      await onStateMutated();
    } catch (err: any) {
      setMktMsg({ type: 'err', text: err?.message || 'Marketplace submission error' });
    }
  };

  const handleApplyInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyMsg(null);
    const targetId = applyInternshipId || state.internships.find((i) => i.status === 'open')?.id;
    if (!targetId) {
      setApplyMsg({ type: 'err', text: 'No open internship opportunities available.' });
      return;
    }
    try {
      const res = await fetch(`/api/future-academy/internships/${targetId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicantName: applyName,
          applicantEmail: applyEmail,
          portfolioSummary: applySummary,
          consentConfirmed: applyConsent
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Application failed');
      setApplySummary('');
      setApplyConsent(false);
      setApplyMsg({ type: 'ok', text: `Application recorded with explicit consent.` });
      await onStateMutated();
    } catch (err: any) {
      setApplyMsg({ type: 'err', text: err?.message || 'Application error' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Innovation Challenges */}
      <section className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
        <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#FFD700]" />
          <span>Active Institutional Innovation Challenges</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {state.challenges.map((chal) => {
            const school = state.schools.find((s) => s.id === chal.schoolId);
            return (
              <div
                key={chal.id}
                className="p-4 rounded-xl bg-[#080C15] border border-[#182235] space-y-2 tabular-nums"
              >
                <div className="text-[11px] font-mono text-[#38BDF8]">
                  {school?.shortName} · {chal.submissionCount} submissions · {chal.status}
                </div>
                <h3 className="text-sm font-heading font-bold text-white">{chal.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{chal.brief}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Portfolio Submission + Faculty Review & Marketplace Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form
          onSubmit={handleSubmitPortfolio}
          className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-3.5"
        >
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#38BDF8]" />
            <span>Submit Student Portfolio Project</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Student Name"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <input
              required
              type="email"
              value={pEmail}
              onChange={(e) => setPEmail(e.target.value)}
              placeholder="Student Email"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={pSchool}
              onChange={(e) => setPSchool(e.target.value as AcademicSchoolId)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {state.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
            <select
              value={pChallenge}
              onChange={(e) => setPChallenge(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              <option value="">General Portfolio (No Challenge)</option>
              {state.challenges.map((c) => (
                <option key={c.id} value={c.id}>
                  Challenge: {c.title}
                </option>
              ))}
            </select>
          </div>
          <input
            required
            value={pTitle}
            onChange={(e) => setPTitle(e.target.value)}
            placeholder="Project Title"
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          <textarea
            required
            rows={3}
            value={pSummary}
            onChange={(e) => setPSummary(e.target.value)}
            placeholder="Technical summary, test coverage, and deployment architecture..."
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          <input
            value={pUrl}
            onChange={(e) => setPUrl(e.target.value)}
            placeholder="Repository or Demo URL (https://...)"
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          {pMsg && (
            <div
              className={`p-2.5 rounded-lg border text-xs ${
                pMsg.type === 'ok'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/30 border-red-500/40 text-red-300'
              }`}
            >
              {pMsg.text}
            </div>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#38BDF8] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
          >
            Submit Portfolio for Faculty Review
          </button>

          {state.portfolios.length > 0 && (
            <div className="pt-3 border-t border-[#182235] space-y-2 max-h-52 overflow-y-auto">
              {state.portfolios.map((port) => (
                <div
                  key={port.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{port.projectTitle}</div>
                    <div className="text-[11px] text-slate-400">
                      {port.learnerName} · <span className="text-[#FFD700]">{port.reviewStatus}</span>
                    </div>
                  </div>
                  {canReview && port.reviewStatus === 'pending_review' && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleReviewPortfolio(port.id, 'approved')}
                        className="px-2 py-1 rounded bg-emerald-500 text-black font-bold text-[10px] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewPortfolio(port.id, 'revision_requested')}
                        className="px-2 py-1 rounded bg-zinc-800 text-slate-200 text-[10px] cursor-pointer"
                      >
                        Revise
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Approved Marketplace Commercialization Gate */}
        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-4">
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <Store className="w-4 h-4 text-[#FFD700]" />
            <span>Approved Project Commercialization &amp; IP Check</span>
          </h3>
          <p className="text-xs text-slate-400">
            Student solutions require faculty portfolio approval, explicit originality/ownership declaration, IP licensing terms, and governance sign-off prior to marketplace publication.
          </p>

          <form onSubmit={handleSubmitMarketplace} className="space-y-3">
            <select
              value={mktPortfolioId}
              onChange={(e) => setMktPortfolioId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {approvedPortfolios.length === 0 ? (
                <option value="">No faculty-approved student portfolios available yet</option>
              ) : (
                approvedPortfolios.map((ap) => (
                  <option key={ap.id} value={ap.id}>
                    {ap.projectTitle} — {ap.learnerName}
                  </option>
                ))
              )}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={mktLicense}
                onChange={(e) => setMktLicense(e.target.value)}
                placeholder="IP License Terms"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                type="number"
                min={0}
                value={mktPrice}
                onChange={(e) => setMktPrice(Number(e.target.value))}
                placeholder="License Fee ($ USD)"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#080C15] border border-[#243047] text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={mktOwnership}
                onChange={(e) => setMktOwnership(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I declare original authorship / valid third-party dependency compliance and authorize BAA Governance IP review.
              </span>
            </label>

            {mktMsg && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  mktMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {mktMsg.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#FFD700] hover:brightness-110 text-black font-bold text-xs cursor-pointer"
            >
              Submit for Governance Commercialization Review
            </button>
          </form>

          {state.marketplaceListings.length > 0 && (
            <div className="pt-3 border-t border-[#182235] space-y-2 text-xs">
              {state.marketplaceListings.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-lg bg-[#080C15] border border-[#182235] flex items-center justify-between gap-2 tabular-nums"
                >
                  <div>
                    <div className="font-semibold text-white">
                      {m.title} (${m.priceUsd})
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {m.ipLicense} · {m.approvalStatus}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Research Publications + Employers & Internships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form
          onSubmit={handleSubmitPublication}
          className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-3.5"
        >
          <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Research Publication Submissions</span>
          </h3>
          <input
            required
            value={pubTitle}
            onChange={(e) => setPubTitle(e.target.value)}
            placeholder="Paper / Monograph Title"
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={pubAuthors}
              onChange={(e) => setPubAuthors(e.target.value)}
              placeholder="Authors"
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <select
              value={pubSchool}
              onChange={(e) => setPubSchool(e.target.value as AcademicSchoolId)}
              className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {state.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={3}
            value={pubAbstract}
            onChange={(e) => setPubAbstract(e.target.value)}
            placeholder="Research abstract & methodology..."
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          <input
            value={pubUrl}
            onChange={(e) => setPubUrl(e.target.value)}
            placeholder="Preprint / Repository URL (optional)"
            className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
          />
          {pubMsg && (
            <div
              className={`p-2.5 rounded-lg border text-xs ${
                pubMsg.type === 'ok'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/30 border-red-500/40 text-red-300'
              }`}
            >
              {pubMsg.text}
            </div>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-emerald-500 hover:brightness-110 text-black font-bold text-xs cursor-pointer"
          >
            Submit Paper to School Review Board
          </button>
        </form>

        <div className="p-6 rounded-2xl bg-[#0D111A] border border-[#1B2436] space-y-5">
          <form onSubmit={handleRegisterEmployer} className="space-y-3">
            <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#38BDF8]" />
              <span>Employer Partner Registration &amp; Internships</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={empOrg}
                onChange={(e) => setEmpOrg(e.target.value)}
                placeholder="Organization Name"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                required
                value={empInd}
                onChange={(e) => setEmpInd(e.target.value)}
                placeholder="Industry Sector"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                required
                value={empContact}
                onChange={(e) => setEmpContact(e.target.value)}
                placeholder="Contact Person"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                required
                type="email"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                placeholder="Work Email"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>
            {empMsg && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  empMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {empMsg.text}
              </div>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#162136] hover:bg-[#1E2D49] border border-[#2B3D5E] text-xs font-semibold text-white cursor-pointer"
            >
              Register Employer Profile
            </button>
          </form>

          {/* Open Internship Talent Matching */}
          <form
            onSubmit={handleApplyInternship}
            className="pt-4 border-t border-[#182235] space-y-3"
          >
            <div className="text-xs font-mono text-slate-400">
              Talent Matching &amp; Internship Applications (
              {state.internships.filter((i) => i.status === 'open').length} open)
            </div>
            <select
              value={applyInternshipId}
              onChange={(e) => setApplyInternshipId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            >
              {state.internships.filter((i) => i.status === 'open').length === 0 ? (
                <option value="">No approved open internships posted yet</option>
              ) : (
                state.internships
                  .filter((i) => i.status === 'open')
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.roleTitle} — {i.organizationName} ({i.locationMode})
                    </option>
                  ))
              )}
            </select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={applyName}
                onChange={(e) => setApplyName(e.target.value)}
                placeholder="Applicant Name"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
              <input
                required
                type="email"
                value={applyEmail}
                onChange={(e) => setApplyEmail(e.target.value)}
                placeholder="Applicant Email"
                className="px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
              />
            </div>
            <textarea
              required
              rows={2}
              value={applySummary}
              onChange={(e) => setApplySummary(e.target.value)}
              placeholder="Completed BAA courses, verified credentials & portfolio links..."
              className="w-full px-3 py-2 rounded-lg bg-[#080C15] border border-[#243047] text-xs text-white"
            />
            <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={applyConsent}
                onChange={(e) => setApplyConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to share my academic credentials &amp; portfolio with this verified employer.
              </span>
            </label>
            {applyMsg && (
              <div
                className={`p-2.5 rounded-lg border text-xs ${
                  applyMsg.type === 'ok'
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/30 border-red-500/40 text-red-300'
                }`}
              >
                {applyMsg.text}
              </div>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#FFD700] text-black font-bold text-xs cursor-pointer"
            >
              Submit Consented Application
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
