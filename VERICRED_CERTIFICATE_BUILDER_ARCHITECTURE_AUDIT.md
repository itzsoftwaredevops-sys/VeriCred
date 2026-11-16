# VeriCred Certificate Builder & Commercial Issuance Ecosystem
## Architecture & Pre-Implementation Audit Report (Phase 0)

**Date:** November 16, 2026  
**Status:** Complete — Pending Maintainer Review  
**Author:** Senior Full-Stack & System Architect (Antigravity Agent)  
**Target Repository:** `c:\Users\HP\Documents\VeriCred`  
**Scope:** Phase 0 Read-Only Architecture Audit  

---

### Executive Summary

This architecture audit evaluates the readiness of the VeriCred codebase to transition from an academic university credential registry into a comprehensive **Commercial Credential Issuance, Certificate Builder, and Independent Verification Platform**.

The repository is structured as a TypeScript monorepo with npm workspaces:
- `apps/web`: Next.js 14 (App Router), React, Tailwind CSS, Lucide icons, Framer Motion.
- `apps/api`: NestJS 10, Prisma ORM, Ethers.js v6, PostgreSQL.
- `packages/contracts`: Solidity 0.8.24, Hardhat, OpenZeppelin AccessControl & ReentrancyGuard.
- `packages/shared-types`: Canonical credential interfaces, RFC 8785 hash specifications, validation contracts.

The existing implementation provides a robust, cryptographically sound foundation (SHA-256 canonical hashing, Ethereum Sepolia anchoring, JWT authentication, and institutional RBAC). However, it is strictly coupled to university degrees (`degreeClass`, `recipientMatric`, `graduationDate`, `major`) and lacks multi-tier issuer onboarding, certificate template design, course cataloging, recipient batching, payment gateway integration, and server-side PDF generation.

This document presents a zero-loss extension plan that preserves all existing security mechanisms, backward compatibility, and blockchain integrity.

---

### 1. Existing Implementation Inventory

#### 1.1 Backend Modules (`apps/api/src/modules/`)
| Module | Responsibility | Key Files |
| :--- | :--- | :--- |
| **Auth** | JWT issuance, password hashing (bcrypt), refresh token rotation, authentication guards. | `auth.service.ts`, `auth.controller.ts`, `jwt.strategy.ts`, `roles.guard.ts` |
| **Credentials** | Credential creation, retrieval, status transition (ISSUED, REVOKED, SUSPENDED), canonical hashing. | `credentials.service.ts`, `credentials.controller.ts`, `canonicalizer.ts`, `create-credential.dto.ts` |
| **Blockchain** | Ethers.js v6 integration with `VeriCredRegistry.sol` on Sepolia testnet. | `blockchain.service.ts`, `blockchain.module.ts` |
| **Institutions** | Institution registration, issuer address linking, verification flags. | `institutions.service.ts`, `institutions.controller.ts` |
| **Users** | User management, password resets, RBAC assignment. | `users.service.ts`, `users.controller.ts` |
| **Verification** | Public credential verification by ID, cryptographic integrity checking against DB & blockchain. | `verification.service.ts`, `verification.controller.ts` |
| **Audit** | Append-only system audit logging for all critical operations. | `audit.service.ts`, `audit.controller.ts` |
| **Health** | Liveness, readiness, and database connection checks. | `health.controller.ts` |

#### 1.2 Database Schema (`apps/api/prisma/schema.prisma`)
- **`Institution`**: Holds university profile, code, contact email, EVM `issuerAddress`, `verified` boolean, `active` boolean.
- **`User`**: Linked to `Institution` (optional for super admins), role enum (`SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`, `STUDENT`).
- **`RefreshToken`**: SHA-256 token hashing, expiration, revocation tracking.
- **`Credential`**: Academic record containing:
  - Identifiers: `id`, `credentialNumber`, `institutionId`
  - Recipient: `recipientName`, `recipientEmail`, `recipientMatric`
  - Academic metadata: `degreeClass`, `graduationDate`, `major`
  - Integrity: `canonicalPayloadHash`, `canonicalPayload` (JSON), `merkleRoot`, `ipfsHash`
  - Blockchain: `txHash`, `blockNumber`
  - Lifecycle: `status` (`DRAFT`, `ISSUED`, `REVOKED`, `SUSPENDED`), `issueDate`, `revocationDate`, `revocationReason`
