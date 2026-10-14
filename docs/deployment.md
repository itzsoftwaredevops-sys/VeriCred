# VeriCred — Production Deployment & Operations Guide

## 1. Deployment Topology Overview

VeriCred is architected for clean separation of concerns, high availability, and horizontal scalability:

```
                  +-----------------------------------+
                  |      Public / Verifiers / Users    |
                  +-----------------------------------+
                                    |
                    HTTPS (Cloudflare / Edge DNS)
                                    |
                  +-----------------------------------+
                  |   Next.js 14 Frontend (Vercel)    |
                  |     https://vericred.vercel.app   |
                  +-----------------------------------+
                                    |
                          REST API / JSON
                                    |
                  +-----------------------------------+
                  |     NestJS API (Render/Railway)   |
                  |     https://api.vericred.org      |
                  +-----------------------------------+
                       /                          \
            Prisma Connection Pool           JSON-RPC (Ethers.js v6)
                     /                              \
+-------------------------------+      +---------------------------------+
| Managed PostgreSQL Database   |      | Ethereum Sepolia Testnet        |
| (Neon / Supabase / AWS RDS)   |      | Smart Contract:                 |
|                               |      | 0x5FbDB2315678afecb367f032d9... |
+-------------------------------+      +---------------------------------+
```

---

## 2. Smart Contract Deployment (Ethereum Sepolia)

### 2.1 Prerequisites
1. Dedicated deployer / relayer testnet wallet private key.
2. Ethereum Sepolia testnet ETH obtained from public faucets (e.g., Google Cloud Web3 Faucet, Infura Faucet, Alchemy Faucet).
3. Infura or Alchemy RPC Endpoint URL.
4. Etherscan API Key for automated source verification.

### 2.2 Deployment Configuration (`packages/contracts/hardhat.config.ts`)
Verify that `packages/contracts/hardhat.config.ts` includes the `sepolia` network configuration:
```typescript
import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import * as dotenv from 'dotenv';
dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.24',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY',
      accounts: process.env.RELAYER_PRIVATE_KEY ? [process.env.RELAYER_PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};

export default config;
```

### 2.3 Execute Deployment Command
```bash
npm run deploy:sepolia --workspace=packages/contracts
```
*Note down the deployed contract address and set it in your backend environment variables (`CONTRACT_ADDRESS`).*

### 2.4 Verify on Etherscan
```bash
npx hardhat verify --network sepolia <DEPLOYED_CONTRACT_ADDRESS>
```

---

## 3. Database Setup (Neon / Supabase / Managed PostgreSQL)

1. Provision a PostgreSQL 15+ database instance on **Neon.tech** or **Supabase**.
2. Retrieve the pooled connection string:
   ```env
   DATABASE_URL="postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/vericred_db?sslmode=require&pgbouncer=true"
   DIRECT_URL="postgresql://user:password@ep-sample.us-east-2.aws.neon.tech/vericred_db?sslmode=require"
   ```
3. Run database migrations from the repository root:
   ```bash
   npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
   ```
4. Seed demo universities and administrative users:
   ```bash
   npx ts-node apps/api/prisma/seed.ts
   ```

---

## 4. Backend API Deployment (Render / Railway / Docker)

### 4.1 Railway / Render Configuration
- **Root Directory**: `.` (Monorepo root)
- **Build Command**:
  ```bash
  npm install && npm run build --workspace=packages/shared-types && npm run build --workspace=apps/api
  ```
- **Start Command**:
  ```bash
  node apps/api/dist/main
  ```

### 4.2 Environment Variables (API)
| Variable | Example Value | Description |
|---|---|---|
| `NODE_ENV` | `production` | Node production mode |
| `PORT` | `4000` | Port assigned by hosting provider |
| `FRONTEND_URL` | `https://vericred.vercel.app` | Allowed CORS origin |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `JWT_SECRET` | `prod-random-jwt-secret-min-32-chars-long` | JWT signing secret |
| `JWT_EXPIRES_IN` | `15m` | Access token lifetime |
| `JWT_REFRESH_SECRET` | `prod-random-refresh-secret-min-32-chars` | Refresh token HMAC secret |
| `JWT_REFRESH_EXPIRES_IN`| `7d` | Refresh session duration |
| `RPC_URL` | `https://sepolia.infura.io/v3/YOUR_INFURA_KEY`| Sepolia JSON-RPC URL |
| `CHAIN_ID` | `11155111` | Ethereum Sepolia chain ID |
| `CONTRACT_ADDRESS` | `0x5FbDB2315678afecb367f032d93F642f64180aa3` | Deployed `VeriCredRegistry` |
| `RELAYER_PRIVATE_KEY` | `0x...` | Relayer wallet private key |
| `THROTTLE_TTL` | `60` | Rate limiter window in seconds |
| `THROTTLE_LIMIT` | `100` | Maximum requests per window |

---

## 5. Web Frontend Deployment (Vercel)

1. Import the Git repository in **Vercel**.
2. Set **Root Directory** to `apps/web`.
3. Configure Framework Preset as **Next.js**.
4. Set Environment Variables:
   ```env
   NEXT_PUBLIC_API_URL=https://api.vericred.org/api/v1
   NEXT_PUBLIC_EXPLORER_URL=https://sepolia.etherscan.io
   NEXT_PUBLIC_APP_NAME="VeriCred"
   ```
5. Deploy. Vercel automatically builds static assets and deploys Next.js App Router edge routes.

---

## 6. Post-Deployment Smoke Test Checklist

- [ ] **Health Check**: Call `GET /api/v1/auth/me` with empty headers and verify `401 Unauthorized`.
- [ ] **Database Connection**: Login with seed institution admin account (`admin.futa@vericred.ng`).
- [ ] **Contract Binding**: Draft a test credential and submit an anchoring transaction. Verify transaction appears on Sepolia Etherscan.
- [ ] **Verification Endpoint**: Access `GET /api/v1/verify/:identifier` publicly without cookies or headers and verify `200 OK` verdict with 4-point audit results.
- [ ] **QR Code Scanning**: Point a smartphone camera at the generated QR code to verify automatic redirection to the public verification portal.
