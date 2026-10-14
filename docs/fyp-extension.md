# VeriCred — Final Year Project (FYP) Academic Extension & Research Architecture

## 1. Research Motivation & Problem Domain

While the VeriCred SIWES MVP successfully implements deterministic JSON canonicalization (RFC 8785), SHA-256 fingerprinting, backend relayer anchoring, and public 4-point verification, academic research in decentralized credentialing demands solving advanced cryptographic and sovereign identity challenges:

1. **Selective Attribute Disclosure**: A graduate applying for a job often needs to prove they graduated with a First Class degree or a CGPA $\ge 3.50$ without revealing their full academic transcript, coursework history, or personal birthdate.
2. **Self-Sovereign Identity (SSI)**: Transitioning from centralized university identifiers (matriculation numbers and emails) to cryptographically verifiable **Decentralized Identifiers (DIDs)** owned directly by the student.
3. **Decentralized Multi-Institution Governance**: Replacing the single deployer administrator model with a consortium threshold federation governed by academic consortium smart contracts.

---

## 2. Theoretical Framework: W3C Verifiable Credentials & DIDs

```mermaid
flowchart LR
    subgraph Issuer["Accredited University (Issuer)"]
        DID_I["Issuer DID<br/>did:ethr:0x7099..."]
        SignKey["Ed25519 / Secp256k1<br/>Private Signing Key"]
    end

    subgraph Holder["Student / Graduate (Holder)"]
        DID_H["Student DID<br/>did:key:z6Mkq..."]
        Wallet["Sovereign Identity<br/>Mobile Wallet"]
        VC["Verifiable Credential<br/>(W3C VC v2.0)"]
        ZKP_Gen["ZKP Prover<br/>(Circom + SnarkJS)"]
    end

    subgraph Verifier["Employer / Public (Verifier)"]
        VerifyService["VeriCred Independent<br/>Verifier"]
        ZKP_Ver["ZKP Verifier Contract<br/>(Groth16 Verifier.sol)"]
    end

    subgraph Ledger["Blockchain Ledger (Ethereum / Arbitrum)"]
        DIDRegistry["ERC-1056 DID Registry"]
        AnchorRegistry["VeriCredRegistry.sol"]
        RevocationAccumulator["Cryptographic Revocation<br/>Merkle Tree Accumulator"]
    end

    Issuer -- "Issues W3C VC" --> Holder
    Holder -- "Generates Zero-Knowledge Proof (VP)" --> Verifier
    Verifier -- "Queries DID Resolution & Proof" --> Ledger
    Issuer -- "Anchors Root Commitment" --> Ledger
```

### 2.1 W3C Verifiable Credential Data Model v2.0
In the FYP architecture, credentials transition to the W3C Verifiable Credentials standard:
```json
{
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://vericred.org/contexts/academic-v1.jsonld"
  ],
  "id": "urn:uuid:20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
  "type": ["VerifiableCredential", "UniversityDegreeCredential"],
  "issuer": {
    "id": "did:ethr:0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "name": "Federal University of Technology, Akure"
  },
  "validFrom": "2026-06-25T00:00:00Z",
  "credentialSubject": {
    "id": "did:key:z6Mkq4GnknhxBr3stJ9pG586TJZDqsbz5GpVvR5t72",
    "degreeTitle": "Bachelor of Technology",
    "major": "Computer Science",
    "degreeClass": "First Class Honours",
    "gpa": 4.85
  },
  "proof": {
    "type": "Ed25519Signature2020",
    "created": "2026-06-25T10:15:00Z",
    "verificationMethod": "did:ethr:0x70997970C51812dc3A010C7d01b50e0d17dc79C8#controller",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3jGqX..."
  }
}
```

---

## 3. Zero-Knowledge Proofs for Selective Disclosure (Circom & zk-SNARKs)

### 3.1 Mathematical Problem Formulation
Given a credential containing a private CGPA value $g \in [0.00, 5.00]$, the student proves to an employer that:
$$g \ge T$$
where $T$ is the employer's minimum threshold (e.g. $T = 3.50$), without revealing $g$, transcript courses, or other private attributes.

