import { ethers, network } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("----------------------------------------------------");
  console.log(`Deploying VeriCredRegistry on network: ${network.name}`);
  console.log(`Deployer address: ${deployer.address}`);
  console.log(`Deployer balance: ${ethers.formatEther(await deployer.provider.getBalance(deployer.address))} ETH`);
  console.log("----------------------------------------------------");

  const VeriCredRegistry = await ethers.getContractFactory("VeriCredRegistry");
  const registry = await VeriCredRegistry.deploy(deployer.address);
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log(`>>> VeriCredRegistry deployed successfully at: ${address}`);
  console.log(`>>> Transaction Hash: ${registry.deploymentTransaction()?.hash}`);
  console.log("----------------------------------------------------");

  // Output for env configuration convenience
  console.log(`CONTRACT_ADDRESS=${address}`);
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
