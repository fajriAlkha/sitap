import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import {
  getPool, query, withTransaction, initDatabase, nextSequence, getSessionInfo
} from './db.js';
import {
  ensureReferenceData, ensureDemoSession, resetDemoSession, cleanupExpiredDemoData
} from './scripts/seed.js';
import { verificationTransition, routingTransition, technicalReviewTransition, implementationTransition, decisionTransition } from './domain/workflow.js';
import { canRegisterDocument, canAccessDocument } from './domain/document-access.js';
import { opdInstitutionForCase, initialCaseStatus } from './domain/routing.js';

const app = express();
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const MAX_CASE_UPLOAD = 2 * 1024 * 1024;
const MAX_DOCUMENT_UPLOAD = 3 * 1024 * 1024;
const ALLOWED_CASE_MIME = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_DOCUMENT_MIME = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  // OpenStreetMap requires a valid Referer for browser tile requests.
  // Helmet defaults to `no-referrer`, which blocks that header.
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
app.use(express.json({ limit: '1mb', strict: true }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Terlalu banyak permintaan. Coba lagi beberapa saat.' }
});
app.use('/api', apiLimiter);

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.max(MAX_CASE_UPLOAD, MAX_DOCUMENT_UPLOAD), files: 1 },
  fileFilter(_req, file, callback) {
    const allowed = ALLOWED_CASE_MIME.has(file.mimetype) || ALLOWED_DOCUMENT_MIME.has(file.mimetype);
    if (!allowed) {
      const error = new Error('Format lampiran tidak didukung.');
      error.status = 415;
      return callback(error);
    }
    callback(null, true);
  }
});

let bootstrapPromise;
async function bootstrap() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      await initDatabase();
      await ensureReferenceData();
    })();
  }
  try {
    await bootstrapPromise;
  } catch (error) {
    bootstrapPromise = undefined;
    throw error;
  }
  // Check expiry on every API invocation, not only on cold starts.
  await ensureDemoSession();
}

