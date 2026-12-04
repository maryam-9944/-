# Security Specification — Lababa Digital School Hub

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path under `/databases/{database}/documents` is denied unless explicitly permitted by a matching collection rule.
2. **RBAC Integrity (No Self-Escalation)**: Users creating their own `/users/{userId}` document MUST set `role == 'teacher'` and `canReviewSubmissions == false` (except the bootstrapped system admin email `am.braah888@gmail.com` with `email_verified == true` when registering their own record, or verified admins modifying roles). Users CANNOT modify their own `role` or `canReviewSubmissions` fields on update.
3. **PII Isolation**: `/users/{userId}` contains `email` and role metadata; `get` is restricted to `isOwner(userId) || isAdmin()`, and `list` is restricted strictly to `isAdmin()`.
4. **Teacher Submission Integrity**: Teachers can only create `/submissions/{submissionId}` with `teacherUid == request.auth.uid`, `status == 'pending'`, `reviewedBy == ''`, `publishedPlatformId == ''`, and `createdAt == request.time`. They cannot self-approve or modify submissions owned by other teachers.
5. **Approval Gate**: Only verified Admins or Editors with `canReviewSubmissions == true` can approve, reject, or request revisions on `/submissions/{submissionId}`, and only Admins/Editors can publish documents in `/platforms/{platformId}`.
6. **Public Read Isolation**: Unauthenticated visitors may read `/sections`, `/categories`, `/settings/site`, and `/platforms` ONLY where `status == 'published'`. Hidden or pending platforms are strictly invisible to non-editors/non-admins.
7. **Server Timestamps & Path Hardening**: Every document ID path variable must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). All `createdAt` on create and `updatedAt` on create/update must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation (Create User as Admin)**: Unprivileged user creates `/users/{uid}` with `role: "admin"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
2. **Self-Privilege Escalation (Update Role)**: Teacher updates `/users/{uid}` changing `role` to `"editor"` or `canReviewSubmissions` to `true` -> **MUST FAIL (`PERMISSION_DENIED`)**.
3. **PII Harvesting**: Signed-in teacher tries to `list` or `get` another user's `/users/{otherUid}` document -> **MUST FAIL (`PERMISSION_DENIED`)**.
4. **Shadow Field Injection on Platform**: Editor creates `/platforms/{id}` with an undocumented ghost field `shadowFlag: true` -> **MUST FAIL (`PERMISSION_DENIED`)**.
5. **Direct Approval Bypass by Teacher**: Teacher creates `/submissions/{id}` with `status: "approved"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
6. **Impersonated Submission**: Teacher A creates `/submissions/{id}` with `teacherUid: "teacherB_uid"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
7. **Unverified Email Spoofing**: User with `email: "am.braah888@gmail.com"` and `email_verified: false` tries to write `/settings/site` -> **MUST FAIL (`PERMISSION_DENIED`)**.
8. **Hidden Platform Leak**: Unauthenticated visitor tries to `get` or `list` `/platforms` with `status: "hidden"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
9. **ID Poisoning**: User tries to write `/platforms/../../evil` or 300-char ID -> **MUST FAIL (`PERMISSION_DENIED`)**.
10. **URL Injection (`javascript:` scheme)**: User tries to create platform/submission with `url: "javascript:alert(1)"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
11. **Terminal State Tampering**: Teacher attempts to update a submission whose existing `status` is `"approved"` or `"rejected"` -> **MUST FAIL (`PERMISSION_DENIED`)**.
12. **Client-Side Timestamp Forgery**: User creates a submission with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> **MUST FAIL (`PERMISSION_DENIED`)**.