- **`AuditLog`**: Append-only log with action enums (`CREDENTIAL_CREATED`, `CREDENTIAL_ISSUED`, etc.), actor ID, IP, user agent, metadata.

#### 1.3 Smart Contracts (`packages/contracts/contracts/`)
- **`VeriCredRegistry.sol`**:
  - Implements OpenZeppelin `AccessControl` and `ReentrancyGuard`.
  - Roles: `DEFAULT_ADMIN_ROLE`, `REGISTRAR_ROLE`, `AUDITOR_ROLE`.
  - Storage mapping: `mapping(bytes32 => CredentialRecord) private _credentials`.
  - Key functions: `issueCredential(bytes32 id, bytes32 payloadHash, bytes32 merkleRoot, string ipfsHash)`, `revokeCredential()`, `suspendCredential()`, `verifyCredential()`.

#### 1.4 Frontend Architecture (`apps/web/src/`)
- App Router (`apps/web/src/app/`):
  - Marketing / Public: `/`, `/about`, `/features`, `/pricing`, `/institutions`, `/verify`, `/verify/[id]`, `/docs`, `/contact`.
  - Auth: `/login`, `/register`.
  - Dashboard: `/dashboard`, `/dashboard/credentials`, `/dashboard/credentials/new`, `/dashboard/credentials/[id]`, `/dashboard/institutions`, `/dashboard/users`, `/dashboard/audit`.
- Existing UI Component Library:
  - `apps/web/src/components/ui/`: Radix-based primitives (buttons, dialogs, dropdowns, inputs, tables, badges, tabs, cards).
  - Empty directory detected: `apps/web/src/components/certificate-builder/`.

---

### 2. Reusable Models and Services

The existing platform was designed cleanly, allowing multiple core components to be reused directly:

1. **RFC 8785 Canonical Serialization & Hashing (`apps/api/src/modules/credentials/canonicalizer.ts`)**:
   - Reusable for all credential types. Computes deterministic SHA-256 hashes of credential payloads across distributed nodes.
2. **Blockchain Registry Anchor (`packages/contracts/contracts/VeriCredRegistry.sol` & `blockchain.service.ts`)**:
   - Contract storage is agnostic to the internal fields of a credential. It takes `bytes32 id` and `bytes32 payloadHash`. All certificate types (academic, course completion, bootcamp, professional license) can be anchored without contract changes.
3. **Authentication & RBAC (`apps/api/src/modules/auth/`)**:
   - Access token JWT generation, refresh token rotation, and `RolesGuard` (`@Roles(...)`) are fully operational.
4. **Append-Only Audit Logging (`apps/api/src/modules/audit/audit.service.ts`)**:
   - Service handles asynchronous audit logging for database and administrative actions. Can immediately record template changes, issuer verification status updates, and payment events.
5. **Public Verification Core (`apps/api/src/modules/verification/`)**:
   - Verification logic verifies payload hash equality and blockchain status. Can be enriched with issuer trust level without altering the cryptographic verification pipeline.

---

### 3. Missing Models and Functionality

To satisfy the Commercial Certificate Builder and Issuance Ecosystem specification, the following architectural modules must be introduced:

