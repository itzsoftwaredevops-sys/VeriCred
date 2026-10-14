# VeriCred — Implementation Roadmap: SIWES MVP to FYP Evolution

## 1. Roadmap Overview & Strategic Horizon

VeriCred is structured as a two-tier engineering and academic project:
1. **Tier 1 (SIWES MVP)**: A robust, production-ready decentralized academic credential issuance and verification platform designed for demonstration to institutional evaluators and industrial supervisors.
2. **Tier 2 (Final Year Project - FYP)**: An advanced academic extension integrating Decentralized Identifiers (DIDs), W3C Verifiable Credentials (VCs), Zero-Knowledge Proofs (ZKPs) for selective attribute disclosure, and inter-university consortium blockchain governance.

---

## 2. Comparison Matrix: SIWES MVP vs. FYP Evolution

| Capability / Dimension | SIWES MVP (Delivered) | Final Year Project Evolution (Roadmap) |
|---|---|---|
| **Cryptographic Standard** | RFC 8785 JSON Canonicalization + SHA-256 | RFC 8785 + Ed25519 / Secp256k1 Signature Suites |
| **Credential Data Model** | Structured JSON with PostgreSQL Persistence | W3C Verifiable Credentials Data Model v2.0 |
| **Identity Standard** | Normalized Matriculation & Institutional Wallets | W3C Decentralized Identifiers (`did:ethr`, `did:key`) |
| **Blockchain Target** | Ethereum Sepolia Public Testnet / Hardhat | Polygon POS, Arbitrum One, or Consortium Subnet |
| **Blockchain Relayer** | Backend Relayer Pattern (Zero-Gas UX for University) | Hybrid Relayer + Account Abstraction (ERC-4337) |
| **Zero-Knowledge Proofs** | Cryptographic hash commitment (Zero-PII on-chain) | Circom / SnarkJS zk-SNARKs for selective disclosure |
| **Verification Protocol** | Independent 4-Point Cryptographic Audit | 4-Point Audit + On-chain ZKP Verification Contract |
| **Revocation Mechanism** | Smart Contract Status Mapping (`VeriCredRegistry`) | On-chain Merkle Revocation Accumulator / Bitmaps |
| **Student Ownership** | Web Portal Access + QR Code Digital Certificate | Self-Custodial Mobile Identity Wallet (React Native) |
| **Multi-Tenancy** | PostgreSQL RBAC + Tenant Isolation Guard | Decentralized Autonomous Consortium (DAO) Governance |

---

## 3. Phase-by-Phase Roadmap Tracking

```
[✔] Phase 1: Project Foundation, Solidity Registry & Cryptographic Primitives
[✔] Phase 2A: PostgreSQL Persistence, User Management & Authentication (RBAC)
[✔] Phase 2B: Credential Management Engine & RFC 8785 Fingerprinting
[✔] Phase 2C: Blockchain Anchoring & Ethers.js Relayer Service
[✔] Phase 3: Public Independent 4-Point Verification Engine
[✔] Phase 4: Zero-PII QR Code Verification Service
[✔] Phase 5: Multi-Role Institution Portal & Dashboard UI
[✔] Phase 6: Verifiable Digital Credential Presentation (Diploma View)
[✔] Phase 7: Public Verifier Web Experience
[✔] Phase 8: Security Hardening & Rate Limiting (NestJS Throttler)
[✔] Phase 9: Tamper Demonstration & Integrity Failure Testing
[✔] Phase 10: Performance, Reliability & High-Concurrency Auditing
[✔] Phase 11: End-to-End Monorepo Integration & Verification Gate
[✔] Phase 12: Production Deployment Readiness Configuration
[✔] Phase 13: Master Technical Documentation Suite
[○] Phase 14: Live Defense Execution & Supervisor Walkthrough
[○] Phase 15: FYP Academic Research & Advanced Cryptographic Extensions
```

---

## 4. Phase Breakdown & Deliverables

### Completed Milestones (Phases 1 — 13)
- **Phase 1 (Smart Contracts & Foundation)**:
  - Developed `VeriCredRegistry.sol` using OpenZeppelin AccessControl and Pausable.
  - Implemented RFC 8785 JSON canonicalizer with SHA-256 fingerprinting.
  - 18/18 Hardhat unit and security tests passing.
- **Phase 2A (Authentication & RBAC)**:
  - PostgreSQL schema with Prisma ORM.
  - Salting and bcrypt password hashing.
  - Short-lived JWTs (15m) + single-use refresh token rotation with automated reuse detection.
  - Multi-tenant boundary protection via `InstitutionBoundaryGuard`.
- **Phase 2B (Credential Engine)**:
  - `POST /credentials`, DTO validation, unique credential ID (UUIDv4) and certificate number.
  - Deterministic canonicalization and off-chain storage with zero PII on-chain.
  - Lifecycle state machine: `DRAFT`, `ACTIVE`, `SUSPENDED`, `REVOKED`.
- **Phase 2C (Blockchain Relayer)**:
  - Ethers.js v6 integration connecting to Ethereum Sepolia / Hardhat.
  - Concurrency locking (`ANCHORING_PENDING`), automatic receipt parsing (`txHash`, `blockNumber`).
  - Synchronized state changes for suspension and revocation.
- **Phase 3 & 4 (Verification & QR Code)**:
  - Independent 4-point verification protocol without account creation or authentication.
  - High-resolution SVG / PNG QR code generator with zero embedded PII.
- **Phase 5, 6 & 7 (Web Frontend & Experience)**:
  - Next.js 14 App Router portal with Tailwind CSS.
  - Institutional dashboard with 1-click testnet anchoring.
  - Formal academic certificate presentation with verifiable provenance inspector.
  - Public verifier audit interface with real-time tamper warnings.
- **Phase 8 & 9 (Security & Tamper Demo)**:
  - NestJS Throttler rate limiting (100 req/60s).
  - Automated defense script (`npm run demo`) verifying forgery detection.
- **Phase 10 — 13 (Deployment, Monorepo Integration & Docs)**:
  - Full build pass across `@vericred/shared-types`, `@vericred/api`, and `@vericred/web`.
  - 100/100 tests passing. Complete technical documentation suite.

---

### Upcoming Deliverables (Phases 14 — 15)

#### Phase 14: Defense Execution
- Run live demonstration script (`npm run demo`) before academic supervisors.
- Demonstrate 1-click issuance, Sepolia blockchain anchoring, QR code scanning, and deliberate database tampering detection.

#### Phase 15: FYP Academic Extensions (Thesis Roadmap)
1. **W3C DID Integration**:
   - Assign DIDs to universities (`did:ethr:0x...`) and students (`did:key:z6Mk...`).
2. **Zero-Knowledge Proofs (ZK-SNARKs)**:
   - Implement Circom circuits allowing students to prove:
     - Age $\ge 18$ or $21$ without revealing birthdate.
     - CGPA $\ge 3.50$ (First Class / 2:1) without revealing full transcript.
     - Degree conferment without revealing matriculation number.
3. **Consortium Multi-Sig Governance**:
   - Replace single-institution registry deployment with an inter-university federation smart contract requiring threshold multi-signatures for institutional accreditation.
