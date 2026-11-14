import { OnChainStatus } from '@vericred/shared-types';

export interface AnchorResult {
  txHash: string;
  blockNumber: number;
  contractAddress: string;
  chainId: number;
  anchoredAt: Date;
  fingerprint: string;
  credentialId: string;
}

export interface StatusUpdateResult {
  txHash: string;
  blockNumber: number;
  contractAddress: string;
  chainId: number;
  updatedAt: Date;
  fingerprint: string;
  newStatus: OnChainStatus;
}

export interface OnChainRecord {
  issuer: string;
  issuedAt: number; // Unix timestamp in seconds
  statusUpdatedAt: number; // Unix timestamp in seconds
  status: OnChainStatus;
}

export interface NetworkInfo {
  chainId: number;
  name: string;
  contractAddress: string;
  relayerAddress: string;
  isReady: boolean;
}

export interface IBlockchainService {
  anchorCredential(credentialId: string, fingerprint: string): Promise<AnchorResult>;
  suspendCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult>;
  reactivateCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult>;
  revokeCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult>;
  getOnChainRecord(fingerprint: string): Promise<OnChainRecord | null>;
  getFingerprintById(credentialId: string): Promise<string | null>;
  isCredentialActive(fingerprint: string): Promise<boolean>;
  getNetworkInfo(): Promise<NetworkInfo>;
  getRelayerBalance(): Promise<{ balanceEth: string; isLow: boolean }>;
}