| Module | Missing Capabilities |
| :--- | :--- |
| **Issuer Management** | No support for `INDIVIDUAL` creators/instructors; no issuer category (`ORGANISATION` vs `INDIVIDUAL`); no organization team members for individual accounts. |
| **Issuer Trust Tiering** | No tiered trust system (`TIER_0_REGISTERED`, `TIER_1_IDENTITY_VERIFIED`, `TIER_2_ORGANISATION_VERIFIED`); no verification document submission, storage, or administrative review workflows. |
| **Certificate Builder** | No dynamic visual certificate template designer; no layout schema (landscape/portrait); no editable text elements, fonts, colors, border styling, logo placeholders, or signature placements. |
| **Course & Programme Management** | No data model or endpoints for courses, workshops, bootcamps, duration, completion criteria, or instructor metadata. |
| **Recipient Batching** | No bulk recipient management, CSV parser, field mapper, duplicate detector, or staging validation queue. |
| **Commercial Monetization** | No pricing engine; no payment provider abstraction; no Paystack/webhook integration; no credit bundle accounting or subscriptions. |
| **PDF Generation Engine** | No server-side PDF generator capable of rendering high-fidelity certificates with embedded dynamic QR codes and cryptographic fingerprints. |
| **Secure File Storage** | No file upload/storage adapter for organization logos, instructor signatures, or identity verification documents. |

---

### 4. Proposed Database Changes

The Prisma schema (`apps/api/prisma/schema.prisma`) will be extended additively. Existing tables (`Institution`, `Credential`, `User`, `AuditLog`) will remain intact with non-breaking optional relationships.

```mermaid
erDiagram
    IssuerProfile ||--o{ IssuerVerification : submits
    IssuerProfile ||--o{ Course : offers
    IssuerProfile ||--o{ CertificateTemplate : designs
    IssuerProfile ||--o{ IssuanceOrder : places
    IssuerProfile ||--o{ CreditAccount : owns
    
    User ||--o| IssuerProfile : "manages (for Individual)"
    Institution ||--o| IssuerProfile : "links to (for Org)"
    
    CertificateTemplate ||--o{ CertificateTemplateVersion : versions
    Course ||--o{ Credential : "associated with"
    CertificateTemplateVersion ||--o{ Credential : "rendered by"
    
    IssuanceOrder ||--o{ PaymentTransaction : "settled via"
    IssuanceOrder ||--o{ Credential : "issues"
    
    CreditAccount ||--o{ CreditLedgerEntry : records
    
    Credential ||--o| Recipient : "issued to"
    Credential ||--o| CredentialPdf : "renders as"
```

#### 4.1 New Enums
```prisma
enum IssuerCategory {
  ORGANISATION
  INDIVIDUAL
}

enum IssuerTrustTier {
  TIER_0_REGISTERED
  TIER_1_IDENTITY_VERIFIED
  TIER_2_ORGANISATION_VERIFIED
}

enum VerificationReviewStatus {
  NOT_SUBMITTED
  PENDING_REVIEW
  APPROVED
  REJECTED
  SUSPENDED
}

enum CredentialCategory {
  ACADEMIC_DEGREE
  COURSE_COMPLETION
  PROFESSIONAL_CERTIFICATION
  WORKSHOP_ATTENDANCE
  ACHIEVEMENT
}

enum TemplateOrientation {
  LANDSCAPE
  PORTRAIT
}

enum PaymentProvider {
  PAYSTACK
  WALLET_CREDIT
  MANUAL_INVOICE
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  CANCELLED
  REFUNDED
}

enum CommercialModel {
  PAY_PER_CERTIFICATE
  PREPAID_CREDIT_BUNDLES
  SUBSCRIPTION_PLANS
}
```

#### 4.2 New & Modified Models

1. **`IssuerProfile`**:
   - Fields: `id`, `category` (IssuerCategory), `displayName`, `slug` (unique), `description`, `logoUrl`, `signatureUrl`, `website`, `country`, `state`, `contactEmail`, `contactPhone`, `trustTier` (IssuerTrustTier), `verificationStatus` (VerificationReviewStatus), `active`, `institutionId` (optional link to legacy `Institution`), `userId` (optional link to individual owner `User`), `createdAt`, `updatedAt`.
