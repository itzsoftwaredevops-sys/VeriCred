# VeriCred — Security Architecture & Threat Model

## 1. Security Philosophy & Architectural Invariants

VeriCred is designed under a **Zero-Trust, Defense-in-Depth, and Privacy-by-Design** security framework. In academic credentialing, preserving student privacy under global data protection regulations (such as GDPR and NDPR) while providing immutable mathematical proof of authenticity requires strict architectural boundaries:

1. **Zero-PII On-Chain Guarantee**: Under no circumstance is student Personally Identifiable Information (name, matriculation number, grades, email, national ID) transmitted to or recorded on the blockchain. The smart contract acts exclusively as an immutable state registry anchoring 32-byte cryptographic commitments (`bytes32` fingerprints).
2. **Deterministic Cryptographic Invariance**: Credential fingerprinting is governed by **RFC 8785 JSON Canonicalization**. Field re-ordering, whitespace alterations, or casing discrepancies cannot produce false integrity mismatches.
3. **Backend Relayer Principle of Least Privilege**: The backend relayer wallet operates exclusively with the minimum privileges necessary on the testnet registry (`ISSUER_ROLE`). The relayer never handles mainnet assets, never holds unmetered authority, and never exposes its private key to the frontend client.
4. **Tenant Isolation**: Institution administrators and issuers are cryptographically and logically isolated to their institutional boundary. Cross-tenant access is rejected and audited.

---

## 2. Threat Modeling (STRIDE Classification)

| STRIDE Category | Threat Description | Attack Vector | VeriCred Mitigation Strategy |
|---|---|---|---|
| **Spoofing** | Adversary impersonates an accredited university or authorized issuer | Rogue wallet or stolen credentials creating certificates | • Role-Based Access Control (`RolesGuard`) enforces institutional credentials server-side.<br>• Smart contract verifies issuer wallet possesses `ISSUER_ROLE` on-chain.<br>• University public address is published in the institutional registry. |
| **Tampering** | Forger alters academic grades, degree class, or recipient name | Manipulating database rows or intercepting client payloads | • RFC 8785 canonicalization + SHA-256 fingerprinting detects even a 1-bit alteration.<br>• 4-Point verification recomputes hash and cross-examines it against the immutable blockchain anchor.<br>• Tampered records yield immediate `INTEGRITY_MISMATCH` verdicts. |
| **Repudiation** | Institution denies having issued a fraudulent or erroneous degree | Institution claims unauthorized database modification | • `AuditLog` records actor ID, timestamp, IP address, user-agent, and JSON diffs.<br>• On-chain anchoring produces irreversible Ethereum block height and transaction hash signed by the issuer. |
| **Information Disclosure** | Data breach exposes student grades, matriculation numbers, or PII | Scraping public blockchain ledgers or eavesdropping | • Zero-PII on-chain: Only SHA-256 hashes (`0x...`) are on-chain.<br>• All sensitive REST endpoints require JWT bearer tokens.<br>• Passwords and refresh tokens stored strictly as cryptographic hashes. |
| **Denial of Service** | Flooding verification endpoints or exhausting relayer gas | DDoS attacks or spamming the public `/verify` endpoint | • NestJS Throttler (`ThrottlerGuard`) enforces a strict rate limit (100 requests per 60 seconds per IP).<br>• Backend relayer enforces queue concurrency locking (`ANCHORING_PENDING`) preventing duplicate in-flight transactions. |
| **Elevation of Privilege** | Student or staff attempts to issue credentials or access other universities | Parameter tampering (`institutionId`) in HTTP requests | • `InstitutionBoundaryGuard` enforces server-side ownership checks.<br>• Client-supplied `institutionId` and `issuerId` in DTOs are ignored in favor of verified JWT session tokens. |

---

## 3. Cryptographic Pipeline: Zero-PII & RFC 8785

### 3.1 The Canonicalization Invariant
A standard JSON payload `{ "a": 1, "b": 2 }` and `{ "b": 2, "a": 1 }` represent identical logical data but generate completely different SHA-256 hashes if hashed as raw strings. 

VeriCred eliminates this vulnerability by enforcing **RFC 8785 (JSON Canonicalization Scheme - JCS)**:
1. Object keys are lexicographically sorted by UTF-16 code units.
2. Floating-point numbers and integers are serialized with standard ECMAScript representation.
3. Whitespace outside string literals is completely stripped.
4. Escaped characters follow canonical Unicode representations.

```mermaid
flowchart TD
    A["Raw Credential Input<br/>(Student PII + Grades)"] --> B["Filter Mutable Fields<br/>(Strip DB IDs, Timestamps, TxHash)"]
    B --> C["Canonical JSON Payload<br/>(CanonicalCredentialPayload)"]
    C --> D["RFC 8785 Canonicalizer<br/>(canonicalize utility)"]
    D --> E["Normalized JSON String"]
    E --> F["SHA-256 Hash Function<br/>(Node.js crypto)"]
    F --> G["32-Byte Cryptographic Fingerprint<br/>(canonicalHash: 0x...)"]
    G --> H["Blockchain Relayer<br/>(VeriCredRegistry.sol)"]
    G --> I["PostgreSQL Database<br/>(Credential.canonicalHash)"]

    style G fill:#22c55e,stroke:#15803d,color:#ffffff
    style H fill:#3b82f6,stroke:#1d4ed8,color:#ffffff
```

