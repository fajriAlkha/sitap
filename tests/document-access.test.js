import test from 'node:test';
import assert from 'node:assert/strict';
import { canRegisterDocument, canAccessDocument } from '../domain/document-access.js';

const provincePu = {
  id: 'opd-prov-pu-jateng',
  role: 'opd',
  institution: 'Dinas Pekerjaan Umum Provinsi Jawa Tengah',
  province: 'Jawa Tengah',
  regency: null
};

const issuedByProvincePu = {
  source_institution: 'Dinas Pekerjaan Umum Provinsi Jawa Tengah',
  target_institution: 'Pemerintah Pusat - Kementerian SITAP Demo'
};

test('OPD PU Provinsi Jawa Tengah berhak mendaftarkan dokumen antarinstansi', () => {
  assert.equal(canRegisterDocument(provincePu), true);
});

test('OPD PU Provinsi dapat melihat dokumen yang diterbitkan instansinya dan QR-nya', () => {
  assert.equal(canAccessDocument(provincePu, issuedByProvincePu), true);
});

test('OPD PU Provinsi tidak dapat membaca dokumen milik instansi OPD lain', () => {
  assert.equal(canAccessDocument(provincePu, {
    source_institution: 'Dinas Pekerjaan Umum Kabupaten Arunika',
    target_institution: 'Pemerintah Pusat - Kementerian SITAP Demo'
  }), false);
});

test('profil pusat hanya dapat membaca dokumen yang ditujukan ke pusat', () => {
  const central = { role: 'central', institution: 'Pemerintah Pusat - Kementerian SITAP Demo' };
  assert.equal(canAccessDocument(central, issuedByProvincePu), true);
  assert.equal(canAccessDocument(central, {
    source_institution: 'Dinas A', target_institution: 'Dinas B'
  }), false);
});

test('masyarakat tidak memiliki hak registrasi dokumen antarinstansi', () => {
  assert.equal(canRegisterDocument({ role: 'citizen' }), false);
});
