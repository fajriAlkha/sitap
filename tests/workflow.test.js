import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verificationTransition, routingTransition, technicalReviewTransition, implementationTransition, decisionTransition
} from '../domain/workflow.js';

test('desa hanya memverifikasi pengajuan tingkat desa yang baru diajukan', () => {
  assert.equal(verificationTransition('village', 'village', 'Diajukan'), 'Terverifikasi Desa');
  assert.equal(verificationTransition('village', 'district', 'Diajukan'), null);
  assert.equal(verificationTransition('village', 'village', 'Terverifikasi Desa'), null);
});

test('kecamatan menerima pengajuan tingkat kecamatan atau hasil penerusan desa', () => {
  assert.equal(verificationTransition('district', 'district', 'Diajukan'), 'Terverifikasi Kecamatan');
  assert.equal(verificationTransition('district', 'village', 'Diteruskan ke Kecamatan'), 'Terverifikasi Kecamatan');
  assert.equal(verificationTransition('district', 'village', 'Diajukan'), null);
});

test('penerusan hanya bisa dilakukan setelah verifikasi sesuai tingkat', () => {
  assert.deepEqual(routingTransition('village', 'village', 'Terverifikasi Desa'), {
    status: 'Diteruskan ke Kecamatan', destinationLevel: 'Kecamatan'
  });
  assert.deepEqual(routingTransition('district', 'district', 'Terverifikasi Kecamatan'), {
    status: 'Diteruskan ke OPD', destinationLevel: 'OPD'
  });
  assert.equal(routingTransition('village', 'village', 'Diajukan'), null);
});

test('OPD tidak bisa memperbarui realisasi sebelum keputusan diterima', () => {
  assert.equal(technicalReviewTransition('Diteruskan ke OPD', 'Belum ada', 'review'), 'Dalam Penanganan');
  assert.equal(technicalReviewTransition('Dalam Penanganan', 'Belum ada', 'submit'), 'Menunggu Keputusan');
  assert.equal(implementationTransition('Dalam Perencanaan', 'Belum ada', 0, 50), null);
});

test('keputusan diterima mengaktifkan progres monoton hingga selesai', () => {
  assert.deepEqual(implementationTransition('Dalam Perencanaan', 'Diterima', 0, 40), {
    status: 'Dalam Pelaksanaan', implementationStatus: 'Sedang dilaksanakan'
  });
  assert.deepEqual(implementationTransition('Dalam Pelaksanaan', 'Diterima', 40, 100), {
    status: 'Selesai', implementationStatus: 'Selesai'
  });
  assert.equal(implementationTransition('Dalam Pelaksanaan', 'Diterima', 40, 20), null);
  assert.equal(implementationTransition('Selesai', 'Diterima', 100, 100), null);
});


test('keputusan pejabat wajib menunggu kajian dan hanya dapat diberikan sekali', () => {
  assert.deepEqual(decisionTransition('Menunggu Keputusan', 'Belum ada', 'Diterima'), {
    status: 'Dalam Perencanaan', implementationStatus: 'Dalam perencanaan'
  });
  assert.deepEqual(decisionTransition('Menunggu Keputusan', 'Belum ada', 'Ditolak'), {
    status: 'Selesai', implementationStatus: 'Tidak dapat direalisasikan'
  });
  assert.equal(decisionTransition('Dalam Penanganan', 'Belum ada', 'Diterima'), null);
  assert.equal(decisionTransition('Menunggu Keputusan', 'Diterima', 'Diterima'), null);
  assert.equal(decisionTransition('Menunggu Keputusan', 'Belum ada', 'Mungkin'), null);
});
