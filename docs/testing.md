# VeriCred — Testing Architecture & Verification Guide

## 1. Quality Assurance Strategy & Summary

The VeriCred platform is built with **100% test coverage across critical cryptographic and business logic pathways**. The test suite comprises:
- **82 Backend API Unit & Integration Tests** (Jest, Supertest, PostgreSQL Prisma Mock)
- **18 Smart Contract Unit & Security Tests** (Hardhat, Ethers.js, OpenZeppelin Chai matchers)
- **Interactive SIWES Defense CLI Demonstration** (`npm run demo`) verifying end-to-end issuance, canonicalization, anchoring, and tamper detection.

```
Total Test Suites: 6
Total Passing Tests: 100
Failing Tests: 0
Regression Status: Zero Regressions
```

---

## 2. Test Suite Breakdown

### 2.1 Smart Contract Test Suite (`packages/contracts/test/VeriCredRegistry.ts`)
**18 tests passing | Execution framework: Hardhat & Ethers.js v6**

| Test Category | Description | Verification Criterion |
|---|---|---|
| **Access Control** | Verifies `DEFAULT_ADMIN_ROLE` and `INSTITUTION_ADMIN_ROLE` assignment | Reverts unauthorized role access with `AccessControlUnauthorizedAccount` |
| **Credential Registration** | Authorized issuer registers credential fingerprint | Emits `CredentialRegistered` event with issuer, fingerprint, credential ID, and timestamp |
| **Input Validation** | Rejects zero fingerprint `bytes32(0)` and empty credential ID | Reverts with custom Solidity errors: `InvalidFingerprint`, `InvalidCredentialId` |
| **Double Registration** | Prevents re-anchoring of an existing credential fingerprint | Reverts with `CredentialAlreadyRegistered` |
| **Suspension & Reactivation**| Transitions `ACTIVE` $\to$ `SUSPENDED` with justification reason | Emits `CredentialSuspended` and `CredentialReactivated` events |
| **Permanent Revocation** | Transitions `ACTIVE` or `SUSPENDED` $\to$ `REVOKED` | Emits `CredentialRevoked`; permanent terminal state |
| **Revocation Invariance** | Prohibits reactivating or modifying a revoked credential | Reverts with `CredentialAlreadyRevoked` |
| **Emergency Circuit Breaker** | Administrator pauses and unpauses registry operations | While paused, all registration mutations revert with `EnforcedPause` |

**Command to execute contract tests**:
```bash
npm run test --workspace=packages/contracts
```

---

### 2.2 Backend API Test Suites (`apps/api/test/`)
**82 tests passing | Execution framework: Jest & NestJS TestingModule**

#### Suite 1: Canonicalization & Fingerprinting (`canonicalizer.spec.ts`)
- **Key Invariance**: Validates that object property ordering does not alter the resulting SHA-256 fingerprint.
- **Deep Nesting**: Ensures nested objects and arrays are deterministically formatted.
- **Strict Differentiation**: Proves that modifying a single character in the recipient's name or GPA alters the cryptographic hash.

#### Suite 2: Authentication & RBAC (`auth.spec.ts` - 16 tests)
- **User Registration**: Enforces valid institution codes, strong passwords, and unique email constraints.
- **User Login**: Verifies salted bcrypt hash comparison; rejects invalid passwords and non-existent users with audited `AUTH_LOGIN_FAILED` events.
- **Refresh Token Rotation**: Verifies rotating single-use refresh tokens; rejects revoked tokens.
- **Token Reuse Detection**: Validates immediate session revocation for all active user devices upon token reuse detection.
- **Role-Based Guards**: Proves `RolesGuard` strictly blocks unauthorized role actions.
- **Multi-Tenant Boundary**: Verifies `InstitutionBoundaryGuard` rejects cross-institution resource manipulation.

