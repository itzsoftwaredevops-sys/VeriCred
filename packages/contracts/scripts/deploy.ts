import { ethers, network } from "hardhat";

export const FORBIDDEN_ACCOUNTS: string[] = [
  "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266".toLowerCase(), // Hardhat Account #0
];

export interface PreflightCheckResult {
  chainId: bigint;
  deployerAddress: string;
  deployerBalance: bigint;
  estimatedGas: bigint;
  estimatedCostWei: bigint;
  gasPriceWei: bigint;
}

export async function validateDeploymentPreconditions(
  deployer: { address: string },
  provider: {
    getNetwork: () => Promise<{ chainId: bigint }>;
    getBalance: (address: string) => Promise<bigint>;
    getFeeData: () => Promise<{ maxFeePerGas?: bigint | null; gasPrice?: bigint | null }>;
  },
  expectedChainId: bigint = 11155111n,
  estimatedGasOverride?: bigint
): Promise<PreflightCheckResult> {
  if (!deployer || !deployer.address) {
    throw new Error("[PREFLIGHT REJECTED] No deployer signer configured. Ensure RELAYER_PRIVATE_KEY is set.");
  }

  // 1. Reject forbidden public test accounts
  const deployerAddrLower = deployer.address.toLowerCase();
  if (FORBIDDEN_ACCOUNTS.includes(deployerAddrLower)) {
    throw new Error(
      `[PREFLIGHT REJECTED] Refusing to deploy with known public Hardhat default account (${deployer.address}). Configure a dedicated private key.`
    );
  }

  // 2. Validate Chain ID
  const net = await provider.getNetwork();
  if (net.chainId !== expectedChainId) {
    throw new Error(
      `[PREFLIGHT REJECTED] Connected chain ID ${net.chainId} does not match required network ID ${expectedChainId}.`
    );
  }

  // 3. Estimate cost with safety margin
  const feeData = await provider.getFeeData();
  const gasPrice = feeData.maxFeePerGas || feeData.gasPrice || 1000000000n; // fallback 1 gwei
  const gasLimit = estimatedGasOverride || 2500000n; // Estimated gas for VeriCredRegistry deployment
  // 30% safety buffer for gas price fluctuations
  const estimatedCostWei = (gasLimit * gasPrice * 130n) / 100n;

  const balance = await provider.getBalance(deployer.address);
  if (balance < estimatedCostWei) {
    throw new Error(
      `[PREFLIGHT REJECTED] Insufficient deployer balance: available ${ethers.formatEther(balance)} ETH, estimated required ${ethers.formatEther(estimatedCostWei)} ETH (including 30% gas safety margin).`
    );
  }

  return {
    chainId: net.chainId,
    deployerAddress: deployer.address,
    deployerBalance: balance,
    estimatedGas: gasLimit,
    estimatedCostWei,
    gasPriceWei: gasPrice,
  };
}

async function main() {
  const signers = await ethers.getSigners();
  if (!signers || signers.length === 0) {
    throw new Error("[DEPLOY ABORT] No deployer account found. Ensure RELAYER_PRIVATE_KEY is defined in environment.");
  }
  const deployer = signers[0];

  console.log("====================================================");
  console.log("VeriCred Registry Sepolia Preflight Inspection");
  console.log("====================================================");

  // If network is sepolia, strictly require Sepolia chain ID 11155111n
  const isSepolia = network.name === "sepolia";
  const expectedChainId = isSepolia ? 11155111n : (await ethers.provider.getNetwork()).chainId;

  // Estimate exact gas from contract factory
  const VeriCredRegistry = await ethers.getContractFactory("VeriCredRegistry");
  const deployTx = await VeriCredRegistry.getDeployTransaction(deployer.address);
  const estimatedGas = await ethers.provider.estimateGas(deployTx);

  const preflight = await validateDeploymentPreconditions(
    deployer,
    ethers.provider,
    expectedChainId,
    estimatedGas
  );

  console.log(`- Verified Chain ID: ${preflight.chainId}`);
  console.log(`- Deployer Address: ${preflight.deployerAddress}`);
  console.log(`- Deployer Balance: ${ethers.formatEther(preflight.deployerBalance)} ETH`);
  console.log(`- Estimated Gas Units: ${preflight.estimatedGas.toString()}`);
  console.log(`- Estimated Deployment Cost (with 30% buffer): ${ethers.formatEther(preflight.estimatedCostWei)} ETH`);
  console.log("Preflight checks passed successfully. Proceeding with deployment...");
  console.log("====================================================");

  const registry = await VeriCredRegistry.deploy(deployer.address);
  console.log(`Deployment transaction submitted. Hash: ${registry.deploymentTransaction()?.hash}`);

  await registry.waitForDeployment();
  const address = await registry.getAddress();

  const deploymentTx = registry.deploymentTransaction();
  if (!deploymentTx) {
    throw new Error("[DEPLOY ABORT] Deployment transaction object is missing.");
  }

  const receipt = await deploymentTx.wait(1);
  if (!receipt || receipt.status !== 1) {
    throw new Error(`[DEPLOY ABORT] Deployment transaction failed with status: ${receipt?.status}`);
  }

  // Bytecode verification
  const bytecode = await ethers.provider.getCode(address);
  if (!bytecode || bytecode === "0x" || bytecode === "0x0") {
    throw new Error(`[DEPLOY ABORT] No bytecode found at deployed address ${address}. Deployment invalid.`);
  }

  console.log("====================================================");
  console.log(`>>> VeriCredRegistry deployed successfully at: ${address}`);
  console.log(`>>> Confirmed on block: ${receipt.blockNumber}`);
  console.log(`>>> Transaction Hash: ${receipt.hash}`);
  console.log(`>>> Bytecode Verified: ${bytecode.length} characters`);
  console.log("====================================================");
  console.log(`CONTRACT_ADDRESS=${address}`);
}

// Only execute main when run directly
if (require.main === module) {
  main().catch((error) => {
    console.error("Deployment failed:", error);
    process.exitCode = 1;
  });
}
