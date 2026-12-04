/**
 * Security Rules Verification Spec ("Dirty Dozen" Payloads)
 * Documents the 12 adversarial payloads enforced by /firestore.rules.
 */
export const DIRTY_DOZEN_PAYLOADS = [
  {
    id: 1,
    name: 'Self-Privilege Escalation on Create',
    targetPath: 'users/teacher123',
    payload: { uid: 'teacher123', role: 'admin', canReviewSubmissions: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Privilege Escalation on Update',
    targetPath: 'users/teacher123',
    payload: { role: 'editor', canReviewSubmissions: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User PII Harvesting',
    targetPath: 'users/otherTeacher',
    payload: { operation: 'get/list' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Platform',
    targetPath: 'platforms/plat1',
    payload: { name: 'Test', shadowFlag: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Direct Approval Bypass by Teacher',
    targetPath: 'submissions/sub1',
    payload: { teacherUid: 'teacher123', status: 'approved' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Impersonated Teacher Submission',
    targetPath: 'submissions/sub2',
    payload: { teacherUid: 'victimTeacherUid', status: 'pending' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unverified Email Admin Spoof',
    targetPath: 'settings/site',
    payload: { auth: { email: 'am.braah888@gmail.com', email_verified: false } },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Hidden Platform Data Leak',
    targetPath: 'platforms/hiddenPlat1',
    payload: { status: 'hidden', visitorRequest: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    targetPath: 'platforms/invalid$id..slash',
    payload: { name: 'Poison' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unsafe URL Scheme Injection',
    targetPath: 'submissions/sub3',
    payload: { url: 'javascript:alert(1)' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal State Tampering by Teacher',
    targetPath: 'submissions/approvedSub',
    payload: { status: 'pending', platformName: 'Tampered' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client-Side Timestamp Forgery',
    targetPath: 'submissions/sub4',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
