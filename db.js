import 'dotenv/config';
import mysql from 'mysql2/promise';
import fs from 'node:fs';

let poolInstance;
let schemaPromise;

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS organizations (
    organization_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(191) NOT NULL,
    organization_level VARCHAR(40) NOT NULL DEFAULT 'instansi',
    province VARCHAR(100) NULL,
    regency VARCHAR(100) NULL,
    district VARCHAR(100) NULL,
    village VARCHAR(100) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (organization_id),
    UNIQUE KEY uq_organizations_name (name)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS demo_profiles (
    profile_id VARCHAR(64) NOT NULL,
    display_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL,
    organization_id BIGINT UNSIGNED NULL,
    province VARCHAR(100) NULL,
    regency VARCHAR(100) NULL,
    district VARCHAR(100) NULL,
    village VARCHAR(100) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (profile_id),
    KEY idx_demo_profiles_role (role),
    CONSTRAINT fk_demo_profiles_organization FOREIGN KEY (organization_id)
      REFERENCES organizations (organization_id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS demo_session (
    session_key TINYINT UNSIGNED NOT NULL,
    generation INT UNSIGNED NOT NULL DEFAULT 0,
    started_at DATETIME(3) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (session_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS id_sequences (
    sequence_key VARCHAR(32) NOT NULL,
    next_value BIGINT UNSIGNED NOT NULL DEFAULT 0,
    PRIMARY KEY (sequence_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS cases (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    case_id VARCHAR(48) NOT NULL,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    province VARCHAR(100) NOT NULL,
    regency VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    village VARCHAR(100) NOT NULL,
    location VARCHAR(255) NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'public',
    process_status VARCHAR(60) NOT NULL DEFAULT 'Diajukan',
    decision_outcome VARCHAR(30) NOT NULL DEFAULT 'Belum ada',
    implementation_status VARCHAR(60) NOT NULL DEFAULT 'Belum direncanakan',
    responsible_organization_id BIGINT UNSIGNED NULL,
    owner_name VARCHAR(120) NOT NULL,
    owner_profile_id VARCHAR(64) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    public_summary VARCHAR(500) NULL,
    progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
    submission_level VARCHAR(30) NULL,
    submission_area VARCHAR(100) NULL,
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_cases_case_id (case_id),
    KEY idx_cases_visibility_created (visibility, created_at),
    KEY idx_cases_owner (owner_profile_id, created_at),
    KEY idx_cases_area (province, regency, district, village),
    KEY idx_cases_status (process_status, decision_outcome),
    KEY idx_cases_expires (expires_at),
    CONSTRAINT fk_cases_organization FOREIGN KEY (responsible_organization_id)
      REFERENCES organizations (organization_id) ON DELETE SET NULL,
    CONSTRAINT fk_cases_owner_profile FOREIGN KEY (owner_profile_id)
      REFERENCES demo_profiles (profile_id) ON DELETE SET NULL,
    CONSTRAINT chk_cases_progress CHECK (progress BETWEEN 0 AND 100),
    CONSTRAINT chk_cases_visibility CHECK (visibility IN ('public','restricted'))
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS case_events (
    event_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    case_id VARCHAR(48) NOT NULL,
    actor VARCHAR(120) NOT NULL,
    role VARCHAR(60) NOT NULL,
    institution VARCHAR(191) NOT NULL,
    action VARCHAR(160) NOT NULL,
    before_status VARCHAR(60) NULL,
    after_status VARCHAR(60) NULL,
    note TEXT NULL,
    is_public TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (event_id),
    KEY idx_case_events_case_time (case_id, created_at),
    KEY idx_case_events_expires (expires_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS case_decisions (
    decision_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    case_id VARCHAR(48) NOT NULL,
    outcome VARCHAR(20) NOT NULL,
    reason TEXT NOT NULL,
    consideration TEXT NOT NULL,
    official VARCHAR(120) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (decision_id),
    UNIQUE KEY uq_case_decisions_case (case_id),
    KEY idx_case_decisions_expires (expires_at),
    CONSTRAINT chk_case_decisions_outcome CHECK (outcome IN ('Diterima','Ditolak'))
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS case_feedback (
    feedback_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    case_id VARCHAR(48) NOT NULL,
    responsiveness TINYINT UNSIGNED NOT NULL,
    transparency TINYINT UNSIGNED NOT NULL,
    timeliness TINYINT UNSIGNED NOT NULL,
    result_score TINYINT UNSIGNED NOT NULL,
    comment VARCHAR(1000) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (feedback_id),
    UNIQUE KEY uq_case_feedback_case (case_id),
    KEY idx_case_feedback_expires (expires_at),
    CONSTRAINT chk_feedback_responsiveness CHECK (responsiveness BETWEEN 1 AND 5),
    CONSTRAINT chk_feedback_transparency CHECK (transparency BETWEEN 1 AND 5),
    CONSTRAINT chk_feedback_timeliness CHECK (timeliness BETWEEN 1 AND 5),
    CONSTRAINT chk_feedback_result CHECK (result_score BETWEEN 1 AND 5)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS documents (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    document_id VARCHAR(48) NOT NULL,
    case_id VARCHAR(48) NULL,
    title VARCHAR(200) NOT NULL,
    source_institution VARCHAR(191) NOT NULL,
    target_institution VARCHAR(191) NOT NULL,
    letter_number VARCHAR(100) NOT NULL,
    letter_date DATE NOT NULL,
    description TEXT NULL,
    status VARCHAR(60) NOT NULL DEFAULT 'Terdaftar',
    verification_token CHAR(64) NOT NULL,
    reviewed_by VARCHAR(120) NULL,
    review_note TEXT NULL,
    reviewed_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_documents_document_id (document_id),
    UNIQUE KEY uq_documents_verification_token (verification_token),
    KEY idx_documents_case (case_id),
    KEY idx_documents_status (status, created_at),
    KEY idx_documents_expires (expires_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS attachments (
    attachment_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    case_id VARCHAR(48) NULL,
    document_id VARCHAR(48) NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes INT UNSIGNED NOT NULL,
    sha256 CHAR(64) NOT NULL,
    file_content MEDIUMBLOB NOT NULL,
    classification VARCHAR(20) NOT NULL DEFAULT 'internal',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (attachment_id),
    KEY idx_attachments_case (case_id),
    KEY idx_attachments_document (document_id),
    KEY idx_attachments_expires (expires_at),
    CONSTRAINT chk_attachments_parent CHECK (case_id IS NOT NULL OR document_id IS NOT NULL)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

function databaseOptions() {
  const databaseUrl = process.env.DATABASE_URL;
  let urlOptions = {};
  if (databaseUrl) {
    const parsed = new URL(databaseUrl);
    urlOptions = {
      host: parsed.hostname,
      port: Number(parsed.port || process.env.MYSQL_PORT || (process.env.MYSQL_HOST ? 3306 : process.env.TIDB_PORT || (process.env.TIDB_HOST ? 4000 : 3306))),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: decodeURIComponent(parsed.pathname.replace(/^\//, ''))
    };
  }

  const sslEnabled = [process.env.MYSQL_SSL, process.env.TIDB_ENABLE_SSL]
    .some(value => String(value || '').toLowerCase() === 'true');
  const requestedLimit = Number(process.env.MYSQL_CONNECTION_LIMIT || 5);
  const connectionLimit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(10, Math.floor(requestedLimit))) : 5;
  const requestedPort = urlOptions.port || Number(process.env.MYSQL_PORT || (process.env.MYSQL_HOST ? 3306 : process.env.TIDB_PORT || (process.env.TIDB_HOST ? 4000 : 3306)));
  const ssl = sslEnabled ? {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
    ...(process.env.MYSQL_CA_CERT_PATH
      ? { ca: fs.readFileSync(process.env.MYSQL_CA_CERT_PATH, 'utf8') }
      : process.env.MYSQL_CA_CERT
        ? { ca: process.env.MYSQL_CA_CERT.replace(/\\n/g, '\n') }
        : {})
  } : undefined;

  return {
    ...urlOptions,
    host: urlOptions.host || process.env.MYSQL_HOST || process.env.TIDB_HOST || '127.0.0.1',
    port: Number.isFinite(requestedPort) && requestedPort > 0 ? requestedPort : 3306,
    user: urlOptions.user || process.env.MYSQL_USER || process.env.TIDB_USER || 'root',
    password: urlOptions.password ?? process.env.MYSQL_PASSWORD ?? process.env.TIDB_PASSWORD ?? '',
    database: urlOptions.database || process.env.MYSQL_DATABASE || process.env.TIDB_DATABASE || 'sitap',
    ssl,
    waitForConnections: true,
    connectionLimit,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: false,
    maxIdle: Math.min(connectionLimit, 5),
    idleTimeout: 240000,
    timezone: 'Z',
    dateStrings: true,
    charset: 'utf8mb4'
  };
}

export function getPool() {
  if (!poolInstance) {
    if (globalThis.__sitapMysqlPool) {
      poolInstance = globalThis.__sitapMysqlPool;
    } else {
      poolInstance = mysql.createPool(databaseOptions());
      globalThis.__sitapMysqlPool = poolInstance;
    }
  }
  return poolInstance;
}

export async function query(sql, values = []) {
  const [rows] = await getPool().execute(sql, values);
  return rows;
}

export async function withTransaction(callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try { await connection.rollback(); } catch { /* keep original error */ }
    throw error;
  } finally {
    connection.release();
  }
}

export async function initDatabase() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const pool = getPool();
      for (const statement of schemaStatements) await pool.query(statement);
      await pool.execute(
        `INSERT INTO demo_session (session_key, generation, started_at, expires_at)
         VALUES (1, 0, UTC_TIMESTAMP(3), DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 SECOND))
         ON DUPLICATE KEY UPDATE session_key = VALUES(session_key)`
      );
    })();
  }
  try {
    await schemaPromise;
    return true;
  } catch (error) {
    schemaPromise = undefined;
    throw error;
  }
}

export async function nextSequence(connection, key) {
  await connection.execute(
    `INSERT INTO id_sequences (sequence_key, next_value) VALUES (?, 1)
     ON DUPLICATE KEY UPDATE next_value = next_value + 1`,
    [key]
  );
  const [rows] = await connection.execute(
    'SELECT next_value FROM id_sequences WHERE sequence_key = ? FOR UPDATE',
    [key]
  );
  return Number(rows[0].next_value);
}

export function toIsoUtc(mysqlDateTime) {
  if (!mysqlDateTime) return null;
  return `${String(mysqlDateTime).replace(' ', 'T')}Z`;
}

export async function getSessionInfo() {
  const [rows] = await getPool().query(
    `SELECT generation,
            DATE_FORMAT(started_at, '%Y-%m-%dT%H:%i:%s.000Z') AS started_at,
            DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at,
            GREATEST(0, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), expires_at)) AS seconds_remaining
     FROM demo_session WHERE session_key = 1`
  );
  return rows[0] || null;
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = undefined;
    globalThis.__sitapMysqlPool = undefined;
  }
}
