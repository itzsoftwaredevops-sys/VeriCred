# VeriCred — Requirements Specification & Traceability Matrix

## 1. Executive Summary & Problem Statement

Academic credential fraud represents a pervasive global problem for universities, employers, and professional licensing bodies. Traditional paper diplomas and unauthenticated digital PDF transcripts are vulnerable to forgery, manipulation, and unauthorized alteration. Conversely, traditional centralized verification portals present single points of failure, administrative latency, and recurrent privacy breaches.

**VeriCred** resolves these challenges by introducing a decentralized academic credential issuance and independent verification platform. By pairing **RFC 8785 deterministic JSON canonicalization** with **SHA-256 cryptographic fingerprinting** and **Ethereum blockchain anchoring**, credentials become mathematically verifiable in real time while **strictly preserving zero student Personally Identifiable Information (PII) on-chain**.

---

## 2. Core Functional Requirements (FR)

| Req ID | Requirement | Implementation Status | Technical Artifacts |
|---|---|---|---|
| **FR-01** | Institution administrators can manage students and authorized credential issuers | **Implemented** | `UsersService`, `UsersController`, RBAC `INSTITUTION_ADMIN` |
| **FR-02** | Authorized issuers can create and issue academic credentials | **Implemented** | `CredentialsService.create()`, `POST /credentials` |
| **FR-03** | Every credential must receive a unique credential ID | **Implemented** | UUIDv4 `id` + serial `credentialNumber` (`VC-{gradYear}-{instCode}-{6Hex}`) |
| **FR-04** | Credential data must be deterministically canonicalized before hashing | **Implemented** | RFC 8785 standard in `canonicalizer.util.ts` |
| **FR-05** | SHA-256 must be used to generate the credential integrity fingerprint | **Implemented** | Node.js `crypto.createHash('sha256')` |
| **FR-06** | The credential hash must be anchored to an EVM-compatible blockchain | **Implemented** | `BlockchainService.anchorCredential()`, Sepolia / Hardhat |
| **FR-07** | A smart contract must support credential registration and verification | **Implemented** | `VeriCredRegistry.sol` (Solidity ^0.8.24, AccessControl) |
| **FR-08** | Credentials must have lifecycle states: DRAFT, ACTIVE, SUSPENDED, REVOKED | **Implemented** | `updateStatus()`, `CredentialStatus` enum, on-chain state sync |
| **FR-09** | Students/credential holders can view and share credentials | **Implemented** | Student dashboard, Digital Certificate view (`/credentials/:id`) |
| **FR-10** | Public verifiers can verify credentials without creating an account | **Implemented** | `GET /api/v1/verify/:identifier`, `/verify` portal |
| **FR-11** | Credentials must have QR verification links | **Implemented** | `QRCode.toDataURL()`, `GET /api/v1/verify/:identifier/qr` |
| **FR-12** | Verification must check issuer authenticity, data integrity, blockchain proof, and lifecycle status | **Implemented** | 4-Point Independent Audit Protocol in `VerificationService` |
| **FR-13** | Sensitive personal data must NOT be stored on-chain | **Implemented** | Smart contract anchors only 32-byte `bytes32` fingerprint |
| **FR-14** | Role-based access control (RBAC) enforced server-side | **Implemented** | `RolesGuard`, `JwtAuthGuard`, `SUPER_ADMIN`, `ISSUER`, `STUDENT` |
| **FR-15** | Sensitive actions must generate audit log entries | **Implemented** | `AuditService.log()`, `AuditLog` table in PostgreSQL |
| **FR-16** | Secrets and private keys must never be hard-coded | **Implemented** | `ConfigModule`, `env.validation.ts`, `.env.example` |
| **FR-17** | The system must be testable and documented | **Implemented** | 82 API unit/integration tests, 18 contract tests |
| **FR-18** | End-to-end flow: issuance → anchoring → QR verification | **Implemented** | Verified in CLI demo and Web frontend |

---

## 3. Role-Based Access Control (RBAC) Matrix

| Operation | Super Admin | Institution Admin | Issuer | Student | Public Verifier |
|---|:---:|:---:|:---:|:---:|:---:|
| **Create Institution** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Assign / Revoke Issuer** | ✅ | ✅ (Own Inst) | ❌ | ❌ | ❌ |
| **Draft Credential** | ✅ | ✅ (Own Inst) | ✅ (Own Inst) | ❌ | ❌ |
| **Anchor to Blockchain** | ✅ | ✅ (Own Inst) | ✅ (Own Inst) | ❌ | ❌ |
| **Suspend Credential** | ✅ | ✅ (Own Inst) | ✅ (Own Inst) | ❌ | ❌ |
| **Reactivate Credential** | ✅ | ✅ (Own Inst) | ✅ (Own Inst) | ❌ | ❌ |
| **Revoke Credential** | ✅ | ✅ (Own Inst) | ✅ (Own Inst) | ❌ | ❌ |
| **View Own Credentials** | ✅ | ✅ | ✅ | ✅ (Own Only) | ❌ |
| **View Audit Trail** | ✅ | ✅ (Own Inst) | ❌ | ❌ | ❌ |
| **Public 4-Point Verification**| ✅ | ✅ | ✅ | ✅ | ✅ (Zero Auth) |
| **Scan / Fetch QR Code** | ✅ | ✅ | ✅ | ✅ | ✅ (Zero Auth) |

---

## 4. Non-Functional Requirements (NFR)

1. **Security & Cryptographic Rigor**:
   - Password hashing via bcrypt (10 rounds).
   - JWT tokens (15m expiration) paired with cryptographically random refresh tokens (7d expiration) and reuse detection.
   - Throttler rate limiting to mitigate denial of service.
2. **Privacy (Zero-PII On-Chain)**:
   - Full student transcripts, names, emails, and matriculation numbers remain encrypted in private database storage.
   - Smart contracts record only `bytes32` hashes, issuer addresses, and timestamps.
3. **Idempotency & Race Condition Prevention**:
   - State transition guards prevent duplicate submissions (`ANCHORING_PENDING` lockout).
   - Re-anchoring of active credentials is computationally rejected.