### 3.2 Circom Circuit: `GpaThresholdVerifier.circom`
```circom
pragma circom 2.1.6;

include "../node_modules/circomlib/circuits/comparators.circom";
include "../node_modules/circomlib/circuits/poseidon.circom";

template GpaThresholdVerifier() {
    // Private Inputs (Known only to student)
    signal input privateGpaScaled;       // e.g. 485 for 4.85
    signal input privateSalt;            // 256-bit blinding factor
    signal input credentialHash;         // Original credential hash commitment

    // Public Inputs (Known to verifier/employer)
    signal input thresholdScaled;        // e.g. 350 for 3.50
    signal input expectedPoseidonRoot;   // Published root on-chain

    // Output
    signal output isValid;

    // 1. Verify Commitment Integrity via Poseidon Hash
    component hasher = Poseidon(2);
    hasher.inputs[0] <== privateGpaScaled;
    hasher.inputs[1] <== privateSalt;
    hasher.out === expectedPoseidonRoot;

    // 2. Enforce Greater-Than-Or-Equal Constraint
    component gte = GreaterEqThan(16);
    gte.in[0] <== privateGpaScaled;
    gte.in[1] <== thresholdScaled;
    gte.out === 1;

    isValid <== 1;
}

component main {public [thresholdScaled, expectedPoseidonRoot]} = GpaThresholdVerifier();
```

### 3.3 On-Chain Verification Contract (`Groth16Verifier.sol`)
The generated zk-SNARK proof ($\pi = [A, B, C]$) can be verified on-chain in $O(1)$ constant gas (~200,000 gas) using the pairing-friendly BN254 elliptic curve precompiles (`ecPairing`).

---

## 4. Soulbound Tokens (ERC-5192) & Non-Transferable Credentials

Academic credentials are uniquely bound to the recipient and must **never be transferable, tradeable, or sellable**.

In the FYP architecture, credentials optionally mint as **ERC-5192 Minimal Soulbound Tokens**:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC5192 {
    event Locked(uint256 tokenId);
    event Unlocked(uint256 tokenId);
    function locked(uint256 tokenId) external view returns (bool);
}
```
All ERC-721 transfer functions (`transferFrom`, `safeTransferFrom`) revert unconditionally:
```solidity
function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
    address from = _ownerOf(tokenId);
    if (from != address(0) && to != address(0)) {
        revert SoulboundTokenNonTransferable();
    }
    return super._update(to, tokenId, auth);
}
```

---

## 5. Multi-University Consortium Governance (DAO Model)

To eliminate central points of failure, the university accreditation registry evolves into a **Consortium Multi-Signature Smart Contract**:
- Participating universities (e.g., FUTA, UNILAG, UI, OAU, ABU) form a consortium governed by a threshold voting contract ($M$-of-$N$ threshold).
- Adding a new university to the registry requires approval from at least $\lfloor N/2 \rfloor + 1$ accredited institutions.
- Revocation of an institution's issuing privileges follows an automated collegiate dispute protocol.

---

## 6. Academic Thesis Structure & Research Deliverables

| Chapter | Proposed Title | Technical Scope |
|---|---|---|
| **Chapter 1** | Introduction & Problem Formulation | Credential fraud statistics in Nigeria and Sub-Saharan Africa; shortcomings of unauthenticated PDFs and centralized portals. |
| **Chapter 2** | Literature Review & Theoretical Background | Cryptographic commitments, Merkle Trees, W3C DID Core, RFC 8785, Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge (zk-SNARKs). |
| **Chapter 3** | System Architecture & Mathematical Formulation | Zero-PII commitment scheme, RFC 8785 canonicalization proof, Circom arithmetic circuits, and EVM gas complexity analysis. |
| **Chapter 4** | Implementation & Experimental Evaluation | NestJS backend, Next.js frontend, Solidity smart contract optimization, 100-test suite benchmarks, and gas cost comparative analysis. |
| **Chapter 5** | Security Analysis, Formal Verification & Conclusion | STRIDE threat model verification, side-channel attack evaluation, and future directions for cross-chain academic identity. |
