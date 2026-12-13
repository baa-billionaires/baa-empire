import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEFAULT_EXHIBITOR_PACKAGES,
  DEFAULT_SPONSORSHIP_TIERS,
  EXHIBITION_CITIES,
  INITIAL_EXHIBITION_EVENTS,
  INITIAL_LEGIONS_SEED,
  OFFICIAL_BAA_SEED_BOOTHS
} from '../data/expoverseCatalog';
import {
  INITIAL_GLOBAL_PROGRAMMES_SEED,
  PROGRAMME_STATUS_META
} from '../data/expoverseGlobalProgrammesCatalog';
import type {
  BoothAmbassadorConfig,
  BoothMediaItem,
  BoothMeetingBooking,
  BoothModerationStatus,
  BoothProduct,
  CityCategoryId,
  EventDeliveryFormat,
  EventRegistration,
  ExhibitionBooth,
  ExhibitionCity,
  ExhibitionEvent,
  ExhibitionLegion,
  ExhibitorPackage,
  ExhibitorProfile,
  ExhibitorVerificationStatus,
  ExpoverseAuditLog,
  ExpoversePaymentRecord,
  GlobalExhibitionProgramme,
  GlobalProgrammeStatus,
  LegionId,
  LegionTaskRecord,
  ProgrammeBannerStatus,
  ProgrammeCommercialPathway,
  ProgrammeInterestSubmission,
  ProgrammeInterestType,
  ProgrammePreviewZone,
  SponsorshipProposal,
  SponsorshipTier,
  VisitorEnquiry
} from '../types/expoverse';

const PRIMARY_DATA_DIR = '/data';
const FALLBACK_DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILENAME = 'expoverse.db';

let activeDb: DatabaseSync | null = null;
let activeDbPath = '';

export function resolveExpoverseDataDir(): string {
  const override = process.env.EXPOVERSE_DATA_DIR?.trim();
  if (override) {
    if (!fs.existsSync(override)) {
      fs.mkdirSync(override, { recursive: true });
    }
    return override;
  }
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return PRIMARY_DATA_DIR;
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return FALLBACK_DATA_DIR;
  }
}

export function getExpoverseDbPath(): string {
  if (!activeDbPath) {
    activeDbPath = path.join(resolveExpoverseDataDir(), DB_FILENAME);
  }
  return activeDbPath;
}

export function resetExpoverseDbForTests(): void {
  if (activeDb) {
    try {
      activeDb.close();
    } catch {
      // ignore close errors
    }
    activeDb = null;
    activeDbPath = '';
  }
}

export function createExpoverseDbBackup(label = 'manual'): { ok: boolean; backupPath?: string } {
  try {
    const dbPath = getExpoverseDbPath();
    if (!fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0) {
      return { ok: false };
    }
    const backupDir = path.join(path.dirname(dbPath), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '');
    const backupPath = path.join(backupDir, `expoverse_${safeLabel}_${stamp}.db`);
    fs.copyFileSync(dbPath, backupPath);
    return { ok: true, backupPath };
  } catch {
    return { ok: false };
  }
}

export function restoreExpoverseDbFromBackup(backupPath: string): { ok: boolean; error?: string } {
  try {
    const dbPath = getExpoverseDbPath();
    const expectedDir = path.resolve(path.dirname(dbPath), 'backups');
    const resolvedBackup = path.resolve(backupPath);
    if (!resolvedBackup.startsWith(expectedDir + path.sep) || !fs.existsSync(resolvedBackup)) {
      return { ok: false, error: 'Backup path not found inside authorized backup vault.' };
    }
    resetExpoverseDbForTests();
    fs.copyFileSync(resolvedBackup, dbPath);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Restore failed.' };
  }
}

function getDb(): DatabaseSync {
  const targetPath = getExpoverseDbPath();
  if (activeDb && activeDbPath === targetPath) {
    return activeDb;
  }
  const dbExistsBeforeOpen = fs.existsSync(targetPath) && fs.statSync(targetPath).size > 0;
  const db = new DatabaseSync(targetPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);

  // Safe pre-migration backup when upgrading an existing database without the global programmes table
  if (dbExistsBeforeOpen) {
    const hasProgTable = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='expoverse_global_programmes'")
      .get();
    if (!hasProgTable) {
      createExpoverseDbBackup('pre_global_programmes_migration');
    }
  }

  initSchemaAndSeed(db);
  activeDb = db;
  return db;
}

export function getExpoverseDb(): DatabaseSync {
  return getDb();
}

