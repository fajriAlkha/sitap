/**
 * Pure demo routing rules shared by the guided UI and automated tests.
 * The stages here describe the citizen-to-government lane only.
 * Inter-agency document registration is appended as a separate lane later.
 */
export function demoRouteStageIds(submissionLevel) {
  const localStages = {
    village: ['village-verify', 'village-route', 'district-verify', 'district-route'],
    district: ['district-verify', 'district-route'],
    regency: [],
    province: []
  };
  const stages = localStages[submissionLevel];
  if (!stages) return [];
  return [...stages, 'opd-review', 'official-decision'];
}

export function demoOpdInstitutionLabel(category, province, regency, level) {
  if (!province) return '';
  const prefix = category === 'Kesehatan' ? 'Dinas Kesehatan'
    : category === 'Pendidikan' ? 'Dinas Pendidikan'
    : category === 'Transportasi' ? 'Dinas Perhubungan'
    : 'Dinas Pekerjaan Umum';
  if (level === 'province') return `${prefix} Provinsi ${province}`;
  return regency ? `${prefix} ${regency}` : '';
}
