# VeriCred — REST API Specification & Endpoint Guide

## 1. Overview & General Conventions

The VeriCred API is a modular **NestJS** application adhering to RESTful principles. It provides secure services for user authentication, institutional boundary administration, credential drafting, blockchain anchoring, and zero-auth public 4-point verification.

### 1.1 Base URL & Versioning
- **Base URL**: `http://localhost:4000/api/v1`
- **Interactive Swagger UI**: `http://localhost:4000/api/docs`
- **Global Prefix**: `api/v1`

### 1.2 Common HTTP Request Headers
```http
Content-Type: application/json
Authorization: Bearer <JWT_ACCESS_TOKEN>
```
*Note: Public verification endpoints (`/api/v1/verify/*`) do NOT require the `Authorization` header.*

### 1.3 Standard Error Response Format
All endpoint errors return a consistent RFC 7807-compatible structure:
```json
{
  "statusCode": 400,
  "message": ["recipientEmail must be an email"],
  "error": "Bad Request",
  "timestamp": "2026-10-14T22:00:00.000Z",
  "path": "/api/v1/credentials"
}
```

---

## 2. Authentication Endpoints (`/api/v1/auth`)

### 2.1 Register User
- **Method**: `POST`
- **Path**: `/auth/register`
- **Access**: Public / Self-registration (or Admin)
- **Request Body**:
```json
{
  "email": "chinedu.adeleke@futa.edu.ng",
  "password": "SecurePassword123!",
  "firstName": "Chinedu",
  "lastName": "Adeleke",
  "role": "STUDENT",
  "institutionCode": "FUTA",
  "matricNumber": "CSC/2019/1042"
}
```
- **Responses**:
  - `201 Created`: User created successfully.
  - `400 Bad Request`: Validation failure or unknown institution code.
  - `409 Conflict`: Email or matriculation number already registered.

