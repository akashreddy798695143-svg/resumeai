# Security Specification for Resume Versioning

## Data Invariants
- Resume versions are stored in `/users/{userId}/resumeVersions/{versionId}`.
- A user can ONLY read and write their own resume versions.
- Users cannot modify the `timestamp` or `userId` (if stored) after creation.

## The "Dirty Dozen" Payloads (for testing)
1. Read another user's resume version.
2. Write to another user's resume version path.
3. Update `timestamp` to past/future.
4. Inject a huge JSON into `analysis` field (e.g., 5MB).
5. Inject massive string into `resumeText`.
6. Write to `/users/evil/resumeVersions/maliciousId` while authenticated as gooduser.
7. Attempt to create a version without `resumeText`.
8. Attempt to create a version without `analysis`.
9. Attempt to create a version without `timestamp` (although serverTimestamp() should fill it, the rules should enforce it via `incoming().timestamp == request.time`).
10. Attempt to update a field by bypassing `hasOnly()`.
11. Attempt to write to `/foo/bar` (outside of users collection).
12. Attempt to create a document with illegal characters in ID.
