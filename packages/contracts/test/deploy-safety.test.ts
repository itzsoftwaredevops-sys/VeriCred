import { expect } from "chai";
import { ethers } from "hardhat";
import { validateDeploymentPreconditions } from "../scripts/deploy";

describe("Deployment Safety & Preflight Verification", () => {
  const SEPOLIA_CHAIN_ID = 11155111n;
  const HARDHAT_DEFAULT_ACCOUNT = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";
  const DEDICATED_ACCOUNT = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";

  it("should explicitly reject the known public Hardhat default account", async () => {
    const mockProvider = {
      getNetwork: async () => ({ chainId: SEPOLIA_CHAIN_ID }),
      getBalance: async () => ethers.parseEther("5.0"),
      getFeeData: async () => ({ maxFeePerGas: 2000000000n, gasPrice: 2000000000n }),
    };

    await expect(
      validateDeploymentPreconditions(
        { address: HARDHAT_DEFAULT_ACCOUNT },
        mockProvider,
        SEPOLIA_CHAIN_ID
      )
    ).to.be.rejectedWith("[PREFLIGHT REJECTED] Refusing to deploy with known public Hardhat default account");
  });

  it("should explicitly reject when connected chain ID does not match Sepolia (11155111n)", async () => {
    const mockProvider = {
      getNetwork: async () => ({ chainId: 31337n }), // Local chain
      getBalance: async () => ethers.parseEther("5.0"),
      getFeeData: async () => ({ maxFeePerGas: 2000000000n, gasPrice: 2000000000n }),
    };

    await expect(
      validateDeploymentPreconditions(
        { address: DEDICATED_ACCOUNT },
        mockProvider,
        SEPOLIA_CHAIN_ID
      )
    ).to.be.rejectedWith("[PREFLIGHT REJECTED] Connected chain ID 31337 does not match required network ID 11155111.");
  });

  it("should explicitly abort when deployer has insufficient balance for deployment cost + 30% margin", async () => {
    const mockProvider = {
      getNetwork: async () => ({ chainId: SEPOLIA_CHAIN_ID }),
      getBalance: async () => ethers.parseEther("0.0001"), // insufficient
      getFeeData: async () => ({ maxFeePerGas: 20000000000n, gasPrice: 20000000000n }), // 20 gwei
    };

    await expect(
      validateDeploymentPreconditions(
        { address: DEDICATED_ACCOUNT },
        mockProvider,
        SEPOLIA_CHAIN_ID,
        2500000n
      )
    ).to.be.rejectedWith("[PREFLIGHT REJECTED] Insufficient deployer balance");
  });

  it("should pass preflight verification when valid account, chain ID, and sufficient balance are provided", async () => {
    const mockProvider = {
      getNetwork: async () => ({ chainId: SEPOLIA_CHAIN_ID }),
      getBalance: async () => ethers.parseEther("1.5"),
      getFeeData: async () => ({ maxFeePerGas: 10000000000n, gasPrice: 10000000000n }), // 10 gwei
    };

    const result = await validateDeploymentPreconditions(
      { address: DEDICATED_ACCOUNT },
      mockProvider,
      SEPOLIA_CHAIN_ID,
      2500000n
    );

    expect(result.chainId).to.equal(SEPOLIA_CHAIN_ID);
    expect(result.deployerAddress).to.equal(DEDICATED_ACCOUNT);
    expect(result.deployerBalance).to.equal(ethers.parseEther("1.5"));
    expect(result.estimatedGas).to.equal(2500000n);
    expect(result.estimatedCostWei).to.be.greaterThan(0n);
  });
});