### 3.2 Canonical Payload Specification
Only immutable academic facts are included in `CanonicalCredentialPayload`:
```typescript
export interface CanonicalCredentialPayload {
  credentialId: string;               // UUIDv4
  credentialNumber: string;           // "VC-2026-FUTA-001042"
  institutionCode: string;            // "FUTA"
  institutionIssuerAddress: string;   // "0x70997970c51812dc3a010c7d01b50e0d17dc79c8"
  recipientName: string;              // Normalized string
  recipientMatric: string;            // Normalized string
  degreeTitle: string;                // Normalized string
  degreeClass: string;                // Normalized string
  major: string;                      // Normalized string
  gpa: number | null;                 // Formatted float (e.g. 4.85)
  graduationDate: string;             // ISO-8601 UTC date ("2026-06-25T00:00:00.000Z")
  metadata?: Record<string, any>;     // Additional academic attributes
}
```
*Mutable fields such as `createdAt`, `updatedAt`, `txHash`, `blockNumber`, `statusReason`, and database internal integer IDs are strictly excluded from canonicalization.*

---

## 4. Smart Contract Security (`VeriCredRegistry.sol`)

The Solidity contract utilizes audited **OpenZeppelin Contracts v5**:
- `AccessControl`: Role-based permissioning with `DEFAULT_ADMIN_ROLE`, `INSTITUTION_ADMIN_ROLE`, and `ISSUER_ROLE`.
- `Pausable`: Emergency circuit breaker allowing administrators to pause registrations during security incidents.

### 4.1 On-Chain Immutability Controls
1. **Re-registration Prevention**:
   ```solidity
   if (credentials[fingerprint].registeredAt != 0) {
       revert CredentialAlreadyRegistered(fingerprint);
   }
   ```
   Once a fingerprint is registered on-chain, it can never be overwritten, re-assigned, or modified.
2. **Permanent Revocation Invariant**:
   ```solidity
   if (currentStatus == CredentialStatus.REVOKED) {
       revert CredentialAlreadyRevoked(fingerprint);
   }
   ```
   A revoked credential can **never** be reactivated under any circumstance.
3. **Zero-Address & Zero-Fingerprint Guards**:
   All methods strictly validate `fingerprint != bytes32(0)` and `credentialId.length > 0`.

---

## 5. Backend Relayer Security

VeriCred implements the **Backend Relayer Pattern** to achieve seamless institutional user experience without requiring registrar staff or university deans to manage gas fees or browser extensions (e.g. MetaMask) during credential issuance:

1. **Private Key Storage**: The relayer private key is stored exclusively in server environment variables (`RELAYER_PRIVATE_KEY`). It is never checked into Git, never bundled in frontend code, and never returned in API payloads.
2. **Scope Limitation**: The relayer only interacts with the verified `VeriCredRegistry` contract address specified in `CONTRACT_ADDRESS`.
3. **Concurrency Locking**: When an anchor request is received, the database state transitions to `ANCHORING_PENDING`. Duplicate requests for the same credential are automatically rejected (`409 Conflict`), preventing double-spend and race conditions.
4. **Testnet-Only Rule**: The relayer is configured strictly for **Ethereum Sepolia Testnet (Chain ID 11155111)** and local Hardhat (Chain ID 31337). Mainnet broadcasting is strictly prohibited.

---

## 6. Authentication, Session Security & Token Rotation

1. **Password Security**: Passwords are salted and hashed using `bcrypt` with 10 salt rounds.
2. **Access Token Lifespan**: JWT access tokens are short-lived (**15 minutes**) and contain only non-sensitive claims (`sub`, `email`, `role`, `institutionId`).
3. **Cryptographic Refresh Token Rotation**:
   - Refresh tokens are 32-byte cryptographically secure random hex strings (`crypto.randomBytes(32)`).
   - Only the **SHA-256 hash** of the refresh token is stored in the database (`RefreshToken.tokenHash`). Plaintext refresh tokens are never persisted.
4. **Automatic Token Reuse Detection**:
   - When a refresh token is presented, if it is flagged as `isRevoked: true`, this indicates a compromised session (token theft/replay).
   - The system immediately invalidates **ALL active refresh tokens** for that user and writes a high-priority `AUTH_REFRESH_REUSE_DETECTED` security audit log.

---

## 7. Network & Application Defense

1. **Rate Limiting**: NestJS `@nestjs/throttler` protects API endpoints from brute-force authentication attacks and DoS flooding (100 requests per 60 seconds).
2. **CORS Enforcement**: Cross-Origin Resource Sharing is locked down to the designated `FRONTEND_URL` in production.
3. **Data Validation**: Strict DTO whitelisting (`class-validator`, `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`) blocks prototype pollution and unexpected payload properties.
