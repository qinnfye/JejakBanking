# Jejak Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every user profile (`/users/{userId}`) and its subcollections (`pockets`, `transactions`, `consents`) can only be read, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **Master Gate Sync**: Subcollections (`pockets`, `transactions`, `consents`) must verify via `exists()` / `get()` that the parent `/users/{userId}` document exists (or `existsAfter` during atomic initial batch seeding) and that `ownerId == request.auth.uid == userId`.
3. **Immutable Audit Trail**: Once created, `uid` / `ownerId` and `createdAt` cannot be modified. Outgoing transactions cannot change `amount`, `merchant`, `rail`, or `id`; only the `recalled` flag (`false -> true`) and `updatedAt` may transition via an explicit Recall action.
4. **Protected Pocket Guard**: A Pocket with `isProtected == true` (e.g., `Tabung Kecemasan`) cannot have its balance reduced by client spend updates.
5. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
6. **Path Variable & Payload Size Hardening**: All document IDs (`userId`, `pocketId`, `transactionId`, `consentId`) must match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars. All strings enforce strict `.size()` bounds and `verifiedPins` is bounded to `size() <= 20`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Read**: `GET /users/uid_alice/transactions/tx_1` with `request.auth == null` -> `PERMISSION_DENIED`.
2. **Cross-Tenant PII Read**: `GET /users/uid_bob` signed in as `uid_alice` -> `PERMISSION_DENIED`.
3. **Cross-Tenant List Query**: `LIST /users/uid_bob/pockets` signed in as `uid_alice` -> `PERMISSION_DENIED`.
4. **Unverified Email Spoof**: `CREATE /users/uid_alice` with `email_verified: false` -> `PERMISSION_DENIED`.
5. **Identity Spoofing on Create**: `CREATE /users/uid_alice/transactions/tx_99` with `ownerId: "uid_bob"` -> `PERMISSION_DENIED`.
6. **Shadow / Ghost Field Injection**: `CREATE /users/uid_alice` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **ID Poisoning (Resource Exhaustion)**: `CREATE /users/uid_alice/pockets/${"a".repeat(500)}` -> `PERMISSION_DENIED`.
8. **Client-Forged Timestamp**: `CREATE /users/uid_alice/transactions/tx_2` with `createdAt: "2026-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immutable Field Mutation**: `UPDATE /users/uid_alice/transactions/tx_1` attempting to alter `amount` or `ownerId` -> `PERMISSION_DENIED`.
10. **Terminal State Replay (Recall Reversal)**: `UPDATE /users/uid_alice/transactions/tx_1` where `existing().recalled == true` attempting to set `recalled: false` -> `PERMISSION_DENIED`.
11. **Unbounded Array / Type Poisoning**: `UPDATE /users/uid_alice` setting `verifiedPins` to `[123]` (non-string) or 25 elements -> `PERMISSION_DENIED`.
12. **Protected Pocket Drain**: `UPDATE /users/uid_alice/pockets/tabung` where `existing().isProtected == true` lowering `balance` -> `PERMISSION_DENIED`.
