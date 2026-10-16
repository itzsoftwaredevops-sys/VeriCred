# VeriCred — Decentralized Academic Credential Issuance & Verification Platform

[![Live Web Application](https://img.shields.io/badge/Production%20Live%20App-vericred.web.app-06B6D4?style=for-the-badge&logo=firebase&logoColor=white)](https://vericred.web.app)
[![Official Website](https://img.shields.io/badge/Official%20Website-https%3A%2F%2Fvericred.web.app-22C55E?style=for-the-badge)](https://vericred.web.app)

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![Tests](https://img.shields.io/badge/tests-100%2F100%20passing-success.svg)]()
[![Solidity](https://img.shields.io/badge/Solidity-^0.8.24-363636.svg?logo=solidity)]()
[![Ethereum Sepolia](https://img.shields.io/badge/Network-Ethereum%20Sepolia%20(11155111)-blue.svg?logo=ethereum)]()
[![NestJS](https://img.shields.io/badge/Backend-NestJS%20v10-E0234E.svg?logo=nestjs)]()
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014%20App%20Router-black.svg?logo=next.js)]()
[![Prisma](https://img.shields.io/badge/ORM-Prisma%20PostgreSQL-2D3748.svg?logo=prisma)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6.svg?logo=typescript)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)]()

> **Live Production Portal**: [https://vericred.web.app](https://vericred.web.app)  
> **VeriCred** is an enterprise-grade decentralized academic credential platform engineered to eradicate diploma fraud. Built for a **SIWES MVP** defense and engineered to evolve into a **Final Year Project (FYP)**, VeriCred combines **RFC 8785 deterministic JSON canonicalization**, **SHA-256 cryptographic fingerprinting**, and **Ethereum smart contracts** to enable independent, real-time public credential verification while strictly enforcing **Zero Student PII On-Chain**.

---

## 🌟 Key Capabilities & Architectural Highlights

- **🔒 Zero-PII On-Chain Commitment**: Student names, grades, matriculation numbers, and personal data remain strictly off-chain in encrypted PostgreSQL storage. Only an immutable 32-byte SHA-256 fingerprint (`bytes32`) is anchored to the Ethereum blockchain.
- **⚡ Deterministic Canonicalization (RFC 8785)**: Guaranteed key sorting, whitespace stripping, and number normalization. The identical credential payload always produces the identical cryptographic fingerprint.
- **🛡️ Independent 4-Point Verification**: Public verifiers (employers, embassies, academic institutions) can verify credentials in milliseconds without creating an account or logging in:
  1. **Institution Authenticity**: Confirms the issuing university is accredited and matches the authorized on-chain wallet.
  2. **RFC 8785 Data Integrity**: Recomputes the SHA-256 fingerprint from credential data; flags any altered character as an `INTEGRITY_MISMATCH`.
  3. **Blockchain Anchoring Proof**: Validates the cryptographic fingerprint exists on the Ethereum Sepolia blockchain registry.
  4. **Lifecycle Status**: Checks whether the credential is `ACTIVE`, `SUSPENDED`, or permanently `REVOKED`.
- **📱 Zero-PII QR Code Engine**: Generates high-resolution PNG QR codes pointing directly to public verification URLs with zero personal data embedded.
- **⛽ Zero-Gas UX (Backend Relayer Pattern)**: University registrars and examination officers can issue and anchor credentials with 1 click without installing MetaMask or managing testnet gas tokens.
- **🏛️ Role-Based Multi-Tenant Portals**: Dedicated, institution-isolated workflows for `SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`, and `STUDENT`.
- **📜 Formal Academic Certificate View**: High-fidelity digital diploma presentation with embedded live verification badge, QR code, and on-chain provenance inspector.
- **🧪 100/100 Tests Passing**: 82 NestJS API unit/integration tests and 18 Solidity Hardhat tests with zero regressions.
- **🎯 Interactive SIWES Defense CLI**: Built-in 6-step colorized CLI demonstration script (`npm run demo`) verifying issuance, canonicalization, anchoring, and intentional tamper detection.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Web Client Tier - Next.js 14 App Router"]
        UI_Admin["Institution Admin Portal<br/>(/dashboard)"]
        UI_Issuer["Credential Issuance Studio<br/>(/credentials/new)"]
        UI_Student["Digital Diploma Presentation<br/>(/credentials/:id)"]
        UI_Verify["Public 4-Point Verifier<br/>(/verify/:id)"]
    end

    subgraph API["Backend API Tier - NestJS 10"]
        AuthModule["Auth Module<br/>(JWT + Refresh Rotation + RBAC)"]
        CredModule["Credential Engine<br/>(DTO Validation + Lifecycle)"]
        Canonicalizer["RFC 8785 Canonicalizer<br/>(SHA-256 Fingerprinting)"]
        RelayerService["Blockchain Relayer<br/>(Ethers.js v6)"]
        VerifyModule["4-Point Verification Engine"]
        AuditService["Forensic Audit Logger"]
    end

    subgraph Persistence["Storage & Ledger Tier"]
        DB[("PostgreSQL Database<br/>Prisma ORM")]
        Sepolia[("Ethereum Sepolia Testnet<br/>VeriCredRegistry.sol - Chain ID 11155111")]
    end

    UI_Issuer -->|POST /credentials| CredModule
    CredModule --> Canonicalizer
    Canonicalizer -->|32-byte Hash| CredModule
    CredModule -->|Store Off-chain Record| DB
    UI_Admin -->|Anchor Request| RelayerService
    RelayerService -->|registerCredential| Sepolia
    Sepolia -->|Emit Tx Receipt| RelayerService
    RelayerService -->|Update ACTIVE + TxHash| DB

    UI_Verify -->|Public Verification Request| VerifyModule
    VerifyModule -->|1. Fetch Credential| DB
    VerifyModule -->|2. Recompute Hash| Canonicalizer
    VerifyModule -->|3. Query Proof & Status| Sepolia
    VerifyModule -->|4. Return 4-Point Verdict| UI_Verify

    AuthModule -->|Audit Events| AuditService
    AuditService -->|Immutable Logs| DB
```

---

## 📂 Repository Structure

```
VeriCred/
├── apps/
│   ├── api/                           # NestJS Backend API (Port 4000)
│   │   ├── prisma/                    # Prisma Schema, Migrations & Database Seed
│   │   │   ├── schema.prisma          # PostgreSQL Data Models
│   │   │   └── seed.ts                # FUTA / UNILAG Seed Data
│   │   ├── scripts/
│   │   │   ├── siwes-defense-demo.ts  # Live SIWES Defense CLI Simulation
│   │   │   └── start-local-db.js      # Embedded PostgreSQL Runner
│   │   ├── src/
│   │   │   ├── common/utils/          # RFC 8785 Canonicalizer & Hash Utility
│   │   │   └── modules/               # Auth, Users, Credentials, Blockchain, Verification, Audit
│   │   └── test/                      # 82 API Unit & Integration Tests (Jest)
│   │
│   └── web/                           # Next.js 14 Frontend Web Portal (Port 3000)
│       └── src/
│           ├── app/                   # App Router Pages (Login, Dashboard, Credentials, Verify)
│           ├── components/            # Navbar, Modals, Verification Badges
│           └── lib/                   # Axios API Client & Authentication Context
│
├── packages/
│   ├── contracts/                     # Hardhat Solidity Workspace
│   │   ├── contracts/
│   │   │   └── VeriCredRegistry.sol   # OpenZeppelin AccessControl Registry Contract
│   │   ├── scripts/                   # Sepolia & Local Deployment Scripts
│   │   └── test/                      # 18 Smart Contract Tests (Hardhat & Chai)
│   │
│   └── shared-types/                  # Shared TypeScript Interfaces & DTO Contracts
│
├── docs/                              # Comprehensive Technical Documentation
│   ├── requirements.md                # Requirements Traceability Matrix
│   ├── architecture.md                # System Architecture & Technical Specifications
│   ├── database.md                    # Database Schema, Data Dictionary & ER Diagrams
│   ├── api.md                         # Complete REST API & Endpoint Specification
│   ├── security.md                    # STRIDE Threat Model & Cryptographic Safeguards
│   ├── testing.md                     # QA Strategy, Test Suites & Tamper Verification
│   ├── deployment.md                  # Sepolia, Render, Neon & Vercel Deployment Guide
│   ├── roadmap.md                     # SIWES MVP vs. FYP Evolution Tracking
│   └── fyp-extension.md               # FYP Research: DIDs, W3C VCs, Circom ZKPs & SBTs
│
├── .env.example                       # Master Environment Configuration Template
├── package.json                       # npm Workspaces Monorepo Definition
└── README.md                          # Master Project Documentation
```

---

## ⚡ Quick Start Guide

### 1. Prerequisites
- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **Git**
- *(Optional)* Docker or PostgreSQL 15+ (if not using the included embedded database)

### 2. Installation
Clone the repository and install all monorepo dependencies:
```bash
git clone https://github.com/itzsoftwaredevops-sys/VeriCred.git
cd VeriCred
npm install
```

### 3. Environment Configuration
Copy the master environment template:
```bash
cp .env.example .env
cp .env.example apps/api/.env
```

### 4. Database Setup & Seeding
Start the local PostgreSQL instance, run Prisma migrations, and seed initial test accounts:
```bash
# In Terminal 1: Start local PostgreSQL daemon (if not using external DB)
node apps/api/scripts/start-local-db.js

# In Terminal 2: Run migrations & seed data
npx prisma migrate dev --schema=apps/api/prisma/schema.prisma
npx ts-node apps/api/prisma/seed.ts
```

### 5. Launch the Applications
Run both the NestJS API and Next.js Frontend concurrently:
```bash
# Start backend API (http://localhost:4000)
npm run start:dev --workspace=apps/api

# In another terminal: Start frontend portal (http://localhost:3000)
npm run dev --workspace=apps/web
```

---

## 🎯 Pre-Configured SIWES Demo Accounts

Use the **1-Click Quick Fill** buttons on the login page (`http://localhost:3000/login`) or the credentials below:

| Role | University | Email | Password |
|---|---|---|---|
| **Institution Admin** | FUTA | `admin.futa@vericred.ng` | `Admin123!` |
| **Credential Issuer** | FUTA | `issuer.futa@vericred.ng` | `Issuer123!` |
| **Student / Holder** | FUTA | `student.futa@vericred.ng` | `Student123!` |
| **Super Admin** | Platform | `superadmin@vericred.ng` | `SuperAdmin123!` |

---

## 🚀 Interactive SIWES Defense CLI Demonstration

VeriCred includes an automated end-to-end simulation script specifically designed for live academic defense presentations:

```bash
npm run demo
```

```
======================================================================
>>> STEP 1: CREDENTIAL CREATION & RECIPIENT DATA
======================================================================
Recipient: Chinedu Adeleke | Matric: CSC/2019/1042
Degree: Bachelor of Technology in Computer Science
Degree Class: First Class Honours | GPA: 4.85 / 5.00

======================================================================
>>> STEP 2: DETERMINISTIC RFC 8785 CANONICALIZATION & SHA-256 HASH
======================================================================
Generated SHA-256 Fingerprint (H1):
  0xa4c6883e0e7a18bb42f4b46c656041ec1a95e7c10b429037c862bc7b0561578e

======================================================================
>>> STEP 3: ZERO-PII BLOCKCHAIN ANCHORING (ETHEREUM SEPOLIA)
======================================================================
Status: ACTIVE
Transaction Hash: 0x789abc123def456...
Block Number: 5834921 | Chain ID: 11155111 (Sepolia)

======================================================================
>>> STEP 4: PUBLIC 4-POINT VERIFICATION PROTOCOL (AUTHENTIC)
======================================================================
[PASS] Point 1: Institution Authenticity (FUTA - Accredited)
[PASS] Point 2: RFC 8785 Data Integrity (Hash matches exactly)
[PASS] Point 3: Blockchain Proof (Confirmed on Sepolia block 5834921)
[PASS] Point 4: Lifecycle Status (ACTIVE)
OVERALL VERDICT: VERIFIED

======================================================================
>>> STEP 5: CRITICAL TAMPER DETECTION DEMO (ACADEMIC FRAUD ATTEMPT)
======================================================================
Attacker alters GPA: 4.85 -> 5.00
Recomputed Hash (H2):
  0x9f1a23e408... != 0xa4c6883e0e...
OVERALL VERDICT: CRITICAL ALERT: INTEGRITY_MISMATCH (FORGERY DETECTED)

======================================================================
>>> STEP 6: CREDENTIAL LIFECYCLE EVOLUTION & REVOCATION
======================================================================
ACTIVE -> SUSPENDED -> REACTIVATED -> REVOKED (Permanent Terminal State)
```

---

## 🧪 Comprehensive Test Suite

All 100 tests execute without mock leaks or open handles:

```bash
# 1. Run Smart Contract Test Suite (18 tests)
npm run test --workspace=packages/contracts

# 2. Run Backend API Test Suite (82 tests)
npm run test --workspace=apps/api

# 3. Test Monorepo Typecheck & Production Build
npm run build
```

```
Test Suites: 6 passed, 6 total
Tests:       100 passed, 100 total
Snapshots:   0 total
Time:        ~45s
```

---

## 📚 Technical Documentation Index

| Document | Description |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Full requirements specification and traceability matrix (FR-01 to FR-18) |
| [docs/architecture.md](docs/architecture.md) | Technical architecture, data flow diagrams, and design decisions |
| [docs/database.md](docs/database.md) | PostgreSQL schema, entity-relationship diagrams, and data dictionary |
| [docs/api.md](docs/api.md) | Complete REST API endpoints, DTO contracts, and Swagger documentation |
| [docs/security.md](docs/security.md) | STRIDE threat model, zero-PII proofs, token rotation, and rate limiting |
| [docs/testing.md](docs/testing.md) | QA strategy, test matrices (100 tests), and tamper verification methodology |
| [docs/deployment.md](docs/deployment.md) | Production deployment guide (Ethereum Sepolia, Render, Neon, Vercel) |
| [docs/roadmap.md](docs/roadmap.md) | Roadmap comparison matrix: SIWES MVP vs. FYP Evolution |
| [docs/fyp-extension.md](docs/fyp-extension.md) | Final Year Project research: DIDs, W3C VCs, Circom zk-SNARKs & Soulbound Tokens |

---

## 📜 License & Academic Integrity

Developed by **Abdulganiyyu Mustapha Muhammad** as part of the **SIWES Industrial Training MVP** and continuous evolution toward the **Final Year Project (FYP)** in Software Engineering.

Licensed under the [MIT License](LICENSE).