app.use('/api', async (_req, res, next) => {
  res.set('Cache-Control', 'no-store, max-age=0');
  res.set('Pragma', 'no-cache');
  try {
    await bootstrap();
    next();
  } catch (error) {
    next(error);
  }
});

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function text(value, max = 2000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function safeFilename(name = 'lampiran') {
  return path.basename(name).replace(/[^A-Za-z0-9._ -]/g, '_').replace(/\s+/g, '_').slice(0, 120) || 'lampiran';
}

function uploadSignatureMatches(file, documentUpload = false) {
  const b = file.buffer;
  const starts = signature => b.length >= signature.length && b.subarray(0, signature.length).equals(signature);
  if (file.mimetype === 'application/pdf') return starts(Buffer.from('%PDF-'));
  if (file.mimetype === 'image/jpeg') return starts(Buffer.from([0xff, 0xd8, 0xff]));
  if (file.mimetype === 'image/png') return starts(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === 'image/webp') return b.length >= 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
  if (documentUpload && file.mimetype === 'application/msword') {
    return starts(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  }
  if (documentUpload && file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return starts(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  }
  return false;
}

function iso(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const raw = String(value);
  if (raw.includes('T')) return raw.endsWith('Z') ? raw : `${raw}Z`;
  return `${raw.replace(' ', 'T')}Z`;
}

function mapCase(row) {
  return {
    ...row,
    created_at: iso(row.created_at),
    progress: Number(row.progress || 0),
    responsible_institution: row.responsible_institution || null
  };
}

async function getProfile(profileId, expectedRole) {
  const id = text(profileId, 64);
  if (!id) return null;
  const rows = await query(
    `SELECT p.profile_id AS id, p.display_name AS name, p.role,
            p.province, p.regency, p.district, p.village,
            o.name AS institution, p.organization_id
     FROM demo_profiles p
     LEFT JOIN organizations o ON o.organization_id = p.organization_id
     WHERE p.profile_id = ? LIMIT 1`, [id]
  );
  const profile = rows[0];
  if (!profile || (expectedRole && profile.role !== expectedRole)) return null;
  return profile;
}

async function actorFrom(body, expectedRole) {
  const profile = await getProfile(body?.profileId, expectedRole);
  if (!profile) fail(403, 'Profil tidak memiliki kewenangan untuk tindakan ini.');
  return profile;
}

function areaMatches(profile, row) {
  if (!profile) return false;
  if (profile.role === 'admin' || profile.role === 'auditor' || profile.role === 'central') return true;
  if (profile.role === 'village') return profile.province === row.province && profile.village === row.village && profile.district === row.district && profile.regency === row.regency;
  if (profile.role === 'district') return profile.province === row.province && profile.district === row.district && profile.regency === row.regency;
  if (profile.role === 'opd') {
    const sameArea = row.submission_level === 'province'
      ? !profile.regency && profile.province === row.province
      : Boolean(profile.regency) && profile.province === row.province && profile.regency === row.regency;
    return sameArea && profile.organization_id != null && row.responsible_organization_id != null
      && Number(profile.organization_id) === Number(row.responsible_organization_id);
  }
  if (profile.role === 'official') {
    if (row.submission_level === 'province') return !profile.regency && profile.province === row.province;
    return Boolean(profile.regency) && profile.province === row.province && profile.regency === row.regency;
  }
  return false;
}

function canAccessFullCase(profile, row) {
  if (!profile) return false;
  if (profile.role === 'admin' || profile.role === 'auditor' || profile.role === 'central') return true;
  if (profile.role === 'citizen') return row.owner_profile_id === profile.id;
  return areaMatches(profile, row);
}

function roleQuery(req) {
  const role = text(req.query.role || 'public', 30);
  const id = text(req.query.profile, 64);
  return { role, id };
}

async function loadCase(caseId, connection = null, lock = false) {
  const runner = connection || getPool();
  const [rows] = await runner.execute(
    `SELECT c.*, o.name AS responsible_institution,
            p.display_name AS owner_display_name
     FROM cases c
     LEFT JOIN organizations o ON o.organization_id = c.responsible_organization_id
     LEFT JOIN demo_profiles p ON p.profile_id = c.owner_profile_id
     WHERE c.case_id = ? AND c.expires_at > UTC_TIMESTAMP(3) LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [caseId]
  );
  return rows[0] || null;
}

async function appendEvent(connection, caseId, profile, action, beforeStatus, afterStatus, note, isPublic = true) {
  await connection.execute(
    `INSERT INTO case_events
      (case_id, actor, role, institution, action, before_status, after_status, note, is_public, created_at, expires_at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), expires_at
     FROM demo_session WHERE session_key = 1`,
    [caseId, profile?.name || 'Sistem SITAP', profile?.role || 'system', profile?.institution || 'SITAP Demo',
      action, beforeStatus ?? null, afterStatus ?? null, text(note, 5000), isPublic ? 1 : 0]
  );
}

async function storeAttachment(connection, file, { caseId = null, documentId = null, classification = 'internal' } = {}) {
  if (!file) return null;
  const max = documentId ? MAX_DOCUMENT_UPLOAD : MAX_CASE_UPLOAD;
  if (file.size > max) fail(413, `Ukuran file melebihi batas ${Math.round(max / 1024 / 1024)} MB.`);
  const allowed = documentId ? ALLOWED_DOCUMENT_MIME : ALLOWED_CASE_MIME;
  if (!allowed.has(file.mimetype)) fail(415, 'Jenis file tidak diizinkan untuk lampiran ini.');
  if (!uploadSignatureMatches(file, Boolean(documentId))) fail(415, 'Isi file tidak cocok dengan format lampiran yang dinyatakan.');
  const digest = crypto.createHash('sha256').update(file.buffer).digest('hex');
  const [result] = await connection.execute(
    `INSERT INTO attachments
      (case_id, document_id, original_filename, mime_type, size_bytes, sha256, file_content, classification, created_at, expires_at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), expires_at
     FROM demo_session WHERE session_key = 1`,
    [caseId, documentId, safeFilename(file.originalname), file.mimetype, file.size, digest, file.buffer, classification]
  );
  return Number(result.insertId);
}

async function scopedCases(profile) {
  if (!profile || profile.role === 'public') {
    return query(
      `SELECT c.case_id, c.title, c.type, c.category, c.province, c.regency, c.district, c.village,
              c.visibility, NULL AS process_status,
              CASE WHEN c.decision_outcome IN ('Diterima','Ditolak') THEN c.decision_outcome ELSE 'Belum ada' END AS decision_outcome,
              CASE WHEN c.decision_outcome = 'Diterima' THEN c.implementation_status ELSE NULL END AS implementation_status,
              c.public_summary,
              CASE WHEN c.decision_outcome = 'Diterima' THEN c.progress ELSE 0 END AS progress,
              NULL AS submission_level, NULL AS submission_area, c.created_at,
              CASE WHEN c.decision_outcome = 'Diterima' THEN o.name ELSE NULL END AS responsible_institution,
              NULL AS owner_profile_id, NULL AS owner_name
       FROM cases c LEFT JOIN organizations o ON o.organization_id = c.responsible_organization_id
       WHERE c.visibility = 'public' AND c.expires_at > UTC_TIMESTAMP(3)
       ORDER BY c.created_at DESC`
    );
  }
  if (profile.role === 'citizen') {
    const rows = await query(
      `SELECT c.case_id, c.title, c.type, c.category, c.province, c.regency, c.district, c.village,
              c.visibility,
              IF(c.owner_profile_id = ?, c.process_status, NULL) AS process_status,
              IF(c.owner_profile_id = ?, c.decision_outcome,
                 CASE WHEN c.decision_outcome IN ('Diterima','Ditolak') THEN c.decision_outcome ELSE 'Belum ada' END) AS decision_outcome,
              IF(c.owner_profile_id = ?, c.implementation_status,
                 CASE WHEN c.decision_outcome = 'Diterima' THEN c.implementation_status ELSE NULL END) AS implementation_status,
              c.public_summary,
              IF(c.owner_profile_id = ?, c.progress,
                 CASE WHEN c.decision_outcome = 'Diterima' THEN c.progress ELSE 0 END) AS progress,
              IF(c.owner_profile_id = ?, c.submission_level, NULL) AS submission_level,
              IF(c.owner_profile_id = ?, c.submission_area, NULL) AS submission_area,
              c.created_at,
              CASE WHEN c.owner_profile_id = ? OR c.decision_outcome = 'Diterima' THEN o.name ELSE NULL END AS responsible_institution,
              IF(c.owner_profile_id = ?, c.owner_profile_id, NULL) AS owner_profile_id,
              IF(c.owner_profile_id = ?, c.owner_name, NULL) AS owner_name
       FROM cases c LEFT JOIN organizations o ON o.organization_id = c.responsible_organization_id
       WHERE c.expires_at > UTC_TIMESTAMP(3)
         AND (c.visibility = 'public' OR c.owner_profile_id = ?)
       ORDER BY c.created_at DESC`,
      Array(10).fill(profile.id)
    );
    return rows;
  }
  let where = 'c.expires_at > UTC_TIMESTAMP(3)';
  const params = [];
  if (profile.role === 'village') {
    where += ' AND c.province = ? AND c.village = ? AND c.district = ? AND c.regency = ?';
    params.push(profile.province, profile.village, profile.district, profile.regency);
  } else if (profile.role === 'district') {
    where += ' AND c.province = ? AND c.district = ? AND c.regency = ?';
    params.push(profile.province, profile.district, profile.regency);
  } else if (profile.role === 'opd') {
    where += ' AND c.responsible_organization_id = ? AND c.province = ?';
    params.push(profile.organization_id, profile.province);
    if (profile.regency) {
      where += " AND c.regency = ? AND c.submission_level <> 'province'";
      params.push(profile.regency);
    } else {
      where += " AND c.submission_level = 'province'";
    }
  } else if (profile.role === 'official') {
    if (profile.regency) {
      where += " AND c.province = ? AND c.regency = ? AND c.submission_level <> 'province'";
      params.push(profile.province, profile.regency);
    } else {
      where += " AND c.province = ? AND c.submission_level = 'province'";
      params.push(profile.province);
    }
  }
  const [rows] = await getPool().execute(
    `SELECT c.case_id, c.title, c.type, c.category, c.province, c.regency, c.district, c.village,
            c.visibility, c.process_status, c.decision_outcome, c.implementation_status,
            c.public_summary, c.progress, c.submission_level, c.submission_area, c.created_at, o.name AS responsible_institution,
            c.owner_profile_id, c.owner_name
     FROM cases c LEFT JOIN organizations o ON o.organization_id = c.responsible_organization_id
     WHERE ${where} ORDER BY c.created_at DESC`, params
  );
  return rows;
}

function expectedVerification(profile, row) {
  return verificationTransition(profile.role, row.submission_level, row.process_status);
}

function expectedRoute(profile, row) {
  return routingTransition(profile.role, row.submission_level, row.process_status);
}

function publicDetailAllowed(row) {
  return row.visibility === 'public';
}

async function createCaseId(connection) {
  const year = new Date().getUTCFullYear();
  const seq = await nextSequence(connection, `case_${year}`);
  return `SITAP-ASP-${year}-${String(seq).padStart(6, '0')}`;
}

async function organizationId(connection, name) {
  if (!name) return null;
  await connection.execute(
    `INSERT INTO organizations (name, organization_level) VALUES (?, 'opd')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`, [name]
  );
  const [rows] = await connection.execute('SELECT organization_id FROM organizations WHERE name = ? LIMIT 1', [name]);
  return rows[0] ? Number(rows[0].organization_id) : null;
}


// Read-only public health and session metadata are also covered by expiry enforcement.
app.get('/api/health', async (_req, res) => {
  await query('SELECT 1 AS ok');
  res.json({ ok: true, database: 'mysql-compatible', time: new Date().toISOString() });
});

app.get('/api/session', async (_req, res) => {
  const session = await getSessionInfo();
  res.json({
    startedAt: session?.started_at || null,
    expiresAt: session?.expires_at || null,
    secondsRemaining: Number(session?.seconds_remaining || 0),
    durationSeconds: 3600,
    note: 'Data demo akan diganti setelah masa sesi satu jam berakhir.'
  });
});

app.get('/api/cases', async (req, res) => {
  const { role, id } = roleQuery(req);
  let profile = null;
  if (role !== 'public') {
    profile = await getProfile(id, role);
    if (!profile) return res.status(403).json({ error: 'Profil demo tidak valid.' });
  }
  const rows = await scopedCases(profile);
  res.json(rows.map(row => ({ ...mapCase(row), owner_profile_id: row.owner_profile_id || null, owner_name: row.owner_name || null })));
});

app.get('/api/cases/:caseId', async (req, res) => {
  const row = await loadCase(text(req.params.caseId, 48));
  if (!row || new Date(`${String(row.expires_at).replace(' ', 'T')}Z`) <= new Date()) {
    return res.status(404).json({ error: 'Pengajuan tidak ditemukan atau masa demo telah berakhir.' });
  }
  const { role, id } = roleQuery(req);
  let profile = null;
  if (role !== 'public') {
    profile = await getProfile(id, role);
    if (!profile) return res.status(403).json({ error: 'Profil demo tidak valid.' });
  }
  const restrictedOwner = profile?.role === 'citizen' && row.owner_profile_id === profile.id;
  const authorizedInternal = profile && ['village', 'district', 'opd', 'official', 'central', 'admin', 'auditor'].includes(profile.role)
    && canAccessFullCase(profile, row);
  if (!publicDetailAllowed(row) && !restrictedOwner && !authorizedInternal) {
    return res.status(404).json({ error: 'Pengajuan tidak ditemukan.' });
  }
  // Masyarakat hanya mendapat detail penuh untuk pengajuannya sendiri; kesamaan domisili tidak membuka catatan internal warga lain.
  const local = profile?.role === 'citizen' ? restrictedOwner : profile ? canAccessFullCase(profile, row) : false;
  if (profile && !['citizen', 'admin', 'auditor', 'central'].includes(profile.role) && !areaMatches(profile, row)) {
    return res.status(404).json({ error: 'Pengajuan berada di luar wilayah kewenangan profil demo.' });
  }
  const approved = row.decision_outcome === 'Diterima';
  const full = local || ['admin', 'auditor', 'central', 'opd', 'official', 'district', 'village'].includes(profile?.role || '');
  const events = await query(
    `SELECT actor, role, institution, action, before_status, after_status, note,
            DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at
     FROM case_events WHERE case_id = ? AND expires_at > UTC_TIMESTAMP(3)
       ${full ? '' : 'AND is_public = 1'}
     ORDER BY created_at ASC`, [row.case_id]
  );
  const decisions = full || local
    ? await query(
      `SELECT outcome, reason, consideration, official,
              DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at
       FROM case_decisions WHERE case_id = ? LIMIT 1`, [row.case_id]
    )
    : [];
  const hasFeedbackRows = profile?.role === 'citizen' && row.owner_profile_id === profile.id
    ? await query('SELECT feedback_id FROM case_feedback WHERE case_id = ? LIMIT 1', [row.case_id])
    : [];
  const feedback = profile?.role === 'admin'
    ? (await query('SELECT * FROM case_feedback WHERE case_id = ? LIMIT 1', [row.case_id]))[0] || null
    : null;
  const detailScope = local || full ? 'local' : approved ? 'approved' : 'public';
  const caseData = mapCase(row);
  if (profile?.role === 'citizen' && row.owner_profile_id !== profile.id) {
    caseData.owner_name = null;
    caseData.owner_profile_id = null;
  }
  if (!full && !local) {
    caseData.description = row.public_summary || row.title;
    caseData.owner_name = null;
    caseData.owner_profile_id = null;
    caseData.location = null;
    caseData.responsible_institution = approved ? row.responsible_institution : null;
    caseData.progress = approved ? Number(row.progress || 0) : 0;
    if (!approved) {
      caseData.process_status = null;
      caseData.implementation_status = null;
    }
  }
  res.json({
    ...caseData,
    detail_scope: detailScope,
    events,
    decision: decisions[0] || null,
    feedback,
    has_feedback: hasFeedbackRows.length > 0
  });
});

app.get('/api/stats', async (_req, res) => {
  const rows = await query(
    `SELECT process_status, decision_outcome, implementation_status, COUNT(*) AS n
     FROM cases WHERE visibility = 'public' AND expires_at > UTC_TIMESTAMP(3)
     GROUP BY process_status, decision_outcome, implementation_status`
  );
  const total = rows.reduce((sum, row) => sum + Number(row.n), 0);
  const count = predicate => rows.filter(predicate).reduce((sum, row) => sum + Number(row.n), 0);
  res.json({
    total,
    inProgress: count(row => row.process_status !== 'Selesai'),
    accepted: count(row => row.decision_outcome === 'Diterima'),
    rejected: count(row => row.decision_outcome === 'Ditolak'),
    completed: count(row => row.implementation_status === 'Selesai'),
    pending: count(row => ['Diajukan', 'Terverifikasi Desa', 'Diteruskan ke Kecamatan', 'Terverifikasi Kecamatan'].includes(row.process_status))
  });
});

app.post('/api/cases', memoryUpload.single('attachment'), async (req, res) => {
  const profile = await actorFrom(req.body, 'citizen');
  const title = text(req.body.title, 200);
  const description = text(req.body.description, 5000);
  const type = text(req.body.type, 50) || 'Aspirasi';
  const category = text(req.body.category, 100) || 'Umum';
  const publicSummary = text(req.body.publicSummary, 500) || null;
  const submissionLevel = text(req.body.submissionLevel, 30);
  const validLevels = ['village', 'district', 'regency', 'province'];
  if (!title || !description || !validLevels.includes(submissionLevel)) {
    return res.status(400).json({ error: 'Judul, uraian, dan tingkat pengajuan wajib diisi.' });
  }
  const areaField = { village: 'village', district: 'district', regency: 'regency', province: 'province' }[submissionLevel];
  const submissionArea = profile[areaField];
  if (!submissionArea) return res.status(400).json({ error: 'Tingkat wilayah tidak tersedia pada profil masyarakat.' });
  const visibility = ['restricted', 'terbatas'].includes(String(req.body.visibility).toLowerCase()) ? 'restricted' : 'public';
  const initialStatus = initialCaseStatus(submissionLevel);
  if (!initialStatus) return res.status(400).json({ error: 'Tingkat tujuan belum didukung oleh alur pengajuan.' });
  try {
    const caseId = await withTransaction(async connection => {
      const newId = await createCaseId(connection);
      const initialOrganizationId = ['regency', 'province'].includes(submissionLevel)
        ? await organizationId(connection, opdInstitutionForCase(category, profile.province, profile.regency, submissionLevel))
        : null;
      await connection.execute(
        `INSERT INTO cases
         (case_id, title, type, category, description, province, regency, district, village, location,
          visibility, process_status, decision_outcome, implementation_status, responsible_organization_id,
          owner_name, owner_profile_id, public_summary, progress, submission_level, submission_area, created_at, expires_at)
         SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Belum ada', 'Belum direncanakan', ?, ?, ?, ?, 0, ?, ?, UTC_TIMESTAMP(3), expires_at
         FROM demo_session WHERE session_key = 1`,
        [newId, title, type, category, description, profile.province, profile.regency, profile.district, profile.village,
          text(req.body.location, 255) || null, visibility, initialStatus, initialOrganizationId, profile.name, profile.id,
          publicSummary, submissionLevel, submissionArea]
      );
      await appendEvent(connection, newId, profile, 'Pengajuan dibuat oleh masyarakat', null, initialStatus,
        `Pengajuan diterima melalui tingkat ${submissionLevel}.`, true);
      if (req.file) await storeAttachment(connection, req.file, { caseId: newId, classification: 'internal' });
      return newId;
    });
    res.status(201).json({ ok: true, caseId });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

app.post('/api/cases/:caseId/verify', async (req, res) => {
  const role = text(req.body.role, 30);
  if (!['village', 'district'].includes(role)) return res.status(403).json({ error: 'Hanya desa atau kecamatan yang dapat memverifikasi.' });
  const profile = await actorFrom(req.body, role);
  const note = text(req.body.note, 2000);
  if (!note) return res.status(400).json({ error: 'Catatan hasil verifikasi wajib diisi.' });
  try {
    const result = await withTransaction(async connection => {
      const row = await loadCase(req.params.caseId, connection, true);
      if (!row) fail(404, 'Pengajuan tidak ditemukan.');
      if (!areaMatches(profile, row)) fail(403, 'Pengajuan berada di luar wilayah kewenangan.');
      const next = expectedVerification(profile, row);
      if (!next) fail(409, `Verifikasi ${role === 'village' ? 'desa' : 'kecamatan'} tidak sesuai dengan tahap saat ini (${row.process_status}).`);
      await connection.execute('UPDATE cases SET process_status = ? WHERE case_id = ?', [next, row.case_id]);
      await appendEvent(connection, row.case_id, profile, `Verifikasi ${role === 'village' ? 'desa' : 'kecamatan'}`, row.process_status, next, note, true);
      return next;
    });
    res.json({ ok: true, status: result });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

app.post('/api/cases/:caseId/route', async (req, res) => {
  const role = text(req.body.role, 30);
  if (!['village', 'district'].includes(role)) return res.status(403).json({ error: 'Hanya desa atau kecamatan yang dapat meneruskan pengajuan.' });
  const profile = await actorFrom(req.body, role);
  const note = text(req.body.note, 2000);
  const submittedTarget = text(req.body.target, 191);
  if (!note) return res.status(400).json({ error: 'Catatan penerusan wajib diisi.' });
  try {
    const result = await withTransaction(async connection => {
      const row = await loadCase(req.params.caseId, connection, true);
      if (!row) fail(404, 'Pengajuan tidak ditemukan.');
      if (!areaMatches(profile, row)) fail(403, 'Pengajuan berada di luar wilayah kewenangan.');
      const transition = expectedRoute(profile, row);
      if (!transition) fail(409, `Pengajuan belum dapat diteruskan pada tahap ${row.process_status}.`);
      const target = profile.role === 'village'
        ? profile.district
        : opdInstitutionForCase(row.category, row.province, row.regency, 'regency');
      if (!target) fail(400, 'Wilayah atau instansi tujuan belum dapat ditentukan dari data pengajuan.');
      if (submittedTarget && submittedTarget !== target) {
        fail(400, `Tujuan penerusan ditentukan otomatis menjadi ${target} sesuai kategori dan wilayah pengajuan.`);
      }
      const orgId = profile.role === 'district' ? await organizationId(connection, target) : null;
      await connection.execute(
        'UPDATE cases SET process_status = ?, responsible_organization_id = COALESCE(?, responsible_organization_id) WHERE case_id = ?',
        [transition.status, orgId, row.case_id]
      );
      await appendEvent(connection, row.case_id, profile, `Pengajuan diteruskan ke ${transition.destinationLevel}`, row.process_status,
        transition.status, `Tujuan: ${target}. ${note}`.trim(), true);
      return transition.status;
    });
    res.json({ ok: true, status: result });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

app.post('/api/cases/:caseId/progress', memoryUpload.single('evidence'), async (req, res) => {
  const profile = await actorFrom(req.body, 'opd');
  const note = text(req.body.note, 2500);
  if (!note) return res.status(400).json({ error: 'Catatan penanganan atau realisasi wajib diisi.' });
  try {
    const result = await withTransaction(async connection => {
      const row = await loadCase(req.params.caseId, connection, true);
      if (!row) fail(404, 'Pengajuan tidak ditemukan.');
      if (!areaMatches(profile, row)) fail(403, 'Pengajuan berada di luar wilayah OPD demo.');
      const action = text(req.body.action, 20);
      if (row.decision_outcome === 'Belum ada') {
        if (!['review', 'submit'].includes(action)) fail(400, 'Aksi kajian OPD tidak valid.');
        if (!['Diteruskan ke OPD', 'Dalam Penanganan'].includes(row.process_status)) {
          fail(409, 'OPD hanya dapat melakukan kajian setelah pengajuan diteruskan ke OPD.');
        }
        if (req.file) fail(400, 'Bukti realisasi baru dapat dilampirkan setelah keputusan diterima.');
        const next = technicalReviewTransition(row.process_status, row.decision_outcome, action);
        if (!next) fail(409, 'Tahap kajian teknis tidak lagi dapat diperbarui.');
        await connection.execute('UPDATE cases SET process_status = ? WHERE case_id = ?', [next, row.case_id]);
        await appendEvent(connection, row.case_id, profile,
          action === 'submit' ? 'Hasil kajian diteruskan untuk keputusan' : 'Kajian teknis diperbarui',
          row.process_status, next, note, true);
        return { status: next, progress: Number(row.progress || 0) };
      }
      if (row.decision_outcome !== 'Diterima') fail(409, 'Realisasi hanya dapat dicatat untuk pengajuan dengan keputusan diterima.');
      if (!['Dalam Perencanaan', 'Dalam Pelaksanaan'].includes(row.process_status)) {
        fail(409, 'Tahap realisasi sudah ditutup atau belum dapat diperbarui.');
      }
      const progress = Number(req.body.progress);
      if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
        fail(400, 'Progres harus berupa bilangan bulat antara 0 sampai 100.');
      }
      const implementation = implementationTransition(row.process_status, row.decision_outcome, Number(row.progress || 0), progress);
      if (!implementation) fail(409, 'Progres harus valid, tidak boleh mundur, dan hanya dapat dicatat setelah keputusan diterima.');
      const nextStatus = implementation.status;
      const implementationStatus = implementation.implementationStatus;
      await connection.execute(
        'UPDATE cases SET process_status = ?, implementation_status = ?, progress = ? WHERE case_id = ?',
        [nextStatus, implementationStatus, progress, row.case_id]
      );
      if (req.file) await storeAttachment(connection, req.file, { caseId: row.case_id, classification: 'public-evidence' });
      await appendEvent(connection, row.case_id, profile, 'Pembaruan realisasi program', row.process_status, nextStatus,
        `${progress}% — ${note}${req.file ? ' Bukti pelaksanaan dilampirkan.' : ''}`, true);
      return { status: nextStatus, progress };
    });
    res.json({ ok: true, ...result });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

app.post('/api/cases/:caseId/decision', async (req, res) => {
  const profile = await actorFrom(req.body, 'official');
  const outcome = text(req.body.outcome, 20);
  const reason = text(req.body.reason, 4000);
  const consideration = text(req.body.consideration, 4000);
  if (!['Diterima', 'Ditolak'].includes(outcome) || !reason || !consideration) {
    return res.status(400).json({ error: 'Hasil, alasan, dan dasar pertimbangan keputusan wajib diisi.' });
  }
  try {
    const result = await withTransaction(async connection => {
      const row = await loadCase(req.params.caseId, connection, true);
      if (!row) fail(404, 'Pengajuan tidak ditemukan.');
      if (!areaMatches(profile, row)) fail(403, 'Pengajuan berada di luar wilayah pejabat demo.');
      const transition = decisionTransition(row.process_status, row.decision_outcome, outcome);
      if (!transition) fail(409, 'Keputusan hanya dapat diberikan satu kali setelah kajian OPD selesai.');
      const nextStatus = transition.status;
      const implementation = transition.implementationStatus;
      await connection.execute(
        `INSERT INTO case_decisions (case_id, outcome, reason, consideration, official, created_at, expires_at)
         SELECT ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), expires_at FROM demo_session WHERE session_key = 1`,
        [row.case_id, outcome, reason, consideration, profile.name]
      );
      await connection.execute(
        'UPDATE cases SET decision_outcome = ?, process_status = ?, implementation_status = ? WHERE case_id = ?',
        [outcome, nextStatus, implementation, row.case_id]
      );
      await appendEvent(connection, row.case_id, profile, `Keputusan ${outcome.toLowerCase()} diberikan`,
        row.process_status, nextStatus, `${reason} Dasar pertimbangan: ${consideration}`, true);
      return { status: nextStatus, outcome };
    });
    res.json({ ok: true, ...result });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Keputusan untuk pengajuan ini sudah tercatat.' });
    throw error;
  }
});

app.post('/api/cases/:caseId/feedback', async (req, res) => {
  const profile = await actorFrom(req.body, 'citizen');
  const keys = ['responsiveness', 'transparency', 'timeliness', 'resultScore'];
  const ratings = Object.fromEntries(keys.map(key => [key, Number(req.body[key])]));
  if (keys.some(key => !Number.isInteger(ratings[key]) || ratings[key] < 1 || ratings[key] > 5)) {
    return res.status(400).json({ error: 'Semua penilaian harus berupa angka bulat 1–5.' });
  }
  try {
    await withTransaction(async connection => {
      const row = await loadCase(req.params.caseId, connection, true);
      if (!row) fail(404, 'Pengajuan tidak ditemukan.');
      if (row.owner_profile_id !== profile.id) fail(403, 'Evaluasi hanya dapat diberikan oleh pemilik pengajuan.');
      if (row.process_status !== 'Selesai') fail(409, 'Evaluasi hanya dibuka setelah proses berakhir.');
      await connection.execute(
        `INSERT INTO case_feedback
         (case_id, responsiveness, transparency, timeliness, result_score, comment, created_at, expires_at)
         SELECT ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), expires_at FROM demo_session WHERE session_key = 1`,
        [row.case_id, ratings.responsiveness, ratings.transparency, ratings.timeliness, ratings.resultScore, text(req.body.comment, 1000)]
      );
      await appendEvent(connection, row.case_id, profile, 'Evaluasi masyarakat dikirim', null, null,
        'Penilaian pengalaman penanganan direkam.', false);
    });
    res.status(201).json({ ok: true });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Evaluasi untuk pengajuan ini sudah pernah dikirim.' });
    throw error;
  }
});

app.get('/api/audit', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = await getProfile(id, role);
  if (!profile || !['auditor', 'admin'].includes(profile.role)) {
    return res.status(403).json({ error: 'Audit trail hanya tersedia bagi profil Auditor atau Administrator Demo.' });
  }
  const rows = await query(
    `SELECT e.event_id, e.case_id, c.title, e.actor, e.role, e.institution, e.action,
            e.before_status, e.after_status, e.note,
            DATE_FORMAT(e.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at
     FROM case_events e JOIN cases c ON c.case_id = e.case_id
     WHERE e.expires_at > UTC_TIMESTAMP(3)
     ORDER BY e.created_at DESC LIMIT 1000`
  );
  res.json(rows);
});

app.post('/api/documents', memoryUpload.single('file'), async (req, res) => {
  // Role authoritative comes from the stored demo profile, not a client-supplied role field.
  const profile = await getProfile(req.body?.profileId);
  if (!canRegisterDocument(profile)) {
    return res.status(403).json({ error: 'Profil ini tidak dapat mendaftarkan dokumen antarinstansi.' });
  }
  const title = text(req.body.title, 200);
  // Instansi sumber berasal dari profil server, bukan field klien yang dapat dipalsukan.
  const source = profile.institution || profile.name;
  const target = text(req.body.targetInstitution, 191);
  const letterNumber = text(req.body.letterNumber, 100);
  const letterDate = text(req.body.letterDate, 10);
  const description = text(req.body.description, 3000);
  const caseId = text(req.body.caseId, 48) || null;
  const parsedLetterDate = /^\d{4}-\d{2}-\d{2}$/.test(letterDate) ? new Date(`${letterDate}T00:00:00.000Z`) : null;
  const validLetterDate = parsedLetterDate && !Number.isNaN(parsedLetterDate.getTime()) && parsedLetterDate.toISOString().slice(0, 10) === letterDate;
  if (!title || !target || !letterNumber || !validLetterDate) {
    return res.status(400).json({ error: 'Judul, tujuan, nomor surat, dan tanggal surat wajib diisi.' });
  }
  try {
    const documentId = await withTransaction(async connection => {
      if (caseId) {
        const relatedCase = await loadCase(caseId, connection, true);
        if (!relatedCase) fail(404, 'Kasus terkait tidak ditemukan.');
        if (!canAccessFullCase(profile, relatedCase)) {
          fail(403, 'Dokumen tidak dapat dikaitkan: pengajuan yang dipilih berada di luar kewenangan wilayah atau instansi profil ini. Kosongkan kolom ID kasus untuk mendaftarkan dokumen secara mandiri, atau pilih pengajuan yang menjadi kewenangan instansi Anda.');
        }
      }
      const year = new Date().getUTCFullYear();
      const sequence = await nextSequence(connection, `doc_${year}`);
      const id = `SITAP-DOC-${year}-${String(sequence).padStart(6, '0')}`;
      const token = crypto.randomBytes(32).toString('hex');
      const status = /pusat|kementerian/i.test(target) ? 'Menunggu Persetujuan Pusat' : 'Terdaftar';
      await connection.execute(
        `INSERT INTO documents
         (document_id, case_id, title, source_institution, target_institution, letter_number,
          letter_date, description, status, verification_token, created_at, expires_at)
         SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), expires_at
         FROM demo_session WHERE session_key = 1`,
        [id, caseId, title, source, target, letterNumber, letterDate, description, status, token]
      );
      if (req.file) await storeAttachment(connection, req.file, { documentId: id, classification: 'internal' });
      if (caseId) {
        await appendEvent(connection, caseId, profile, 'Dokumen antarinstansi didaftarkan', null, status,
          `Dokumen ${id} ditujukan ke ${target}.`, false);
      }
      return id;
    });
    const doc = (await query('SELECT verification_token FROM documents WHERE document_id = ? AND expires_at > UTC_TIMESTAMP(3)', [documentId]))[0];
    if (!doc) return res.status(409).json({ error: 'Sesi demo berakhir saat dokumen diproses. Ulangi pada sesi baru.' });
    res.status(201).json({ ok: true, documentId, token: doc.verification_token });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

app.get('/api/documents', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = await getProfile(id, role);
  if (!profile || !['village', 'district', 'opd', 'official', 'central', 'auditor', 'admin'].includes(profile.role)) {
    return res.status(403).json({ error: 'Daftar dokumen hanya tersedia bagi profil internal.' });
  }
  const rows = await query(
    `SELECT document_id, case_id, title, source_institution, target_institution, letter_number,
            DATE_FORMAT(letter_date, '%Y-%m-%d') AS letter_date, status, reviewed_by, review_note,
            DATE_FORMAT(reviewed_at, '%Y-%m-%dT%H:%i:%s.000Z') AS reviewed_at,
            DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at
     FROM documents WHERE expires_at > UTC_TIMESTAMP(3) ORDER BY created_at DESC`
  );
  res.json(rows.filter(doc => canAccessDocument(profile, doc)));
});

app.post('/api/documents/:documentId/review', async (req, res) => {
  const profile = await actorFrom(req.body, 'central');
  const decision = text(req.body.decision, 10);
  const note = text(req.body.note, 2000);
  if (!['approve', 'reject'].includes(decision) || !note) {
    return res.status(400).json({ error: 'Keputusan dan catatan pemeriksaan wajib diisi.' });
  }
  try {
    const status = await withTransaction(async connection => {
      const [rows] = await connection.execute('SELECT * FROM documents WHERE document_id = ? AND expires_at > UTC_TIMESTAMP(3) FOR UPDATE', [req.params.documentId]);
      const doc = rows[0];
      if (!doc) fail(404, 'Dokumen tidak ditemukan.');
      if (!/pusat|kementerian/i.test(doc.target_institution)) fail(409, 'Dokumen ini tidak ditujukan ke Pemerintah Pusat.');
      if (!['Menunggu Persetujuan Pusat', 'Perlu Perbaikan'].includes(doc.status)) fail(409, 'Dokumen ini sudah diperiksa dan tidak dapat diputuskan ulang.');
      const next = decision === 'approve' ? 'Disetujui Pusat' : 'Perlu Perbaikan';
      await connection.execute(
        `UPDATE documents SET status = ?, reviewed_by = ?, review_note = ?, reviewed_at = UTC_TIMESTAMP(3)
         WHERE document_id = ?`, [next, profile.name, note, doc.document_id]
      );
      if (doc.case_id) {
        await appendEvent(connection, doc.case_id, profile,
          decision === 'approve' ? 'Dokumen disetujui Pemerintah Pusat' : 'Dokumen dikembalikan untuk perbaikan',
          doc.status, next, note, false);
      }
      return next;
    });
    res.json({ ok: true, status });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    throw error;
  }
});

async function loadDocument(documentId) {
  const rows = await query('SELECT * FROM documents WHERE document_id = ? AND expires_at > UTC_TIMESTAMP(3) LIMIT 1', [documentId]);
  return rows[0] || null;
}

function verifyUrl(req, token) {
  const base = (process.env.PUBLIC_APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  return `${base}/#/verify/${encodeURIComponent(token)}`;
}

app.get('/api/documents/:documentId', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = await getProfile(id, role);
  if (!profile || ['citizen', 'public'].includes(profile.role)) return res.status(403).json({ error: 'Akses dokumen tidak diizinkan.' });
  const doc = await loadDocument(req.params.documentId);
  if (!doc || !canAccessDocument(profile, doc)) return res.status(404).json({ error: 'Dokumen tidak ditemukan atau di luar kewenangan profil.' });
  const url = verifyUrl(req, doc.verification_token);
  const qrDataUrl = await QRCode.toDataURL(url, { width: 360, margin: 2, color: { dark: '#0f2747', light: '#ffffff' } });
  res.json({ ...doc, created_at: iso(doc.created_at), reviewed_at: iso(doc.reviewed_at), verifyUrl: url, qrDataUrl });
});

app.get('/api/documents/:documentId/qr.png', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = await getProfile(id, role);
  if (!profile || ['citizen', 'public'].includes(profile.role)) return res.status(403).json({ error: 'Akses QR hanya tersedia bagi profil internal demo.' });
  const doc = await loadDocument(req.params.documentId);
  if (!doc || !canAccessDocument(profile, doc)) return res.status(404).json({ error: 'Dokumen tidak ditemukan atau di luar kewenangan profil.' });
  const url = verifyUrl(req, doc.verification_token);
  res.type('png').send(await QRCode.toBuffer(url, { width: 800, margin: 2 }));
});