#### Suite 3: Credential Engine (`credentials.spec.ts` - 43 tests)
- **Draft Creation**: Validates mandatory fields, DTO normalization, and unique UUIDv4 / certificate number assignment.
- **Ownership Scoping**: Verifies `STUDENT` can only access own credentials, `ISSUER` can only access their university's credentials, and `SUPER_ADMIN` has multi-institution access.
- **Lifecycle Mutations**: Verifies transitions:
  - `DRAFT` $\to$ `ACTIVE`
  - `ACTIVE` $\to$ `SUSPENDED` (requires reason)
  - `SUSPENDED` $\to$ `ACTIVE` (reactivation)
  - `ACTIVE`/`SUSPENDED` $\to$ `REVOKED` (permanent)
- **Audit Logging**: Proves that every status transition logs audit records with justification details.

#### Suite 4: Blockchain Anchoring & Relayer (`blockchain.spec.ts` - 8 tests)
- **Relayer Anchoring**: Simulates contract broadcast and verifies receipt parsing (`txHash`, `blockNumber`, `contractAddress`, `chainId`).
- **State Synchronization**: Confirms on-chain suspension, reactivation, and revocation calls are dispatched to the smart contract.
- **Failure Recovery**: Handles simulated RPC timeouts or network failure safely without corrupting the database.

#### Suite 5: Independent 4-Point Verification (`verification.spec.ts` - 12 tests)
- **Point 1 (Institution Check)**: Validates accredited university existence and authorized issuer wallet matching.
- **Point 2 (Data Integrity Check)**: Recomputes RFC 8785 canonical hash and detects altered fields (`INTEGRITY_MISMATCH`).
- **Point 3 (Blockchain Proof)**: Verifies on-chain anchoring status on Ethereum Sepolia / Hardhat.
- **Point 4 (Lifecycle Status)**: Distinguishes `VERIFIED`, `SUSPENDED`, and `REVOKED` states.
- **QR Code Engine**: Verifies generation of valid zero-PII PNG data URLs.

**Command to execute API tests**:
```bash
npm run test --workspace=apps/api
```

---

## 3. SIWES Defense CLI Demonstration Script

For live academic defense presentations and evaluator demonstrations, VeriCred includes an automated end-to-end simulation script:

```bash
npm run demo
```

### Demonstration Script Flow:
1. **Step 1 (Credential Creation)**: Constructs a student academic record (Recipient: Chinedu Adeleke, FUTA Computer Science, GPA: 4.85).
2. **Step 2 (RFC 8785 Canonicalization & Fingerprinting)**: Canonicalizes the JSON payload and generates SHA-256 fingerprint $H_1$:
   ```
   H1: 0xa4c6883e0e7a18bb42f4b46c656041ec1a95e7c10b429037c862bc7b0561578e
   ```
3. **Step 3 (Blockchain Anchoring Simulation)**: Anchors $H_1$ to `VeriCredRegistry` (Simulated Sepolia Tx: `0x789abc...`, Block: 5834921).
4. **Step 4 (4-Point Verification - Success)**:
   - Point 1: Institution Authenticity $\to$ **PASSED**
   - Point 2: RFC 8785 Data Integrity $\to$ **PASSED**
   - Point 3: Blockchain Anchoring Proof $\to$ **PASSED**
   - Point 4: Lifecycle Status (ACTIVE) $\to$ **PASSED**
   - Overall Verdict: `VERIFIED`
5. **Step 5 (Critical Tamper Demonstration)**:
   - Forger alters GPA from **4.85** to **5.00** and recalculates fingerprint $H_2$:
   ```
   H2: 0x9f1a23e408... != H1: 0xa4c6883e0e...
   ```
   - Re-running verification immediately detects the tampering and yields:
   ```
   CRITICAL ALERT: INTEGRITY_MISMATCH (FORGERY DETECTED)
   ```
6. **Step 6 (Lifecycle Evolution)**: Demonstrates transition to `SUSPENDED`, `REACTIVATED`, and final permanent `REVOKED` state.
