import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, NextFunction, Request, Response } from 'express';
import {
  getSessionSecret,
  isGeminiConfigured,
  isPaystackConfigured,
  requireAdminAuth,
  sanitizeAssetOrExternalUrl,
  verifyPaystackSignature
} from './adminAuthHelper';
import { buildAegisOverview, recordAuthFailureSignal, recordFinancialIntegritySignal } from './aegisNexusEngine';
import { EXPOVERSE_VISUAL_STORIES } from '../data/expoverseCatalog';
import {
  PROGRAMME_INTEREST_LABELS,
  PROGRAMME_STATUS_META
} from '../data/expoverseGlobalProgrammesCatalog';
import {
  authenticateExhibitorAccount,
  createDraftBooth,
  createExhibitorAccountAndProfile,
  createExpoverseDbBackup,
  createGlobalProgrammeByOwner,
  createInitializedPayment,
  createMeetingBooking,
  createOwnerEvent,
  createSponsorProposal,
  createVisitorEnquiry,
  decideLegionTask,
  decideProgrammeInterestSubmission,
  decideSponsorProposal,
  getBoothByIdOrSlug,
  getDbHealthInfo,
  getExhibitorByAccountId,
  getExhibitorById,
  getGlobalProgrammeBySlugOrId,
  getOwnerOverviewSnapshot,
  getPackageById,
  getPaymentByReference,
  listCities,
  listEvents,
  listExhibitorBooths,
  listExhibitorEnquiries,
  listExhibitorMeetings,
  listExhibitorPayments,
  listGlobalProgrammes,
  listLegions,
  listPackages,
  listPublishedBooths,
  listSponsorships,
  listVerifiedPublicStats,
  lookupVisitorActivity,
  markPaymentVerifiedIdempotent,
  moderateBoothByOwner,
  registerForExhibitionEvent,
  saveBoothForVisitor,
  setExhibitorVerificationStatus,
  submitBoothForModeration,
  submitProgrammeInterest,
  toggleLegionPaused,
  updateGlobalProgrammeByOwner,
  updateMeetingStatusForExhibitor,
  updateOwnedBooth,
  updatePackageConfiguration,
  updateProgrammeInterestConfirmation
} from './expoverseDb';
import {
  executeOwnerLegionOperation,
  runAmbassadorConversation,
  runBoothForgeGenerator,
  runProgrammeAmbassadorChat,
  runProgrammeIntelligenceAgent
} from './expoverseAgents';
import { registerExpoverseAcquisitionRoutes } from './expoverseAcquisitionRoutes';
import type {
  CityCategoryId,
  ExhibitionBooth,
  GlobalProgrammeStatus,
  LegionId,
  ProgrammeBannerStatus,
  ProgrammeInterestType
} from '../types/expoverse';

// ============================================================================
// EXHIBITOR USER AUTH TOKEN HELPERS
// ============================================================================
interface ExhibitorClaims {
  sub: string; // accountId
  email: string;
  role: string;
  exp: number;
}

function signExhibitorToken(claims: Omit<ExhibitorClaims, 'exp'>, ttlMs = 1000 * 60 * 60 * 12): string {
  const payload: ExhibitorClaims = {
    ...claims,
    exp: Date.now() + ttlMs
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSecret('expoverse-user'))
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifyExhibitorToken(token: string): ExhibitorClaims | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret('expoverse-user'))
    .update(payloadB64)
    .digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as Partial<ExhibitorClaims>;
    if (!decoded.sub || !decoded.email || !decoded.exp || decoded.exp <= Date.now()) return null;
    return {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role || 'exhibitor',
      exp: decoded.exp
    };
  } catch {
    return null;
  }
}

interface ExhibitorRequest extends Request {
  exhibitorClaims?: ExhibitorClaims;
  adminActor?: string;
}

function requireExhibitorAuth(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Exhibitor sign-in required.' });
    return;
  }
  const claims = verifyExhibitorToken(auth.slice(7).trim());
  if (!claims) {
    res.status(401).json({ error: 'Invalid or expired exhibitor session token.' });
    return;
  }
  (req as ExhibitorRequest).exhibitorClaims = claims;
  next();
}

// ============================================================================
// SIMPLE PER-IP IN-MEMORY RATE LIMITER FOR EXPOVERSE PUBLIC POSTS
// ============================================================================
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkExpoverseRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

const VALID_CITIES = new Set(listCities().map((c) => c.id));

function sanitizeCityId(raw: unknown): CityCategoryId {
  const val = String(raw || '').trim() as CityCategoryId;
  return VALID_CITIES.has(val) ? val : 'ai-innovation';
}

