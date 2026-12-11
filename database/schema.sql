-- SITAP MySQL 8 / TiDB schema
-- Jalankan pada database yang sudah dibuat (contoh: sitap).
-- Data transaksi demo saling direlasikan melalui application-level transaction
-- agar semua tabel sementara dapat memakai TTL TiDB.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS organizations (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS demo_profiles (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS demo_session (
    session_key TINYINT UNSIGNED NOT NULL,
    generation INT UNSIGNED NOT NULL DEFAULT 0,
    started_at DATETIME(3) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    PRIMARY KEY (session_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS id_sequences (
    sequence_key VARCHAR(32) NOT NULL,
    next_value BIGINT UNSIGNED NOT NULL DEFAULT 0,
    PRIMARY KEY (sequence_key)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cases (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS case_events (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS case_decisions (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS case_feedback (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS documents (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attachments (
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
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
