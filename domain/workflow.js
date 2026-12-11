/** Pure transition rules shared by the API and automated tests. */
export function verificationTransition(role, submissionLevel, currentStatus) {
  if (role === 'village' && submissionLevel === 'village' && currentStatus === 'Diajukan') {
    return 'Terverifikasi Desa';
  }
  if (role === 'district' && submissionLevel === 'district' && currentStatus === 'Diajukan') {
    return 'Terverifikasi Kecamatan';
  }
  if (role === 'district' && submissionLevel === 'village' && currentStatus === 'Diteruskan ke Kecamatan') {
    return 'Terverifikasi Kecamatan';
  }
  return null;
}

export function routingTransition(role, submissionLevel, currentStatus) {
  if (role === 'village' && submissionLevel === 'village' && currentStatus === 'Terverifikasi Desa') {
    return { status: 'Diteruskan ke Kecamatan', destinationLevel: 'Kecamatan' };
  }
  if (role === 'district' && ['village', 'district'].includes(submissionLevel) && currentStatus === 'Terverifikasi Kecamatan') {
    return { status: 'Diteruskan ke OPD', destinationLevel: 'OPD' };
  }
  return null;
}

export function technicalReviewTransition(currentStatus, decisionOutcome, action) {
  if (decisionOutcome !== 'Belum ada' || !['Diteruskan ke OPD', 'Dalam Penanganan'].includes(currentStatus)) {
    return null;
  }
  return action === 'submit' ? 'Menunggu Keputusan' : 'Dalam Penanganan';
}

export function implementationTransition(currentStatus, decisionOutcome, currentProgress, nextProgress) {
  if (decisionOutcome !== 'Diterima' || !['Dalam Perencanaan', 'Dalam Pelaksanaan'].includes(currentStatus)) return null;
  if (!Number.isInteger(nextProgress) || nextProgress < 0 || nextProgress > 100 || nextProgress < currentProgress) return null;
  if (nextProgress === 100) return { status: 'Selesai', implementationStatus: 'Selesai' };
  if (nextProgress === 0) return { status: 'Dalam Perencanaan', implementationStatus: 'Dalam perencanaan' };
  return { status: 'Dalam Pelaksanaan', implementationStatus: 'Sedang dilaksanakan' };
}


export function decisionTransition(currentStatus, currentDecisionOutcome, outcome) {
  if (currentStatus !== 'Menunggu Keputusan' || currentDecisionOutcome !== 'Belum ada') return null;
  if (outcome === 'Diterima') {
    return { status: 'Dalam Perencanaan', implementationStatus: 'Dalam perencanaan' };
  }
  if (outcome === 'Ditolak') {
    return { status: 'Selesai', implementationStatus: 'Tidak dapat direalisasikan' };
  }
  return null;
}