2. **`IssuerVerification`**:
   - Fields: `id`, `issuerProfileId`, `submittedTier` (IssuerTrustTier), `documentType`, `documentUrl`, `documentMetadata` (JSON), `status` (VerificationReviewStatus), `reviewerUserId`, `rejectionReason`, `reviewedAt`, `createdAt`, `updatedAt`.
3. **`CertificateTemplate` & `CertificateTemplateVersion`**:
   - `CertificateTemplate`: `id`, `issuerProfileId`, `title`, `description`, `category` (CredentialCategory), `orientation` (TemplateOrientation), `isArchived`, `activeVersionId`, `createdAt`, `updatedAt`.
   - `CertificateTemplateVersion`: `id`, `templateId`, `versionNumber` (int), `layoutConfig` (JSON: elements, typography, colors, borders, dynamic placeholders), `sampleData` (JSON), `changeSummary`, `createdAt`.
4. **`Course`**:
   - Fields: `id`, `issuerProfileId`, `templateId` (optional default template), `title`, `code`, `category`, `description`, `instructorName`, `durationHours` (float), `startDate`, `endDate`, `completionCriteria`, `active`, `createdAt`, `updatedAt`.
5. **`Recipient`**:
   - Fields: `id`, `issuerProfileId`, `fullName`, `email`, `phone`, `externalStudentId`, `metadata` (JSON), `createdAt`, `updatedAt`.
6. **`IssuanceOrder`**:
   - Fields: `id`, `orderNumber` (unique), `issuerProfileId`, `commercialModel` (CommercialModel), `totalCertificates` (int), `issuedCertificates` (int), `failedCertificates` (int), `unitPrice` (decimal), `totalAmount` (decimal), `currency` (default "NGN"), `paymentStatus` (PaymentStatus), `createdAt`, `updatedAt`.
7. **`PaymentTransaction`**:
   - Fields: `id`, `orderId`, `issuerProfileId`, `provider` (PaymentProvider), `reference` (unique external/internal ref), `amount` (decimal), `currency`, `status` (PaymentStatus), `idempotencyKey` (unique), `webhookRawPayload` (JSON), `errorMessage`, `paidAt`, `createdAt`, `updatedAt`.
8. **`CreditAccount` & `CreditLedgerEntry`**:
   - `CreditAccount`: `id`, `issuerProfileId`, `balance` (int), `updatedAt`.
   - `CreditLedgerEntry`: `id`, `accountId`, `amount` (int: positive for credit purchase, negative for issuance consumption), `balanceAfter` (int), `referenceType` (`PURCHASE`, `ISSUANCE`, `REFUND`), `referenceId`, `notes`, `createdAt`.
9. **Backward-Compatible Extensions to `Credential`**:
   - Add optional fields:
     - `issuerProfileId String?`
     - `courseId String?`
     - `templateVersionId String?`
     - `credentialCategory CredentialCategory @default(ACADEMIC_DEGREE)`
     - `pdfUrl String?`
     - `qrCodeDataUrl String?`
     - `issuanceOrderId String?`
   - Existing academic columns (`recipientMatric`, `degreeClass`, `graduationDate`, `major`, `institutionId`) become nullable or default-handled, ensuring 100% backward compatibility with already-stored academic credentials.

---

### 5. Required API Endpoints

#### 5.1 Issuer Profile & Tiered Verification (`/api/v1/issuers`)
- `POST /issuers/profile` — Create organization or individual issuer profile.
- `GET /issuers/profile/me` — Retrieve current authenticated issuer profile.
- `PUT /issuers/profile/me` — Update display name, contact info, branding assets.
- `POST /issuers/verification/submit` — Submit identity/business verification documents for Tier 1 or Tier 2.
- `GET /issuers/verification/history` — View verification submissions and historical status changes.
- `GET /admin/verifications/pending` — [SUPER_ADMIN] List pending verification reviews.
- `POST /admin/verifications/:id/review` — [SUPER_ADMIN] Approve, reject (with reason), or suspend issuer tier.

