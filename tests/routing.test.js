import test from 'node:test';
import assert from 'node:assert/strict';
import { opdInstitutionForCase, firstRecipientRole, initialCaseStatus } from '../domain/routing.js';

test('tujuan desa memulai dari pemerintah desa', () => {
  assert.equal(firstRecipientRole('village'), 'village');
  assert.equal(initialCaseStatus('village'), 'Diajukan');
});

test('tujuan kecamatan melewati desa dan langsung masuk kecamatan', () => {
  assert.equal(firstRecipientRole('district'), 'district');
  assert.equal(initialCaseStatus('district'), 'Diajukan');
});

test('tujuan kabupaten/kota langsung menuju OPD wilayah tersebut', () => {
  assert.equal(firstRecipientRole('regency'), 'opd');
  assert.equal(initialCaseStatus('regency'), 'Diteruskan ke OPD');
  assert.equal(opdInstitutionForCase('Kesehatan', 'Jawa Tengah', 'Kota Semarang', 'regency'), 'Dinas Kesehatan Kota Semarang');
});

test('tujuan provinsi langsung menuju OPD provinsi', () => {
  assert.equal(firstRecipientRole('province'), 'opd');
  assert.equal(initialCaseStatus('province'), 'Diteruskan ke OPD');
  assert.equal(opdInstitutionForCase('Transportasi', 'Jawa Tengah', 'Kabupaten Arunika', 'province'), 'Dinas Perhubungan Provinsi Jawa Tengah');
});

test('kategori menentukan OPD penerima secara konsisten', () => {
  assert.equal(opdInstitutionForCase('Pendidikan', 'Jawa Tengah', 'Kabupaten Arunika', 'regency'), 'Dinas Pendidikan Kabupaten Arunika');
  assert.equal(opdInstitutionForCase('Usulan Pembangunan', 'Jawa Tengah', 'Kabupaten Arunika', 'regency'), 'Dinas Pekerjaan Umum Kabupaten Arunika');
  assert.equal(opdInstitutionForCase('Infrastruktur', 'Jawa Tengah', 'Kabupaten Arunika', 'regency'), 'Dinas Pekerjaan Umum Kabupaten Arunika');
});
