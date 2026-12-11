const DOCUMENT_REGISTRATION_ROLES = new Set([
  'village', 'district', 'opd', 'official', 'central', 'admin'
]);

/** Registration authority is based on the persisted profile role. */
export function canRegisterDocument(profile) {
  return Boolean(profile && DOCUMENT_REGISTRATION_ROLES.has(profile.role));
}

/** A profile can read a document it issued or one addressed to its institution. */
export function canAccessDocument(profile, doc) {
  if (!profile || !doc) return false;
  if (['admin', 'auditor'].includes(profile.role)) return true;
  if (profile.role === 'central') return /pusat|kementerian/i.test(doc.target_institution || '');
  return Boolean(profile.institution) && (
    doc.source_institution === profile.institution || doc.target_institution === profile.institution
  );
}