#### 5.2 Certificate Builder & Templates (`/api/v1/templates`)
- `POST /templates` — Create a new certificate template.
- `GET /templates` — List templates belonging to the current issuer.
- `GET /templates/:id` — Retrieve template metadata and version history.
- `GET /templates/:id/versions/:versionId` — Retrieve specific layout JSON.
- `POST /templates/:id/versions` — Publish a new immutable template version.
- `POST /templates/:id/duplicate` — Clone an existing template.
- `DELETE /templates/:id` — Soft-archive a template.
- `POST /templates/preview` — Render an ephemeral sample preview (HTML/PNG/PDF preview) without issuance.

#### 5.3 Courses & Programmes (`/api/v1/courses`)
- `POST /courses` — Create a course or training programme.
- `GET /courses` — List issuer courses (with search and status filters).
- `GET /courses/:id` — Retrieve course details.
- `PUT /courses/:id` — Update course details.
- `DELETE /courses/:id` — Deactivate course.

#### 5.4 Recipient Management & Bulk Ingestion (`/api/v1/recipients`)
- `POST /recipients/validate-csv` — Upload CSV, validate headers, detect duplicates, return preview and row-level errors.
- `POST /recipients/bulk-stage` — Stage valid rows for an issuance batch.
- `GET /recipients` — List past recipients with search and filter.

#### 5.5 Commercial Billing & Payments (`/api/v1/billing`)
- `GET /billing/pricing` — Retrieve active pricing plans, credit packages, and currency conversions.
- `POST /billing/orders/initialize` — Initialize an issuance order (Pay-per-cert or Credit package).
- `POST /billing/payments/paystack/initialize` — Generate Paystack transaction authorization URL.
- `POST /billing/payments/paystack/webhook` — Public webhook receiver for Paystack events (HMAC-SHA512 verified, idempotent).
- `POST /billing/payments/verify` — Server-side transaction verification fallback.
- `GET /billing/credits` — Retrieve issuer credit balance and ledger history.

#### 5.6 Credential Issuance Engine (`/api/v1/credentials`)
- `POST /credentials/issue-single` — Issue a single credential using available credits or order authorization.
- `POST /credentials/issue-batch` — Execute batch issuance for a staged recipient set (transactional, credit-deducting).
- `GET /credentials/:id/download-pdf` — Stream generated official PDF certificate.
- `GET /credentials/:id/qr` — Retrieve raw SVG/PNG verification QR code.

#### 5.7 Public Verification Enhancements (`/api/v1/verification`)
- `GET /verification/:id` — Enhanced public endpoint returning:
  - Cryptographic verification verdict (DB + Ethereum Sepolia block proof).
  - Canonical payload & SHA-256 fingerprint.
  - Issuer trust tier (`TIER_0_REGISTERED`, `TIER_1_IDENTITY_VERIFIED`, `TIER_2_ORGANISATION_VERIFIED`) with explanatory disclaimer.
  - Credential category (`ACADEMIC_DEGREE`, `COURSE_COMPLETION`, etc.).
  - Public certificate render data (for live web certificate view).

---

### 6. Frontend Route and Component Plan

#### 6.1 Route Structure (`apps/web/src/app/`)
- `/dashboard/issuer/profile`: Issuer profile setup, logo/signature uploads, tier progression status.
- `/dashboard/issuer/verification`: Tier verification submission portal with document upload and audit status.
- `/dashboard/templates`: Gallery of certificate templates (draft, published, archived).
- `/dashboard/templates/builder`: Full-featured visual certificate designer:
  - Left Sidebar: Layout controls, template presets, orientation, element tree.
  - Canvas: Real-time high-fidelity certificate preview with draggable/resizable/stylable text, borders, logos, signatures, and dynamic QR elements.
  - Right Inspector: Typography (font family, weight, size, color), alignment, variable placeholders (`{{recipient_name}}`, `{{course_title}}`, `{{issue_date}}`, `{{credential_id}}`).
  - Header: Save draft, duplicate, test preview with mock data, publish new version.