// ============================================================================
// ROUTE REGISTRATION
// ============================================================================
export function registerExpoverseRoutes(app: Express): void {
  // 1. PUBLIC OVERVIEW
  app.get('/api/expoverse/overview', (_req: Request, res: Response) => {
    const cities = listCities();
    const packages = listPackages(false);
    const booths = listPublishedBooths();
    const events = listEvents();
    const sponsorships = listSponsorships();
    const legions = listLegions();
    const globalProgrammes = listGlobalProgrammes(true);
    const stats = listVerifiedPublicStats();

    res.status(200).json({
      success: true,
      cities,
      packages,
      booths,
      events,
      sponsorships,
      legions,
      visualStories: EXPOVERSE_VISUAL_STORIES,
      globalProgrammes,
      stats,
      paystackConfigured: isPaystackConfigured(),
      geminiConfigured: isGeminiConfigured(),
      commsConfigured: Boolean(process.env.RESEND_API_KEY?.trim())
    });
  });

  // 1B. 24+ GLOBAL EXHIBITION & WORLD INNOVATION SUMMIT PROGRAMMES (PUBLIC DIRECTORY & DETAIL)
  app.get('/api/expoverse/programmes', (_req: Request, res: Response) => {
    const programmes = listGlobalProgrammes(true);
    return res.status(200).json({
      success: true,
      programmes,
      total: programmes.length,
      commsConfigured: Boolean(process.env.RESEND_API_KEY?.trim())
    });
  });

  app.get('/api/expoverse/programmes/:slug', (req: Request, res: Response) => {
    const programme = getGlobalProgrammeBySlugOrId(req.params.slug, true);
    if (!programme) {
      return res.status(404).json({ error: 'Global exhibition programme not found.' });
    }
    const connectedCities = listCities().filter((c) => programme.connectedCityIds.includes(c.id));
    return res.status(200).json({
      success: true,
      programme,
      connectedCities,
      commsConfigured: Boolean(process.env.RESEND_API_KEY?.trim())
    });
  });

  app.post('/api/expoverse/programmes/:slug/interest', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`pint:${ip}`, 20, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded for programme registrations. Please wait a minute.' });
    }

    const interestType = String(req.body?.interestType || '').trim() as ProgrammeInterestType;
    if (!PROGRAMME_INTEREST_LABELS[interestType]) {
      return res.status(400).json({ error: 'Invalid waitlist or interest registration category.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const organization = String(req.body?.organization || '').trim();
    const country = String(req.body?.country || '').trim();
    const roleTitle = String(req.body?.roleTitle || '').trim();
    const proposalTitle = String(req.body?.proposalTitle || '').trim();
    const notes = String(req.body?.notes || '').trim();

    if (!fullName || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Full name and valid email address are required.' });
    }

    const requiresNotes = interestType !== 'notify_registration';
    if (requiresNotes && !notes && !proposalTitle) {
      return res.status(400).json({
        error: 'Please provide a brief proposal title or description for your interest submission.'
      });
    }

    const result = submitProgrammeInterest({
      programmeSlugOrId: req.params.slug,
      interestType,
      fullName,
      email,
      organization,
      country,
      roleTitle,
      proposalTitle,
      notes
    });

    if (!result.ok || !result.submission) {
      return res.status(result.error?.includes('not found') ? 404 : 409).json({
        error: result.error || 'Could not record programme submission.'
      });
    }

    // Attempt email confirmation ONLY if RESEND_API_KEY is explicitly configured
    const resendKey = process.env.RESEND_API_KEY?.trim() || '';
    let finalSubmission = result.submission;

    if (!resendKey) {
      finalSubmission =
        updateProgrammeInterestConfirmation(
          result.submission.id,
          false,
          'Saved to database. Automated email confirmation skipped because external email delivery (RESEND_API_KEY) is not configured.'
        ) || result.submission;
    } else {
      try {
        const categoryMeta = PROGRAMME_INTEREST_LABELS[interestType];
        const emailResp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: 'BAA EXPOVERSE <notifications@billionairesaiacademy.org>',
            to: [email],
            subject: `[BAA EXPOVERSE] Recorded: ${categoryMeta.title} — ${result.submission.programmeTitle}`,
            text:
              `Hello ${fullName},\n\n` +
              `Your ${categoryMeta.title} submission for "${result.submission.programmeTitle}" has been recorded.\n` +
              `Reference ID: ${result.submission.id}\n` +
              `Current Programme Status: Coming Soon / Awaiting Owner Activation.\n\n` +
              `You will only receive confirmed schedules, venues, or pricing after Platform Owner activation.\n` +
              `Human Coordination Desk: autonomousagentscommerce@gmail.com`
          })
        });
        if (emailResp.ok) {
          finalSubmission =
            updateProgrammeInterestConfirmation(
              result.submission.id,
              true,
              'Confirmation email dispatched via Resend.'
            ) || result.submission;
        } else {
          finalSubmission =
            updateProgrammeInterestConfirmation(
              result.submission.id,
              false,
              `Saved to database. Email provider returned HTTP ${emailResp.status}.`
            ) || result.submission;
        }
      } catch {
        finalSubmission =
          updateProgrammeInterestConfirmation(
            result.submission.id,
            false,
            'Saved to database. External email provider request failed.'
          ) || result.submission;
      }
    }

    return res.status(201).json({
      success: true,
      submission: finalSubmission,
      confirmationSent: finalSubmission.confirmationSent,
      notice: finalSubmission.confirmationSent
        ? 'Your registration is saved in our database and a confirmation email has been dispatched.'
        : 'Your registration is safely saved in our database. Email confirmation was not sent because outbound email delivery is not configured yet.'
    });
  });

  app.post('/api/expoverse/programmes/:slug/ambassador-chat', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`pamb:${ip}`, 25, 60_000)) {
      return res.status(429).json({ error: 'Too many programme ambassador requests. Please wait a minute.' });
    }
    const programme = getGlobalProgrammeBySlugOrId(req.params.slug, true);
    if (!programme) {
      return res.status(404).json({ error: 'Global exhibition programme not found.' });
    }
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'English';
    if (!question || question.length > 800) {
      return res.status(400).json({ error: 'Please provide a question under 800 characters.' });
    }
    const result = await runProgrammeAmbassadorChat({ programme, question, language });
    return res.status(200).json({ success: true, ...result });
  });

  // 2. CITY DETAIL
  app.get('/api/expoverse/cities/:slug', (req: Request, res: Response) => {
    const city = listCities().find((c) => c.slug === req.params.slug || c.id === req.params.slug);
    if (!city) {
      return res.status(404).json({ error: 'Exhibition City not found.' });
    }
    const booths = listPublishedBooths(city.id);
    const events = listEvents(city.id);
    const stories = EXPOVERSE_VISUAL_STORIES.filter((s) => s.cityId === city.id);
    return res.status(200).json({
      success: true,
      city,
      booths,
      events,
      stories
    });
  });

  // 3. BOOTH DETAIL (Published booths public; unpublished require owner or verified exhibitor owner)
  app.get('/api/expoverse/booths/:idOrSlug', (req: Request, res: Response) => {
    const booth = getBoothByIdOrSlug(req.params.idOrSlug, true);
    if (!booth) {
      return res.status(404).json({ error: 'Exhibition Booth not found.' });
    }
    if (!booth.isPublished || booth.moderationStatus !== 'approved') {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      const userClaims = verifyExhibitorToken(token);
      const exhibitor = userClaims ? getExhibitorByAccountId(userClaims.sub) : null;
      if (!exhibitor || exhibitor.id !== booth.exhibitorId) {
        return res.status(403).json({ error: 'This booth draft is not yet published.' });
      }
    }
    return res.status(200).json({
      success: true,
      booth
    });
  });

  // 4. AI AMBASSADOR & POLYGLOT Q&A (ENTRANCE & PER-BOOTH)
  app.post('/api/expoverse/ambassador-welcome', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`amb:${ip}`, 25, 60_000)) {
      return res.status(429).json({ error: 'Too many ambassador requests. Please wait a minute.' });
    }
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'English';
    if (!question || question.length > 800) {
      return res.status(400).json({ error: 'Please provide a question under 800 characters.' });
    }
    const result = await runAmbassadorConversation({ question, language, booth: null });
    return res.status(200).json({ success: true, ...result });
  });

  app.post('/api/expoverse/booths/:id/ambassador-chat', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`amb:${ip}`, 25, 60_000)) {
      return res.status(429).json({ error: 'Too many ambassador requests. Please wait a minute.' });
    }
    const booth = getBoothByIdOrSlug(req.params.id, false);
    if (!booth || !booth.isPublished) {
      return res.status(404).json({ error: 'Published exhibition booth not found.' });
    }
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const language = typeof req.body?.language === 'string' ? req.body.language.trim() : 'English';
    if (!question || question.length > 800) {
      return res.status(400).json({ error: 'Please provide a question under 800 characters.' });
    }
    const result = await runAmbassadorConversation({ question, language, booth });
    return res.status(200).json({ success: true, ...result });
  });

  // 5. VISITOR ENQUIRIES, MEETING BOOKINGS, SAVED BOOTHS, EVENTS & SPONSORSHIPS
  app.post('/api/expoverse/enquiries', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`enq:${ip}`, 15, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded for enquiries.' });
    }
    const boothId = String(req.body?.boothId || '').trim();
    const visitorName = String(req.body?.visitorName || '').trim();
    const visitorEmail = String(req.body?.visitorEmail || '').trim().toLowerCase();
    const visitorOrg = String(req.body?.visitorOrg || '').trim();
    const message = String(req.body?.message || '').trim();
    const escalateToHuman = Boolean(req.body?.escalateToHuman);

    if (!boothId || !visitorName || !visitorEmail.includes('@') || !message) {
      return res.status(400).json({ error: 'Booth, visitor name, valid email, and message are required.' });
    }
    const enquiry = createVisitorEnquiry({
      boothId,
      visitorName,
      visitorEmail,
      visitorOrg,
      message: message.slice(0, 1500),
      escalateToHuman
    });
    if (!enquiry) {
      return res.status(404).json({ error: 'Published booth not found.' });
    }
    return res.status(201).json({ success: true, enquiry });
  });

  app.post('/api/expoverse/meetings', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`mtg:${ip}`, 15, 60_000)) {
      return res.status(429).json({ error: 'Rate limit exceeded for meeting bookings.' });
    }
    const boothId = String(req.body?.boothId || '').trim();
    const visitorName = String(req.body?.visitorName || '').trim();
    const visitorEmail = String(req.body?.visitorEmail || '').trim().toLowerCase();
    const visitorTimezone = String(req.body?.visitorTimezone || 'Africa/Lagos (WAT)').trim();
    const preferredDate = String(req.body?.preferredDate || '').trim();
    const preferredSlot = String(req.body?.preferredSlot || '').trim();
    const topic = String(req.body?.topic || '').trim();

    if (!boothId || !visitorName || !visitorEmail.includes('@') || !preferredDate || !preferredSlot || !topic) {
      return res
        .status(400)
        .json({ error: 'Booth, name, valid email, preferred date, time slot, and topic are required.' });
    }
    const meeting = createMeetingBooking({
      boothId,
      visitorName,
      visitorEmail,
      visitorTimezone,
      preferredDate,
      preferredSlot,
      topic: topic.slice(0, 600)
    });
    if (!meeting) {
      return res.status(404).json({ error: 'Published booth not found.' });
    }
    return res.status(201).json({ success: true, meeting });
  });

  app.post('/api/expoverse/booths/:id/save', (req: Request, res: Response) => {
    const booth = getBoothByIdOrSlug(req.params.id, false);
    if (!booth || !booth.isPublished) {
      return res.status(404).json({ error: 'Published booth not found.' });
    }
    const visitorEmail = String(req.body?.visitorEmail || '').trim().toLowerCase();
    if (!visitorEmail || !visitorEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid visitor email is required to save booths.' });
    }
    saveBoothForVisitor(visitorEmail, booth.id);
    return res.status(200).json({ success: true, boothId: booth.id });
  });

  app.get('/api/expoverse/visitor/lookup', (req: Request, res: Response) => {
    const email = String(req.query?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email query parameter is required.' });
    }
    const activity = lookupVisitorActivity(email);
    return res.status(200).json({ success: true, ...activity });
  });

  app.post('/api/expoverse/events/:id/register', (req: Request, res: Response) => {
    const attendeeName = String(req.body?.attendeeName || '').trim();
    const attendeeEmail = String(req.body?.attendeeEmail || '').trim().toLowerCase();
    const attendeeCountry = String(req.body?.attendeeCountry || 'Global').trim();
    const attendeeTimezone = String(req.body?.attendeeTimezone || 'UTC').trim();
    if (!attendeeName || !attendeeEmail.includes('@')) {
      return res.status(400).json({ error: 'Attendee name and valid email are required.' });
    }
    const result = registerForExhibitionEvent({
      eventId: req.params.id,
      attendeeName,
      attendeeEmail,
      attendeeCountry,
      attendeeTimezone
    });
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    return res.status(201).json({ success: true, registration: result.registration });
  });

  app.post('/api/expoverse/sponsorships/propose', (req: Request, res: Response) => {
    const tierId = String(req.body?.tierId || '').trim();
    const organizationName = String(req.body?.organizationName || '').trim();
    const contactEmail = String(req.body?.contactEmail || '').trim().toLowerCase();
    const cityPreference = String(req.body?.cityPreference || 'Global').trim();
    const notes = String(req.body?.notes || '').trim();
    if (!tierId || !organizationName || !contactEmail.includes('@') || !notes) {
      return res
        .status(400)
        .json({ error: 'Sponsorship tier, organization name, valid contact email, and notes are required.' });
    }
    const proposal = createSponsorProposal({
      tierId,
      organizationName,
      contactEmail,
      cityPreference,
      notes: notes.slice(0, 1200)
    });
    if (!proposal) {
      return res.status(404).json({ error: 'Sponsorship tier not found.' });
    }
    return res.status(201).json({
      success: true,
      proposal,
      notice: 'Proposal recorded as Pending Platform Owner Approval.'
    });
  });

  app.post('/api/expoverse/visitor/mining-sim', (req: Request, res: Response) => {
    if (req.body?.explicitConsent !== true) {
      return res.status(400).json({
        error: 'Explicit user consent is strictly required. No device telemetry is accessed without opt-in.'
      });
    }
    const deviceClass = String(req.body?.deviceClass || 'laptop').trim();
    const powerWatt = Math.max(5, Math.min(2000, Number(req.body?.powerWatt || 65)));
    const pueFactor = 1.08; // UADC hydro reference specification
    return res.status(200).json({
      success: true,
      educationalOnly: true,
      covertMiningExecuted: false,
      deviceClass,
      estimatedTotalFacilityWatts: Number((powerWatt * pueFactor).toFixed(2)),
      note: 'Educational calculation only. Zero local CPU, GPU, or browser worker mining occurs.'
    });
  });

  // 6. EXHIBITOR AUTH & PORTAL ROUTES
  app.post('/api/expoverse/auth/register', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`reg:${ip}`, 10, 60_000)) {
      return res.status(429).json({ error: 'Too many registration attempts. Try again shortly.' });
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.fullName || '').trim();
    const organizationName = String(req.body?.organizationName || '').trim();
    const country = String(req.body?.country || '').trim();
    const sector = String(req.body?.sector || '').trim();
    const citySlug = sanitizeCityId(req.body?.citySlug);
    const websiteUrl = sanitizeAssetOrExternalUrl(req.body?.websiteUrl, false) || '';
    const packageId = String(req.body?.packageId || 'pkg-discovery').trim();

    if (!email || !email.includes('@') || password.length < 8 || !fullName || !organizationName || !country || !sector) {
      return res.status(400).json({
        error: 'Valid email, password (min 8 characters), full name, organization, country, and sector are required.'
      });
    }

    try {
      const created = createExhibitorAccountAndProfile({
        email,
        password,
        fullName,
        organizationName,
        country,
        citySlug,
        sector,
        websiteUrl,
        packageId
      });
      const token = signExhibitorToken({ sub: created.accountId, email: created.email, role: 'exhibitor' });
      return res.status(201).json({
        success: true,
        token,
        exhibitor: created.exhibitor
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'ACCOUNT_EXISTS') {
        return res.status(409).json({ error: 'An exhibitor account with this email already exists.' });
      }
      return res.status(500).json({ error: 'Failed to create exhibitor account.' });
    }
  });

  app.post('/api/expoverse/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkExpoverseRateLimit(`login:${ip}`, 15, 60_000)) {
      return res.status(429).json({ error: 'Too many login attempts.' });
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const acct = authenticateExhibitorAccount(email, password);
    if (!acct) {
      recordAuthFailureSignal({
        req,
        endpoint: '/api/expoverse/auth/login',
        identifierHint: email,
        reason: 'expoverse_exhibitor_invalid_credentials'
      });
      return res.status(401).json({ error: 'Invalid exhibitor email or password.' });
    }
    const exhibitor = getExhibitorByAccountId(acct.accountId);
    if (!exhibitor) {
      return res.status(404).json({ error: 'Exhibitor profile not found.' });
    }
    const token = signExhibitorToken({ sub: acct.accountId, email: acct.email, role: acct.role });
    return res.status(200).json({
      success: true,
      token,
      exhibitor
    });
  });

  app.get('/api/expoverse/exhibitor/me', requireExhibitorAuth, (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) {
      return res.status(404).json({ error: 'Exhibitor profile not found.' });
    }
    return res.status(200).json({
      success: true,
      exhibitor,
      booths: listExhibitorBooths(exhibitor.id),
      enquiries: listExhibitorEnquiries(exhibitor.id),
      meetings: listExhibitorMeetings(exhibitor.id),
      payments: listExhibitorPayments(exhibitor.id),
      packages: listPackages(false),
      paystackConfigured: isPaystackConfigured()
    });
  });

  app.post('/api/expoverse/exhibitor/booth-forge', requireExhibitorAuth, async (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) {
      return res.status(404).json({ error: 'Exhibitor profile not found.' });
    }
    const cityId = sanitizeCityId(req.body?.cityId || exhibitor.citySlug);
    const productSummary = String(req.body?.productSummary || '').trim();
    if (!productSummary || productSummary.length < 10) {
      return res
        .status(400)
        .json({ error: 'Please describe your flagship technology or educational showcase (at least 10 characters).' });
    }
    try {
      const result = await runBoothForgeGenerator({
        exhibitorId: exhibitor.id,
        actorEmail: claims.email,
        organizationName: exhibitor.organizationName,
        cityId,
        sector: exhibitor.sector,
        country: exhibitor.country,
        websiteUrl: exhibitor.websiteUrl,
        productSummary,
        preferredLanguages: Array.isArray(req.body?.preferredLanguages) ? req.body.preferredLanguages : undefined
      });
      return res.status(201).json({
        success: true,
        ...result,
        notice: 'BOOTH FORGE created a private draft. Review and submit it for Owner moderation before publishing.'
      });
    } catch (err) {
      return res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to run BOOTH FORGE.' });
    }
  });

  app.post('/api/expoverse/exhibitor/booths', requireExhibitorAuth, (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const name = String(req.body?.name || '').trim();
    const tagline = String(req.body?.tagline || '').trim();
    const description = String(req.body?.description || '').trim();
    const cityId = sanitizeCityId(req.body?.cityId || exhibitor.citySlug);
    const category = String(req.body?.category || exhibitor.sector).trim();
    if (!name || !tagline || !description) {
      return res.status(400).json({ error: 'Booth name, tagline, and description are required.' });
    }
    const city = listCities().find((c) => c.id === cityId) || listCities()[0];
    const bannerUrl =
      sanitizeAssetOrExternalUrl(req.body?.bannerUrl, true) ||
      city.featuredVisualUrl ||
      '/assets/expoverse/expoverse_autonomous_booth.jpg';

    const booth = createDraftBooth({
      exhibitorId: exhibitor.id,
      cityId,
      name,
      tagline,
      description,
      category,
      country: exhibitor.country,
      bannerUrl,
      websiteUrl: sanitizeAssetOrExternalUrl(req.body?.websiteUrl, false) || exhibitor.websiteUrl,
      createdByForge: false,
      ambassador: {
        enabled: true,
        ambassadorName: String(req.body?.ambassadorName || `${exhibitor.organizationName} AI Guide`).trim(),
        roleTitle: 'AI Booth Ambassador',
        languages: ['English', 'Yoruba', 'Hausa', 'Igbo', 'Swahili', 'French'],
        greeting: `Welcome to ${name}. Ask any question about our showcase or book a briefing.`,
        specialization: category,
        escalationEmail: claims.email,
        disclosureText: 'AI-powered Booth Ambassador · Escalate to human team anytime'
      },
      products: Array.isArray(req.body?.products) ? req.body.products : [],
      actorEmail: claims.email
    });

    return res.status(201).json({ success: true, booth });
  });

  app.patch('/api/expoverse/exhibitor/booths/:id', requireExhibitorAuth, (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const existing = getBoothByIdOrSlug(req.params.id, false);
    if (!existing) return res.status(404).json({ error: 'Booth not found.' });
    if (existing.exhibitorId !== exhibitor.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this booth.' });
    }

    const updated = updateOwnedBooth({
      boothId: existing.id,
      name: typeof req.body?.name === 'string' ? req.body.name : undefined,
      tagline: typeof req.body?.tagline === 'string' ? req.body.tagline : undefined,
      description: typeof req.body?.description === 'string' ? req.body.description : undefined,
      category: typeof req.body?.category === 'string' ? req.body.category : undefined,
      websiteUrl:
        req.body?.websiteUrl !== undefined ? sanitizeAssetOrExternalUrl(req.body.websiteUrl, false) || '' : undefined,
      bannerUrl:
        req.body?.bannerUrl !== undefined ? sanitizeAssetOrExternalUrl(req.body.bannerUrl, true) || undefined : undefined,
      ambassador: req.body?.ambassador,
      newProduct: req.body?.newProduct,
      newMedia: req.body?.newMedia
        ? {
            ...req.body.newMedia,
            assetUrl:
              sanitizeAssetOrExternalUrl(req.body.newMedia.assetUrl, true) ||
              '/assets/expoverse/expoverse_autonomous_booth.jpg'
          }
        : undefined,
      actorEmail: claims.email
    });

    return res.status(200).json({ success: true, booth: updated });
  });

  app.post('/api/expoverse/exhibitor/booths/:id/submit-review', requireExhibitorAuth, (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const existing = getBoothByIdOrSlug(req.params.id, false);
    if (!existing) return res.status(404).json({ error: 'Booth not found.' });
    if (existing.exhibitorId !== exhibitor.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this booth.' });
    }

    const updated = submitBoothForModeration(existing.id, claims.email);
    return res.status(200).json({
      success: true,
      booth: updated,
      message: 'Draft approved by exhibitor and queued for Platform Owner moderation.'
    });
  });

  app.patch('/api/expoverse/exhibitor/meetings/:id', requireExhibitorAuth, (req: Request, res: Response) => {
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const allowedStatuses = new Set(['requested', 'confirmed', 'completed', 'cancelled']);
    const status = String(req.body?.status || '').trim();
    if (!allowedStatuses.has(status)) {
      return res.status(400).json({ error: 'Invalid meeting status.' });
    }
    const updated = updateMeetingStatusForExhibitor(
      req.params.id,
      exhibitor.id,
      status as 'requested' | 'confirmed' | 'completed' | 'cancelled',
      claims.email
    );
    if (!updated) {
      return res.status(404).json({ error: 'Meeting booking not found for your booths.' });
    }
    return res.status(200).json({ success: true, meeting: updated });
  });

  // 7. SERVER-ENFORCED PAYSTACK CHECKOUT & IDEMPOTENT WEBHOOK
  app.post('/api/expoverse/payments/initialize', requireExhibitorAuth, async (req: Request, res: Response) => {
    if (!isPaystackConfigured()) {
      return res.status(503).json({
        error: 'Paystack live checkout is locked until PAYSTACK_SECRET_KEY is configured on the server.'
      });
    }

    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const packageId = String(req.body?.packageId || '').trim();
    const pkg = getPackageById(packageId);
    if (!pkg || !pkg.active) {
      return res.status(404).json({ error: 'Selected Exhibitor Package not found or inactive.' });
    }
    if (pkg.billingCycle === 'free' || (pkg.priceNgn <= 0 && pkg.priceUsd <= 0)) {
      return res.status(400).json({
        error:
          pkg.billingCycle === 'custom'
            ? 'Global Strategic Partner packages require custom terms from the Platform Owner.'
            : 'Discovery Booth is free and does not require checkout.'
      });
    }

    // Authoritative server-side amount (never accept client price!)
    const currency = pkg.currencyDisplay === 'USD' && pkg.priceUsd > 0 ? 'USD' : 'NGN';
    const amountMajor = currency === 'USD' ? pkg.priceUsd : pkg.priceNgn;
    const amountMinor = Math.round(amountMajor * 100);
    const reference = `EXPO_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY!.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: claims.email,
          amount: amountMinor,
          currency,
          reference,
          metadata: {
            ecosystem: 'BAA EXPOVERSE',
            exhibitorId: exhibitor.id,
            packageId: pkg.id,
            packageName: pkg.name
          }
        })
      });

      const data = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { reference: string; authorization_url: string; access_code: string };
      };
      if (!response.ok || !data?.status || !data.data) {
        return res.status(502).json({ error: data?.message || 'Unable to initialize Paystack checkout.' });
      }

      createInitializedPayment({
        reference: data.data.reference,
        exhibitorId: exhibitor.id,
        packageId: pkg.id,
        packageName: pkg.name,
        payerEmail: claims.email,
        amountMinor,
        amountMajor,
        currency
      });

      return res.status(200).json({
        success: true,
        reference: data.data.reference,
        authorization_url: data.data.authorization_url,
        access_code: data.data.access_code,
        authoritativeAmountMajor: amountMajor,
        currency
      });
    } catch {
      return res.status(502).json({ error: 'Unable to reach Paystack initialization gateway.' });
    }
  });

  app.post('/api/expoverse/payments/verify', requireExhibitorAuth, async (req: Request, res: Response) => {
    if (!isPaystackConfigured()) {
      return res.status(503).json({
        error: 'Paystack verification requires PAYSTACK_SECRET_KEY configured on the server.'
      });
    }
    const claims = (req as ExhibitorRequest).exhibitorClaims!;
    const exhibitor = getExhibitorByAccountId(claims.sub);
    if (!exhibitor) return res.status(404).json({ error: 'Exhibitor profile not found.' });

    const reference = String(req.body?.reference || '').trim();
    if (!reference) return res.status(400).json({ error: 'Payment reference is required.' });

    const localRec = getPaymentByReference(reference);
    if (!localRec) {
      return res.status(404).json({ error: 'Payment reference was not initialized for this account.' });
    }
    if (localRec.exhibitorId !== exhibitor.id) {
      return res.status(403).json({ error: 'Forbidden: payment reference belongs to another exhibitor.' });
    }

    try {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY!.trim()}`
        }
      });
      const data = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { status?: string; amount?: number; currency?: string; customer?: { email?: string } };
      };
      if (!response.ok || !data?.status || data.data?.status !== 'success') {
        recordFinancialIntegritySignal({
          req,
          endpoint: '/api/expoverse/payments/verify',
          reason: 'paystack_verify_unconfirmed',
          severity: 'medium'
        });
        return res.status(402).json({ error: data?.message || 'Paystack transaction not confirmed as paid.' });
      }

      const settled = markPaymentVerifiedIdempotent({
        reference,
        amountMinor: Number(data.data.amount || 0),
        currency: String(data.data.currency || localRec.currency).toUpperCase(),
        payerEmail: String(data.data.customer?.email || claims.email),
        actor: claims.email
      });
      if (!settled.ok) {
        return res.status(402).json({ error: settled.reason || 'Payment settlement rejected.' });
      }
      return res.status(200).json({
        success: true,
        alreadyProcessed: settled.alreadyProcessed,
        payment: settled.payment
      });
    } catch {
      return res.status(502).json({ error: 'Unable to reach Paystack verification API.' });
    }
  });

  app.post('/api/expoverse/payments/webhook', (req: Request, res: Response) => {
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    const sigCheck = verifyPaystackSignature(rawBody, req.headers['x-paystack-signature']);
    if (!sigCheck.ok) {
      recordFinancialIntegritySignal({
        req,
        endpoint: '/api/expoverse/payments/webhook',
        reason: `invalid_webhook_sig:${sigCheck.reason || 'rejected'}`,
        severity: 'high'
      });
      return res.status(401).json({ error: sigCheck.reason || 'Invalid Paystack webhook signature.' });
    }

    const event = req.body as {
      event?: string;
      data?: {
        id?: string | number;
        reference?: string;
        amount?: number;
        currency?: string;
        status?: string;
        customer?: { email?: string };
      };
    };

    if (event?.event !== 'charge.success' || event?.data?.status !== 'success' || !event?.data?.reference) {
      return res.status(200).json({ received: true, ignored: true });
    }

    const webhookEventId = event.data.id ? `pstk-evt-${event.data.id}` : `pstk-ref-${event.data.reference}`;
    const result = markPaymentVerifiedIdempotent({
      reference: String(event.data.reference),
      webhookEventId,
      amountMinor: Number(event.data.amount || 0),
      currency: String(event.data.currency || 'NGN').toUpperCase(),
      payerEmail: String(event.data.customer?.email || 'webhook@paystack'),
      actor: 'paystack-webhook'
    });

    return res.status(200).json({
      received: true,
      processed: result.ok,
      alreadyProcessed: result.alreadyProcessed,
      reason: result.reason
    });
  });

  // 8. PRIVATE OWNER COMMAND CENTRE ROUTES (ALL REQUIRE VERIFIED OWNER AUTH)
  app.get('/api/expoverse/owner/overview', requireAdminAuth, (_req: Request, res: Response) => {
    const snapshot = getOwnerOverviewSnapshot();
    return res.status(200).json({
      success: true,
      ...snapshot,
      paystackConfigured: isPaystackConfigured(),
      geminiConfigured: isGeminiConfigured()
    });
  });

  app.get('/api/expoverse/owner/vitalis-health', requireAdminAuth, (_req: Request, res: Response) => {
    const dbHealth = getDbHealthInfo();
    const storyChecks = EXPOVERSE_VISUAL_STORIES.filter((s) => s.imageUrl).map((story) => {
      const rel = story.imageUrl!.replace(/^\/+/, '');
      const fullPath = path.resolve(process.cwd(), 'public', rel);
      return {
        storyId: story.id,
        title: story.title,
        assetPath: story.imageUrl!,
        existsOnDisk: fs.existsSync(fullPath)
      };
    });
    const programmeBannerChecks = listGlobalProgrammes(false)
      .filter((p) => p.bannerUrl && p.bannerUrl.startsWith('/assets/'))
      .map((prog) => {
        const rel = prog.bannerUrl.replace(/^\/+/, '');
        const fullPath = path.resolve(process.cwd(), 'public', rel);
        return {
          storyId: prog.id,
          title: prog.title,
          assetPath: prog.bannerUrl,
          existsOnDisk: fs.existsSync(fullPath)
        };
      });
    const assetChecks = [...storyChecks, ...programmeBannerChecks];
    const brokenAssets = assetChecks.filter((a) => !a.existsOnDisk);
    let aegisSummary: Record<string, unknown> = { connected: false };
    try {
      const aegis = buildAegisOverview();
      aegisSummary = {
        connected: true,
        activeIncidents: aegis.metrics.openIncidents,
        blockedEntities: aegis.metrics.activeQuarantinesAndBlocks,
        watchdogStatus: aegis.watchdog.pipelineOnline ? 'online' : 'degraded_fallback'
      };
    } catch {
      aegisSummary = { connected: false };
    }

    return res.status(200).json({
      success: true,
      database: dbHealth,
      assetsTotalChecked: assetChecks.length,
      assetsHealthy: assetChecks.length - brokenAssets.length,
      brokenAssets,
      paystackConfigured: isPaystackConfigured(),
      geminiConfigured: isGeminiConfigured(),
      commsConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
      aegisSummary,
      checkedAt: new Date().toISOString()
    });
  });

  app.patch('/api/expoverse/owner/packages/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const updated = updatePackageConfiguration(
      req.params.id,
      {
        priceNgn: req.body?.priceNgn !== undefined ? Number(req.body.priceNgn) : undefined,
        priceUsd: req.body?.priceUsd !== undefined ? Number(req.body.priceUsd) : undefined,
        currencyDisplay: req.body?.currencyDisplay,
        customTerms: typeof req.body?.customTerms === 'string' ? req.body.customTerms : undefined,
        active: typeof req.body?.active === 'boolean' ? req.body.active : undefined,
        billingCycle: req.body?.billingCycle
      },
      actor
    );
    if (!updated) return res.status(404).json({ error: 'Package not found.' });
    return res.status(200).json({ success: true, package: updated });
  });

  app.patch('/api/expoverse/owner/exhibitors/:id/status', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const allowed = new Set(['pending', 'verified', 'rejected', 'suspended']);
    const status = String(req.body?.status || '').trim();
    if (!allowed.has(status)) return res.status(400).json({ error: 'Invalid verification status.' });
    const updated = setExhibitorVerificationStatus(
      req.params.id,
      status as 'pending' | 'verified' | 'rejected' | 'suspended',
      actor
    );
    if (!updated) return res.status(404).json({ error: 'Exhibitor not found.' });
    return res.status(200).json({ success: true, exhibitor: updated });
  });

  app.patch('/api/expoverse/owner/booths/:id/moderation', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const allowed = new Set(['draft', 'pending_review', 'approved', 'rejected', 'suspended']);
    const status = String(req.body?.status || '').trim();
    if (!allowed.has(status)) return res.status(400).json({ error: 'Invalid moderation status.' });
    const updated = moderateBoothByOwner(
      req.params.id,
      {
        status: status as ExhibitionBooth['moderationStatus'],
        publish: Boolean(req.body?.publish),
        featured: typeof req.body?.featured === 'boolean' ? req.body.featured : undefined
      },
      actor
    );
    if (!updated) return res.status(404).json({ error: 'Booth not found.' });
    return res.status(200).json({ success: true, booth: updated });
  });

  app.post('/api/expoverse/owner/legions/:id/toggle', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const updated = toggleLegionPaused(req.params.id as LegionId, Boolean(req.body?.paused), actor);
    if (!updated) return res.status(404).json({ error: 'Exhibition AI Legion not found.' });
    return res.status(200).json({ success: true, legion: updated });
  });

  app.post('/api/expoverse/owner/legions/:id/run', requireAdminAuth, async (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    try {
      const result = await executeOwnerLegionOperation({
        legionId: req.params.id as LegionId,
        actor,
        cityId: req.body?.cityId ? sanitizeCityId(req.body.cityId) : undefined,
        note: typeof req.body?.note === 'string' ? req.body.note : undefined
      });
      return res.status(200).json({ success: true, ...result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to execute legion task.';
      if (msg === 'LEGION_NOT_FOUND') return res.status(404).json({ error: 'Legion not found.' });
      if (msg.startsWith('LEGION_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused by Owner control.` });
      }
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/expoverse/owner/tasks/:id/decide', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const decision = req.body?.decision === 'approved' ? 'approved' : req.body?.decision === 'rejected' ? 'rejected' : null;
    if (!decision) return res.status(400).json({ error: 'Decision must be approved or rejected.' });
    const updated = decideLegionTask(req.params.id, decision, actor);
    if (!updated) return res.status(404).json({ error: 'Legion task not found.' });
    return res.status(200).json({ success: true, task: updated });
  });

  app.post('/api/expoverse/owner/events', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const speakerName = String(req.body?.speakerName || '').trim();
    const startIso = String(req.body?.startIso || '').trim();
    if (!title || !description || !speakerName || !startIso) {
      return res.status(400).json({ error: 'Title, description, speakerName, and startIso are required.' });
    }
    const format = req.body?.deliveryFormat;
    const deliveryFormat =
      format === 'live_human' || format === 'prerecorded' || format === 'ai_guided' ? format : 'ai_guided';

    const ev = createOwnerEvent(
      {
        cityId: sanitizeCityId(req.body?.cityId),
        categoryName: String(req.body?.categoryName || 'Global Technology Summits').trim(),
        title,
        description,
        speakerName,
        speakerRole: String(req.body?.speakerRole || 'Exhibition Speaker').trim(),
        deliveryFormat,
        startIso,
        timezone: String(req.body?.timezone || 'Africa/Lagos (WAT)').trim(),
        durationMinutes: Number(req.body?.durationMinutes || 60),
        capacity: Number(req.body?.capacity || 250),
        streamUrlOrRoute: String(req.body?.streamUrlOrRoute || 'tv').trim()
      },
      actor
    );
    return res.status(201).json({ success: true, event: ev });
  });

  app.patch('/api/expoverse/owner/sponsor-proposals/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const decision = req.body?.decision === 'approved' ? 'approved' : req.body?.decision === 'rejected' ? 'rejected' : null;
    if (!decision) return res.status(400).json({ error: 'Decision must be approved or rejected.' });
    const updated = decideSponsorProposal(req.params.id, decision, actor);
    if (!updated) return res.status(404).json({ error: 'Sponsorship proposal not found.' });
    return res.status(200).json({ success: true, proposal: updated });
  });

  // 9. OWNER GOVERNANCE FOR 24+ GLOBAL EXHIBITION & SUMMIT PROGRAMMES
  app.post('/api/expoverse/owner/programmes', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const title = String(req.body?.title || '').trim();
    const category = String(req.body?.category || '').trim();
    const shortDescription = String(req.body?.shortDescription || '').trim();
    const fullDescription = String(req.body?.fullDescription || '').trim();
    if (!title || !category || !shortDescription || !fullDescription) {
      return res.status(400).json({
        error: 'Programme title, category, shortDescription, and fullDescription are required.'
      });
    }

    const rawCityIds = Array.isArray(req.body?.connectedCityIds)
      ? req.body.connectedCityIds.map((c: unknown) => sanitizeCityId(c))
      : ['global-enterprise' as CityCategoryId];
    const bannerUrl = req.body?.bannerUrl ? sanitizeAssetOrExternalUrl(req.body.bannerUrl, true) || '' : '';

    const programme = createGlobalProgrammeByOwner(
      {
        title,
        category,
        shortDescription,
        fullDescription,
        connectedCityIds: rawCityIds,
        bannerUrl,
        dealRoomFocus: typeof req.body?.dealRoomFocus === 'string' ? req.body.dealRoomFocus : undefined
      },
      actor
    );

    return res.status(201).json({ success: true, programme });
  });

  app.patch('/api/expoverse/owner/programmes/:idOrSlug', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const status = req.body?.status ? (String(req.body.status).trim() as GlobalProgrammeStatus) : undefined;
    if (status && !PROGRAMME_STATUS_META[status]) {
      return res.status(400).json({ error: 'Invalid programme lifecycle status.' });
    }

    const bannerUrl =
      req.body?.bannerUrl !== undefined
        ? req.body.bannerUrl === ''
          ? ''
          : sanitizeAssetOrExternalUrl(req.body.bannerUrl, true) || undefined
        : undefined;

    const bannerAssetStatus = req.body?.bannerAssetStatus
      ? (String(req.body.bannerAssetStatus).trim() as ProgrammeBannerStatus)
      : bannerUrl
      ? ('custom_uploaded' as const)
      : undefined;

    const result = updateGlobalProgrammeByOwner(
      req.params.idOrSlug,
      {
        status,
        shortDescription: typeof req.body?.shortDescription === 'string' ? req.body.shortDescription : undefined,
        fullDescription: typeof req.body?.fullDescription === 'string' ? req.body.fullDescription : undefined,
        bannerUrl,
        bannerAssetStatus,
        officialNotice: typeof req.body?.officialNotice === 'string' ? req.body.officialNotice : undefined,
        commercialActivationEnabled:
          typeof req.body?.commercialActivationEnabled === 'boolean'
            ? req.body.commercialActivationEnabled
            : undefined
      },
      actor
    );

    if (!result.ok || !result.programme) {
      return res.status(result.error?.includes('not found') ? 404 : 400).json({
        error: result.error || 'Could not update global programme.'
      });
    }

    return res.status(200).json({ success: true, programme: result.programme });
  });

  app.patch('/api/expoverse/owner/programme-interest/:id', requireAdminAuth, (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const status = String(req.body?.status || '').trim();
    if (status !== 'under_review' && status !== 'approved' && status !== 'declined') {
      return res.status(400).json({ error: 'Status must be under_review, approved, or declined.' });
    }
    const updated = decideProgrammeInterestSubmission(req.params.id, status, actor);
    if (!updated) {
      return res.status(404).json({ error: 'Programme interest submission not found.' });
    }
    return res.status(200).json({ success: true, submission: updated });
  });

  app.post('/api/expoverse/owner/programmes/:idOrSlug/agent-plan', requireAdminAuth, async (req: Request, res: Response) => {
    const actor = (req as ExhibitorRequest).adminActor || 'platform-owner';
    const programme = getGlobalProgrammeBySlugOrId(req.params.idOrSlug, true);
    if (!programme) {
      return res.status(404).json({ error: 'Global exhibition programme not found.' });
    }
    try {
      const result = await runProgrammeIntelligenceAgent({
        programme,
        actor,
        focusArea: typeof req.body?.focusArea === 'string' ? req.body.focusArea : undefined
      });
      return res.status(200).json({
        success: true,
        ...result,
        message: `Generated Owner-gated launch blueprint for ${programme.title}.`
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to execute programme agent.';
      if (msg.startsWith('LEGION_PAUSED:')) {
        return res.status(409).json({ error: `${msg.split(':')[1]} is currently paused by Owner control.` });
      }
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/expoverse/owner/backup', requireAdminAuth, (_req: Request, res: Response) => {
    const backup = createExpoverseDbBackup('owner_manual');
    if (!backup.ok) {
      return res.status(500).json({ error: 'Unable to create SQLite database backup.' });
    }
    return res.status(200).json({ success: true, backupPath: backup.backupPath });
  });

  // 10. PHASE 2 GLOBAL OPPORTUNITY & ACQUISITION INTELLIGENCE ROUTES
  registerExpoverseAcquisitionRoutes(app);
}
