import { getPool, query, withTransaction } from '../db.js';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const organizations = [
  ['SITAP Demo', 'platform', null, null, null, null],
  ['Kantor Desa Sukamaju', 'desa', 'Jawa Tengah', 'Kabupaten Arunika', 'Kecamatan Cendana', 'Desa Sukamaju'],
  ['Kecamatan Cendana', 'kecamatan', 'Jawa Tengah', 'Kabupaten Arunika', 'Kecamatan Cendana', null],
  ['Dinas Pekerjaan Umum Kabupaten Arunika', 'opd', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['Pemerintah Kabupaten Arunika', 'kabupaten', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['Pemerintah Pusat - Kementerian SITAP Demo', 'pusat', null, null, null, null],
  ['Inspektorat Demo', 'auditor', null, null, null, null],
  ['Dinas Perhubungan Kabupaten Arunika', 'opd', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['Dinas Kesehatan Kota Puspa', 'opd', 'Jawa Barat', 'Kota Puspa', null, null],
  ['Dinas Pendidikan Kabupaten Sembada', 'opd', 'DI Yogyakarta', 'Kabupaten Sembada', null, null],
  ['Dinas Pekerjaan Umum Kabupaten Kencana', 'opd', 'Jawa Timur', 'Kabupaten Kencana', null, null],
  ['Dinas Pekerjaan Umum Kota Semarang', 'opd', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['Dinas Kesehatan Kabupaten Arunika', 'opd', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['Kementerian Pendidikan Demo', 'kementerian', null, null, null, null],
  ['Pemerintah Provinsi Jawa Tengah', 'provinsi', 'Jawa Tengah', null, null, null],
  ['Dinas Pekerjaan Umum Provinsi Jawa Tengah', 'opd', 'Jawa Tengah', null, null, null],
  ['Dinas Perhubungan Provinsi Jawa Tengah', 'opd', 'Jawa Tengah', null, null, null],
  ['Dinas Kesehatan Provinsi Jawa Tengah', 'opd', 'Jawa Tengah', null, null, null],
  ['Dinas Pendidikan Provinsi Jawa Tengah', 'opd', 'Jawa Tengah', null, null, null],
  ['Kelurahan Tembalang', 'desa', 'Jawa Tengah', 'Kota Semarang', 'Kecamatan Tembalang', 'Kelurahan Tembalang'],
  ['Kecamatan Tembalang', 'kecamatan', 'Jawa Tengah', 'Kota Semarang', 'Kecamatan Tembalang', null],
  ['Dinas Perhubungan Kota Semarang', 'opd', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['Dinas Kesehatan Kota Semarang', 'opd', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['Dinas Pendidikan Kota Semarang', 'opd', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['Dinas Pendidikan Kabupaten Arunika', 'opd', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['Pemerintah Kota Semarang', 'kota', 'Jawa Tengah', 'Kota Semarang', null, null]
];

const profiles = [
  ['citizen-ahmad', 'Ahmad Pratama', 'citizen', null, 'Jawa Tengah', 'Kota Semarang', 'Kecamatan Tembalang', 'Kelurahan Tembalang'],
  ['citizen-andi', 'Andi Pratama', 'citizen', null, 'Jawa Tengah', 'Kabupaten Arunika', 'Kecamatan Cendana', 'Desa Sukamaju'],
  ['village-nadia', 'Nadia Permata', 'village', 'Kantor Desa Sukamaju', 'Jawa Tengah', 'Kabupaten Arunika', 'Kecamatan Cendana', 'Desa Sukamaju'],
  ['district-arief', 'Arief Mahendra', 'district', 'Kecamatan Cendana', 'Jawa Tengah', 'Kabupaten Arunika', 'Kecamatan Cendana', null],
  ['opd-dian', 'Dian Anggraini', 'opd', 'Dinas Pekerjaan Umum Kabupaten Arunika', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['official-lestari', 'Ir. Lestari Wibowo', 'official', 'Pemerintah Kabupaten Arunika', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['central-demo', 'Pusat SITAP Demo', 'central', 'Pemerintah Pusat - Kementerian SITAP Demo', null, null, null, null],
  ['auditor-bima', 'Bima Wirawan', 'auditor', 'Inspektorat Demo', null, null, null, null],
  ['admin-demo', 'Admin Demo', 'admin', 'SITAP Demo', null, null, null, null],
  ['opd-dishub-arunika', 'Rizky Maulana — OPD Perhubungan', 'opd', 'Dinas Perhubungan Kabupaten Arunika', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['opd-dinkes-arunika', 'Maya Salsabila — OPD Kesehatan', 'opd', 'Dinas Kesehatan Kabupaten Arunika', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['opd-dinkes-puspa', 'Budi Santoso — OPD Kesehatan Kota Puspa', 'opd', 'Dinas Kesehatan Kota Puspa', 'Jawa Barat', 'Kota Puspa', null, null],
  ['opd-pendidikan-sembada', 'Rina Kurnia — OPD Pendidikan', 'opd', 'Dinas Pendidikan Kabupaten Sembada', 'DI Yogyakarta', 'Kabupaten Sembada', null, null],
  ['opd-pu-kencana', 'Fajar Nugroho — OPD Pekerjaan Umum', 'opd', 'Dinas Pekerjaan Umum Kabupaten Kencana', 'Jawa Timur', 'Kabupaten Kencana', null, null],
  ['opd-pu-semarang', 'Ahmad Pratama — OPD Pekerjaan Umum Kota Semarang', 'opd', 'Dinas Pekerjaan Umum Kota Semarang', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['opd-prov-pu-jateng', 'Dian Anggraini — OPD PU Provinsi', 'opd', 'Dinas Pekerjaan Umum Provinsi Jawa Tengah', 'Jawa Tengah', null, null, null],
  ['opd-prov-dishub-jateng', 'Rizky Maulana — OPD Perhubungan Provinsi', 'opd', 'Dinas Perhubungan Provinsi Jawa Tengah', 'Jawa Tengah', null, null, null],
  ['opd-prov-dinkes-jateng', 'Maya Salsabila — OPD Kesehatan Provinsi', 'opd', 'Dinas Kesehatan Provinsi Jawa Tengah', 'Jawa Tengah', null, null, null],
  ['opd-prov-pendidikan-jateng', 'Rina Kurnia — OPD Pendidikan Provinsi', 'opd', 'Dinas Pendidikan Provinsi Jawa Tengah', 'Jawa Tengah', null, null, null],
  ['official-prov-jateng', 'Dr. Ratna Wibowo — Pejabat Provinsi', 'official', 'Pemerintah Provinsi Jawa Tengah', 'Jawa Tengah', null, null, null],
  ['village-tembalang', 'Nadia Permata — Kelurahan Tembalang', 'village', 'Kelurahan Tembalang', 'Jawa Tengah', 'Kota Semarang', 'Kecamatan Tembalang', 'Kelurahan Tembalang'],
  ['district-tembalang', 'Arief Mahendra — Kecamatan Tembalang', 'district', 'Kecamatan Tembalang', 'Jawa Tengah', 'Kota Semarang', 'Kecamatan Tembalang', null],
  ['opd-dishub-semarang', 'Rizky Maulana — OPD Perhubungan Kota Semarang', 'opd', 'Dinas Perhubungan Kota Semarang', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['opd-dinkes-semarang', 'Maya Salsabila — OPD Kesehatan Kota Semarang', 'opd', 'Dinas Kesehatan Kota Semarang', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['opd-pendidikan-semarang', 'Rina Kurnia — OPD Pendidikan Kota Semarang', 'opd', 'Dinas Pendidikan Kota Semarang', 'Jawa Tengah', 'Kota Semarang', null, null],
  ['opd-pendidikan-arunika', 'Rina Kurnia — OPD Pendidikan Kabupaten Arunika', 'opd', 'Dinas Pendidikan Kabupaten Arunika', 'Jawa Tengah', 'Kabupaten Arunika', null, null],
  ['official-semarang', 'Dr. Ratna Wibowo — Pejabat Kota Semarang', 'official', 'Pemerintah Kota Semarang', 'Jawa Tengah', 'Kota Semarang', null, null]
];

const cases = [
  {
    id: 'SITAP-ASP', title: 'Pengajuan Perbaikan Jalan Penghubung Desa', type: 'Aspirasi', category: 'Usulan Pembangunan',
    description: 'Jalan penghubung Desa Sukamaju rusak dan menghambat mobilitas warga.', province: 'Jawa Tengah', regency: 'Kabupaten Arunika', district: 'Kecamatan Cendana', village: 'Desa Sukamaju', location: 'Jalan Utama RT 03',
    visibility: 'public', process: 'Diajukan', decision: 'Belum ada', implementation: 'Belum direncanakan', organization: 'Dinas Pekerjaan Umum Kabupaten Arunika', owner: 'Andi Pratama', ownerProfile: 'citizen-andi', progress: 0, publicSummary: 'Warga mengusulkan perbaikan jalan penghubung desa.', submissionLevel: 'village', submissionArea: 'Desa Sukamaju'
  },
  {
    id: 'SITAP-ASP', title: 'Perbaikan lampu penerangan pasar', type: 'Pengaduan', category: 'Infrastruktur',
    description: 'Delapan lampu penerangan di area pasar tidak berfungsi.', province: 'Jawa Tengah', regency: 'Kabupaten Arunika', district: 'Kecamatan Cendana', village: 'Desa Mekarjaya', location: 'Pasar Cendana',
    visibility: 'public', process: 'Diajukan', decision: 'Belum ada', implementation: 'Belum direncanakan', organization: 'Dinas Perhubungan Kabupaten Arunika', owner: 'Sari Wulandari', ownerProfile: null, progress: 0, publicSummary: 'Perbaikan lampu penerangan di area pasar.', submissionLevel: 'district', submissionArea: 'Kecamatan Cendana'
  },
  {
    id: 'SITAP-ASP', title: 'Usulan layanan kesehatan keliling', type: 'Aspirasi', category: 'Kesehatan',
    description: 'Warga membutuhkan jadwal layanan kesehatan keliling bulanan.', province: 'Jawa Barat', regency: 'Kota Puspa', district: 'Kecamatan Melati', village: 'Kelurahan Harapan', location: 'Balai Warga',
    visibility: 'public', process: 'Dalam Penanganan', decision: 'Belum ada', implementation: 'Belum direncanakan', organization: 'Dinas Kesehatan Kota Puspa', owner: 'Budi Santoso', ownerProfile: null, progress: 0, publicSummary: 'Warga mengusulkan layanan kesehatan keliling.', submissionLevel: 'regency', submissionArea: 'Kota Puspa'
  },
  {
    id: 'SITAP-ASP', title: 'Permohonan drainase lingkungan', type: 'Aspirasi', category: 'Usulan Pembangunan',
    description: 'Usulan drainase untuk mengurangi genangan musiman.', province: 'Jawa Tengah', regency: 'Kabupaten Arunika', district: 'Kecamatan Cendana', village: 'Desa Sukamaju', location: 'RW 05',
    visibility: 'public', process: 'Menunggu Keputusan', decision: 'Belum ada', implementation: 'Belum direncanakan', organization: 'Dinas Pekerjaan Umum Kabupaten Arunika', owner: 'Dewi Lestari', ownerProfile: null, progress: 0, publicSummary: 'Usulan drainase untuk mengurangi genangan musiman.', submissionLevel: 'regency', submissionArea: 'Kabupaten Arunika'
  },
  {
    id: 'SITAP-ASP', title: 'Usulan taman baca warga', type: 'Aspirasi', category: 'Pendidikan',
    description: 'Usulan ruang baca dan koleksi awal untuk warga.', province: 'DI Yogyakarta', regency: 'Kabupaten Sembada', district: 'Kecamatan Tirta', village: 'Desa Mulyo', location: 'Balai Desa',
    visibility: 'public', process: 'Dalam Perencanaan', decision: 'Diterima', implementation: 'Dalam perencanaan', organization: 'Dinas Pendidikan Kabupaten Sembada', owner: 'Rina Kurnia', ownerProfile: null, progress: 0, publicSummary: 'Program taman baca warga sedang dalam tahap perencanaan.', submissionLevel: 'regency', submissionArea: 'Kabupaten Sembada'
  },
  {
    id: 'SITAP-ASP', title: 'Permintaan pembangunan jembatan baru', type: 'Aspirasi', category: 'Usulan Pembangunan',
    description: 'Permintaan jembatan baru belum disertai kajian teknis pendukung.', province: 'Jawa Timur', regency: 'Kabupaten Kencana', district: 'Kecamatan Wana', village: 'Desa Sumber', location: 'Sungai Wana',
    visibility: 'public', process: 'Selesai', decision: 'Ditolak', implementation: 'Tidak dapat direalisasikan', organization: 'Dinas Pekerjaan Umum Kabupaten Kencana', owner: 'Fajar Nugroho', ownerProfile: null, progress: 0, publicSummary: 'Usulan pembangunan jembatan telah ditinjau dan tidak dilanjutkan.', submissionLevel: 'regency', submissionArea: 'Kabupaten Kencana'
  },
  {
    id: 'SITAP-ASP', title: 'Rehabilitasi posyandu Mawar', type: 'Aspirasi', category: 'Kesehatan',
    description: 'Bangunan posyandu telah direhabilitasi melalui program daerah.', province: 'Jawa Tengah', regency: 'Kabupaten Arunika', district: 'Kecamatan Cendana', village: 'Desa Mekarjaya', location: 'Posyandu Mawar',
    visibility: 'public', process: 'Selesai', decision: 'Diterima', implementation: 'Selesai', organization: 'Dinas Kesehatan Kabupaten Arunika', owner: 'Maya Putri', ownerProfile: null, progress: 100, publicSummary: 'Rehabilitasi Posyandu Mawar telah selesai.', submissionLevel: 'regency', submissionArea: 'Kabupaten Arunika'
  },
  {
    id: 'SITAP-ASP', title: 'Perbaikan jalan pasar Jerakah', type: 'Aspirasi', category: 'Infrastruktur',
    description: 'Warga mengusulkan perbaikan jalan akses menuju area pasar.', province: 'Jawa Tengah', regency: 'Kota Semarang', district: 'Kecamatan Tugu', village: 'Kelurahan Jerakah', location: 'Jalan Pasar Jerakah',
    visibility: 'public', process: 'Diajukan', decision: 'Belum ada', implementation: 'Belum direncanakan', organization: 'Dinas Pekerjaan Umum Kota Semarang', owner: 'Ahmad Pratama', ownerProfile: 'citizen-ahmad', progress: 0, publicSummary: 'Warga mengusulkan perbaikan akses jalan pasar.', submissionLevel: 'village', submissionArea: 'Kelurahan Jerakah'
  },
  {
    id: 'SITAP-ASP', title: 'Perbaikan jalan lingkungan Tembalang', type: 'Aspirasi', category: 'Infrastruktur',
    description: 'Pekerjaan perbaikan jalan lingkungan pada wilayah Tembalang telah diselesaikan dalam simulasi.', province: 'Jawa Tengah', regency: 'Kota Semarang', district: 'Kecamatan Tembalang', village: 'Kelurahan Tembalang', location: 'Jalan Lingkungan RW 02',
    visibility: 'public', process: 'Selesai', decision: 'Diterima', implementation: 'Selesai', organization: 'Dinas Pekerjaan Umum Kota Semarang', owner: 'Ahmad Pratama', ownerProfile: 'citizen-ahmad', progress: 100, publicSummary: 'Perbaikan jalan lingkungan Tembalang telah selesai.', submissionLevel: 'village', submissionArea: 'Kelurahan Tembalang'
  }
];

export async function ensureReferenceData() {
  const pool = getPool();
  for (const org of organizations) {
    await pool.execute(
      `INSERT INTO organizations (name, organization_level, province, regency, district, village)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE organization_level=VALUES(organization_level), province=VALUES(province),
         regency=VALUES(regency), district=VALUES(district), village=VALUES(village)`, org
    );
  }
  const orgRows = await query('SELECT organization_id, name FROM organizations');
  const orgIds = new Map(orgRows.map(row => [row.name, Number(row.organization_id)]));
  for (const [id, , , orgName] of profiles) {
    if (orgName && !orgIds.has(orgName)) throw new Error(`Organisasi untuk profil ${id} tidak ditemukan: ${orgName}`);
  }
  for (const sample of cases) {
    if (!orgIds.has(sample.organization)) throw new Error(`Organisasi untuk kasus demo tidak ditemukan: ${sample.organization}`);
  }
  for (const [id, name, role, orgName, province, regency, district, village] of profiles) {
    await pool.execute(
      `INSERT INTO demo_profiles (profile_id, display_name, role, organization_id, province, regency, district, village)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE display_name=VALUES(display_name), role=VALUES(role), organization_id=VALUES(organization_id),
         province=VALUES(province), regency=VALUES(regency), district=VALUES(district), village=VALUES(village)`,
      [id, name, role, orgName ? orgIds.get(orgName) : null, province, regency, district, village]
    );
  }
}

async function appendEvent(connection, caseId, values, expiresAt) {
  await connection.execute(
    `INSERT INTO case_events
     (case_id, actor, role, institution, action, before_status, after_status, note, is_public, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), ?)`,
    [caseId, values.actor, values.role, values.institution, values.action, values.beforeStatus ?? null,
      values.afterStatus ?? null, values.note ?? '', values.isPublic === false ? 0 : 1, expiresAt]
  );
}

async function insertCase(connection, c, orgIds, expiresAt, generation, index) {
  const caseId = `${c.id}-${new Date().getUTCFullYear()}-${String(generation).padStart(8, '0')}-${String(index).padStart(6, '0')}`;
  if (!orgIds.has(c.organization)) throw new Error(`Organisasi kasus tidak ditemukan: ${c.organization}`);
  await connection.execute(
    `INSERT INTO cases
     (case_id, title, type, category, description, province, regency, district, village, location, visibility,
      process_status, decision_outcome, implementation_status, responsible_organization_id, owner_name,
      owner_profile_id, created_at, public_summary, progress, submission_level, submission_area, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), ?, ?, ?, ?, ?)`,
    [caseId, c.title, c.type, c.category, c.description, c.province, c.regency, c.district, c.village, c.location,
      c.visibility, c.process, c.decision, c.implementation, orgIds.get(c.organization) || null, c.owner,
      c.ownerProfile, c.publicSummary, c.progress, c.submissionLevel, c.submissionArea, expiresAt]
  );
  await appendEvent(connection, caseId, {
    actor: 'Sistem SITAP', role: 'Sistem', institution: 'SITAP Demo', action: 'Pengajuan diregistrasi',
    beforeStatus: 'Draft', afterStatus: c.process, note: 'ID pengajuan dibuat otomatis dalam sesi demonstrasi.', isPublic: true
  }, expiresAt);
  return caseId;
}

async function seedDemoRows(connection, expiresAt, generation) {
  const orgRows = await connection.execute('SELECT organization_id, name FROM organizations');
  const orgIds = new Map(orgRows[0].map(row => [row.name, Number(row.organization_id)]));
  const caseIds = [];
  for (let i = 0; i < cases.length; i += 1) {
    caseIds.push(await insertCase(connection, cases[i], orgIds, expiresAt, generation, i + 1));
  }

  const sampleEvents = [
    [1, 'Nadia Permata', 'Operator Desa', 'Kantor Desa Sukamaju', 'Verifikasi awal menunggu tindakan operator.', 'Diajukan', 'Diajukan', false],
    [2, 'Arief Mahendra', 'Pemerintah Kecamatan', 'Kecamatan Cendana', 'Pengajuan tingkat kecamatan telah diterima dan menunggu verifikasi kecamatan.', 'Diajukan', 'Diajukan', true],
    [3, 'Dian Anggraini', 'Operator OPD', 'Dinas Kesehatan Kota Puspa', 'Pemeriksaan teknis dan penjadwalan layanan sedang dilakukan.', 'Diteruskan ke OPD', 'Dalam Penanganan', true],
    [4, 'Arief Mahendra', 'Pemerintah Kecamatan', 'Kecamatan Cendana', 'Koordinasi wilayah selesai; usulan menunggu telaah pejabat.', 'Terverifikasi Kecamatan', 'Menunggu Keputusan', true],
    [5, 'Ir. Lestari Wibowo', 'Pejabat Berwenang', 'Pemerintah Kabupaten Arunika', 'Keputusan diterima; pelaksanaan masih menunggu perencanaan.', 'Menunggu Keputusan', 'Dalam Perencanaan', true],
    [6, 'Ir. Lestari Wibowo', 'Pejabat Berwenang', 'Pemerintah Kabupaten Kencana', 'Keputusan ditolak dengan alasan dan pertimbangan tercatat.', 'Menunggu Keputusan', 'Selesai', true],
    [7, 'Dian Anggraini', 'Operator OPD', 'Dinas Kesehatan Kabupaten Arunika', 'Bukti realisasi simulasi telah dicatat.', 'Dalam Pelaksanaan', 'Selesai', true],
    [9, 'Dian Anggraini', 'Operator OPD', 'Dinas Pekerjaan Umum Kota Semarang', 'Perbaikan jalan selesai dalam skenario demonstrasi.', 'Dalam Pelaksanaan', 'Selesai', true]
  ];
  for (const [idx, actor, role, institution, note, beforeStatus, afterStatus, isPublic] of sampleEvents) {
    await appendEvent(connection, caseIds[idx - 1], {
      actor, role, institution, action: afterStatus === 'Menunggu Keputusan' ? 'Hasil kajian diteruskan untuk keputusan' : 'Pembaruan tahapan pengajuan',
      beforeStatus, afterStatus, note, isPublic
    }, expiresAt);
  }

  const decisions = [
    [caseIds[4], 'Diterima', 'Usulan sesuai prioritas literasi wilayah.', 'Kebutuhan layanan dan ketersediaan program.', 'Ir. Lestari Wibowo'],
    [caseIds[5], 'Ditolak', 'Kajian teknis dan dokumen pendukung belum memadai.', 'Keselamatan konstruksi dan prioritas anggaran.', 'Ir. Lestari Wibowo'],
    [caseIds[6], 'Diterima', 'Rehabilitasi memenuhi kebutuhan layanan dasar.', 'Hasil verifikasi lapangan.', 'Ir. Lestari Wibowo'],
    [caseIds[8], 'Diterima', 'Perbaikan jalan lingkungan telah memenuhi persyaratan simulasi.', 'Pemeriksaan hasil pekerjaan dan bukti realisasi.', 'Ir. Lestari Wibowo']
  ];
  for (const decision of decisions) {
    await connection.execute(
      `INSERT INTO case_decisions (case_id, outcome, reason, consideration, official, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(3), ?)`, [...decision, expiresAt]
    );
  }

  const year = new Date().getUTCFullYear();
  const docs = [
    [caseIds[4], 'Usulan Program Taman Baca Warga', 'Pemerintah Kabupaten Sembada', 'Kementerian Pendidikan Demo', '421.9/17/2026', '2026-11-19', 'Usulan program antarlembaga untuk pengembangan taman baca.', 'Terverifikasi'],
    [caseIds[0], 'Pengantar Usulan Perbaikan Jalan', 'Kantor Desa Sukamaju', 'Pemerintah Pusat - Kementerian SITAP Demo', '600.1/045/KEC-TMG/2026', '2026-11-25', 'Dokumen pengantar simulasi untuk pencatatan dan peninjauan metadata.', 'Menunggu Persetujuan Pusat']
  ];
  for (let i = 0; i < docs.length; i += 1) {
    const [caseId, title, source, target, letterNumber, letterDate, description, status] = docs[i];
    const documentId = `SITAP-DOC-${year}-${String(generation).padStart(8, '0')}-${String(i + 1).padStart(6, '0')}`;
    const token = crypto.randomBytes(32).toString('hex');
    await connection.execute(
      `INSERT INTO documents
       (document_id, case_id, title, source_institution, target_institution, letter_number, letter_date, description,
        status, verification_token, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), ?)`,
      [documentId, caseId, title, source, target, letterNumber, letterDate, description, status, token, expiresAt]
    );
  }
}

async function beginNewSession(connection) {
  await connection.execute('DELETE FROM attachments');
  await connection.execute('DELETE FROM case_feedback');
  await connection.execute('DELETE FROM case_decisions');
  await connection.execute('DELETE FROM case_events');
  await connection.execute('DELETE FROM documents');
  await connection.execute('DELETE FROM cases');
  await connection.execute(
    `UPDATE demo_session
     SET generation = generation + 1,
         started_at = UTC_TIMESTAMP(3),
         expires_at = DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 1 HOUR)
     WHERE session_key = 1`
  );
  const [rows] = await connection.execute(
    `SELECT generation, DATE_FORMAT(expires_at, '%Y-%m-%d %H:%i:%s.%f') AS expires_at
     FROM demo_session WHERE session_key = 1`
  );
  await seedDemoRows(connection, rows[0].expires_at, Number(rows[0].generation));
  return rows[0].expires_at;
}

export async function ensureDemoSession() {
  const [active] = await query(
    `SELECT (expires_at > UTC_TIMESTAMP(3)) AS is_active FROM demo_session WHERE session_key = 1`
  );
  if (Number(active?.is_active || 0) === 1) return false;
  await withTransaction(async connection => {
    const [rows] = await connection.execute(
      `SELECT (expires_at > UTC_TIMESTAMP(3)) AS is_active
       FROM demo_session WHERE session_key = 1 FOR UPDATE`
    );
    if (Number(rows[0]?.is_active || 0) !== 1) await beginNewSession(connection);
  });
  return true;
}

export async function resetDemoSession() {
  return withTransaction(async connection => {
    await connection.execute('SELECT session_key FROM demo_session WHERE session_key = 1 FOR UPDATE');
    return beginNewSession(connection);
  });
}

export async function cleanupExpiredDemoData() {
  return withTransaction(async connection => {
    const tables = ['attachments', 'case_feedback', 'case_decisions', 'case_events', 'documents', 'cases'];
    let deleted = 0;
    for (const table of tables) {
      const [result] = await connection.execute(`DELETE FROM ${table} WHERE expires_at <= UTC_TIMESTAMP(3)`);
      deleted += Number(result.affectedRows || 0);
    }
    return deleted;
  });
}

const thisFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === thisFile) {
  const { initDatabase, closePool } = await import('../db.js');
  try {
    await initDatabase();
    await ensureReferenceData();
    await resetDemoSession();
    console.log('Sesi demo SITAP direset. Data demo berlaku selama 1 jam.');
  } finally {
    await closePool();
  }
}