- `/dashboard/courses`: Course and programme catalog management.
- `/dashboard/recipients`: Recipient list, CSV upload dropzone, field-mapping dialog, row validation error viewer.
- `/dashboard/issue`: Issuance wizard (Select Course → Select Template Version → Select Recipients → Billing/Credit Review → Confirm & Anchor).
- `/dashboard/billing`: Credit balance, pricing packages, buy credits checkout modal, transaction history, receipts.
- `/dashboard/admin/verifications`: Super Admin portal for reviewing submitted identity and business documents.
- `/verify/[id]`: Upgraded public verification page displaying trust badges, dynamic certificate preview, cryptographic hash comparison, and Sepolia transaction link.

#### 6.2 Key UI Components (`apps/web/src/components/`)
- `certificate-builder/`:
  - `builder-canvas.tsx` — Responsive SVG/CSS certificate rendering viewport.
  - `element-inspector.tsx` — Context-aware styling panel.
  - `template-gallery.tsx` — Pre-designed commercial certificate templates (Modern Corporate, Academic Classical, Minimal Tech, Elegant Workshop).
  - `variable-picker.tsx` — Dropdown of available dynamic merge fields.
- `issuer/`:
  - `trust-badge.tsx` — Colored visual badge indicating Tier 0, Tier 1, or Tier 2 verification status with explanatory modal.
  - `verification-stepper.tsx` — Progress bar indicating steps to achieve organization/identity verification.
- `billing/`:
  - `credit-card-summary.tsx` — Displays active balance and consumption trends.
  - `paystack-checkout-button.tsx` — Integrates Paystack popup/redirect flow with server-side reference verification.
- `recipients/`:
  - `csv-dropzone.tsx` — Drag-and-drop CSV parser.
  - `csv-mapping-table.tsx` — Column matching interface.
  - `import-validation-results.tsx` — Line-by-line summary showing valid vs invalid rows with clear error reasons.

---

### 7. Security Risks & Mitigation Strategies

| Risk | Severity | Potential Impact | Mitigation Strategy |
| :--- | :---: | :--- | :--- |
| **XSS via Template Injection** | Critical | Malicious issuer injects `<script>` or event handlers into certificate dynamic fields or custom HTML. | **Strict Structured JSON Schema**: Templates will NOT accept raw HTML/JS. All elements are structured JSON nodes (type, text, x, y, font, size, color). Renders strictly through React SVG/Canvas primitives with auto-escaping. |
| **Webhook Spoofing / Replay** | High | Attacker posts forged payment success webhooks to grant unearned credits or issue certificates. | **HMAC-SHA512 Signature Validation**: Validate `x-paystack-signature` header against secret key before parsing. Enforce unique database constraint on `idempotencyKey` and `reference` to reject replays. |
| **Double Spending of Issuance Credits** | High | Concurrent batch issuance calls consume credits beyond account balance. | **Database Row Locking**: Use Prisma `$transaction` with optimistic locking or SQL `SELECT ... FOR UPDATE` on `CreditAccount` during issuance execution. |
| **Tampering with Canonical Hashes** | Critical | Template changes alter historical certificates or cause cryptographic mismatches. | **Immutable Template Versions**: Once a `CertificateTemplateVersion` is created, it cannot be modified. Credentials reference a specific immutable version ID and store the exact canonical payload snapshot. |
| **Unrestricted File Uploads** | High | Uploading malicious executable files disguised as logos, signatures, or verification documents. | **Magic Byte & MIME Inspection**: Validate file signatures (JPEG, PNG, SVG, PDF only), enforce strict size limits (max 5MB for images, 10MB for documents), strip EXIF metadata, and store with randomized UUID names in private object storage. |
| **Misleading Accreditation Claims** | Medium | Issuer claims to be an accredited university when only possessing an unverified individual account. | **Explicit Trust Tier Separation**: Public verification pages explicitly differentiate between `TIER_0_REGISTERED`, `TIER_1_IDENTITY_VERIFIED`, and `TIER_2_ORGANISATION_VERIFIED` with clear legal disclaimers. |