### 2.2 Login User
- **Method**: `POST`
- **Path**: `/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "chinedu.adeleke@futa.edu.ng",
  "password": "SecurePassword123!"
}
```
- **Responses**:
  - `200 OK`:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5c...",
  "refreshToken": "6b9e28f3c7e44a1b9d10e53a...",
  "expiresIn": 900,
  "user": {
    "id": "20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
    "email": "chinedu.adeleke@futa.edu.ng",
    "firstName": "Chinedu",
    "lastName": "Adeleke",
    "role": "STUDENT",
    "institutionId": "futa-uuid-1111",
    "institution": {
      "id": "futa-uuid-1111",
      "name": "Federal University of Technology, Akure",
      "code": "FUTA"
    }
  }
}
```
  - `401 Unauthorized`: Invalid credentials (emits `AUTH_LOGIN_FAILED` audit log).

### 2.3 Refresh Access Token
- **Method**: `POST`
- **Path**: `/auth/refresh`
- **Access**: Public
- **Request Body**:
```json
{
  "refreshToken": "6b9e28f3c7e44a1b9d10e53a..."
}
```
- **Responses**:
  - `200 OK`: Returns new `accessToken` and rotated `refreshToken`.
  - `401 Unauthorized`: Token invalid, expired, or reused. *On reuse, all user sessions are immediately invalidated.*

### 2.4 Logout
- **Method**: `POST`
- **Path**: `/auth/logout`
- **Access**: Authenticated (`Bearer <JWT>`)
- **Request Body**:
```json
{
  "refreshToken": "6b9e28f3c7e44a1b9d10e53a..."
}
```
- **Responses**:
  - `200 OK`: `{ "message": "Logged out successfully" }`

### 2.5 Get Current Profile
- **Method**: `GET`
- **Path**: `/auth/me`
- **Access**: Authenticated (`Bearer <JWT>`)
- **Responses**:
  - `200 OK`: Returns current user record (excluding password hashes and refresh tokens).

---

## 3. Credential Management Endpoints (`/api/v1/credentials`)

### 3.1 Create / Draft Academic Credential
- **Method**: `POST`
- **Path**: `/credentials`
- **Access**: `SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`
- **Request Body**:
```json
{
  "title": "Bachelor of Technology in Computer Science",
  "recipientName": "Chinedu Adeleke",
  "recipientMatric": "CSC/2019/1042",
  "recipientEmail": "chinedu.adeleke@futa.edu.ng",
  "graduationDate": "2026-06-25T00:00:00.000Z",
  "degreeClass": "First Class Honours",
  "major": "Computer Science",
  "gpa": 4.85,
  "institutionId": "futa-uuid-1111",
  "metadata": {
    "faculty": "School of Computing",
    "honours": "Best Graduating Student",
    "capstoneTitle": "Decentralized Academic Credential Verification"
  }
}
```
- **Responses**:
  - `201 Created`:
```json
{
  "id": "20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
  "credentialNumber": "VC-2026-FUTA-001042",
  "title": "Bachelor of Technology in Computer Science",
  "recipientName": "Chinedu Adeleke",
  "recipientMatric": "CSC/2019/1042",
  "canonicalHash": "0xa4c6883e0e7a18bb42f4b46c656041ec1a95e7c10b429037c862bc7b0561578e",
  "status": "DRAFT",
  "createdAt": "2026-10-14T22:00:00.000Z"
}
```
  - `400 Bad Request`: Field validation error.
  - `403 Forbidden`: Cross-institution draft attempt.

### 3.2 List Credentials
- **Method**: `GET`
- **Path**: `/credentials`
- **Access**: Authenticated (Role-scoped: `SUPER_ADMIN` views all, `INSTITUTION_ADMIN`/`ISSUER` view their university's, `STUDENT` views only their own)
- **Query Parameters**:
  - `status` (`DRAFT`, `ACTIVE`, `SUSPENDED`, `REVOKED`)
  - `search` (searches matric, name, or credential number)
  - `page` (default: 1)
  - `limit` (default: 20)
- **Responses**:
  - `200 OK`:
```json
{
  "data": [ ... ],
  "meta": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

### 3.3 Get Credential by ID
- **Method**: `GET`
- **Path**: `/credentials/:id`
- **Access**: Authenticated (Enforces ownership and institutional boundary)
- **Responses**:
  - `200 OK`: Full credential object with institution and issuer details.
  - `403 Forbidden`: Unauthorized cross-tenant access.
  - `404 Not Found`: Credential does not exist.

### 3.4 Anchor Credential to Blockchain
- **Method**: `POST`
- **Path**: `/credentials/:id/anchor`
- **Access**: `SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`
- **Description**: Transitions status from `DRAFT` to `ANCHORING_PENDING`, signs and broadcasts the `registerCredential` transaction to the `VeriCredRegistry` smart contract on Ethereum Sepolia / Hardhat via the backend relayer, and marks status as `ACTIVE` upon on-chain receipt confirmation.
- **Responses**:
  - `200 OK`:
```json
{
  "message": "Credential successfully anchored to blockchain",
  "credential": {
    "id": "20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
    "status": "ACTIVE",
    "canonicalHash": "0xa4c6883e0e7a18bb42f4b46c656041ec1a95e7c10b429037c862bc7b0561578e",
    "txHash": "0x789abc123def456...",
    "blockNumber": "5834921",
    "chainId": 11155111,
    "contractAddress": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "anchoredAt": "2026-10-14T22:05:00.000Z"
  }
}
```
  - `400 Bad Request`: Credential not in DRAFT status or blockchain transaction reverted.
  - `409 Conflict`: Anchoring transaction already in flight.

### 3.5 Update Lifecycle Status (Suspend, Reactivate, Revoke)
- **Method**: `PATCH`
- **Path**: `/credentials/:id/status`
- **Access**: `SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`
- **Request Body**:
```json
{
  "status": "SUSPENDED",
  "reason": "Administrative inquiry into academic record clearance"
}
```
*Note: For `SUSPENDED` and `REVOKED`, `reason` is strictly required.*
- **Responses**:
  - `200 OK`: Updated credential with on-chain synchronized status.
  - `400 Bad Request`: Invalid transition (e.g., trying to reactivate a `REVOKED` credential).

### 3.6 Get Credential QR Code
- **Method**: `GET`
- **Path**: `/credentials/:id/qr`
- **Access**: Authenticated (Enforces ownership boundary)
- **Responses**:
  - `200 OK`:
```json
{
  "credentialId": "20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
  "verificationUrl": "http://localhost:3000/verify/20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
  "qrDataUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
}
```

---

## 4. Public Independent 4-Point Verification (`/api/v1/verify`)

### 4.1 Verify Credential (Zero Authentication)
- **Method**: `GET`
- **Path**: `/verify/:identifier`
- **Parameters**: `identifier` can be a UUID (`id`), Certificate Number (`credentialNumber`), or SHA-256 Hash (`canonicalHash`).
- **Access**: **Completely Public (Zero Auth)**
- **Responses**:
  - `200 OK` (Verified):
```json
{
  "verdict": "VERIFIED",
  "credential": {
    "id": "20a055cb-c05d-4f1f-a3d8-18e38d6dfd08",
    "credentialNumber": "VC-2026-FUTA-001042",
    "title": "Bachelor of Technology in Computer Science",
    "recipientName": "Chinedu Adeleke",
    "recipientMatric": "CSC/2019/1042",
    "degreeClass": "First Class Honours",
    "major": "Computer Science",
    "gpa": 4.85,
    "graduationDate": "2026-06-25T00:00:00.000Z",
    "status": "ACTIVE",
    "canonicalHash": "0xa4c6883e0e7a18bb42f4b46c656041ec1a95e7c10b429037c862bc7b0561578e",
    "txHash": "0x789abc...",
    "blockNumber": "5834921",
    "chainId": 11155111,
    "contractAddress": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "anchoredAt": "2026-10-14T22:05:00.000Z",
    "institution": {
      "name": "Federal University of Technology, Akure",
      "code": "FUTA",
      "issuerAddress": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    }
  },
  "audit": {
    "pointsChecked": 4,
    "checks": [
      {
        "name": "1. Institution Authenticity Check",
        "passed": true,
        "details": "Accredited institution FUTA matched issuer address 0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
      },
      {
        "name": "2. RFC 8785 Data Integrity Check",
        "passed": true,
        "details": "Recomputed SHA-256 fingerprint exactly matches stored canonical hash (0xa4c6883e...)"
      },
      {
        "name": "3. Blockchain Anchoring Proof",
        "passed": true,
        "details": "Confirmed anchored on Ethereum Sepolia (Tx: 0x789abc... Block: 5834921)"
      },
      {
        "name": "4. Lifecycle Status Check",
        "passed": true,
        "details": "Credential is valid and in ACTIVE status"
      }
    ]
  }
}
```
  - `200 OK` (Integrity Mismatch / Tampered):
```json
{
  "verdict": "INTEGRITY_MISMATCH",
  "message": "CRITICAL: Credential data has been tampered with or modified. Recomputed hash does not match original fingerprint.",
  "audit": {
    "pointsChecked": 4,
    "checks": [
      { "name": "1. Institution Authenticity Check", "passed": true },
      { "name": "2. RFC 8785 Data Integrity Check", "passed": false, "details": "Recomputed hash 0xdeadbeef... differs from original fingerprint 0xa4c6883e..." },
      { "name": "3. Blockchain Anchoring Proof", "passed": false },
      { "name": "4. Lifecycle Status Check", "passed": false }
    ]
  }
}
```
  - `404 Not Found`: Credential identifier not recognized.

### 4.2 Public QR Code Generator
- **Method**: `GET`
- **Path**: `/verify/:identifier/qr`
- **Access**: Public
- **Responses**:
  - `200 OK`: Returns direct verification URL and base64 PNG data URL with zero embedded PII.

---

## 5. User & Institution Administration Endpoints

### 5.1 List Institution Users
- **Method**: `GET`
- **Path**: `/institutions/:institutionId/users`
- **Access**: `SUPER_ADMIN`, `INSTITUTION_ADMIN` (enforces institution boundary)
- **Query Parameters**: `role` (`ISSUER`, `STUDENT`)
- **Responses**:
  - `200 OK`: Returns array of users in that institution without sensitive password hashes.
  - `403 Forbidden`: Attempting to query users of another university.

### 5.2 Get User by ID
- **Method**: `GET`
- **Path**: `/users/:id`
- **Access**: `SUPER_ADMIN`, `INSTITUTION_ADMIN`, `ISSUER`
- **Responses**:
  - `200 OK`: User details.