function initSchemaAndSeed(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS expoverse_packages (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      billing_cycle TEXT NOT NULL,
      price_ngn INTEGER NOT NULL DEFAULT 0,
      price_usd REAL NOT NULL DEFAULT 0,
      currency_display TEXT NOT NULL DEFAULT 'NGN',
      max_products INTEGER NOT NULL DEFAULT 2,
      max_media_assets INTEGER NOT NULL DEFAULT 2,
      ai_ambassador_included INTEGER NOT NULL DEFAULT 0,
      featured_placement INTEGER NOT NULL DEFAULT 0,
      custom_terms TEXT NOT NULL DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expoverse_accounts (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'exhibitor',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expoverse_exhibitors (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      country TEXT NOT NULL,
      city_slug TEXT NOT NULL,
      sector TEXT NOT NULL,
      website_url TEXT NOT NULL DEFAULT '',
      package_id TEXT NOT NULL,
      package_status TEXT NOT NULL DEFAULT 'free',
      verification_status TEXT NOT NULL DEFAULT 'pending',
      is_baa_anchor INTEGER NOT NULL DEFAULT 0,
      opt_out_marketing INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_exhibitors_account ON expoverse_exhibitors(account_id);
    CREATE INDEX IF NOT EXISTS idx_expo_exhibitors_email ON expoverse_exhibitors(contact_email);

    CREATE TABLE IF NOT EXISTS expoverse_booths (
      id TEXT PRIMARY KEY,
      exhibitor_id TEXT NOT NULL,
      city_id TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      country TEXT NOT NULL,
      banner_url TEXT NOT NULL,
      demo_video_url TEXT NOT NULL DEFAULT '',
      website_url TEXT NOT NULL DEFAULT '',
      baa_module_route TEXT DEFAULT '',
      moderation_status TEXT NOT NULL DEFAULT 'draft',
      is_published INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_baa_official INTEGER NOT NULL DEFAULT 0,
      created_by_forge INTEGER NOT NULL DEFAULT 0,
      view_count INTEGER NOT NULL DEFAULT 0,
      enquiry_count INTEGER NOT NULL DEFAULT 0,
      ambassador_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (exhibitor_id) REFERENCES expoverse_exhibitors(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_expo_booths_city ON expoverse_booths(city_id);
    CREATE INDEX IF NOT EXISTS idx_expo_booths_pub ON expoverse_booths(is_published, moderation_status);

    CREATE TABLE IF NOT EXISTS expoverse_booth_products (
      id TEXT PRIMARY KEY,
      booth_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      price_label TEXT NOT NULL,
      cta_label TEXT NOT NULL,
      external_or_baa_route TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (booth_id) REFERENCES expoverse_booths(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expoverse_booth_media (
      id TEXT PRIMARY KEY,
      booth_id TEXT NOT NULL,
      title TEXT NOT NULL,
      media_type TEXT NOT NULL,
      asset_url TEXT NOT NULL,
      delivery_format TEXT NOT NULL,
      duration_label TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (booth_id) REFERENCES expoverse_booths(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expoverse_enquiries (
      id TEXT PRIMARY KEY,
      booth_id TEXT NOT NULL,
      booth_name TEXT NOT NULL,
      city_id TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      visitor_email TEXT NOT NULL,
      visitor_org TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_enquiries_booth ON expoverse_enquiries(booth_id);
    CREATE INDEX IF NOT EXISTS idx_expo_enquiries_email ON expoverse_enquiries(visitor_email);

    CREATE TABLE IF NOT EXISTS expoverse_meetings (
      id TEXT PRIMARY KEY,
      booth_id TEXT NOT NULL,
      booth_name TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      visitor_email TEXT NOT NULL,
      visitor_timezone TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      topic TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_meetings_booth ON expoverse_meetings(booth_id);
    CREATE INDEX IF NOT EXISTS idx_expo_meetings_email ON expoverse_meetings(visitor_email);

    CREATE TABLE IF NOT EXISTS expoverse_events (
      id TEXT PRIMARY KEY,
      city_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      speaker_name TEXT NOT NULL,
      speaker_role TEXT NOT NULL,
      delivery_format TEXT NOT NULL,
      start_iso TEXT NOT NULL,
      timezone TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      capacity INTEGER NOT NULL,
      registered_count INTEGER NOT NULL DEFAULT 0,
      stream_url_or_route TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'scheduled',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expoverse_event_registrations (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      event_title TEXT NOT NULL,
      attendee_name TEXT NOT NULL,
      attendee_email TEXT NOT NULL,
      attendee_country TEXT NOT NULL DEFAULT '',
      attendee_timezone TEXT NOT NULL DEFAULT 'UTC',
      registered_at TEXT NOT NULL,
      UNIQUE(event_id, attendee_email),
      FOREIGN KEY (event_id) REFERENCES expoverse_events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expoverse_sponsorships (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      scope TEXT NOT NULL,
      price_usd REAL NOT NULL,
      price_ngn INTEGER NOT NULL,
      slots_total INTEGER NOT NULL,
      slots_committed INTEGER NOT NULL DEFAULT 0,
      benefits_json TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS expoverse_sponsor_proposals (
      id TEXT PRIMARY KEY,
      tier_id TEXT NOT NULL,
      tier_name TEXT NOT NULL,
      organization_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      city_preference TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL,
      approval_status TEXT NOT NULL DEFAULT 'pending_owner',
      reviewed_by TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expoverse_payments (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      exhibitor_id TEXT NOT NULL,
      package_id TEXT NOT NULL,
      package_name TEXT NOT NULL,
      payer_email TEXT NOT NULL,
      amount_minor INTEGER NOT NULL,
      amount_major REAL NOT NULL,
      currency TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT 'paystack',
      status TEXT NOT NULL DEFAULT 'initialized',
      webhook_event_id TEXT DEFAULT NULL UNIQUE,
      verified_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_payments_exhib ON expoverse_payments(exhibitor_id);

    CREATE TABLE IF NOT EXISTS expoverse_legions (
      id TEXT PRIMARY KEY,
      code_name TEXT NOT NULL,
      title TEXT NOT NULL,
      mandate TEXT NOT NULL,
      safeguard_rule TEXT NOT NULL,
      requires_human_approval INTEGER NOT NULL DEFAULT 0,
      paused INTEGER NOT NULL DEFAULT 0,
      last_run_at TEXT DEFAULT NULL,
      tasks_completed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS expoverse_legion_tasks (
      id TEXT PRIMARY KEY,
      legion_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      summary TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      approval_status TEXT NOT NULL DEFAULT 'not_required',
      ai_provider TEXT NOT NULL DEFAULT 'deterministic_catalog',
      created_by TEXT NOT NULL,
      decided_by TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      decided_at TEXT DEFAULT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_legion_tasks_status ON expoverse_legion_tasks(approval_status);

    CREATE TABLE IF NOT EXISTS expoverse_audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expoverse_saved_booths (
      visitor_email TEXT NOT NULL,
      booth_id TEXT NOT NULL,
      saved_at TEXT NOT NULL,
      PRIMARY KEY (visitor_email, booth_id)
    );

    CREATE TABLE IF NOT EXISTS expoverse_global_programmes (
      id TEXT PRIMARY KEY,
      programme_number INTEGER NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'coming_soon',
      banner_url TEXT NOT NULL DEFAULT '',
      banner_asset_status TEXT NOT NULL DEFAULT 'architectural_preview_pending_render',
      svg_scene_id TEXT NOT NULL,
      connected_cities_json TEXT NOT NULL DEFAULT '[]',
      baa_academy_routes_json TEXT NOT NULL DEFAULT '[]',
      deal_room_focus TEXT NOT NULL DEFAULT '',
      preview_zones_json TEXT NOT NULL DEFAULT '[]',
      commercial_opportunities_json TEXT NOT NULL DEFAULT '[]',
      commercial_activation_enabled INTEGER NOT NULL DEFAULT 0,
      assigned_legions_json TEXT NOT NULL DEFAULT '[]',
      official_notice TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expo_prog_slug ON expoverse_global_programmes(slug);
    CREATE INDEX IF NOT EXISTS idx_expo_prog_status ON expoverse_global_programmes(status);

    CREATE TABLE IF NOT EXISTS expoverse_programme_interest (
      id TEXT PRIMARY KEY,
      programme_id TEXT NOT NULL,
      programme_slug TEXT NOT NULL,
      programme_title TEXT NOT NULL,
      interest_type TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      organization TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '',
      role_title TEXT NOT NULL DEFAULT '',
      proposal_title TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'recorded',
      confirmation_sent INTEGER NOT NULL DEFAULT 0,
      confirmation_provider_note TEXT NOT NULL DEFAULT '',
      reviewed_by TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (programme_id) REFERENCES expoverse_global_programmes(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_expo_prog_int_prog ON expoverse_programme_interest(programme_id);
    CREATE INDEX IF NOT EXISTS idx_expo_prog_int_email ON expoverse_programme_interest(email);
    CREATE INDEX IF NOT EXISTS idx_expo_prog_int_type ON expoverse_programme_interest(interest_type);
  `);

  const now = new Date().toISOString();

  // Seed default packages if empty
  const pkgCount = (db.prepare('SELECT COUNT(*) as c FROM expoverse_packages').get() as { c: number }).c;
  if (pkgCount === 0) {
    const insertPkg = db.prepare(`
      INSERT INTO expoverse_packages (
        id, slug, name, target_audience, billing_cycle, price_ngn, price_usd,
        currency_display, max_products, max_media_assets, ai_ambassador_included,
        featured_placement, custom_terms, features_json, active, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of DEFAULT_EXHIBITOR_PACKAGES) {
      insertPkg.run(
        p.id,
        p.slug,
        p.name,
        p.targetAudience,
        p.billingCycle,
        p.priceNgn,
        p.priceUsd,
        p.currencyDisplay,
        p.maxProducts,
        p.maxMediaAssets,
        p.aiAmbassadorIncluded ? 1 : 0,
        p.featuredPlacement ? 1 : 0,
        p.customTerms,
        JSON.stringify(p.features),
        p.active ? 1 : 0,
        now
      );
    }
  }

  // Seed official BAA institutional account & anchor exhibitor (honestly marked as Official BAA Ecosystem)
  const officialExhibCount = (
    db.prepare('SELECT COUNT(*) as c FROM expoverse_exhibitors WHERE id = ?').get('exhib-baa-official') as { c: number }
  ).c;
  if (officialExhibCount === 0) {
    const systemHash = hashPassword(crypto.randomBytes(24).toString('hex'));
    db.prepare(`
      INSERT OR IGNORE INTO expoverse_accounts (id, email, password_hash, full_name, role, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'acct-baa-official',
      'autonomousagentscommerce@gmail.com',
      systemHash,
      'Billionaires AI Academy Official',
      'owner_anchor',
      now
    );

    db.prepare(`
      INSERT INTO expoverse_exhibitors (
        id, account_id, organization_name, contact_name, contact_email,
        country, city_slug, sector, website_url, package_id, package_status,
        verification_status, is_baa_anchor, opt_out_marketing, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'exhib-baa-official',
      'acct-baa-official',
      'Billionaires AI Academy & Africa Blockchain University',
      'BAA Institutional Directorate',
      'autonomousagentscommerce@gmail.com',
      'Nigeria / Global',
      'global-education',
      'AI, Blockchain & Compute Education',
      'https://billionairesai.academy',
      'pkg-strategic',
      'active',
      'verified',
      1,
      1,
      now,
      now
    );
  }

  // Seed official BAA anchor pavilions if booths table empty
  const boothCount = (db.prepare('SELECT COUNT(*) as c FROM expoverse_booths').get() as { c: number }).c;
  if (boothCount === 0) {
    const insertBooth = db.prepare(`
      INSERT INTO expoverse_booths (
        id, exhibitor_id, city_id, slug, name, tagline, description, category, country,
        banner_url, demo_video_url, website_url, baa_module_route, moderation_status,
        is_published, is_featured, is_baa_official, created_by_forge, view_count, enquiry_count,
        ambassador_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertProd = db.prepare(`
      INSERT INTO expoverse_booth_products (
        id, booth_id, title, category, summary, price_label, cta_label, external_or_baa_route, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertMedia = db.prepare(`
      INSERT INTO expoverse_booth_media (
        id, booth_id, title, media_type, asset_url, delivery_format, duration_label, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const b of OFFICIAL_BAA_SEED_BOOTHS) {
      insertBooth.run(
        b.id,
        b.exhibitorId,
        b.cityId,
        b.slug,
        b.name,
        b.tagline,
        b.description,
        b.category,
        b.country,
        b.bannerUrl,
        b.demoVideoUrl,
        b.websiteUrl,
        b.baaModuleRoute || '',
        b.moderationStatus,
        b.isPublished ? 1 : 0,
        b.isFeatured ? 1 : 0,
        b.isBaaOfficial ? 1 : 0,
        0,
        0,
        0,
        JSON.stringify(b.ambassador),
        now,
        now
      );
      for (const p of b.products) {
        insertProd.run(p.id, b.id, p.title, p.category, p.summary, p.priceLabel, p.ctaLabel, p.externalOrBaaRoute, now);
      }
      for (const m of b.media) {
        insertMedia.run(m.id, b.id, m.title, m.mediaType, m.assetUrl, m.deliveryFormat, m.durationLabel, now);
      }
    }
  }

  // Seed events if empty
  const eventCount = (db.prepare('SELECT COUNT(*) as c FROM expoverse_events').get() as { c: number }).c;
  if (eventCount === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO expoverse_events (
        id, city_id, category_name, title, description, speaker_name, speaker_role,
        delivery_format, start_iso, timezone, duration_minutes, capacity,
        registered_count, stream_url_or_route, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const ev of INITIAL_EXHIBITION_EVENTS) {
      insertEvent.run(
        ev.id,
        ev.cityId,
        ev.categoryName,
        ev.title,
        ev.description,
        ev.speakerName,
        ev.speakerRole,
        ev.deliveryFormat,
        ev.startIso,
        ev.timezone,
        ev.durationMinutes,
        ev.capacity,
        0,
        ev.streamUrlOrRoute,
        ev.status,
        now
      );
    }
  }

  // Seed sponsorship tiers if empty
  const sponCount = (db.prepare('SELECT COUNT(*) as c FROM expoverse_sponsorships').get() as { c: number }).c;
  if (sponCount === 0) {
    const insertSpon = db.prepare(`
      INSERT INTO expoverse_sponsorships (
        id, name, scope, price_usd, price_ngn, slots_total, slots_committed, benefits_json, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of DEFAULT_SPONSORSHIP_TIERS) {
      insertSpon.run(
        s.id,
        s.name,
        s.scope,
        s.priceUsd,
        s.priceNgn,
        s.slotsTotal,
        0,
        JSON.stringify(s.benefits),
        s.active ? 1 : 0
      );
    }
  }

  // Seed 15 AI Legions if missing
  const insertLegion = db.prepare(`
    INSERT OR IGNORE INTO expoverse_legions (
      id, code_name, title, mandate, safeguard_rule, requires_human_approval, paused, last_run_at, tasks_completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const l of INITIAL_LEGIONS_SEED) {
    insertLegion.run(
      l.id,
      l.codeName,
      l.title,
      l.mandate,
      l.safeguardRule,
      l.requiresHumanApproval ? 1 : 0,
      0,
      null,
      0
    );
  }

  // Seed all 24 International Exhibition & Summit Programmes (idempotent INSERT OR IGNORE)
  const insertProgramme = db.prepare(`
    INSERT OR IGNORE INTO expoverse_global_programmes (
      id, programme_number, slug, title, short_description, full_description,
      category, status, banner_url, banner_asset_status, svg_scene_id,
      connected_cities_json, baa_academy_routes_json, deal_room_focus,
      preview_zones_json, commercial_opportunities_json, commercial_activation_enabled,
      assigned_legions_json, official_notice, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const gp of INITIAL_GLOBAL_PROGRAMMES_SEED) {
    insertProgramme.run(
      gp.id,
      gp.programmeNumber,
      gp.slug,
      gp.title,
      gp.shortDescription,
      gp.fullDescription,
      gp.category,
      gp.status,
      gp.bannerUrl,
      gp.bannerAssetStatus,
      gp.svgSceneId,
      JSON.stringify(gp.connectedCityIds),
      JSON.stringify(gp.baaAcademyRoutes),
      gp.dealRoomFocus,
      JSON.stringify(gp.previewZones),
      JSON.stringify(gp.commercialOpportunities),
      gp.commercialActivationEnabled ? 1 : 0,
      JSON.stringify(gp.assignedLegions),
      gp.officialNotice,
      now,
      now
    );
  }
}

// ============================================================================
// CRYPTO / AUTH HELPERS (Exhibitor & Visitor Accounts)
// ============================================================================
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  return derivedBuf.length === expectedBuf.length && crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

// ============================================================================
// ROW MAPPERS
// ============================================================================
function mapPackageRow(row: Record<string, unknown>): ExhibitorPackage {
  let features: string[] = [];
  try {
    features = JSON.parse(String(row.features_json || '[]'));
  } catch {
    features = [];
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    targetAudience: String(row.target_audience),
    billingCycle: row.billing_cycle as ExhibitorPackage['billingCycle'],
    priceNgn: Number(row.price_ngn || 0),
    priceUsd: Number(row.price_usd || 0),
    currencyDisplay: (row.currency_display as 'NGN' | 'USD') || 'NGN',
    maxProducts: Number(row.max_products || 2),
    maxMediaAssets: Number(row.max_media_assets || 2),
    aiAmbassadorIncluded: Number(row.ai_ambassador_included) === 1,
    featuredPlacement: Number(row.featured_placement) === 1,
    customTerms: String(row.custom_terms || ''),
    features,
    active: Number(row.active) === 1,
    updatedAt: String(row.updated_at)
  };
}

function mapExhibitorRow(row: Record<string, unknown>): ExhibitorProfile {
  return {
    id: String(row.id),
    accountId: String(row.account_id),
    organizationName: String(row.organization_name),
    contactName: String(row.contact_name),
    contactEmail: String(row.contact_email),
    country: String(row.country),
    citySlug: row.city_slug as CityCategoryId,
    sector: String(row.sector),
    websiteUrl: String(row.website_url || ''),
    packageId: String(row.package_id),
    packageStatus: row.package_status as ExhibitorProfile['packageStatus'],
    verificationStatus: row.verification_status as ExhibitorVerificationStatus,
    isBaaAnchor: Number(row.is_baa_anchor) === 1,
    optOutMarketing: Number(row.opt_out_marketing) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapBoothRow(row: Record<string, unknown>, db: DatabaseSync, includeChildren = true): ExhibitionBooth {
  let ambassador: BoothAmbassadorConfig;
  try {
    ambassador = JSON.parse(String(row.ambassador_json));
  } catch {
    ambassador = {
      enabled: true,
      ambassadorName: 'Booth Ambassador AI',
      roleTitle: 'AI Exhibition Guide',
      languages: ['English'],
      greeting: 'Welcome to this exhibition booth. Ask any question about our technology.',
      specialization: 'General product guidance',
      escalationEmail: 'autonomousagentscommerce@gmail.com',
      disclosureText: 'AI Exhibition Ambassador'
    };
  }

  let products: BoothProduct[] | undefined;
  let media: BoothMediaItem[] | undefined;
  if (includeChildren) {
    products = db
      .prepare('SELECT * FROM expoverse_booth_products WHERE booth_id = ? ORDER BY created_at ASC')
      .all(String(row.id))
      .map((p) => ({
        id: String(p.id),
        boothId: String(p.booth_id),
        title: String(p.title),
        category: String(p.category),
        summary: String(p.summary),
        priceLabel: String(p.price_label),
        ctaLabel: String(p.cta_label),
        externalOrBaaRoute: String(p.external_or_baa_route || ''),
        createdAt: String(p.created_at)
      }));

    media = db
      .prepare('SELECT * FROM expoverse_booth_media WHERE booth_id = ? ORDER BY created_at ASC')
      .all(String(row.id))
      .map((m) => ({
        id: String(m.id),
        boothId: String(m.booth_id),
        title: String(m.title),
        mediaType: m.media_type as BoothMediaItem['mediaType'],
        assetUrl: String(m.asset_url),
        deliveryFormat: m.delivery_format as EventDeliveryFormat,
        durationLabel: String(m.duration_label),
        createdAt: String(m.created_at)
      }));
  }

  return {
    id: String(row.id),
    exhibitorId: String(row.exhibitor_id),
    cityId: row.city_id as CityCategoryId,
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    category: String(row.category),
    country: String(row.country),
    bannerUrl: String(row.banner_url),
    demoVideoUrl: String(row.demo_video_url || ''),
    websiteUrl: String(row.website_url || ''),
    baaModuleRoute: String(row.baa_module_route || ''),
    moderationStatus: row.moderation_status as BoothModerationStatus,
    isPublished: Number(row.is_published) === 1,
    isFeatured: Number(row.is_featured) === 1,
    isBaaOfficial: Number(row.is_baa_official) === 1,
    createdByForge: Number(row.created_by_forge) === 1,
    viewCount: Number(row.view_count || 0),
    enquiryCount: Number(row.enquiry_count || 0),
    ambassador,
    products,
    media,
    exhibitorName: row.exhibitor_name ? String(row.exhibitor_name) : undefined,
    exhibitorVerified: row.exhibitor_verification ? String(row.exhibitor_verification) === 'verified' : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

// ============================================================================
// PUBLIC / READ QUERIES
// ============================================================================
export function listCities(): ExhibitionCity[] {
  return EXHIBITION_CITIES;
}

export function listPackages(includeInactive = false): ExhibitorPackage[] {
  const db = getDb();
  const rows = includeInactive
    ? db.prepare('SELECT * FROM expoverse_packages ORDER BY price_ngn ASC, name ASC').all()
    : db.prepare('SELECT * FROM expoverse_packages WHERE active = 1 ORDER BY price_ngn ASC, name ASC').all();
  return rows.map((r) => mapPackageRow(r as Record<string, unknown>));
}

export function getPackageById(packageId: string): ExhibitorPackage | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_packages WHERE id = ? OR slug = ?').get(packageId, packageId);
  return row ? mapPackageRow(row as Record<string, unknown>) : null;
}

export function listPublishedBooths(cityId?: string): ExhibitionBooth[] {
  const db = getDb();
  const sql = cityId
    ? `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE b.is_published = 1 AND b.moderation_status = 'approved' AND b.city_id = ?
       ORDER BY b.is_featured DESC, b.is_baa_official DESC, b.updated_at DESC`
    : `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE b.is_published = 1 AND b.moderation_status = 'approved'
       ORDER BY b.is_featured DESC, b.is_baa_official DESC, b.updated_at DESC`;
  const rows = cityId ? db.prepare(sql).all(cityId) : db.prepare(sql).all();
  return rows.map((r) => mapBoothRow(r as Record<string, unknown>, db, true));
}

export function getBoothByIdOrSlug(idOrSlug: string, incrementView = false): ExhibitionBooth | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE b.id = ? OR b.slug = ?`
    )
    .get(idOrSlug, idOrSlug);
  if (!row) return null;
  if (incrementView) {
    db.prepare('UPDATE expoverse_booths SET view_count = view_count + 1 WHERE id = ?').run(String(row.id));
  }
  const fresh = db
    .prepare(
      `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE b.id = ?`
    )
    .get(String(row.id));
  return mapBoothRow((fresh || row) as Record<string, unknown>, db, true);
}

export function listEvents(cityId?: string): ExhibitionEvent[] {
  const db = getDb();
  const rows = cityId
    ? db.prepare('SELECT * FROM expoverse_events WHERE city_id = ? ORDER BY start_iso ASC').all(cityId)
    : db.prepare('SELECT * FROM expoverse_events ORDER BY start_iso ASC').all();
  return rows.map((r) => ({
    id: String(r.id),
    cityId: r.city_id as CityCategoryId,
    categoryName: String(r.category_name),
    title: String(r.title),
    description: String(r.description),
    speakerName: String(r.speaker_name),
    speakerRole: String(r.speaker_role),
    deliveryFormat: r.delivery_format as EventDeliveryFormat,
    startIso: String(r.start_iso),
    timezone: String(r.timezone),
    durationMinutes: Number(r.duration_minutes),
    capacity: Number(r.capacity),
    registeredCount: Number(r.registered_count),
    streamUrlOrRoute: String(r.stream_url_or_route),
    status: r.status as ExhibitionEvent['status'],
    createdAt: String(r.created_at)
  }));
}

export function listSponsorships(): SponsorshipTier[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM expoverse_sponsorships ORDER BY price_usd DESC')
    .all()
    .map((r) => {
      let benefits: string[] = [];
      try {
        benefits = JSON.parse(String(r.benefits_json || '[]'));
      } catch {
        benefits = [];
      }
      return {
        id: String(r.id),
        name: String(r.name),
        scope: String(r.scope),
        priceUsd: Number(r.price_usd),
        priceNgn: Number(r.price_ngn),
        slotsTotal: Number(r.slots_total),
        slotsCommitted: Number(r.slots_committed),
        benefits,
        active: Number(r.active) === 1
      };
    });
}

export function listLegions(): ExhibitionLegion[] {
  const db = getDb();
  const pendingCounts = db
    .prepare(
      `SELECT legion_id, COUNT(*) as c FROM expoverse_legion_tasks WHERE approval_status = 'pending_owner' GROUP BY legion_id`
    )
    .all() as Array<{ legion_id: string; c: number }>;
  const pendingMap = new Map(pendingCounts.map((p) => [p.legion_id, Number(p.c)]));

  return db
    .prepare('SELECT * FROM expoverse_legions ORDER BY rowid ASC')
    .all()
    .map((r) => ({
      id: r.id as LegionId,
      codeName: String(r.code_name),
      title: String(r.title),
      mandate: String(r.mandate),
      safeguardRule: String(r.safeguard_rule),
      requiresHumanApproval: Number(r.requires_human_approval) === 1,
      paused: Number(r.paused) === 1,
      lastRunAt: r.last_run_at ? String(r.last_run_at) : null,
      tasksCompleted: Number(r.tasks_completed || 0),
      pendingApprovals: pendingMap.get(String(r.id)) || 0
    }));
}

export function listVerifiedPublicStats(): {
  citiesCount: number;
  publishedBoothsCount: number;
  verifiedExhibitorsCount: number;
  upcomingEventsCount: number;
  legionsCount: number;
  activeLegionsCount: number;
  programmesCount: number;
} {
  const db = getDb();
  const publishedBoothsCount = Number(
    (
      db
        .prepare(`SELECT COUNT(*) as c FROM expoverse_booths WHERE is_published = 1 AND moderation_status = 'approved'`)
        .get() as { c: number }
    ).c
  );
  const verifiedExhibitorsCount = Number(
    (
      db.prepare(`SELECT COUNT(*) as c FROM expoverse_exhibitors WHERE verification_status = 'verified'`).get() as {
        c: number;
      }
    ).c
  );
  const upcomingEventsCount = Number(
    (db.prepare(`SELECT COUNT(*) as c FROM expoverse_events`).get() as { c: number }).c
  );
  const programmesCount = Number(
    (db.prepare(`SELECT COUNT(*) as c FROM expoverse_global_programmes`).get() as { c: number }).c
  );
  const legions = listLegions();
  return {
    citiesCount: EXHIBITION_CITIES.length,
    publishedBoothsCount,
    verifiedExhibitorsCount,
    upcomingEventsCount,
    legionsCount: legions.length,
    activeLegionsCount: legions.filter((l) => !l.paused).length,
    programmesCount
  };
}

// ============================================================================
// EXHIBITOR ACCOUNTS & PORTAL MUTATIONS
// ============================================================================
export function createExhibitorAccountAndProfile(input: {
  email: string;
  password: string;
  fullName: string;
  organizationName: string;
  country: string;
  citySlug: CityCategoryId;
  sector: string;
  websiteUrl?: string;
  packageId?: string;
}): { accountId: string; email: string; exhibitor: ExhibitorProfile } {
  const db = getDb();
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM expoverse_accounts WHERE email = ?').get(normalizedEmail);
  if (existing) {
    throw new Error('ACCOUNT_EXISTS');
  }

  const accountId = `acct-${crypto.randomUUID().slice(0, 12)}`;
  const exhibitorId = `exhib-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const pkg = getPackageById(input.packageId || 'pkg-discovery') || DEFAULT_EXHIBITOR_PACKAGES[0];
  const packageStatus = pkg.billingCycle === 'free' ? 'free' : 'pending_payment';

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO expoverse_accounts (id, email, password_hash, full_name, role, created_at)
      VALUES (?, ?, ?, ?, 'exhibitor', ?)
    `).run(accountId, normalizedEmail, hashPassword(input.password), input.fullName.trim(), now);

    db.prepare(`
      INSERT INTO expoverse_exhibitors (
        id, account_id, organization_name, contact_name, contact_email,
        country, city_slug, sector, website_url, package_id, package_status,
        verification_status, is_baa_anchor, opt_out_marketing, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, 0, ?, ?)
    `).run(
      exhibitorId,
      accountId,
      input.organizationName.trim(),
      input.fullName.trim(),
      normalizedEmail,
      input.country.trim(),
      input.citySlug,
      input.sector.trim(),
      (input.websiteUrl || '').trim(),
      pkg.id,
      packageStatus,
      now,
      now
    );

    appendAuditLogInternal(
      db,
      normalizedEmail,
      'exhibitor.registered',
      'exhibitor',
      exhibitorId,
      `Registered ${input.organizationName.trim()} for city ${input.citySlug} (${pkg.name})`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const exhibitor = getExhibitorByAccountId(accountId)!;
  return { accountId, email: normalizedEmail, exhibitor };
}

export function authenticateExhibitorAccount(
  email: string,
  password: string
): { accountId: string; email: string; fullName: string; role: string } | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM expoverse_accounts WHERE email = ?')
    .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;
  if (!row) return null;
  if (!verifyPassword(password, String(row.password_hash))) return null;
  return {
    accountId: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    role: String(row.role)
  };
}

export function getExhibitorByAccountId(accountId: string): ExhibitorProfile | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_exhibitors WHERE account_id = ?').get(accountId);
  return row ? mapExhibitorRow(row as Record<string, unknown>) : null;
}

export function getExhibitorById(exhibitorId: string): ExhibitorProfile | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_exhibitors WHERE id = ?').get(exhibitorId);
  return row ? mapExhibitorRow(row as Record<string, unknown>) : null;
}

export function listExhibitorBooths(exhibitorId: string): ExhibitionBooth[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE b.exhibitor_id = ?
       ORDER BY b.updated_at DESC`
    )
    .all(exhibitorId);
  return rows.map((r) => mapBoothRow(r as Record<string, unknown>, db, true));
}

export function listExhibitorEnquiries(exhibitorId: string): VisitorEnquiry[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT q.* FROM expoverse_enquiries q
       JOIN expoverse_booths b ON b.id = q.booth_id
       WHERE b.exhibitor_id = ?
       ORDER BY q.created_at DESC`
    )
    .all(exhibitorId)
    .map((r) => ({
      id: String(r.id),
      boothId: String(r.booth_id),
      boothName: String(r.booth_name),
      cityId: r.city_id as CityCategoryId,
      visitorName: String(r.visitor_name),
      visitorEmail: String(r.visitor_email),
      visitorOrg: String(r.visitor_org || ''),
      message: String(r.message),
      status: r.status as VisitorEnquiry['status'],
      createdAt: String(r.created_at)
    }));
}

export function listExhibitorMeetings(exhibitorId: string): BoothMeetingBooking[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT m.* FROM expoverse_meetings m
       JOIN expoverse_booths b ON b.id = m.booth_id
       WHERE b.exhibitor_id = ?
       ORDER BY m.created_at DESC`
    )
    .all(exhibitorId)
    .map((r) => ({
      id: String(r.id),
      boothId: String(r.booth_id),
      boothName: String(r.booth_name),
      visitorName: String(r.visitor_name),
      visitorEmail: String(r.visitor_email),
      visitorTimezone: String(r.visitor_timezone),
      preferredDate: String(r.preferred_date),
      preferredSlot: String(r.preferred_slot),
      topic: String(r.topic),
      status: r.status as BoothMeetingBooking['status'],
      createdAt: String(r.created_at)
    }));
}

export function listExhibitorPayments(exhibitorId: string): ExpoversePaymentRecord[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM expoverse_payments WHERE exhibitor_id = ? ORDER BY created_at DESC')
    .all(exhibitorId)
    .map((r) => mapPaymentRow(r as Record<string, unknown>));
}

export function createDraftBooth(input: {
  exhibitorId: string;
  cityId: CityCategoryId;
  name: string;
  tagline: string;
  description: string;
  category: string;
  country: string;
  bannerUrl: string;
  demoVideoUrl?: string;
  websiteUrl?: string;
  createdByForge: boolean;
  ambassador: BoothAmbassadorConfig;
  products: Array<{ title: string; category: string; summary: string; priceLabel: string; ctaLabel: string }>;
  actorEmail: string;
}): ExhibitionBooth {
  const db = getDb();
  const id = `booth-${crypto.randomUUID().slice(0, 10)}`;
  const slugBase = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  const slug = `${slugBase || 'booth'}-${crypto.randomUUID().slice(0, 5)}`;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    // Draft only; never auto-publishes before exhibitor approval & moderation!
    db.prepare(`
      INSERT INTO expoverse_booths (
        id, exhibitor_id, city_id, slug, name, tagline, description, category, country,
        banner_url, demo_video_url, website_url, baa_module_route, moderation_status,
        is_published, is_featured, is_baa_official, created_by_forge, view_count, enquiry_count,
        ambassador_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 'draft', 0, 0, 0, ?, 0, 0, ?, ?, ?)
    `).run(
      id,
      input.exhibitorId,
      input.cityId,
      slug,
      input.name.trim(),
      input.tagline.trim(),
      input.description.trim(),
      input.category.trim(),
      input.country.trim(),
      input.bannerUrl,
      input.demoVideoUrl || '',
      input.websiteUrl || '',
      input.createdByForge ? 1 : 0,
      JSON.stringify(input.ambassador),
      now,
      now
    );

    const insertProd = db.prepare(`
      INSERT INTO expoverse_booth_products (
        id, booth_id, title, category, summary, price_label, cta_label, external_or_baa_route, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '', ?)
    `);
    for (const p of input.products.slice(0, 10)) {
      insertProd.run(
        `prod-${crypto.randomUUID().slice(0, 8)}`,
        id,
        p.title,
        p.category,
        p.summary,
        p.priceLabel,
        p.ctaLabel,
        now
      );
    }

    appendAuditLogInternal(
      db,
      input.actorEmail,
      input.createdByForge ? 'booth.forge_draft_created' : 'booth.draft_created',
      'booth',
      id,
      `Created draft booth "${input.name}" in ${input.cityId} (unpublished)`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getBoothByIdOrSlug(id, false)!;
}

export function updateOwnedBooth(input: {
  boothId: string;
  name?: string;
  tagline?: string;
  description?: string;
  category?: string;
  websiteUrl?: string;
  bannerUrl?: string;
  ambassador?: BoothAmbassadorConfig;
  newProduct?: { title: string; category: string; summary: string; priceLabel: string; ctaLabel: string };
  newMedia?: {
    title: string;
    mediaType: BoothMediaItem['mediaType'];
    assetUrl: string;
    deliveryFormat: EventDeliveryFormat;
    durationLabel: string;
  };
  actorEmail: string;
}): ExhibitionBooth | null {
  const db = getDb();
  const existing = getBoothByIdOrSlug(input.boothId, false);
  if (!existing) return null;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE expoverse_booths
      SET name = ?, tagline = ?, description = ?, category = ?, website_url = ?,
          banner_url = ?, ambassador_json = ?, updated_at = ?
      WHERE id = ?
    `).run(
      input.name?.trim() || existing.name,
      input.tagline?.trim() || existing.tagline,
      input.description?.trim() || existing.description,
      input.category?.trim() || existing.category,
      input.websiteUrl !== undefined ? input.websiteUrl.trim() : existing.websiteUrl,
      input.bannerUrl || existing.bannerUrl,
      JSON.stringify(input.ambassador || existing.ambassador),
      now,
      existing.id
    );

    if (input.newProduct) {
      db.prepare(`
        INSERT INTO expoverse_booth_products (
          id, booth_id, title, category, summary, price_label, cta_label, external_or_baa_route, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, '', ?)
      `).run(
        `prod-${crypto.randomUUID().slice(0, 8)}`,
        existing.id,
        input.newProduct.title.trim(),
        input.newProduct.category.trim(),
        input.newProduct.summary.trim(),
        input.newProduct.priceLabel.trim(),
        input.newProduct.ctaLabel.trim(),
        now
      );
    }

    if (input.newMedia) {
      db.prepare(`
        INSERT INTO expoverse_booth_media (
          id, booth_id, title, media_type, asset_url, delivery_format, duration_label, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `med-${crypto.randomUUID().slice(0, 8)}`,
        existing.id,
        input.newMedia.title.trim(),
        input.newMedia.mediaType,
        input.newMedia.assetUrl,
        input.newMedia.deliveryFormat,
        input.newMedia.durationLabel.trim(),
        now
      );
    }

    appendAuditLogInternal(db, input.actorEmail, 'booth.updated', 'booth', existing.id, `Updated booth ${existing.name}`);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getBoothByIdOrSlug(existing.id, false);
}

export function submitBoothForModeration(boothId: string, actorEmail: string): ExhibitionBooth | null {
  const db = getDb();
  const existing = getBoothByIdOrSlug(boothId, false);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE expoverse_booths
      SET moderation_status = 'pending_review', is_published = 0, updated_at = ?
      WHERE id = ?
    `).run(now, existing.id);
    appendAuditLogInternal(
      db,
      actorEmail,
      'booth.submitted_for_review',
      'booth',
      existing.id,
      `Exhibitor approved draft "${existing.name}" and submitted for Owner moderation review`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return getBoothByIdOrSlug(existing.id, false);
}

export function updateMeetingStatusForExhibitor(
  meetingId: string,
  exhibitorId: string,
  status: BoothMeetingBooking['status'],
  actorEmail: string
): BoothMeetingBooking | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.* FROM expoverse_meetings m
       JOIN expoverse_booths b ON b.id = m.booth_id
       WHERE m.id = ? AND b.exhibitor_id = ?`
    )
    .get(meetingId, exhibitorId) as Record<string, unknown> | undefined;
  if (!row) return null;

  db.prepare('UPDATE expoverse_meetings SET status = ? WHERE id = ?').run(status, meetingId);
  appendAuditLog(actorEmail, 'meeting.status_updated', 'meeting', meetingId, `Set status=${status}`);
  return {
    id: String(row.id),
    boothId: String(row.booth_id),
    boothName: String(row.booth_name),
    visitorName: String(row.visitor_name),
    visitorEmail: String(row.visitor_email),
    visitorTimezone: String(row.visitor_timezone),
    preferredDate: String(row.preferred_date),
    preferredSlot: String(row.preferred_slot),
    topic: String(row.topic),
    status,
    createdAt: String(row.created_at)
  };
}

// ============================================================================
// VISITOR INTERACTIONS (ENQUIRIES, MEETINGS, EVENTS, SPONSORSHIPS, SAVES)
// ============================================================================
export function createVisitorEnquiry(input: {
  boothId: string;
  visitorName: string;
  visitorEmail: string;
  visitorOrg?: string;
  message: string;
  escalateToHuman?: boolean;
}): VisitorEnquiry | null {
  const db = getDb();
  const booth = getBoothByIdOrSlug(input.boothId, false);
  if (!booth || !booth.isPublished) return null;

  const id = `enq-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  const status: VisitorEnquiry['status'] = input.escalateToHuman ? 'escalated' : 'new';

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO expoverse_enquiries (
        id, booth_id, booth_name, city_id, visitor_name, visitor_email, visitor_org, message, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      booth.id,
      booth.name,
      booth.cityId,
      input.visitorName.trim(),
      input.visitorEmail.trim().toLowerCase(),
      (input.visitorOrg || '').trim(),
      input.message.trim(),
      status,
      now
    );

    db.prepare('UPDATE expoverse_booths SET enquiry_count = enquiry_count + 1 WHERE id = ?').run(booth.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    id,
    boothId: booth.id,
    boothName: booth.name,
    cityId: booth.cityId,
    visitorName: input.visitorName.trim(),
    visitorEmail: input.visitorEmail.trim().toLowerCase(),
    visitorOrg: (input.visitorOrg || '').trim(),
    message: input.message.trim(),
    status,
    createdAt: now
  };
}

export function createMeetingBooking(input: {
  boothId: string;
  visitorName: string;
  visitorEmail: string;
  visitorTimezone: string;
  preferredDate: string;
  preferredSlot: string;
  topic: string;
}): BoothMeetingBooking | null {
  const db = getDb();
  const booth = getBoothByIdOrSlug(input.boothId, false);
  if (!booth || !booth.isPublished) return null;
  const id = `mtg-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO expoverse_meetings (
      id, booth_id, booth_name, visitor_name, visitor_email, visitor_timezone,
      preferred_date, preferred_slot, topic, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested', ?)
  `).run(
    id,
    booth.id,
    booth.name,
    input.visitorName.trim(),
    input.visitorEmail.trim().toLowerCase(),
    input.visitorTimezone.trim(),
    input.preferredDate.trim(),
    input.preferredSlot.trim(),
    input.topic.trim(),
    now
  );

  return {
    id,
    boothId: booth.id,
    boothName: booth.name,
    visitorName: input.visitorName.trim(),
    visitorEmail: input.visitorEmail.trim().toLowerCase(),
    visitorTimezone: input.visitorTimezone.trim(),
    preferredDate: input.preferredDate.trim(),
    preferredSlot: input.preferredSlot.trim(),
    topic: input.topic.trim(),
    status: 'requested',
    createdAt: now
  };
}

export function registerForExhibitionEvent(input: {
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeCountry?: string;
  attendeeTimezone?: string;
}): { ok: boolean; error?: string; registration?: EventRegistration } {
  const db = getDb();
  const email = input.attendeeEmail.trim().toLowerCase();
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    const ev = db.prepare('SELECT * FROM expoverse_events WHERE id = ?').get(input.eventId) as
      | Record<string, unknown>
      | undefined;
    if (!ev) {
      db.exec('ROLLBACK');
      return { ok: false, error: 'Exhibition event not found.' };
    }
    const existing = db
      .prepare('SELECT id FROM expoverse_event_registrations WHERE event_id = ? AND attendee_email = ?')
      .get(input.eventId, email);
    if (existing) {
      db.exec('ROLLBACK');
      return { ok: false, error: 'You are already registered for this event.' };
    }
    if (Number(ev.registered_count) >= Number(ev.capacity)) {
      db.exec('ROLLBACK');
      return { ok: false, error: 'This event session has reached maximum capacity.' };
    }

    const regId = `ereg-${crypto.randomUUID().slice(0, 10)}`;
    db.prepare(`
      INSERT INTO expoverse_event_registrations (
        id, event_id, event_title, attendee_name, attendee_email, attendee_country, attendee_timezone, registered_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      regId,
      input.eventId,
      String(ev.title),
      input.attendeeName.trim(),
      email,
      (input.attendeeCountry || 'Global').trim(),
      (input.attendeeTimezone || String(ev.timezone)).trim(),
      now
    );

    db.prepare('UPDATE expoverse_events SET registered_count = registered_count + 1 WHERE id = ?').run(input.eventId);
    db.exec('COMMIT');

    return {
      ok: true,
      registration: {
        id: regId,
        eventId: input.eventId,
        eventTitle: String(ev.title),
        attendeeName: input.attendeeName.trim(),
        attendeeEmail: email,
        attendeeCountry: (input.attendeeCountry || 'Global').trim(),
        attendeeTimezone: (input.attendeeTimezone || String(ev.timezone)).trim(),
        registeredAt: now
      }
    };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function createSponsorProposal(input: {
  tierId: string;
  organizationName: string;
  contactEmail: string;
  cityPreference?: string;
  notes: string;
}): SponsorshipProposal | null {
  const db = getDb();
  const tier = db.prepare('SELECT * FROM expoverse_sponsorships WHERE id = ?').get(input.tierId) as
    | Record<string, unknown>
    | undefined;
  if (!tier) return null;

  const id = `sprop-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO expoverse_sponsor_proposals (
      id, tier_id, tier_name, organization_name, contact_email, city_preference, notes,
      approval_status, reviewed_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_owner', NULL, ?, ?)
  `).run(
    id,
    String(tier.id),
    String(tier.name),
    input.organizationName.trim(),
    input.contactEmail.trim().toLowerCase(),
    (input.cityPreference || 'Global').trim(),
    input.notes.trim(),
    now,
    now
  );

  appendAuditLog(
    input.contactEmail.trim().toLowerCase(),
    'sponsorship.proposal_submitted',
    'sponsorship_proposal',
    id,
    `${input.organizationName.trim()} requested ${String(tier.name)} (pending Owner approval)`
  );

  return {
    id,
    tierId: String(tier.id),
    tierName: String(tier.name),
    organizationName: input.organizationName.trim(),
    contactEmail: input.contactEmail.trim().toLowerCase(),
    cityPreference: (input.cityPreference || 'Global').trim(),
    notes: input.notes.trim(),
    approvalStatus: 'pending_owner',
    createdAt: now,
    updatedAt: now
  };
}

export function saveBoothForVisitor(visitorEmail: string, boothId: string): void {
  const db = getDb();
  db.prepare(`
    INSERT OR IGNORE INTO expoverse_saved_booths (visitor_email, booth_id, saved_at)
    VALUES (?, ?, ?)
  `).run(visitorEmail.trim().toLowerCase(), boothId, new Date().toISOString());
}

export function lookupVisitorActivity(visitorEmail: string): {
  enquiries: VisitorEnquiry[];
  meetings: BoothMeetingBooking[];
  eventRegistrations: EventRegistration[];
  savedBooths: ExhibitionBooth[];
} {
  const db = getDb();
  const email = visitorEmail.trim().toLowerCase();
  const enquiries = db
    .prepare('SELECT * FROM expoverse_enquiries WHERE visitor_email = ? ORDER BY created_at DESC')
    .all(email)
    .map((r) => ({
      id: String(r.id),
      boothId: String(r.booth_id),
      boothName: String(r.booth_name),
      cityId: r.city_id as CityCategoryId,
      visitorName: String(r.visitor_name),
      visitorEmail: String(r.visitor_email),
      visitorOrg: String(r.visitor_org || ''),
      message: String(r.message),
      status: r.status as VisitorEnquiry['status'],
      createdAt: String(r.created_at)
    }));

  const meetings = db
    .prepare('SELECT * FROM expoverse_meetings WHERE visitor_email = ? ORDER BY created_at DESC')
    .all(email)
    .map((r) => ({
      id: String(r.id),
      boothId: String(r.booth_id),
      boothName: String(r.booth_name),
      visitorName: String(r.visitor_name),
      visitorEmail: String(r.visitor_email),
      visitorTimezone: String(r.visitor_timezone),
      preferredDate: String(r.preferred_date),
      preferredSlot: String(r.preferred_slot),
      topic: String(r.topic),
      status: r.status as BoothMeetingBooking['status'],
      createdAt: String(r.created_at)
    }));

  const eventRegistrations = db
    .prepare('SELECT * FROM expoverse_event_registrations WHERE attendee_email = ? ORDER BY registered_at DESC')
    .all(email)
    .map((r) => ({
      id: String(r.id),
      eventId: String(r.event_id),
      eventTitle: String(r.event_title),
      attendeeName: String(r.attendee_name),
      attendeeEmail: String(r.attendee_email),
      attendeeCountry: String(r.attendee_country),
      attendeeTimezone: String(r.attendee_timezone),
      registeredAt: String(r.registered_at)
    }));

  const savedRows = db
    .prepare(
      `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_saved_booths s
       JOIN expoverse_booths b ON b.id = s.booth_id
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       WHERE s.visitor_email = ? AND b.is_published = 1`
    )
    .all(email);
  const savedBooths = savedRows.map((r) => mapBoothRow(r as Record<string, unknown>, db, false));

  return { enquiries, meetings, eventRegistrations, savedBooths };
}

// ============================================================================
// PAYMENTS & PAYSTACK WEBHOOK IDEMPOTENCY
// ============================================================================
function mapPaymentRow(r: Record<string, unknown>): ExpoversePaymentRecord {
  return {
    id: String(r.id),
    reference: String(r.reference),
    exhibitorId: String(r.exhibitor_id),
    packageId: String(r.package_id),
    packageName: String(r.package_name),
    payerEmail: String(r.payer_email),
    amountMinor: Number(r.amount_minor),
    amountMajor: Number(r.amount_major),
    currency: String(r.currency),
    provider: 'paystack',
    status: r.status as ExpoversePaymentRecord['status'],
    webhookEventId: r.webhook_event_id ? String(r.webhook_event_id) : undefined,
    verifiedAt: r.verified_at ? String(r.verified_at) : undefined,
    createdAt: String(r.created_at)
  };
}

export function createInitializedPayment(input: {
  reference: string;
  exhibitorId: string;
  packageId: string;
  packageName: string;
  payerEmail: string;
  amountMinor: number;
  amountMajor: number;
  currency: string;
}): ExpoversePaymentRecord {
  const db = getDb();
  const id = `epay-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO expoverse_payments (
      id, reference, exhibitor_id, package_id, package_name, payer_email,
      amount_minor, amount_major, currency, provider, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'paystack', 'initialized', ?)
  `).run(
    id,
    input.reference,
    input.exhibitorId,
    input.packageId,
    input.packageName,
    input.payerEmail.toLowerCase(),
    input.amountMinor,
    input.amountMajor,
    input.currency,
    now
  );
  return mapPaymentRow(db.prepare('SELECT * FROM expoverse_payments WHERE id = ?').get(id) as Record<string, unknown>);
}

export function getPaymentByReference(reference: string): ExpoversePaymentRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_payments WHERE reference = ?').get(reference);
  return row ? mapPaymentRow(row as Record<string, unknown>) : null;
}

export function markPaymentVerifiedIdempotent(input: {
  reference: string;
  webhookEventId?: string;
  amountMinor: number;
  currency: string;
  payerEmail: string;
  actor: string;
}): { ok: boolean; alreadyProcessed: boolean; payment?: ExpoversePaymentRecord; reason?: string } {
  const db = getDb();
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    if (input.webhookEventId) {
      const replay = db
        .prepare('SELECT * FROM expoverse_payments WHERE webhook_event_id = ?')
        .get(input.webhookEventId) as Record<string, unknown> | undefined;
      if (replay) {
        db.exec('COMMIT');
        return { ok: true, alreadyProcessed: true, payment: mapPaymentRow(replay) };
      }
    }

    const row = db.prepare('SELECT * FROM expoverse_payments WHERE reference = ?').get(input.reference) as
      | Record<string, unknown>
      | undefined;
    if (!row) {
      db.exec('ROLLBACK');
      return { ok: false, alreadyProcessed: false, reason: 'Payment reference not found in EXPOVERSE ledger.' };
    }

    if (String(row.status) === 'verified') {
      db.exec('COMMIT');
      return { ok: true, alreadyProcessed: true, payment: mapPaymentRow(row) };
    }

    const expectedMinor = Number(row.amount_minor);
    if (input.amountMinor < expectedMinor) {
      db.exec('ROLLBACK');
      return { ok: false, alreadyProcessed: false, reason: 'Verified Paystack amount is below package total.' };
    }

    db.prepare(`
      UPDATE expoverse_payments
      SET status = 'verified',
          webhook_event_id = COALESCE(?, webhook_event_id),
          verified_at = ?
      WHERE reference = ?
    `).run(input.webhookEventId || null, now, input.reference);

    db.prepare(`
      UPDATE expoverse_exhibitors
      SET package_id = ?, package_status = 'active', updated_at = ?
      WHERE id = ?
    `).run(String(row.package_id), now, String(row.exhibitor_id));

    appendAuditLogInternal(
      db,
      input.actor,
      'payment.verified',
      'payment',
      String(row.id),
      `Verified Paystack payment ${input.reference} (${Number(row.amount_major)} ${String(row.currency)}) for package ${String(row.package_name)}`
    );

    db.exec('COMMIT');
    const updated = db.prepare('SELECT * FROM expoverse_payments WHERE id = ?').get(String(row.id)) as Record<
      string,
      unknown
    >;
    return { ok: true, alreadyProcessed: false, payment: mapPaymentRow(updated) };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// ============================================================================
// OWNER COMMAND & GOVERNANCE MUTATIONS
// ============================================================================
export function updatePackageConfiguration(
  packageId: string,
  updates: {
    priceNgn?: number;
    priceUsd?: number;
    currencyDisplay?: 'NGN' | 'USD';
    customTerms?: string;
    active?: boolean;
    billingCycle?: 'free' | 'monthly' | 'custom';
  },
  actor: string
): ExhibitorPackage | null {
  const db = getDb();
  const existing = getPackageById(packageId);
  if (!existing) return null;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE expoverse_packages
    SET price_ngn = ?, price_usd = ?, currency_display = ?, custom_terms = ?,
        active = ?, billing_cycle = ?, updated_at = ?
    WHERE id = ?
  `).run(
    updates.priceNgn !== undefined ? Math.max(0, Math.round(updates.priceNgn)) : existing.priceNgn,
    updates.priceUsd !== undefined ? Math.max(0, Number(updates.priceUsd)) : existing.priceUsd,
    updates.currencyDisplay || existing.currencyDisplay,
    updates.customTerms !== undefined ? updates.customTerms.trim() : existing.customTerms,
    updates.active !== undefined ? (updates.active ? 1 : 0) : existing.active ? 1 : 0,
    updates.billingCycle || existing.billingCycle,
    now,
    existing.id
  );

  appendAuditLog(
    actor,
    'owner.package_updated',
    'package',
    existing.id,
    `Updated pricing/terms for ${existing.name}`
  );
  return getPackageById(existing.id);
}

export function setExhibitorVerificationStatus(
  exhibitorId: string,
  status: ExhibitorVerificationStatus,
  actor: string
): ExhibitorProfile | null {
  const db = getDb();
  const existing = getExhibitorById(exhibitorId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare('UPDATE expoverse_exhibitors SET verification_status = ?, updated_at = ? WHERE id = ?').run(
    status,
    now,
    exhibitorId
  );
  appendAuditLog(
    actor,
    'owner.exhibitor_status',
    'exhibitor',
    exhibitorId,
    `Set exhibitor verification status=${status} for ${existing.organizationName}`
  );
  return getExhibitorById(exhibitorId);
}

export function moderateBoothByOwner(
  boothId: string,
  decision: { status: BoothModerationStatus; publish: boolean; featured?: boolean },
  actor: string
): ExhibitionBooth | null {
  const db = getDb();
  const existing = getBoothByIdOrSlug(boothId, false);
  if (!existing) return null;
  const now = new Date().toISOString();
  const isPub = decision.status === 'approved' && decision.publish ? 1 : 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE expoverse_booths
      SET moderation_status = ?, is_published = ?, is_featured = ?, updated_at = ?
      WHERE id = ?
    `).run(
      decision.status,
      isPub,
      decision.featured !== undefined ? (decision.featured ? 1 : 0) : existing.isFeatured ? 1 : 0,
      now,
      existing.id
    );

    if (decision.status === 'approved') {
      db.prepare(`UPDATE expoverse_exhibitors SET verification_status = 'verified', updated_at = ? WHERE id = ?`).run(
        now,
        existing.exhibitorId
      );
    }

    appendAuditLogInternal(
      db,
      actor,
      'owner.booth_moderated',
      'booth',
      existing.id,
      `Moderated "${existing.name}" -> status=${decision.status}, published=${Boolean(isPub)}`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return getBoothByIdOrSlug(existing.id, false);
}

export function toggleLegionPaused(legionId: LegionId, paused: boolean, actor: string): ExhibitionLegion | null {
  const db = getDb();
  const exists = db.prepare('SELECT id, code_name FROM expoverse_legions WHERE id = ?').get(legionId) as
    | { id: string; code_name: string }
    | undefined;
  if (!exists) return null;

  db.prepare('UPDATE expoverse_legions SET paused = ? WHERE id = ?').run(paused ? 1 : 0, legionId);
  appendAuditLog(
    actor,
    paused ? 'owner.legion_paused' : 'owner.legion_resumed',
    'legion',
    legionId,
    `${exists.code_name} ${paused ? 'paused' : 'resumed'} by Platform Owner`
  );
  return listLegions().find((l) => l.id === legionId) || null;
}

export function recordLegionTask(input: {
  legionId: LegionId;
  actionType: string;
  summary: string;
  payload: Record<string, unknown>;
  approvalStatus: LegionTaskRecord['approvalStatus'];
  aiProvider: LegionTaskRecord['aiProvider'];
  createdBy: string;
}): LegionTaskRecord {
  const db = getDb();
  const id = `ltask-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  const payloadJson = JSON.stringify(input.payload);

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO expoverse_legion_tasks (
        id, legion_id, action_type, summary, payload_json, approval_status, ai_provider, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      input.legionId,
      input.actionType,
      input.summary,
      payloadJson,
      input.approvalStatus,
      input.aiProvider,
      input.createdBy,
      now
    );

    db.prepare(`
      UPDATE expoverse_legions
      SET last_run_at = ?, tasks_completed = tasks_completed + 1
      WHERE id = ?
    `).run(now, input.legionId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    id,
    legionId: input.legionId,
    actionType: input.actionType,
    summary: input.summary,
    payloadJson,
    approvalStatus: input.approvalStatus,
    aiProvider: input.aiProvider,
    createdBy: input.createdBy,
    createdAt: now
  };
}

export function decideLegionTask(
  taskId: string,
  decision: 'approved' | 'rejected',
  actor: string
): LegionTaskRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_legion_tasks WHERE id = ?').get(taskId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE expoverse_legion_tasks
    SET approval_status = ?, decided_by = ?, decided_at = ?
    WHERE id = ?
  `).run(decision, actor, now, taskId);

  appendAuditLog(
    actor,
    'owner.legion_task_decided',
    'legion_task',
    taskId,
    `Task ${String(row.legion_id)} (${String(row.action_type)}) marked ${decision}`
  );

  return {
    id: String(row.id),
    legionId: row.legion_id as LegionId,
    actionType: String(row.action_type),
    summary: String(row.summary),
    payloadJson: String(row.payload_json),
    approvalStatus: decision,
    aiProvider: row.ai_provider as LegionTaskRecord['aiProvider'],
    createdBy: String(row.created_by),
    decidedBy: actor,
    createdAt: String(row.created_at),
    decidedAt: now
  };
}

export function createOwnerEvent(
  input: {
    cityId: CityCategoryId;
    categoryName: string;
    title: string;
    description: string;
    speakerName: string;
    speakerRole: string;
    deliveryFormat: EventDeliveryFormat;
    startIso: string;
    timezone: string;
    durationMinutes: number;
    capacity: number;
    streamUrlOrRoute: string;
  },
  actor: string
): ExhibitionEvent {
  const db = getDb();
  const id = `evt-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO expoverse_events (
      id, city_id, category_name, title, description, speaker_name, speaker_role,
      delivery_format, start_iso, timezone, duration_minutes, capacity,
      registered_count, stream_url_or_route, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 'scheduled', ?)
  `).run(
    id,
    input.cityId,
    input.categoryName.trim(),
    input.title.trim(),
    input.description.trim(),
    input.speakerName.trim(),
    input.speakerRole.trim(),
    input.deliveryFormat,
    input.startIso,
    input.timezone.trim(),
    Math.max(10, Math.round(input.durationMinutes)),
    Math.max(1, Math.round(input.capacity)),
    input.streamUrlOrRoute.trim(),
    now
  );
  appendAuditLog(actor, 'owner.event_created', 'event', id, `Scheduled event "${input.title.trim()}"`);
  return listEvents().find((e) => e.id === id)!;
}

export function decideSponsorProposal(
  proposalId: string,
  decision: 'approved' | 'rejected',
  actor: string
): SponsorshipProposal | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expoverse_sponsor_proposals WHERE id = ?').get(proposalId) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      UPDATE expoverse_sponsor_proposals
      SET approval_status = ?, reviewed_by = ?, updated_at = ?
      WHERE id = ?
    `).run(decision, actor, now, proposalId);

    if (decision === 'approved' && String(row.approval_status) !== 'approved') {
      db.prepare(`
        UPDATE expoverse_sponsorships
        SET slots_committed = MIN(slots_total, slots_committed + 1)
        WHERE id = ?
      `).run(String(row.tier_id));
    }

    appendAuditLogInternal(
      db,
      actor,
      'owner.sponsorship_decided',
      'sponsorship_proposal',
      proposalId,
      `Sponsorship proposal by ${String(row.organization_name)} ${decision}`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    id: String(row.id),
    tierId: String(row.tier_id),
    tierName: String(row.tier_name),
    organizationName: String(row.organization_name),
    contactEmail: String(row.contact_email),
    cityPreference: String(row.city_preference),
    notes: String(row.notes),
    approvalStatus: decision,
    reviewedBy: actor,
    createdAt: String(row.created_at),
    updatedAt: now
  };
}

export function getOptOutEmails(): Set<string> {
  const db = getDb();
  const rows = db.prepare('SELECT contact_email FROM expoverse_exhibitors WHERE opt_out_marketing = 1').all() as Array<{
    contact_email: string;
  }>;
  return new Set(rows.map((r) => r.contact_email.toLowerCase()));
}

export function getOwnerOverviewSnapshot() {
  const db = getDb();
  const exhibitors = db
    .prepare('SELECT * FROM expoverse_exhibitors ORDER BY created_at DESC')
    .all()
    .map((r) => mapExhibitorRow(r as Record<string, unknown>));

  const booths = db
    .prepare(
      `SELECT b.*, e.organization_name as exhibitor_name, e.verification_status as exhibitor_verification
       FROM expoverse_booths b
       JOIN expoverse_exhibitors e ON e.id = b.exhibitor_id
       ORDER BY CASE WHEN b.moderation_status = 'pending_review' THEN 0 ELSE 1 END, b.updated_at DESC`
    )
    .all()
    .map((r) => mapBoothRow(r as Record<string, unknown>, db, true));

  const payments = db
    .prepare('SELECT * FROM expoverse_payments ORDER BY created_at DESC LIMIT 100')
    .all()
    .map((r) => mapPaymentRow(r as Record<string, unknown>));

  const verifiedRevenueNgn = payments
    .filter((p) => p.status === 'verified' && p.currency.toUpperCase() === 'NGN')
    .reduce((acc, p) => acc + p.amountMajor, 0);
  const verifiedRevenueUsd = payments
    .filter((p) => p.status === 'verified' && p.currency.toUpperCase() === 'USD')
    .reduce((acc, p) => acc + p.amountMajor, 0);

  const legionTasks = db
    .prepare('SELECT * FROM expoverse_legion_tasks ORDER BY created_at DESC LIMIT 80')
    .all()
    .map((r) => ({
      id: String(r.id),
      legionId: r.legion_id as LegionId,
      actionType: String(r.action_type),
      summary: String(r.summary),
      payloadJson: String(r.payload_json),
      approvalStatus: r.approval_status as LegionTaskRecord['approvalStatus'],
      aiProvider: r.ai_provider as LegionTaskRecord['aiProvider'],
      createdBy: String(r.created_by),
      decidedBy: r.decided_by ? String(r.decided_by) : undefined,
      createdAt: String(r.created_at),
      decidedAt: r.decided_at ? String(r.decided_at) : undefined
    }));

  const sponsorProposals = db
    .prepare('SELECT * FROM expoverse_sponsor_proposals ORDER BY created_at DESC LIMIT 60')
    .all()
    .map((r) => ({
      id: String(r.id),
      tierId: String(r.tier_id),
      tierName: String(r.tier_name),
      organizationName: String(r.organization_name),
      contactEmail: String(r.contact_email),
      cityPreference: String(r.city_preference),
      notes: String(r.notes),
      approvalStatus: r.approval_status as SponsorshipProposal['approvalStatus'],
      reviewedBy: r.reviewed_by ? String(r.reviewed_by) : undefined,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at)
    }));

  const auditLogs = db
    .prepare('SELECT * FROM expoverse_audit_logs ORDER BY created_at DESC LIMIT 100')
    .all()
    .map((r) => ({
      id: String(r.id),
      actor: String(r.actor),
      action: String(r.action),
      targetType: String(r.target_type),
      targetId: String(r.target_id),
      details: String(r.details),
      createdAt: String(r.created_at)
    }));

  const totalEnquiries = Number((db.prepare('SELECT COUNT(*) as c FROM expoverse_enquiries').get() as { c: number }).c);
  const totalMeetings = Number((db.prepare('SELECT COUNT(*) as c FROM expoverse_meetings').get() as { c: number }).c);
  const totalEventRegistrations = Number(
    (db.prepare('SELECT COUNT(*) as c FROM expoverse_event_registrations').get() as { c: number }).c
  );

  return {
    exhibitors,
    booths,
    packages: listPackages(true),
    events: listEvents(),
    sponsorships: listSponsorships(),
    sponsorProposals,
    legions: listLegions(),
    legionTasks,
    payments,
    auditLogs,
    globalProgrammes: listGlobalProgrammes(true),
    programmeInterestSubmissions: listProgrammeInterestSubmissions(),
    revenueTotals: {
      verifiedPaymentsCount: payments.filter((p) => p.status === 'verified').length,
      verifiedRevenueNgn,
      verifiedRevenueUsd
    },
    engagementTotals: {
      totalEnquiries,
      totalMeetings,
      totalEventRegistrations
    }
  };
}

// ============================================================================
// 24+ GLOBAL EXHIBITION & SUMMIT PROGRAMMES QUERIES & MUTATIONS
// ============================================================================
function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  try {
    return JSON.parse(String(raw || '')) as T;
  } catch {
    return fallback;
  }
}

function mapGlobalProgrammeRow(
  row: Record<string, unknown>,
  counts?: GlobalExhibitionProgramme['interestCounts']
): GlobalExhibitionProgramme {
  return {
    id: String(row.id),
    programmeNumber: Number(row.programme_number || 0),
    slug: String(row.slug),
    title: String(row.title),
    shortDescription: String(row.short_description),
    fullDescription: String(row.full_description),
    category: String(row.category),
    status: (String(row.status || 'coming_soon') as GlobalProgrammeStatus),
    bannerUrl: String(row.banner_url || ''),
    bannerAssetStatus: String(row.banner_asset_status || 'architectural_preview_pending_render') as ProgrammeBannerStatus,
    svgSceneId: String(row.svg_scene_id),
    connectedCityIds: parseJsonSafe<CityCategoryId[]>(row.connected_cities_json, []),
    baaAcademyRoutes: parseJsonSafe<Array<{ label: string; route: string }>>(row.baa_academy_routes_json, []),
    dealRoomFocus: String(row.deal_room_focus || ''),
    previewZones: parseJsonSafe<ProgrammePreviewZone[]>(row.preview_zones_json, []),
    commercialOpportunities: parseJsonSafe<ProgrammeCommercialPathway[]>(row.commercial_opportunities_json, []),
    commercialActivationEnabled: Number(row.commercial_activation_enabled || 0) === 1,
    assignedLegions: parseJsonSafe<LegionId[]>(row.assigned_legions_json, []),
    officialNotice: String(row.official_notice || ''),
    interestCounts: counts,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapInterestSubmissionRow(row: Record<string, unknown>): ProgrammeInterestSubmission {
  return {
    id: String(row.id),
    programmeId: String(row.programme_id),
    programmeSlug: String(row.programme_slug),
    programmeTitle: String(row.programme_title),
    interestType: String(row.interest_type) as ProgrammeInterestType,
    fullName: String(row.full_name),
    email: String(row.email),
    organization: String(row.organization || ''),
    country: String(row.country || ''),
    roleTitle: String(row.role_title || ''),
    proposalTitle: String(row.proposal_title || ''),
    notes: String(row.notes || ''),
    status: String(row.status || 'recorded') as ProgrammeInterestSubmission['status'],
    confirmationSent: Number(row.confirmation_sent || 0) === 1,
    confirmationProviderNote: String(row.confirmation_provider_note || ''),
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function buildProgrammeCountsMap(db: DatabaseSync): Map<string, NonNullable<GlobalExhibitionProgramme['interestCounts']>> {
  const rows = db
    .prepare(
      `SELECT programme_id,
              COUNT(*) as total,
              SUM(CASE WHEN interest_type = 'notify_registration' THEN 1 ELSE 0 END) as notify_c,
              SUM(CASE WHEN interest_type = 'exhibitor_application' THEN 1 ELSE 0 END) as exhib_c,
              SUM(CASE WHEN interest_type = 'sponsor_interest' THEN 1 ELSE 0 END) as spon_c,
              SUM(CASE WHEN interest_type = 'institutional_interest' THEN 1 ELSE 0 END) as inst_c,
              SUM(CASE WHEN interest_type = 'speaker_demo_proposal' THEN 1 ELSE 0 END) as spk_c,
              SUM(CASE WHEN interest_type = 'partnership_request' THEN 1 ELSE 0 END) as part_c,
              SUM(CASE WHEN interest_type = 'topic_submission' THEN 1 ELSE 0 END) as top_c,
              SUM(CASE WHEN status = 'recorded' OR status = 'under_review' THEN 1 ELSE 0 END) as pend_c
       FROM expoverse_programme_interest
       GROUP BY programme_id`
    )
    .all() as Array<Record<string, unknown>>;

  const map = new Map<string, NonNullable<GlobalExhibitionProgramme['interestCounts']>>();
  for (const r of rows) {
    map.set(String(r.programme_id), {
      total: Number(r.total || 0),
      notifyCount: Number(r.notify_c || 0),
      exhibitorCount: Number(r.exhib_c || 0),
      sponsorCount: Number(r.spon_c || 0),
      institutionalCount: Number(r.inst_c || 0),
      speakerDemoCount: Number(r.spk_c || 0),
      partnershipCount: Number(r.part_c || 0),
      topicCount: Number(r.top_c || 0),
      pendingApprovalCount: Number(r.pend_c || 0)
    });
  }
  return map;
}

export function listGlobalProgrammes(includeInterestCounts = false): GlobalExhibitionProgramme[] {
  const db = getDb();
  const countsMap = includeInterestCounts ? buildProgrammeCountsMap(db) : null;
  const rows = db
    .prepare('SELECT * FROM expoverse_global_programmes ORDER BY programme_number ASC, created_at ASC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => {
    const emptyCounts: NonNullable<GlobalExhibitionProgramme['interestCounts']> = {
      total: 0,
      notifyCount: 0,
      exhibitorCount: 0,
      sponsorCount: 0,
      institutionalCount: 0,
      speakerDemoCount: 0,
      partnershipCount: 0,
      topicCount: 0,
      pendingApprovalCount: 0
    };
    return mapGlobalProgrammeRow(
      r,
      includeInterestCounts ? countsMap?.get(String(r.id)) || emptyCounts : undefined
    );
  });
}

export function getGlobalProgrammeBySlugOrId(
  slugOrId: string,
  includeInterestCounts = false
): GlobalExhibitionProgramme | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM expoverse_global_programmes WHERE slug = ? OR id = ?')
    .get(slugOrId, slugOrId) as Record<string, unknown> | undefined;
  if (!row) return null;
  if (!includeInterestCounts) return mapGlobalProgrammeRow(row);
  const countsMap = buildProgrammeCountsMap(db);
  return mapGlobalProgrammeRow(
    row,
    countsMap.get(String(row.id)) || {
      total: 0,
      notifyCount: 0,
      exhibitorCount: 0,
      sponsorCount: 0,
      institutionalCount: 0,
      speakerDemoCount: 0,
      partnershipCount: 0,
      topicCount: 0,
      pendingApprovalCount: 0
    }
  );
}

export function submitProgrammeInterest(input: {
  programmeSlugOrId: string;
  interestType: ProgrammeInterestType;
  fullName: string;
  email: string;
  organization?: string;
  country?: string;
  roleTitle?: string;
  proposalTitle?: string;
  notes?: string;
}): { ok: boolean; error?: string; submission?: ProgrammeInterestSubmission } {
  const db = getDb();
  const prog = getGlobalProgrammeBySlugOrId(input.programmeSlugOrId, false);
  if (!prog) {
    return { ok: false, error: 'Exhibition programme not found.' };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const existingDup = db
    .prepare(
      `SELECT id FROM expoverse_programme_interest
       WHERE programme_id = ? AND email = ? AND interest_type = ?`
    )
    .get(prog.id, normalizedEmail, input.interestType);
  if (existingDup) {
    return {
      ok: false,
      error: 'An identical registration for this email and interest category is already recorded for this programme.'
    };
  }

  const id = `pint-${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(`
      INSERT INTO expoverse_programme_interest (
        id, programme_id, programme_slug, programme_title, interest_type,
        full_name, email, organization, country, role_title, proposal_title,
        notes, status, confirmation_sent, confirmation_provider_note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'recorded', 0, 'Pending communication delivery check', ?, ?)
    `).run(
      id,
      prog.id,
      prog.slug,
      prog.title,
      input.interestType,
      input.fullName.trim(),
      normalizedEmail,
      (input.organization || '').trim(),
      (input.country || '').trim(),
      (input.roleTitle || '').trim(),
      (input.proposalTitle || '').trim(),
      (input.notes || '').trim(),
      now,
      now
    );

    appendAuditLogInternal(
      db,
      normalizedEmail,
      'programme.interest_submitted',
      'global_programme',
      prog.id,
      `${input.interestType} recorded for ${prog.title}`
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const row = db.prepare('SELECT * FROM expoverse_programme_interest WHERE id = ?').get(id) as Record<string, unknown>;
  return { ok: true, submission: mapInterestSubmissionRow(row) };
}

export function updateProgrammeInterestConfirmation(
  submissionId: string,
  sent: boolean,
  providerNote: string
): ProgrammeInterestSubmission | null {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE expoverse_programme_interest
     SET confirmation_sent = ?, confirmation_provider_note = ?, updated_at = ?
     WHERE id = ?`
  ).run(sent ? 1 : 0, providerNote.slice(0, 240), now, submissionId);
  const row = db
    .prepare('SELECT * FROM expoverse_programme_interest WHERE id = ?')
    .get(submissionId) as Record<string, unknown> | undefined;
  return row ? mapInterestSubmissionRow(row) : null;
}

export function listProgrammeInterestSubmissions(programmeId?: string): ProgrammeInterestSubmission[] {
  const db = getDb();
  const rows = programmeId
    ? (db
        .prepare('SELECT * FROM expoverse_programme_interest WHERE programme_id = ? ORDER BY created_at DESC LIMIT 250')
        .all(programmeId) as Array<Record<string, unknown>>)
    : (db
        .prepare('SELECT * FROM expoverse_programme_interest ORDER BY created_at DESC LIMIT 400')
        .all() as Array<Record<string, unknown>>);
  return rows.map(mapInterestSubmissionRow);
}

export function decideProgrammeInterestSubmission(
  submissionId: string,
  status: 'under_review' | 'approved' | 'declined',
  actor: string
): ProgrammeInterestSubmission | null {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM expoverse_programme_interest WHERE id = ?').get(submissionId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE expoverse_programme_interest
     SET status = ?, reviewed_by = ?, updated_at = ?
     WHERE id = ?`
  ).run(status, actor, now, submissionId);
  appendAuditLogInternal(db, actor, `programme.interest_${status}`, 'programme_interest', submissionId, `Status=${status}`);
  const row = db.prepare('SELECT * FROM expoverse_programme_interest WHERE id = ?').get(submissionId) as Record<string, unknown>;
  return mapInterestSubmissionRow(row);
}

export function updateGlobalProgrammeByOwner(
  idOrSlug: string,
  patch: {
    status?: GlobalProgrammeStatus;
    shortDescription?: string;
    fullDescription?: string;
    bannerUrl?: string;
    bannerAssetStatus?: ProgrammeBannerStatus;
    officialNotice?: string;
    commercialActivationEnabled?: boolean;
  },
  actor: string
): { ok: boolean; error?: string; programme?: GlobalExhibitionProgramme } {
  const db = getDb();
  const current = getGlobalProgrammeBySlugOrId(idOrSlug, true);
  if (!current) {
    return { ok: false, error: 'Exhibition programme not found.' };
  }

  const nextStatus = patch.status && PROGRAMME_STATUS_META[patch.status] ? patch.status : current.status;
  let nextCommercial =
    typeof patch.commercialActivationEnabled === 'boolean'
      ? patch.commercialActivationEnabled
      : current.commercialActivationEnabled;

  // Enforce strict commercial gate: never activate billing while Coming Soon / Postponed / Cancelled / Completed
  const allowCommercialStatuses = new Set<GlobalProgrammeStatus>([
    'registration_open',
    'exhibitor_applications_open',
    'scheduled',
    'live'
  ]);
  if (patch.commercialActivationEnabled === true && !allowCommercialStatuses.has(nextStatus)) {
    return {
      ok: false,
      error:
        'Commercial activation requires status to be Registration Open, Exhibitor Applications Open, Scheduled, or Live.'
    };
  }
  if (!allowCommercialStatuses.has(nextStatus)) {
    nextCommercial = false;
  }

  const nextOpportunities = current.commercialOpportunities.map((item) => ({
    ...item,
    activationState: nextCommercial ? ('ready_upon_owner_pricing' as const) : ('locked_coming_soon' as const)
  }));

  const nextNotice =
    patch.officialNotice !== undefined
      ? patch.officialNotice.trim()
      : patch.status && patch.status !== current.status
      ? `Official Status: ${PROGRAMME_STATUS_META[nextStatus].label}. Updated by Platform Owner.`
      : current.officialNotice;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE expoverse_global_programmes
    SET status = ?,
        short_description = ?,
        full_description = ?,
        banner_url = ?,
        banner_asset_status = ?,
        official_notice = ?,
        commercial_activation_enabled = ?,
        commercial_opportunities_json = ?,
        updated_at = ?
    WHERE id = ?
  `).run(
    nextStatus,
    patch.shortDescription !== undefined ? patch.shortDescription.trim() : current.shortDescription,
    patch.fullDescription !== undefined ? patch.fullDescription.trim() : current.fullDescription,
    patch.bannerUrl !== undefined ? patch.bannerUrl.trim() : current.bannerUrl,
    patch.bannerAssetStatus || current.bannerAssetStatus,
    nextNotice,
    nextCommercial ? 1 : 0,
    JSON.stringify(nextOpportunities),
    now,
    current.id
  );

  appendAuditLogInternal(
    db,
    actor,
    'programme.owner_updated',
    'global_programme',
    current.id,
    `Updated ${current.title} (status=${nextStatus}, commercial=${nextCommercial})`
  );

  return { ok: true, programme: getGlobalProgrammeBySlugOrId(current.id, true)! };
}

export function createGlobalProgrammeByOwner(
  input: {
    title: string;
    category: string;
    shortDescription: string;
    fullDescription: string;
    connectedCityIds: CityCategoryId[];
    bannerUrl?: string;
    dealRoomFocus?: string;
  },
  actor: string
): GlobalExhibitionProgramme {
  const db = getDb();
  const maxNumRow = db.prepare('SELECT MAX(programme_number) as m FROM expoverse_global_programmes').get() as {
    m: number | null;
  };
  const nextNumber = Number(maxNumRow?.m || 24) + 1;
  const baseSlug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 64);
  const slug = `${baseSlug || 'global-programme'}-${crypto.randomBytes(2).toString('hex')}`;
  const id = `prog-${nextNumber}-${crypto.randomBytes(3).toString('hex')}`;
  const now = new Date().toISOString();
  const bannerUrl = (input.bannerUrl || '').trim();
  const bannerAssetStatus: ProgrammeBannerStatus = bannerUrl
    ? 'custom_uploaded'
    : 'architectural_preview_pending_render';

  const opportunities: ProgrammeCommercialPathway[] = [
    {
      title: 'Exhibitor Booth Packages',
      description: 'Tiered digital and hybrid pavilions activated only after official schedule confirmation and Owner pricing approval.',
      activationState: 'locked_coming_soon'
    },
    {
      title: 'Sponsorship Packages',
      description: 'Programme underwriting queued strictly for manual Owner approval.',
      activationState: 'locked_coming_soon'
    }
  ];

  const previewZones: ProgrammePreviewZone[] = [
    { title: 'Primary Keynote & Exhibition Hall', focus: input.category },
    { title: 'Technical Demonstration Concourse', focus: input.shortDescription.slice(0, 110) }
  ];

  db.prepare(`
    INSERT INTO expoverse_global_programmes (
      id, programme_number, slug, title, short_description, full_description,
      category, status, banner_url, banner_asset_status, svg_scene_id,
      connected_cities_json, baa_academy_routes_json, deal_room_focus,
      preview_zones_json, commercial_opportunities_json, commercial_activation_enabled,
      assigned_legions_json, official_notice, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'coming_soon', ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
  `).run(
    id,
    nextNumber,
    slug,
    input.title.trim().toUpperCase(),
    input.shortDescription.trim(),
    input.fullDescription.trim(),
    input.category.trim(),
    bannerUrl,
    bannerAssetStatus,
    'prog-custom-global',
    JSON.stringify(input.connectedCityIds.length ? input.connectedCityIds : ['global-enterprise']),
    JSON.stringify([
      { label: 'BAA Future Tech Academy', route: 'future-academy' },
      { label: 'Global Deal Room', route: 'deal-room' }
    ]),
    (input.dealRoomFocus || 'Institutional showcases and venture collaborations').trim(),
    JSON.stringify(previewZones),
    JSON.stringify(opportunities),
    JSON.stringify(['expo-sovereign', 'exhibitor-hunter', 'sponsor-magnet']),
    'Official Status: Coming Soon. Confirmed dates, venues, speakers, and pricing await Platform Owner activation.',
    now,
    now
  );

  appendAuditLogInternal(
    db,
    actor,
    'programme.created',
    'global_programme',
    id,
    `Created programme #${nextNumber}: ${input.title.trim()} (initial status: coming_soon)`
  );

  return getGlobalProgrammeBySlugOrId(id, true)!;
}

export function getDbHealthInfo(): { ok: boolean; path: string; sizeBytes: number } {
  try {
    const db = getDb();
    db.prepare('SELECT 1').get();
    const dbPath = getExpoverseDbPath();
    const sizeBytes = fs.existsSync(dbPath) ? fs.statSync(dbPath).size : 0;
    return { ok: true, path: dbPath, sizeBytes };
  } catch {
    return { ok: false, path: getExpoverseDbPath(), sizeBytes: 0 };
  }
}

function appendAuditLogInternal(
  db: DatabaseSync,
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): void {
  db.prepare(`
    INSERT INTO expoverse_audit_logs (id, actor, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(`alog-${crypto.randomUUID().slice(0, 10)}`, actor, action, targetType, targetId, details, new Date().toISOString());
}

export function appendAuditLog(
  actor: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): ExpoverseAuditLog {
  const db = getDb();
  const id = `alog-${crypto.randomUUID().slice(0, 10)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO expoverse_audit_logs (id, actor, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, actor, action, targetType, targetId, details, now);
  return { id, actor, action, targetType, targetId, details, createdAt: now };
}
