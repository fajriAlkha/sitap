-- Jalankan SETELAH schema.sql pada TiDB Cloud.
-- TTL memusnahkan data demo yang sudah kedaluwarsa secara asinkron.
-- API juga memeriksa kedaluwarsa secara sinkron sehingga data tidak dapat
-- dibaca atau diubah setelah masa sesi 1 jam, meskipun job TTL belum berjalan.
-- TiDB Cloud Starter/Essential menjadwalkan job TTL secara berkala (umumnya 15 menit).

ALTER TABLE cases TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
ALTER TABLE case_events TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
ALTER TABLE case_decisions TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
ALTER TABLE case_feedback TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
ALTER TABLE documents TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
ALTER TABLE attachments TTL = `expires_at` + INTERVAL 0 DAY TTL_ENABLE = 'ON';
