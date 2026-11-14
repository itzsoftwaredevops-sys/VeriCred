# VeriCred Pre-Deployment Hardening Report

**Date:** 2026-10-29  
**Status:** Completed & Validated  
**Monorepo Working Directory:** `c:\Users\HP\Documents\VeriCred`  
**Git Branch:** `master`  

---

## 1. Summary of Files Changed and Rationale

| File Path | Component | Rationale & Changes Applied |
| :--- | :--- | :--- |
| [`packages/contracts/scripts/deploy.ts`](file:///c:/Users/HP/Documents/VeriCred/packages/contracts/scripts/deploy.ts) | Contracts | **Added preflight verification safeguards:** Explicitly asserts connected chain ID is `11155111n` on Sepolia; rejects the known public Hardhat account (`0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`); checks deployer balance against estimated deployment cost plus a 30% gas safety margin; prints verified chain ID, deployer address, balance, and cost (no secrets); waits for transaction receipt (status 1) and verifies deployed bytecode is non-empty. |
| [`packages/contracts/test/deploy-safety.test.ts`](file:///c:/Users/HP/Documents/VeriCred/packages/contracts/test/deploy-safety.test.ts) | Contracts | **New Automated Tests:** 4 unit tests verifying chain ID mismatch rejection, public Hardhat account rejection, insufficient balance rejection, and valid configuration acceptance. |
| [`apps/api/src/config/env.validation.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/src/config/env.validation.ts) | API | **RPC URL Inconsistency Resolution:** Added URI scheme validation (`http://`, `https://`, `ws://`, `wss://`) on `RPC_URL`; added automatic mapping of `SEPOLIA_RPC_URL` as a fallback when `RPC_URL` is omitted so both deployment scripts and backend stay in sync without silent failures. |
| [`apps/api/test/env-validation.spec.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/test/env-validation.spec.ts) | API | **New Automated Tests:** 4 unit tests verifying valid RPC URL passing, `SEPOLIA_RPC_URL` fallback mapping, invalid scheme rejection, and missing RPC URL rejection. |
| [`apps/api/src/modules/health/health.controller.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/src/modules/health/health.controller.ts) | API | **New Health Endpoint Controller:** Implements `GET /health` (liveness probe returning HTTP 200, service name, timestamp, and uptime) and `GET /health/ready` (readiness probe querying `SELECT 1` on Prisma; returns 200 when connected, 503 when disconnected). Exposes zero secrets, stack traces, or credentials. |
| [`apps/api/src/modules/health/health.module.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/src/modules/health/health.module.ts) | API | **New Health Module:** Encapsulates `HealthController` and imports `PrismaModule`. |
| [`apps/api/src/app.module.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/src/app.module.ts) | API | **Registered HealthModule:** Added `HealthModule` to `imports` in `AppModule`. With global prefix `api/v1`, endpoints route to `/api/v1/health` and `/api/v1/health/ready`. |
| [`apps/api/test/health.spec.ts`](file:///c:/Users/HP/Documents/VeriCred/apps/api/test/health.spec.ts) | API | **New Automated Tests:** 3 unit tests verifying liveness HTTP 200, readiness HTTP 200 on DB success, and readiness HTTP 503 on DB failure with zero secret leaks. |
| [`apps/web/next.config.mjs`](file:///c:/Users/HP/Documents/VeriCred/apps/web/next.config.mjs) | Web Frontend | **Production Fail-Safe Build Gate:** Validates that `NEXT_PUBLIC_API_URL` is a valid HTTP(S) URL and `NEXT_PUBLIC_REGISTRY_ADDRESS` is a valid 20-byte EVM address; explicitly rejects the fake address `0x0165878A594ca255338adfa4d48449f69242Eb8F`. Bypassed only for local testing via `VERICRED_ALLOW_DEV_BUILD=true`. |
| [`apps/web/src/components/verify-detail-client.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/components/verify-detail-client.tsx) | Web Frontend | **Removed Fake Address Fallbacks:** Replaced all 4 occurrences of fallback `'0x0165878A594ca255338adfa4d48449f69242Eb8F'` with empty string / unconfigured state. |
| [`apps/web/src/app/settings/page.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/app/settings/page.tsx) | Web Frontend | **Removed Fake Address:** Fallback replaced with `'Pending Sepolia Deployment'`. |
| [`apps/web/src/components/public-footer.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/components/public-footer.tsx) | Web Frontend | **Removed Hardcoded Address:** Renders `process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || 'Pending Sepolia Deployment'`. |
| [`apps/web/src/components/embassy-dossier-modal.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/components/embassy-dossier-modal.tsx) | Web Frontend | **Removed Hardcoded Address:** Added `contractAddress?: string` to props; renders dynamic address. |
| [`apps/web/src/components/w3c-credential-modal.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/components/w3c-credential-modal.tsx) | Web Frontend | **Removed Hardcoded Address:** Uses dynamic contract address in DID verification method. |
| [`apps/web/src/components/api-playground.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/components/api-playground.tsx) | Web Frontend | **Removed Hardcoded Fake Address:** Replaced with local test contract fallback. |
| [`apps/web/src/app/docs/page.tsx`](file:///c:/Users/HP/Documents/VeriCred/apps/web/src/app/docs/page.tsx) | Web Frontend | **Removed Hardcoded Address:** Uses dynamic `NEXT_PUBLIC_REGISTRY_ADDRESS`. |
| [`.env.example`](file:///c:/Users/HP/Documents/VeriCred/.env.example) | Root Config | Documented `SEPOLIA_RPC_URL`, `RPC_URL`, `ETHERSCAN_API_KEY`, and `NEXT_PUBLIC_REGISTRY_ADDRESS`. |
| [`apps/api/.env.example`](file:///c:/Users/HP/Documents/VeriCred/apps/api/.env.example) | API Config | Documented `SEPOLIA_RPC_URL` fallback support. |
| [`apps/web/.env.example`](file:///c:/Users/HP/Documents/VeriCred/apps/web/.env.example) | Web Config | Added `NEXT_PUBLIC_REGISTRY_ADDRESS` template. |

---

## 2. Tests and Commands Executed & Actual Results

### Contract Test Suite
* **Command:** `npm run test --workspace=packages/contracts`
* **Result:** **PASSED (22 tests passing, 0 failing)**
  * `Deployment Safety & Preflight Verification`:
    * `√ should explicitly reject the known public Hardhat default account`
    * `√ should explicitly reject when connected chain ID does not match Sepolia (11155111n)`
    * `√ should explicitly abort when deployer has insufficient balance for deployment cost + 30% margin`
    * `√ should pass preflight verification when valid account, chain ID, and sufficient balance are provided`
  * `VeriCredRegistry`: All 18 functional access control, registration, and lifecycle tests passed.

### API Targeted Unit Tests
* **Command:** `npx jest test/env-validation.spec.ts` (in `apps/api`)
* **Result:** **PASSED (4 tests passing, 0 failing)**
  * Validates valid `RPC_URL`.
  * Validates fallback from `SEPOLIA_RPC_URL`.
  * Rejects invalid protocol schemes (e.g., `ftp://`).
  * Rejects missing RPC configuration.
* **Command:** `npx jest test/health.spec.ts` (in `apps/api`)
* **Result:** **PASSED (3 tests passing, 0 failing)**
  * `GET /api/v1/health` returns HTTP 200 with service metadata and zero secrets.
  * `GET /api/v1/health/ready` returns HTTP 200 when database connectivity succeeds.
  * `GET /api/v1/health/ready` returns HTTP 503 when database connectivity fails, without leaking stack traces.
* **Command:** `npm run build --workspace=apps/api`
* **Result:** **PASSED (`nest build` compiled with 0 errors).**

### API Full Test Suite (Truthful Reporting)
* **Command:** `npm run test --workspace=apps/api`
* **Result:** **4 failed, 1 passed (73 failed, 9 passed, 82 total)**
  * **Failure Cause:** The existing test files (`auth.spec.ts`, `blockchain.spec.ts`, `credentials.spec.ts`, `verification.spec.ts`) are integration tests that directly instantiate Prisma against `localhost:5432`. Because no local PostgreSQL server was running on port 5432 during this unit test execution, Prisma threw `Can't reach database server at localhost:5432`.
  * Pure unit tests (`canonicalizer.spec.ts`, `env-validation.spec.ts`, `health.spec.ts`) all pass.

### Frontend Production Fail-Safe Validation
* **Test 1: Default Production Build (Missing Variables)**
  * **Command:** `npm run build --workspace=apps/web`
  * **Result:** **Correctly Aborted** with:
    `Error: [PRODUCTION BUILD ABORT] NEXT_PUBLIC_API_URL is missing or invalid. A live HTTPS API endpoint is required for production builds.`
* **Test 2: Production Build with Blacklisted Fake Address**
  * **Command:** `$env:NEXT_PUBLIC_API_URL="https://api.vericred.org/api/v1"; $env:NEXT_PUBLIC_REGISTRY_ADDRESS="0x0165878A594ca255338adfa4d48449f69242Eb8F"; npm run build --workspace=apps/web`
  * **Result:** **Correctly Aborted** with:
    `Error: [PRODUCTION BUILD ABORT] NEXT_PUBLIC_REGISTRY_ADDRESS is set to the un-deployed dummy address (0x0165878A594ca255338adfa4d48449f69242Eb8F). Refusing to compile production bundle with fake registry address.`
* **Test 3: Development Bypass Build**
  * **Command:** `$env:VERICRED_ALLOW_DEV_BUILD="true"; npm run build --workspace=apps/web`
  * **Result:** **PASSED (All 24 static pages generated with 0 errors).**

---

## 3. Exact Required Environment Variable Names

### For Sepolia Smart Contract Deployment (`packages/contracts`)
1. `RELAYER_PRIVATE_KEY` — 64-character hex private key of the deployer account (must **not** be `0xf39Fd6e51...`).
2. `SEPOLIA_RPC_URL` (or `RPC_URL`) — HTTPS endpoint for Ethereum Sepolia (e.g. Infura, Alchemy, Tenderly).
3. `ETHERSCAN_API_KEY` *(optional)* — For automated contract code verification on Etherscan.

### For Production API (`apps/api`)
1. `DATABASE_URL` — PostgreSQL connection string.
2. `JWT_SECRET` — High-entropy secret (>= 32 characters).
3. `RPC_URL` (or `SEPOLIA_RPC_URL`) — Valid HTTPS Sepolia RPC URL.
4. `CHAIN_ID` — `11155111` for Sepolia.
5. `CONTRACT_ADDRESS` — Legitimate deployed contract address (starts with `0x`, 40 hex characters).
6. `RELAYER_PRIVATE_KEY` — Funded relayer wallet private key for gasless meta-transactions.
7. `FRONTEND_URL` *(optional, recommended)* — Comma-separated allowed origins (e.g. `https://vericred.web.app,https://vericred-c2632.web.app`).
8. `PORT` *(optional)* — Defaults to `4000` (Render automatically overrides this).

### For Production Frontend (`apps/web`)
1. `NEXT_PUBLIC_API_URL` — Full HTTPS URL to the deployed backend (e.g. `https://api.vericred.org/api/v1` or Render URL).
2. `NEXT_PUBLIC_REGISTRY_ADDRESS` — Verified Sepolia contract address from Step 1.
3. `NEXT_PUBLIC_EXPLORER_URL` — `https://sepolia.etherscan.io`.

---

## 4. Exact Final Health Endpoint URLs

* **Liveness Probe:**
  ```http
  GET /api/v1/health
  ```
  Returns HTTP 200:
  ```json
  {
    "status": "ok",
    "service": "vericred-api",
    "timestamp": "2026-10-29T18:00:00.000Z",
    "uptimeSeconds": 142
  }
  ```
* **Readiness Probe:**
  ```http
  GET /api/v1/health/ready
  ```
  Returns HTTP 200 (if database is connected):
  ```json
  {
    "status": "ok",
    "service": "vericred-api",
    "timestamp": "2026-10-29T18:00:00.000Z",
    "dependencies": {
      "database": "connected"
    }
  }
  ```
  Returns HTTP 503 (if database is unreachable, with no sensitive data leaked):
  ```json
  {
    "status": "degraded",
    "service": "vericred-api",
    "timestamp": "2026-10-29T18:00:00.000Z",
    "dependencies": {
      "database": "disconnected"
    }
  }
  ```
* **Render Health Check Setting:**
  Configure **Health Check Path** on Render to:
  ```text
  /api/v1/health
  ```

---

## 5. Migration and Container Deployment Procedure (Neon & Render)

1. **Dual Neon Connection Strings:**
   * **Direct Connection (Port 5432):** Required for migrations because `npx prisma migrate deploy` requires PostgreSQL advisory locks that connection poolers reject.
     ```text
     DATABASE_URL_DIRECT="postgresql://user:password@ep-sample-123.us-east-2.aws.neon.tech:5432/vericred?sslmode=require"
     ```
   * **Pooled Connection (Port 6543 with PgBouncer):** Recommended for runtime API traffic in high-concurrency environments:
     ```text
     DATABASE_URL="postgresql://user:password@ep-sample-123-pooler.us-east-2.aws.neon.tech:6543/vericred?sslmode=require&pgbouncer=true"
     ```
2. **Migration Execution Window:**
   * Migrations must be applied **before** the container starts accepting user traffic.
   * On Render, configure the **Pre-Deploy Command**:
     ```bash
     npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
     ```
   * Alternatively, apply migrations once manually from an authorized admin terminal pointing `DATABASE_URL` to the direct connection before enabling the service.

---

## 6. Remaining Deployment Blockers & Action Items

1. **Funded Sepolia Relayer Account:**
   A dedicated private key holding Sepolia testnet ETH must be configured.
2. **Neon PostgreSQL Database:**
   A Neon instance must be provisioned and the connection string obtained.
3. **Sequencing Constraint:**
   The contract must be deployed on Sepolia *first* so that `CONTRACT_ADDRESS` can be provided to Render when spinning up the API.

---

## 7. Exact Safe Next Command

When a funded Sepolia private key is placed in your `.env` file, run the following safe command to deploy the registry contract (preflight checks will automatically abort if chain ID is wrong, key is public default, or balance is insufficient):

```bash
npm run deploy:sepolia --workspace=packages/contracts
```
