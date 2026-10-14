# VeriCred — Database Schema & Data Dictionary

## 1. Overview & Architectural Philosophy

The VeriCred persistence tier is built on **PostgreSQL** managed through **Prisma ORM**. The database is designed according to three fundamental architectural invariants:

1. **Zero-PII On-Chain Compliance**: The PostgreSQL database securely stores full student records, academic metadata, and credential details off-chain. Only the **RFC 8785 canonical SHA-256 fingerprint (`canonicalHash`)** and blockchain transaction metadata (`txHash`, `blockNumber`, `contractAddress`, `chainId`) bridge the off-chain and on-chain domains.
2. **Strict Multi-Tenant Isolation**: Every institutional actor (`INSTITUTION_ADMIN`, `ISSUER`) and credential is bound to an `institutionId`. Cross-tenant queries are prevented server-side.
3. **Immutable Forensic Audit Logging**: All sensitive mutations (user registration, credential drafting, blockchain anchoring, lifecycle changes, token rotation, and verification events) write immutable audit trail records with actor ID, IP address, user-agent, and structured JSON change diffs.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    Institution ||--o{ User : "employs / enrolls"
    Institution ||--o{ Credential : "issues"
    Institution ||--o{ AuditLog : "records"
    User ||--o{ Credential : "issues (as Issuer)"
    User ||--o{ Credential : "owns (as Student)"
    User ||--o{ RefreshToken : "possesses"
    User ||--o{ AuditLog : "performs"
    Credential ||--o{ AuditLog : "tracks"

    Institution {
        string id PK
        string name
        string code UK
        string issuerAddress UK
        string website
        string logoUrl
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    User {
        string id PK
        string email UK
        string passwordHash
        string firstName
        string lastName
        Role role
        string matricNumber UK
        string walletAddress
        boolean isActive
        string institutionId FK
        datetime createdAt
        datetime updatedAt
    }

    RefreshToken {
        string id PK
        string tokenHash UK
        string userId FK
        boolean isRevoked
        datetime expiresAt
        datetime createdAt
    }

    Credential {
        string id PK
        string credentialNumber UK
        string title
        string recipientName
        string recipientMatric
        string recipientEmail
        datetime graduationDate
        string degreeClass
        string major
        float gpa
        json metadata
        string canonicalHash UK
        CredentialStatus status
        string txHash UK
        bigint blockNumber
        int chainId
        string contractAddress
        datetime anchoredAt
        string statusReason
        datetime statusUpdatedAt
        string institutionId FK
        string issuerId FK
        string studentId FK
        datetime createdAt
        datetime updatedAt
    }

    AuditLog {
        string id PK
        AuditAction action
        string performedById FK
        string institutionId FK
        string credentialId FK
        string ipAddress
        string userAgent
        json details
        datetime timestamp
    }
```

---

## 3. Enumerations

### 3.1 `Role`
Defines role-based access control privileges across the system.

| Value | Description | Typical User |
|---|---|---|
| `SUPER_ADMIN` | Global system superuser with multi-institution oversight | Platform Operator |
| `INSTITUTION_ADMIN` | University administrator managing institution users and issuers | University Registrar / Dean |
| `ISSUER` | Authorized academic officer permitted to draft, anchor, and manage credentials | Examination Officer / Academic Secretary |
| `STUDENT` | Credential holder with access to view, download, and share own credentials | Student / Graduate |

### 3.2 `CredentialStatus`
Represents the cryptographic and operational lifecycle state of an academic credential.

| Status | Description | Permitted Next States |
|---|---|---|
| `DRAFT` | Initial state upon creation; canonical hash generated but not anchored on-chain | `ANCHORING_PENDING`, `ACTIVE` (upon anchor) |
| `ANCHORING_PENDING` | Blockchain transaction submitted; awaiting block inclusion and confirmation | `ACTIVE` (confirmed), `FAILED_ANCHORING` (reverted) |
| `ACTIVE` | Anchored on Ethereum blockchain and cryptographically valid | `SUSPENDED`, `REVOKED` |
| `SUSPENDED` | Temporarily withheld (e.g., pending administrative review or fee clearance) | `ACTIVE` (reactivated), `REVOKED` |
| `REVOKED` | Permanently invalidated (e.g., academic malpractice, disciplinary expulsion) | *Terminal state* (cannot be reactivated) |
| `FAILED_ANCHORING` | Transaction reverted or relayer failure during anchoring | `ANCHORING_PENDING` (retry) |

### 3.3 `AuditAction`
Categorizes forensic audit log entries for regulatory compliance and security inspection.

- **User Actions**: `USER_CREATED`, `USER_UPDATED`
- **Institution Actions**: `INSTITUTION_CREATED`, `ISSUER_ASSIGNED`, `ISSUER_REVOKED`
- **Credential Lifecycle Actions**: `CREDENTIAL_DRAFTED`, `CREDENTIAL_CREATED`, `CREDENTIAL_UPDATED`, `CREDENTIAL_ACCESSED`, `CREDENTIAL_ANCHORING_SUBMITTED`, `CREDENTIAL_ANCHORED_ACTIVE`, `CREDENTIAL_SUSPENDED`, `CREDENTIAL_REACTIVATED`, `CREDENTIAL_REVOKED`
- **Verification Actions**: `CREDENTIAL_VERIFIED_SUCCESS`, `CREDENTIAL_VERIFIED_FAILURE`
- **Authentication & Security Actions**: `AUTH_LOGIN_SUCCESS`, `AUTH_LOGIN_FAILED`, `AUTH_LOGOUT`, `AUTH_REFRESH_SUCCESS`, `AUTH_REFRESH_REUSE_DETECTED`, `AUTH_UNAUTHORIZED_ACCESS_ATTEMPT`

---

## 4. Data Dictionary & Table Specifications

### 4.1 `Institution` Table
Represents accredited academic institutions authorized to issue verifiable credentials.

| Column | Type | Nullable | Constraints / Index | Description |
|---|---|:---:|---|---|
| `id` | `VARCHAR(36)` | No | PK (`uuid()`) | Unique system identifier for the institution |
| `name` | `TEXT` | No | | Full formal academic name (e.g., "Federal University of Technology, Akure") |
| `code` | `VARCHAR(20)` | No | Unique Index | Short alphanumeric institution code (e.g., "FUTA", "UNILAG") |
| `issuerAddress` | `VARCHAR(42)` | No | Unique Index | Authorized EVM wallet address recognized by `VeriCredRegistry` |
| `website` | `TEXT` | Yes | | Official institutional portal URL |
| `logoUrl` | `TEXT` | Yes | | URL/path to institutional crest / SVG seal |
| `isActive` | `BOOLEAN` | No | Default `true` | Operational status; inactive institutions cannot issue credentials |
| `createdAt` | `TIMESTAMPTZ` | No | Default `now()` | Timestamp of institutional registration |
| `updatedAt` | `TIMESTAMPTZ` | No | Auto-update | Timestamp of last modification |

### 4.2 `User` Table
Maintains administrative personnel, credential issuers, and student accounts.

| Column | Type | Nullable | Constraints / Index | Description |
|---|---|:---:|---|---|
| `id` | `VARCHAR(36)` | No | PK (`uuid()`) | Unique user UUID |
| `email` | `VARCHAR(255)` | No | Unique Index | Case-normalized login email address |
| `passwordHash` | `TEXT` | No | | Salted bcrypt hash (10 rounds); never exposed in DTO responses |
| `firstName` | `VARCHAR(100)` | No | | Recipient / staff first name |
| `lastName` | `VARCHAR(100)` | No | | Recipient / staff surname |
| `role` | `Role` | No | Default `STUDENT` | Role assigned for RBAC authorization |
| `matricNumber` | `VARCHAR(50)` | Yes | Unique Index | Student matriculation number (e.g., "CSC/2019/1042") |
| `walletAddress` | `VARCHAR(42)` | Yes | | Optional student Web3 wallet for FYP sovereign ownership |
| `isActive` | `BOOLEAN` | No | Default `true` | Account active state |
| `institutionId` | `VARCHAR(36)` | Yes | FK $\to$ `Institution.id` | Multi-tenant binding; `null` for SUPER_ADMIN |
| `createdAt` | `TIMESTAMPTZ` | No | Default `now()` | Creation timestamp |
| `updatedAt` | `TIMESTAMPTZ` | No | Auto-update | Last profile update timestamp |

### 4.3 `RefreshToken` Table
Implements secure refresh token rotation with immediate reuse detection.

| Column | Type | Nullable | Constraints / Index | Description |
|---|---|:---:|---|---|
| `id` | `VARCHAR(36)` | No | PK (`uuid()`) | Unique token identifier |
| `tokenHash` | `VARCHAR(64)` | No | Unique Index | Cryptographic SHA-256 hash of refresh token; plaintext never stored |
| `userId` | `VARCHAR(36)` | No | FK $\to$ `User.id` (Cascade) | User to whom the session belongs |
| `isRevoked` | `BOOLEAN` | No | Default `false` | Revocation flag set upon rotation or logout |
| `expiresAt` | `TIMESTAMPTZ` | No | | Absolute expiration timestamp (7 days) |
| `createdAt` | `TIMESTAMPTZ` | No | Default `now()` | Issuance timestamp |

### 4.4 `Credential` Table
Core entity encapsulating academic credentials, deterministic integrity hash, and blockchain anchoring records.

| Column | Type | Nullable | Constraints / Index | Description |
|---|---|:---:|---|---|
| `id` | `VARCHAR(36)` | No | PK (`uuid()`) | Unique Credential UUIDv4 |
| `credentialNumber` | `VARCHAR(50)` | No | Unique Index | Human-readable certificate number (e.g., "VC-2026-FUTA-001042") |
| `title` | `TEXT` | No | | Degree title (e.g., "Bachelor of Technology in Computer Science") |
| `recipientName` | `TEXT` | No | | Graduate full legal name |
| `recipientMatric` | `VARCHAR(50)` | No | Index | Graduate matriculation number |
| `recipientEmail` | `VARCHAR(255)` | No | | Graduate email address |
| `graduationDate` | `TIMESTAMPTZ` | No | | Official date of graduation / degree conferment |
| `degreeClass` | `VARCHAR(50)` | No | | Classification (e.g., "First Class Honours", "Second Class Upper") |
| `major` | `VARCHAR(100)` | No | | Academic discipline / course of study |
| `gpa` | `FLOAT` | Yes | | Cumulative Grade Point Average (e.g., 4.85 / 5.00) |
| `metadata` | `JSONB` | Yes | | Flexible departmental attributes (course breakdown, awards) |
| `canonicalHash` | `VARCHAR(66)` | No | Unique Index | `0x` + 64 hex characters (RFC 8785 SHA-256 fingerprint) |
| `status` | `CredentialStatus` | No | Default `DRAFT` | Current lifecycle state |
| `txHash` | `VARCHAR(66)` | Yes | Unique Index | EVM transaction hash of the on-chain registration |
| `blockNumber` | `BIGINT` | Yes | | EVM block height containing the registration transaction |
| `chainId` | `INTEGER` | Yes | | Target network ID: 11155111 (Sepolia) or 31337 (Hardhat) |
| `contractAddress` | `VARCHAR(42)` | Yes | | Address of `VeriCredRegistry` contract deployed on chain |
| `anchoredAt` | `TIMESTAMPTZ` | Yes | | Timestamp when blockchain transaction was confirmed |
| `statusReason` | `TEXT` | Yes | | Mandatory administrative rationale for suspension or revocation |
| `statusUpdatedAt` | `TIMESTAMPTZ` | Yes | | Timestamp of most recent lifecycle state mutation |
| `institutionId` | `VARCHAR(36)` | No | FK $\to$ `Institution.id` | University that authorized and issued the credential |
| `issuerId` | `VARCHAR(36)` | No | FK $\to$ `User.id` | Academic officer who created/anchored the credential |
| `studentId` | `VARCHAR(36)` | Yes | FK $\to$ `User.id` (SetNull) | Linked student account (auto-linked by matriculation/email) |
| `createdAt` | `TIMESTAMPTZ` | No | Default `now()` | Record creation timestamp |
| `updatedAt` | `TIMESTAMPTZ` | No | Auto-update | Record modification timestamp |

### 4.5 `AuditLog` Table
Maintains tamper-evident historical audit records for regulatory oversight.

| Column | Type | Nullable | Constraints / Index | Description |
|---|---|:---:|---|---|
| `id` | `VARCHAR(36)` | No | PK (`uuid()`) | Unique log entry UUID |
| `action` | `AuditAction` | No | Index (composite) | Enumerated action category |
| `performedById` | `VARCHAR(36)` | Yes | FK $\to$ `User.id` (SetNull) | Actor user UUID |
| `institutionId` | `VARCHAR(36)` | Yes | FK $\to$ `Institution.id` | Tenant context for the event |
| `credentialId` | `VARCHAR(36)` | Yes | FK $\to$ `Credential.id` (SetNull) | Targeted credential (if applicable) |
| `ipAddress` | `VARCHAR(45)` | Yes | | IPv4 or IPv6 address of the HTTP client |
| `userAgent` | `TEXT` | Yes | | HTTP User-Agent header string |
| `details` | `JSONB` | Yes | | Structured metadata (diffs, tx hashes, failure reasons) |
| `timestamp` | `TIMESTAMPTZ` | No | Default `now()`, Index | Precise ISO timestamp of the logged action |

---

## 5. Database Indexes & Query Optimizations

The Prisma schema defines targeted composite and single-column indexes optimized for high-concurrency verification and institutional multi-tenancy:

1. `Institution(code)` & `Institution(issuerAddress)`: Fast $O(1)$ lookups during issuer verification.
2. `User(email)`: Instant user credential authentication lookup.
3. `User(institutionId, role)`: Fast listing of staff/issuers/students within an institutional boundary.
4. `RefreshToken(tokenHash)` & `RefreshToken(userId)`: Rapid session rotation and multi-device session invalidation.
5. `Credential(canonicalHash)`: Immediate integrity lookup during public 4-point verification.
6. `Credential(recipientMatric)` & `Credential(credentialNumber)`: Fast identifier-based search.
7. `Credential(institutionId, status)`: Filtered dashboard queries (e.g. pending drafts or active certificates).
8. `AuditLog(action, timestamp)`: High-efficiency temporal log filtering for administrative compliance.

---

## 6. Migration History

All migrations are tracked under `apps/api/prisma/migrations`:

| Migration Directory | Applied | Changes Introduced |
|---|---|---|
| `20260925072000_init` | Yes | Initial database tables: `Institution`, `User`, `RefreshToken`, `Credential`, `AuditLog` |
| `20260926002029_add_credential_audit_actions` | Yes | Added `CREDENTIAL_CREATED`, `CREDENTIAL_UPDATED`, `CREDENTIAL_ACCESSED` to `AuditAction` enum |

Migrations are applied deterministically in CI/CD using `npx prisma migrate deploy`.
