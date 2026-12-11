import test from 'node:test';
import assert from 'node:assert/strict';
import { demoRouteStageIds, demoOpdInstitutionLabel } from '../public/demo-flow.js';

test('tujuan desa menjalankan desa lalu kecamatan, OPD, dan pejabat', () => {
  assert.deepEqual(demoRouteStageIds('village'), [
    'village-verify', 'village-route', 'district-verify', 'district-route', 'opd-review', 'official-decision'
  ]);
});

test('tujuan kecamatan tidak memaksakan tahap desa', () => {
  assert.deepEqual(demoRouteStageIds('district'), [
    'district-verify', 'district-route', 'opd-review', 'official-decision'
  ]);
});

test('tujuan kabupaten/kota dan provinsi langsung ke OPD yang sesuai', () => {
  assert.deepEqual(demoRouteStageIds('regency'), ['opd-review', 'official-decision']);
  assert.deepEqual(demoRouteStageIds('province'), ['opd-review', 'official-decision']);
  assert.equal(demoOpdInstitutionLabel('Kesehatan', 'Jawa Tengah', 'Kota Semarang', 'regency'), 'Dinas Kesehatan Kota Semarang');
  assert.equal(demoOpdInstitutionLabel('Transportasi', 'Jawa Tengah', 'Kabupaten Arunika', 'province'), 'Dinas Perhubungan Provinsi Jawa Tengah');
});

test('kategori lain diarahkan ke Dinas Pekerjaan Umum', () => {
  assert.equal(demoOpdInstitutionLabel('Infrastruktur', 'Jawa Tengah', 'Kabupaten Arunika', 'regency'), 'Dinas Pekerjaan Umum Kabupaten Arunika');
});

test('tingkat tujuan tidak dikenal tidak menghasilkan rute demo', () => {
  assert.deepEqual(demoRouteStageIds('nasional'), []);
});
