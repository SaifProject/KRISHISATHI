# KRISHISATHI AI — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Isolation**: Every user account (`/users/{userId}`) and farm workspace (`/farms/{userId}`) and its subcollections (`tasks`, `diagnoses`, `recommendations`) are readable and writable ONLY by the matching verified Firebase Auth UID (`request.auth.uid == userId && request.auth.token.email_verified == true`) or a verified admin.
2. **Master Gate on Subcollections**: A document under `/farms/{userId}/tasks/{taskId}`, `/farms/{userId}/diagnoses/{diagnosisId}`, or `/farms/{userId}/recommendations/{recId}` cannot be created or updated unless the parent `/farms/{userId}` document already exists and has `data.uid == request.auth.uid`.
3. **No Self-Assigned Privileges**: A standard user creating `/users/{userId}` MUST set `role == 'farmer'` or `'extension_worker'` (never `'admin'`), and cannot write `/admins/{userId}` or `/knowledge_articles/{articleId}`.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `authorUid`, `reporterUid`, and `createdAt` are immutable after creation. `createdAt == request.time` on create; `updatedAt == request.time` on update.
5. **Terminal State Locking**: Once a `feedback_issues/{issueId}` document reaches `status == 'resolved'`, non-admin users cannot modify it again.
6. **Bounded Strings & Arrays**: All string fields have strict `.size()` upper bounds, all ID path variables pass `isValidId()`, and `crops` arrays are bounded to `<= 15` items.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing (Farm Create)**: User A creates `/farms/userB` with `uid: "userB"` -> `PERMISSION_DENIED`.
2. **Self-Admin Privilege Escalation**: Non-admin user creates `/users/userA` with `role: "admin"` -> `PERMISSION_DENIED`.
3. **Ghost Field Shadow Update**: Owner updates `/farms/userA` adding `isVerified: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Unverified Email Bypass**: Authenticated token with `email_verified: false` tries to write `/farms/userA` -> `PERMISSION_DENIED`.
5. **Email Spoof Admin Check**: User with `email: "ashrafulsaif23@gmail.com"` and `email_verified: false` tries to create `/knowledge_articles/kb-1` -> `PERMISSION_DENIED`.
6. **Orphaned Subcollection Write**: User creates `/farms/userA/tasks/task-1` before `/farms/userA` exists -> `PERMISSION_DENIED` (Master Gate).
7. **PII Cross-Read**: User B attempts `get` on `/users/userA` -> `PERMISSION_DENIED`.
8. **Blanket List Query Scraping**: User B attempts `list` on `/feedback_issues` without filtering by `reporterUid == userB` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (Oversized ID)**: User attempts to create `/farms/userA/tasks/<200-char-id>` -> `PERMISSION_DENIED` (`isValidId`).
10. **Value Poisoning (Invalid Type/Length)**: Owner updates `totalLandDecimals: -50` or `nameEn` > 120 chars -> `PERMISSION_DENIED` (`isValidFarmProfile`).
11. **Timestamp Forgery**: Owner creates task with backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Terminal State Tampering**: Non-admin updates `/feedback_issues/fb-1` whose existing `status == 'resolved'` -> `PERMISSION_DENIED`.