---

### 8. Payment Integration Plan

The commercial module is engineered around a **Provider-Independent Payment Abstraction** to ensure VeriCred is not locked into a single gateway.

```mermaid
classDiagram
    class PaymentGatewayService {
        <<interface>>
        +initializePayment(req: PaymentInitRequest): Promise~PaymentInitResponse~
        +verifyPayment(reference: string): Promise~PaymentVerifyResponse~
        +verifyWebhookSignature(signature: string, rawBody: Buffer): boolean
        +parseWebhookEvent(rawBody: Buffer): WebhookEvent
    }
    class PaystackAdapter {
        +initializePayment()
        +verifyPayment()
        +verifyWebhookSignature()
        +parseWebhookEvent()
    }
    class MockPaymentAdapter {
        +initializePayment()
        +verifyPayment()
        +verifyWebhookSignature()
        +parseWebhookEvent()
    }
    PaymentGatewayService <|.. PaystackAdapter
    PaymentGatewayService <|.. MockPaymentAdapter
```

#### 8.1 Key Payment Rules
1. **Configurable Currency & Pricing**:
   - Pricing configuration will be stored in the database (`PricingPlan`) and managed via environment configuration, avoiding any hardcoded pricing in the frontend or issuance logic.
   - Default primary currency: **NGN** (Nigerian Naira), with extensible currency fields.
2. **Payment Lifecycle**:
   - `PENDING` -> `SUCCESS` -> (or `FAILED` / `CANCELLED` / `REFUNDED`).
3. **Credit Accounting**:
   - 1 Issued Certificate = 1 Deducted Credit.
   - Prepaid packages (e.g., 50 certs, 250 certs, 1000 certs) offer volume discounts.
4. **Idempotent Webhook Processing**:
   - Webhook processing will store the incoming event ID and payment reference. If the reference is already processed, return `HTTP 200 OK` immediately without re-crediting.
5. **Separation of Verification**:
   - Public verification of credentials remains **100% free and open** to employers, embassies, and the public. Verifiers are never charged.

---

### 9. Blockchain Integration Dependencies

- **Public Testnet**: Ethereum Sepolia (`chainId: 11155111`).
- **Smart Contract**: `VeriCredRegistry.sol` (deployed and tested in `packages/contracts`).
- **Interface Compatibility**:
  - `issueCredential(bytes32 id, bytes32 payloadHash, bytes32 merkleRoot, string ipfsHash)`
  - The smart contract accepts raw `bytes32` hashes. It does **not** inspect or care whether the underlying credential represents an academic bachelor's degree or a Python bootcamp certificate.
- **Payload Canonicalization**:
  - The SHA-256 payload hash is calculated using deterministic RFC 8785 canonical JSON formatting via `Canonicalizer.canonicalize()`.
  - Academic credentials will retain their legacy payload format.
  - Course and certificate builder credentials will use a structured `CommercialCertificatePayload` containing:
    ```typescript
    {
      id: string;
      credentialNumber: string;
      issuerId: string;
      issuerTier: string;
      recipientName: string;
      recipientEmail: string;
      courseTitle: string;
      templateVersionId: string;
      issueDate: string;
      completionDate?: string;
      grade?: string;
      version: string;
    }
    ```
- **Asynchronous Anchoring**:
  - Issuance transitions database state to `ISSUED` immediately, followed by asynchronous blockchain anchoring to Sepolia. The credential record stores `txHash`, `blockNumber`, and anchoring status (`PENDING_BLOCKCHAIN`, `CONFIRMED`, `FAILED`).

---

### 10. Phased Implementation Roadmap

The project will proceed across 9 disciplined, sequential phases:

```mermaid
flowchart TD
    P0["Phase 0: Architecture Audit (Current)"] --> P1["Phase 1: Issuer Management & Trust Tiers"]
    P1 --> P2["Phase 2: Certificate Template Engine"]
    P2 --> P3["Phase 3: Course & Programme Management"]
    P3 --> P4["Phase 4: Recipient Batching & Ingestion"]
    P4 --> P5["Phase 5: Commercial Pricing & Payments (Paystack)"]
    P5 --> P6["Phase 6: Official Issuance Engine & PDF Generation"]
    P6 --> P7["Phase 7: Public Verification Experience"]
    P7 --> P8["Phase 8: End-to-End Hardening & Security Audit"]
```

- **Phase 0 (Current)**: Read-Only Architecture Audit & Review Gate.
- **Phase 1**: Issuer Profile, Organization/Individual distinction, and Tiered Verification Review workflow.
- **Phase 2**: Certificate Builder (JSON layout schema, pre-built templates, SVG canvas, versioning).
- **Phase 3**: Course & Programme Management CRUD.
- **Phase 4**: Recipient Management, CSV field mapper, and validation preview.
- **Phase 5**: Payment Gateway Abstraction, Paystack provider adapter, webhook receiver, and credit ledger.
- **Phase 6**: Extended Credential Issuance Engine, transactional credit deduction, and server-side PDF generator with QR code embedding.
- **Phase 7**: Upgraded Public Verification Portal with issuer trust tiers, cryptographic proofs, and web certificate viewer.
- **Phase 8**: Integration test suites, edge case verification, build validation, and documentation updates.

---

### 11. Testing & Validation Strategy

1. **Unit Tests (`apps/api`)**:
   - `canonicalizer.spec.ts`: Verify RFC 8785 hashing for both academic and commercial credential payloads.
   - `paystack.adapter.spec.ts`: Test signature verification, payload parsing, and malformed webhook handling.
   - `credit-ledger.spec.ts`: Test credit deduction, balance invariants, and overdraft prevention.
   - `template-schema.spec.ts`: Test JSON schema validator for template element bounds and CSS sanitization.
2. **Integration Tests (`apps/api`)**:
   - Issuer verification lifecycle (submission -> review -> approval -> tier upgrade).
   - End-to-end issuance flow (initialize order -> mock webhook success -> credit grant -> batch issue -> balance decrement).
   - Rollback testing (ensure partial batch failure doesn't silently consume excess credits).
3. **Contract Tests (`packages/contracts`)**:
   - Execute existing 22 Hardhat test suites ensuring no regressions in `VeriCredRegistry.sol`.
4. **Frontend Verification (`apps/web`)**:
   - Test Next.js static export and App Router builds (`npm --workspace=apps/web run build`).
   - Interactive manual verification of Certificate Builder canvas (drag, style, preview, save).
   - CSV upload testing with intentionally corrupted and duplicate rows.

---

### 12. Known Blockers & Prerequisites for Phase 1

1. **PostgreSQL Database Connectivity for Migrations**:
   - Applying the new Prisma models in Phase 1 requires a running local PostgreSQL instance. A valid connection string (`DATABASE_URL`) must be accessible to execute `npx prisma migrate dev` or `prisma db push`.
2. **File Storage Infrastructure Selection**:
   - Need to establish the storage target for issuer logos, signatures, verification documents, and generated PDFs:
     - Local disk storage (for development/testing).
     - Object storage (S3 / Cloud Storage / Supabase Storage) with private signed URLs for production.
3. **PDF Generation Strategy**:
   - Recommend `@react-pdf/renderer` or `pdfkit` for deterministic, lightweight server-side PDF generation without requiring a heavy Chromium/Puppeteer binary container.
4. **Maintainer Approval Gate**:
   - Explicit confirmation is required from the user before proceeding to modify schema files or implement Phase 1.

---

### Verification and Delivery Notice

This report constitutes the complete deliverable for **PHASE 0**. No source code has been altered, no database migrations have been executed, and no third-party packages have been installed. We are ready to proceed with **Phase 1: Issuer Management & Trust Tiers** upon your review and authorization.
