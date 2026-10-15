# VeriCred — System Architecture & Technical Specifications

## 1. System Architecture Overview

VeriCred is architected as a modular, three-tier decentralized platform combining traditional relational database guarantees with the tamper-evident immutability of EVM-compatible blockchains.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client & Verifier Presentation Layer"]
        A1["Public Verifier (Zero Auth)"] -->|Scan QR / Enter ID| V["Verification Page (/verify)"]
        A2["Institution Staff / Student"] -->|JWT Auth| D["Institutional Portal (/dashboard)"]
    end

    subgraph APILayer ["Backend Application Tier (NestJS / TypeScript)"]
        V -->|GET /api/v1/verify/:id| VS["VerificationService"]
        D -->|REST Endpoints| CS["CredentialsService"]
        CS -->|Canonicalize| CANON["RFC 8785 Canonicalizer (JCS)"]
        CANON -->|SHA-256| HASH["32-Byte Fingerprint (H1)"]
        CS -->|Relay Tx| BS["BlockchainService (Ethers.js v6)"]
        VS -->|Read State| BS
        CS -->|Audit Logs| AS["AuditService"]
        CS -->|Persist Metadata| PRISMA["Prisma ORM Client"]
    end

    subgraph DataLayer ["Data & Storage Layer"]
        PRISMA --> DB[("PostgreSQL - Private Off-Chain PII")]
    end

    subgraph BlockchainLayer ["Decentralized Anchoring Layer (EVM)"]
        BS -->|registerCredential| SC["VeriCredRegistry.sol\n(Ethereum Sepolia / Hardhat)"]
        SC -->|On-Chain Event| EV["CredentialRegistered\nbytes32 fingerprint, issuer, timestamp"]
    end

    classDef web fill:#2563eb,stroke:#1d4ed8,color:#fff;
    classDef api fill:#475569,stroke:#334155,color:#fff;
    classDef db fill:#059669,stroke:#047857,color:#fff;
    classDef bc fill:#7c3aed,stroke:#6d28d9,color:#fff;

    class A1,A2,V,D web;
    class VS,CS,CANON,HASH,BS,AS,PRISMA api;
    class DB db;
    class SC,EV bc;
```

---

## 2. The Backend Relayer Pattern

For institutional usability during the SIWES live demonstration, VeriCred implements the **Backend Relayer Pattern**:
- **Problem**: Requiring university registrars to install browser wallet extensions (e.g. MetaMask), manage private keys directly, and fund gas wallets causes friction and accidental key leaks.
- **Solution**: The backend maintains a dedicated, testnet-only relayer wallet via environment variables. When an authorized registrar submits a credential, the server verifies identity, tenant authority, and payload validation server-side before submitting the transaction to the EVM contract.
- **Security Guardrails**:
  1. Relayer private key is stored exclusively in server environment variables and never exposed to the frontend.
  2. The relayer wallet is funded exclusively on Ethereum Sepolia / local Hardhat. Never mainnet.
  3. Relayer only submits authorized server-generated fingerprints; there is no arbitrary transaction relay endpoint.

---

## 3. Cryptographic Fingerprinting & RFC 8785 Canonicalization

A naive JSON hash (`JSON.stringify`) fails because key ordering, whitespace, and floating-point representations differ across programming languages and database serialization engines.

VeriCred utilizes **RFC 8785 (JSON Canonicalization Scheme - JCS)**:
1. **Lexicographical Key Ordering**: Keys are strictly sorted UTF-16 code unit by code unit.
2. **Whitespace Stripping**: All unnecessary spaces, tabs, and newlines outside strings are removed.
3. **Deterministic Payload Definition**:
   ```typescript
   export interface CanonicalCredentialPayload {
     credentialId: string;              // UUIDv4 identifier
     credentialNumber: string;          // Human-readable cert no: "VC-{gradYear}-{institutionCode}-{6HexChars}" (e.g. "VC-2026-FUTA-001042")
     institutionCode: string;           // Uppercase code: "FUTA"
     institutionIssuerAddress: string;  // Lowercase 0x Ethereum address
     recipientName: string;             // Trimmed name: "Chinedu Adeleke"
     recipientMatric: string;           // Uppercase matric: "CSC/2021/1042"
     degreeTitle: string;               // e.g. "Bachelor of Technology in Computer Science"
     degreeClass: string;               // e.g. "First Class Honours"
     graduationDate: string;            // ISO date: "2026-07-20"
     major: string;                     // e.g. "Computer Science"
   }
   ```
4. **Zero Mutable Leakage**: Internal database primary keys, lifecycle states, transaction hashes, block numbers, and audit timestamps are strictly excluded from the canonical payload.
5. **SHA-256 Digest**: The canonical UTF-8 bytes are hashed via SHA-256 to produce the 32-byte hexadecimal fingerprint (`0x` + 64 hex characters).

---

## 4. The 4-Point Independent Verification Protocol

Public verifiers inspect credentials across four cryptographic and lifecycle checkpoints without requiring accounts or permissions:

```mermaid
sequenceDiagram
    autonumber
    actor Verifier as Public Verifier (Employer / Embassy)
    participant API as VeriCred Verification API
    participant DB as PostgreSQL Database
    participant EVM as VeriCredRegistry (EVM Sepolia)

    Verifier->>API: GET /api/v1/verify/:id (via QR scan or URL)
    API->>DB: 1. Existence: Look up credential & accredited institution
    DB-->>API: Return record & institution issuer address
    
    API->>API: 2. Data Integrity: Reconstruct canonical payload & compute SHA-256 (H2)
    Note over API: Compare H2 against stored fingerprint (H1)
    
    API->>EVM: 3. Blockchain Proof: getCredential(fingerprint)
    EVM-->>API: Return On-Chain Record (issuer, timestamp, status)
    Note over API: Verify on-chain issuer === accredited institution address
    
    API->>API: 4. Lifecycle Status: Compare DB status & On-chain status
    Note over API: Active && Valid => VERIFIED<br/>Mismatch => INTEGRITY_MISMATCH<br/>Revoked => REVOKED<br/>Suspended => SUSPENDED
    
    API-->>Verifier: Return structured VerificationVerdict JSON
```

---

## 5. Smart Contract Architecture (`VeriCredRegistry.sol`)

The registry contract implements OpenZeppelin `AccessControl` and `Pausable`:

- **Roles**:
  - `DEFAULT_ADMIN_ROLE`: Contract owner/deployer. Can pause/unpause and assign roles.
  - `INSTITUTION_ADMIN_ROLE`: Authorized university administrator.
  - `ISSUER_ROLE`: Registrar authorized to register, suspend, reactivate, and revoke credentials.
- **Data Structures**:
  ```solidity
  enum Status { NONE, ACTIVE, SUSPENDED, REVOKED }

  struct Record {
      address issuer;
      uint64 issuedAt;
      uint64 statusUpdatedAt;
      Status status;
  }
  ```
- **State Machine Rules**:
  - `registerCredential(credentialId, fingerprint)`: Transitions `NONE` $\rightarrow$ `ACTIVE`. Reverts if fingerprint already exists.
  - `suspendCredential(fingerprint, reason)`: Transitions `ACTIVE` $\rightarrow$ `SUSPENDED`. Reverts if `REVOKED` or not found.
  - `reactivateCredential(fingerprint, reason)`: Transitions `SUSPENDED` $\rightarrow$ `ACTIVE`. Reverts if `REVOKED`.
  - `revokeCredential(fingerprint, reason)`: Transitions `ACTIVE` or `SUSPENDED` $\rightarrow$ `REVOKED`. **Permanent terminal state**. Reverts if already `REVOKED`.