app.get('/api/documents/:documentId/cover-sheet', async (req, res, next) => {
  try {
    const { role, id } = roleQuery(req);
    const profile = await getProfile(id, role);
    if (!profile || ['citizen', 'public'].includes(profile.role)) return res.status(403).json({ error: 'Akses lembar kendali hanya tersedia bagi profil internal demo.' });
    const docRow = await loadDocument(req.params.documentId);
    if (!docRow || !canAccessDocument(profile, docRow)) return res.status(404).json({ error: 'Dokumen tidak ditemukan atau di luar kewenangan profil.' });
    const doc = new PDFDocument({ margin: 54, size: 'A4' });
    const filename = `${docRow.document_id}-lembar-kendali.pdf`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.type('pdf');
    doc.pipe(res);
    doc.fillColor('#0f2747').fontSize(22).text('LEMBAR KENDALI SITAP');
    doc.fillColor('#56657a').fontSize(10).text('SIMULASI • DATA FIKTIF • BUKAN PENGESAHAN RESMI');
    doc.moveDown();
    const fields = [
      ['ID Dokumen', docRow.document_id], ['Judul', docRow.title],
      ['Instansi Pengaju', docRow.source_institution], ['Instansi Tujuan', docRow.target_institution],
      ['Nomor Surat', docRow.letter_number], ['Tanggal Surat', String(docRow.letter_date)], ['Status', docRow.status]
    ];
    doc.fillColor('#111827').fontSize(11);
    for (const [label, value] of fields) {
      doc.font('Helvetica-Bold').text(label);
      doc.font('Helvetica').text(String(value || '—'));
      doc.moveDown(0.5);
    }
    const url = verifyUrl(req, docRow.verification_token);
    const qr = await QRCode.toBuffer(url, { width: 220, margin: 1 });
    doc.image(qr, 360, 145, { width: 150 });
    doc.fontSize(8).fillColor('#56657a').text('Pindai untuk verifikasi metadata dokumen', 332, 300, { width: 210, align: 'center' });
    doc.end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/documents/:documentId/file', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = await getProfile(id, role);
  if (!profile || ['citizen', 'public'].includes(profile.role)) return res.status(403).json({ error: 'Akses lampiran tidak diizinkan.' });
  const doc = await loadDocument(req.params.documentId);
  if (!doc || !canAccessDocument(profile, doc)) return res.status(404).json({ error: 'Lampiran tidak ditemukan.' });
  const rows = await query(
    `SELECT a.* FROM attachments a
     WHERE a.document_id = ? AND a.expires_at > UTC_TIMESTAMP(3)
     ORDER BY a.attachment_id DESC LIMIT 1`, [req.params.documentId]
  );
  const file = rows[0];
  if (!file) return res.status(404).json({ error: 'Lampiran tidak ditemukan.' });
  res.type(file.mime_type).set('Content-Length', String(file.size_bytes));
  res.set('Content-Disposition', `attachment; filename="${safeFilename(file.original_filename)}"`);
  res.send(file.file_content);
});

app.get('/api/cases/:caseId/attachment', async (req, res) => {
  const { role, id } = roleQuery(req);
  const profile = role === 'public' ? null : await getProfile(id, role);
  if (role !== 'public' && !profile) return res.status(403).json({ error: 'Profil tidak valid.' });
  const row = await loadCase(req.params.caseId);
  if (!row || (!canAccessFullCase(profile, row) && row.visibility !== 'public')) return res.status(404).json({ error: 'Lampiran tidak ditemukan.' });
  const fileRows = await query(
    `SELECT * FROM attachments WHERE case_id = ? AND expires_at > UTC_TIMESTAMP(3)
     ORDER BY attachment_id DESC LIMIT 1`, [row.case_id]
  );
  const file = fileRows[0];
  if (!file) return res.status(404).json({ error: 'Lampiran tidak ditemukan.' });
  if (file.classification !== 'public-evidence' && !canAccessFullCase(profile, row)) {
    return res.status(404).json({ error: 'Lampiran tidak ditemukan.' });
  }
  res.type(file.mime_type).set('Content-Length', String(file.size_bytes));
  res.set('Content-Disposition', `attachment; filename="${safeFilename(file.original_filename)}"`);
  res.send(file.file_content);
});

app.get('/api/verify/:token', async (req, res) => {
  const token = text(req.params.token, 64);
  if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).json({ error: 'Token verifikasi tidak valid.' });
  const rows = await query(
    `SELECT document_id, title, source_institution, target_institution, letter_number,
            DATE_FORMAT(letter_date, '%Y-%m-%d') AS letter_date, status,
            DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at
     FROM documents WHERE verification_token = ? AND expires_at > UTC_TIMESTAMP(3) LIMIT 1`, [token]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Token verifikasi tidak valid atau telah kedaluwarsa.' });
  res.json(rows[0]);
});

app.post('/api/reset', async (req, res) => {
  const profile = await actorFrom(req.body, 'admin');
  if (profile.id !== 'admin-demo') return res.status(403).json({ error: 'Reset hanya tersedia untuk Administrator Demo.' });
  await resetDemoSession();
  res.json({ ok: true, message: 'Sesi demo baru dibuat dan akan berlaku selama satu jam.' });
});

app.get('/api/maintenance/cleanup', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return res.status(503).json({ error: 'CRON_SECRET belum dikonfigurasi.' });
  if (req.get('authorization') !== `Bearer ${secret}`) return res.status(401).json({ error: 'Unauthorized.' });
  const deleted = await cleanupExpiredDemoData();
  res.json({ ok: true, deletedRows: deleted });
});
app.get('/', (_req, res) => {
  res.redirect(302, '/index.html');
});
// Local development only. Vercel serves public/** as static CDN assets and ignores express.static.
if (!process.env.VERCEL) {
  app.use(express.static(PUBLIC_DIR, { extensions: ['html'], maxAge: '1h' }));
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
}

app.use((error, _req, res, _next) => {
  const status = Number(error.status || (error instanceof multer.MulterError ? (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400) : 500));
  if (status >= 500) {
    // Avoid exposing SQL, credentials, stack traces, or internal connection strings.
    console.error('[SITAP API]', error.code || error.name || 'ERROR', error.message);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server. Periksa konfigurasi database dan log deployment.' });
  }
  return res.status(status).json({ error: error.message || 'Permintaan tidak valid.' });
});

export default app;
