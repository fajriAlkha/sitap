/** Resolve the receiving OPD from the category and selected government level. */
export function opdPrefixForCategory(category) {
  if (category === 'Kesehatan') return 'Dinas Kesehatan';
  if (category === 'Pendidikan') return 'Dinas Pendidikan';
  if (category === 'Transportasi') return 'Dinas Perhubungan';
  return 'Dinas Pekerjaan Umum';
}

export function opdInstitutionForCase(category, province, regency, submissionLevel) {
  if (!province) return null;
  const prefix = opdPrefixForCategory(category);
  if (submissionLevel === 'province') return `${prefix} Provinsi ${province}`;
  if (!regency) return null;
  return `${prefix} ${regency}`;
}

/** Initial recipient tier. Lower tiers are not inserted into higher-tier routes. */
export function firstRecipientRole(submissionLevel) {
  if (submissionLevel === 'village') return 'village';
  if (submissionLevel === 'district') return 'district';
  if (submissionLevel === 'regency' || submissionLevel === 'province') return 'opd';
  return null;
}

export function initialCaseStatus(submissionLevel) {
  if (submissionLevel === 'village' || submissionLevel === 'district') return 'Diajukan';
  if (submissionLevel === 'regency' || submissionLevel === 'province') return 'Diteruskan ke OPD';
  return null;
}
