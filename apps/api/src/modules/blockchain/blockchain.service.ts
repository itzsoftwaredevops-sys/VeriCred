import {
  Injectable,
  Logger,
  OnModuleInit,
  ConflictException,
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';
import { OnChainStatus } from '@vericred/shared-types';
import {
  IBlockchainService,
  AnchorResult,
  StatusUpdateResult,
  OnChainRecord,
  NetworkInfo,
} from './interfaces/blockchain-service.interface';
import { VERICRED_REGISTRY_ABI } from './constants/vericred-registry.abi';

@Injectable()
export class BlockchainService implements IBlockchainService, OnModuleInit {
  private readonly logger = new Logger(BlockchainService.name);
  private provider: ethers.JsonRpcProvider | null = null;
  private relayerWallet: ethers.Wallet | null = null;
  private contract: ethers.Contract | null = null;
  private chainId: number;
  private contractAddress: string;
  private isConfigured = false;

  constructor(private readonly configService: ConfigService) {
    this.chainId = Number(this.configService.get<number>('CHAIN_ID', 31337));
    this.contractAddress = this.configService.get<string>('CONTRACT_ADDRESS', '');
  }

  async onModuleInit() {
    await this.initializeRelayer();
  }

  /**
   * Initializes the JSON-RPC provider, relayer wallet, and contract instance.
   */
  public async initializeRelayer(): Promise<boolean> {
    const rpcUrl = this.configService.get<string>('RPC_URL');
    const privateKey = this.configService.get<string>('RELAYER_PRIVATE_KEY');
    this.contractAddress = this.configService.get<string>('CONTRACT_ADDRESS', this.contractAddress);
    this.chainId = Number(this.configService.get<number>('CHAIN_ID', this.chainId));

    if (!rpcUrl || !privateKey || !this.contractAddress) {
      this.logger.warn(
        'Blockchain configuration incomplete (RPC_URL, RELAYER_PRIVATE_KEY, or CONTRACT_ADDRESS missing). Blockchain features will be offline.',
      );
      this.isConfigured = false;
      return false;
    }

    try {
      this.provider = new ethers.JsonRpcProvider(rpcUrl, this.chainId, {
        staticNetwork: true,
      });

      this.relayerWallet = new ethers.Wallet(privateKey, this.provider);
      this.contract = new ethers.Contract(
        this.contractAddress,
        VERICRED_REGISTRY_ABI,
        this.relayerWallet,
      );

      this.isConfigured = true;
      this.logger.log(
        `Blockchain relayer initialized successfully. Contract: ${this.contractAddress} | Chain ID: ${this.chainId} | Relayer: ${this.relayerWallet.address}`,
      );
      return true;
    } catch (error: any) {
      this.logger.error(`Failed to initialize blockchain relayer: ${error.message}`);
      this.isConfigured = false;
      return false;
    }
  }

  private ensureReady(): { contract: ethers.Contract; wallet: ethers.Wallet } {
    if (!this.isConfigured || !this.contract || !this.relayerWallet) {
      throw new ServiceUnavailableException(
        'Blockchain relayer service is currently unavailable or unconfigured',
      );
    }
    return { contract: this.contract, wallet: this.relayerWallet };
  }

  /**
   * Sequential execution queue to prevent nonce collisions under concurrent requests.
   */
  private txQueue: Promise<any> = Promise.resolve();

  private enqueueTx<T>(operation: () => Promise<T>): Promise<T> {
    const next = this.txQueue.then(operation, operation);
    this.txQueue = next.catch(() => {});
    return next;
  }

  /**
   * Retrieves dynamic EIP-1559 gas fee overrides with a safety tip buffer.
   */
  private async getGasOverrides(): Promise<ethers.Overrides> {
    if (!this.provider) return {};
    try {
      const feeData = await this.provider.getFeeData();
      if (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas) {
        // 25% buffer on top of base fee and priority fee to avoid mempool stalls on Sepolia
        const maxPriorityFeePerGas = (feeData.maxPriorityFeePerGas * 125n) / 100n;
        const maxFeePerGas = (feeData.maxFeePerGas * 125n) / 100n;
        return { maxFeePerGas, maxPriorityFeePerGas };
      }
      if (feeData.gasPrice) {
        return { gasPrice: (feeData.gasPrice * 125n) / 100n };
      }
    } catch (err: any) {
      this.logger.warn(`Failed to estimate dynamic gas overrides: ${err.message}. Relying on provider defaults.`);
    }
    return {};
  }

  /**
   * Queries the current ETH balance of the relayer wallet.
   */
  async getRelayerBalance(): Promise<{ balanceEth: string; isLow: boolean }> {
    if (!this.provider || !this.relayerWallet) {
      return { balanceEth: '0', isLow: true };
    }
    try {
      const balanceWei = await this.provider.getBalance(this.relayerWallet.address);
      const balanceEth = ethers.formatEther(balanceWei);
      const isLow = balanceWei < ethers.parseEther('0.02');
      return { balanceEth, isLow };
    } catch (err: any) {
      this.logger.warn(`Failed to query relayer balance: ${err.message}`);
      return { balanceEth: '0', isLow: true };
    }
  }

  private formatFingerprint(fingerprint: string): string {
    const clean = fingerprint.startsWith('0x') ? fingerprint : `0x${fingerprint}`;
    if (clean.length !== 66) {
      throw new BadRequestException(
        `Invalid SHA-256 fingerprint: must be 32 bytes (64 hex characters with 0x prefix). Received length ${clean.length}`,
      );
    }
    return clean;
  }

  /**
   * Anchors a new credential fingerprint to the smart contract.
   * Calls registerCredential(credentialId, fingerprint).
   */
  async anchorCredential(credentialId: string, fingerprint: string): Promise<AnchorResult> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);

    return this.enqueueTx(async () => {
      try {
        this.logger.log(
          `Submitting credential registration on-chain. Credential ID: ${credentialId} | Fingerprint: ${formattedFingerprint}`,
        );

        const overrides = await this.getGasOverrides();
        const tx = await contract.registerCredential(credentialId, formattedFingerprint, overrides);
        this.logger.log(`Transaction broadcasted: ${tx.hash}. Awaiting confirmation receipt...`);

        const receipt = await tx.wait(1);
        if (!receipt || receipt.status !== 1) {
          throw new Error(`Transaction reverted or failed. Hash: ${tx.hash}`);
        }

        const block = await this.provider?.getBlock(receipt.blockNumber);
        const anchoredAt = block ? new Date(Number(block.timestamp) * 1000) : new Date();

        this.logger.log(
          `Credential anchored successfully on-chain! Tx: ${receipt.hash} | Block: ${receipt.blockNumber}`,
        );

        return {
          txHash: receipt.hash,
          blockNumber: Number(receipt.blockNumber),
          contractAddress: this.contractAddress,
          chainId: this.chainId,
          anchoredAt,
          fingerprint: formattedFingerprint,
          credentialId,
        };
      } catch (error: any) {
        this.handleContractError(error, formattedFingerprint);
        throw error;
      }
    });
  }

  /**
   * Suspends an active credential on-chain with a justification reason.
   */
  async suspendCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);

    return this.enqueueTx(async () => {
      try {
        this.logger.log(`Submitting credential suspension on-chain. Fingerprint: ${formattedFingerprint}`);
        const overrides = await this.getGasOverrides();
        const tx = await contract.suspendCredential(formattedFingerprint, reason, overrides);
        const receipt = await tx.wait(1);

        if (!receipt || receipt.status !== 1) {
          throw new Error(`Suspension transaction failed. Hash: ${tx.hash}`);
        }

        return {
          txHash: receipt.hash,
          blockNumber: Number(receipt.blockNumber),
          contractAddress: this.contractAddress,
          chainId: this.chainId,
          updatedAt: new Date(),
          fingerprint: formattedFingerprint,
          newStatus: OnChainStatus.SUSPENDED,
        };
      } catch (error: any) {
        this.handleContractError(error, formattedFingerprint);
        throw error;
      }
    });
  }

  /**
   * Reactivates a suspended credential back to ACTIVE on-chain.
   */
  async reactivateCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);

    return this.enqueueTx(async () => {
      try {
        this.logger.log(`Submitting credential reactivation on-chain. Fingerprint: ${formattedFingerprint}`);
        const overrides = await this.getGasOverrides();
        const tx = await contract.reactivateCredential(formattedFingerprint, reason, overrides);
        const receipt = await tx.wait(1);

        if (!receipt || receipt.status !== 1) {
          throw new Error(`Reactivation transaction failed. Hash: ${tx.hash}`);
        }

        return {
          txHash: receipt.hash,
          blockNumber: Number(receipt.blockNumber),
          contractAddress: this.contractAddress,
          chainId: this.chainId,
          updatedAt: new Date(),
          fingerprint: formattedFingerprint,
          newStatus: OnChainStatus.ACTIVE,
        };
      } catch (error: any) {
        this.handleContractError(error, formattedFingerprint);
        throw error;
      }
    });
  }

  /**
   * Permanently revokes a credential on-chain. Irreversible.
   */
  async revokeCredential(fingerprint: string, reason: string): Promise<StatusUpdateResult> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);

    return this.enqueueTx(async () => {
      try {
        this.logger.log(`Submitting credential revocation on-chain. Fingerprint: ${formattedFingerprint}`);
        const overrides = await this.getGasOverrides();
        const tx = await contract.revokeCredential(formattedFingerprint, reason, overrides);
        const receipt = await tx.wait(1);

        if (!receipt || receipt.status !== 1) {
          throw new Error(`Revocation transaction failed. Hash: ${tx.hash}`);
        }

        return {
          txHash: receipt.hash,
          blockNumber: Number(receipt.blockNumber),
          contractAddress: this.contractAddress,
          chainId: this.chainId,
          updatedAt: new Date(),
          fingerprint: formattedFingerprint,
          newStatus: OnChainStatus.REVOKED,
        };
      } catch (error: any) {
        this.handleContractError(error, formattedFingerprint);
        throw error;
      }
    });
  }

  /**
   * Queries the on-chain Record for a fingerprint.
   * Read-only view call (gasless).
   */
  async getOnChainRecord(fingerprint: string): Promise<OnChainRecord | null> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);

    try {
      const record = await contract.getCredential(formattedFingerprint);
      const status = Number(record.status) as OnChainStatus;

      if (status === OnChainStatus.NONE) {
        return null;
      }

      return {
        issuer: record.issuer,
        issuedAt: Number(record.issuedAt),
        statusUpdatedAt: Number(record.statusUpdatedAt),
        status,
      };
    } catch (error: any) {
      this.logger.error(`Failed to query on-chain record for ${formattedFingerprint}: ${error.message}`);
      return null;
    }
  }

  /**
   * Retrieves the fingerprint associated with a credentialId.
   */
  async getFingerprintById(credentialId: string): Promise<string | null> {
    const { contract } = this.ensureReady();
    try {
      const fingerprint = await contract.getFingerprintById(credentialId);
      if (!fingerprint || fingerprint === ethers.ZeroHash) {
        return null;
      }
      return fingerprint;
    } catch (error: any) {
      this.logger.error(`Failed to get fingerprint by ID ${credentialId}: ${error.message}`);
      return null;
    }
  }

  /**
   * Checks if a credential is in ACTIVE status on-chain.
   */
  async isCredentialActive(fingerprint: string): Promise<boolean> {
    const { contract } = this.ensureReady();
    const formattedFingerprint = this.formatFingerprint(fingerprint);
    try {
      return await contract.isCredentialActive(formattedFingerprint);
    } catch (error: any) {
      this.logger.error(`Failed to check if credential is active: ${error.message}`);
      return false;
    }
  }

  /**
   * Returns current network and relayer connection status.
   */
  async getNetworkInfo(): Promise<NetworkInfo> {
    let relayerAddress = '';
    if (this.relayerWallet) {
      relayerAddress = this.relayerWallet.address;
    }

    return {
      chainId: this.chainId,
      name: this.chainId === 11155111 ? 'Ethereum Sepolia' : 'Hardhat Local',
      contractAddress: this.contractAddress,
      relayerAddress,
      isReady: this.isConfigured && !!this.contract,
    };
  }

  /**
   * Translates contract and Ethers revert errors into descriptive HTTP exceptions.
   */
  private handleContractError(error: any, fingerprint: string): never {
    const errorString = String(error.message || error);

    if (errorString.includes('CredentialAlreadyExists')) {
      throw new ConflictException(
        `Credential with fingerprint '${fingerprint}' is already registered on the blockchain.`,
      );
    }
    if (errorString.includes('CredentialNotFound')) {
      throw new BadRequestException(
        `Credential with fingerprint '${fingerprint}' does not exist on the blockchain.`,
      );
    }
    if (errorString.includes('CannotReactivateRevoked')) {
      throw new BadRequestException(
        'Permanently revoked credentials cannot be modified or reactivated on-chain.',
      );
    }
    if (errorString.includes('CredentialAlreadyInStatus')) {
      throw new BadRequestException('The credential is already in the requested status on-chain.');
    }
    if (errorString.includes('EnforcedPause')) {
      throw new ServiceUnavailableException('The VeriCredRegistry contract is currently paused.');
    }
    if (errorString.includes('AccessControlUnauthorizedAccount')) {
      throw new BadRequestException('Relayer wallet is not authorized with ISSUER_ROLE on the contract.');
    }
    if (errorString.includes('insufficient funds') || errorString.includes('INSUFFICIENT_FUNDS')) {
      throw new ServiceUnavailableException(
        'Relayer wallet has insufficient testnet funds to cover gas fees for this transaction.',
      );
    }

    throw new BadRequestException(
      `Blockchain transaction failed: ${error.shortMessage || error.message || 'Unknown EVM revert'}`,
    );
  }
}
