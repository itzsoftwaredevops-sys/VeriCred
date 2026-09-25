import { expect } from "chai";
import { ethers } from "hardhat";
import { VeriCredRegistry } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("VeriCredRegistry", () => {
  let registry: VeriCredRegistry;
  let admin: SignerWithAddress;
  let issuer: SignerWithAddress;
  let unauthorizedUser: SignerWithAddress;

  const sampleCredentialId = "550e8400-e29b-41d4-a716-446655440000";
  // Sample 32-byte SHA-256 fingerprint
  const sampleFingerprint = "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069";
  const sampleFingerprint2 = "0x8f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9070";

  beforeEach(async () => {
    [admin, issuer, unauthorizedUser] = await ethers.getSigners();

    const VeriCredRegistry = await ethers.getContractFactory("VeriCredRegistry");
    registry = await VeriCredRegistry.deploy(admin.address);
    await registry.waitForDeployment();

    // Grant ISSUER_ROLE to the issuer account
    const ISSUER_ROLE = await registry.ISSUER_ROLE();
    await registry.connect(admin).grantRole(ISSUER_ROLE, issuer.address);
  });

  describe("Initialization & Access Control", () => {
    it("should assign DEFAULT_ADMIN_ROLE and INSTITUTION_ADMIN_ROLE to deployer", async () => {
      const DEFAULT_ADMIN_ROLE = await registry.DEFAULT_ADMIN_ROLE();
      const INSTITUTION_ADMIN_ROLE = await registry.INSTITUTION_ADMIN_ROLE();

      expect(await registry.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.be.true;
      expect(await registry.hasRole(INSTITUTION_ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("should confirm issuer has ISSUER_ROLE and unauthorized user does not", async () => {
      const ISSUER_ROLE = await registry.ISSUER_ROLE();

      expect(await registry.hasRole(ISSUER_ROLE, issuer.address)).to.be.true;
      expect(await registry.hasRole(ISSUER_ROLE, unauthorizedUser.address)).to.be.false;
    });

    it("should revert if an unauthorized account attempts to register a credential", async () => {
      await expect(
        registry.connect(unauthorizedUser).registerCredential(sampleCredentialId, sampleFingerprint)
      ).to.be.revertedWithCustomError(registry, "AccessControlUnauthorizedAccount");
    });
  });

  describe("Credential Registration", () => {
    it("should allow an authorized issuer to register a credential and emit CredentialRegistered", async () => {
      const tx = await registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint);
      const receipt = await tx.wait();

      await expect(tx)
        .to.emit(registry, "CredentialRegistered")
        .withArgs(sampleCredentialId, sampleFingerprint, issuer.address, (await receipt?.getBlock())?.timestamp);

      // Verify on-chain record
      const record = await registry.getCredential(sampleFingerprint);
      expect(record.issuer).to.equal(issuer.address);
      expect(record.status).to.equal(1); // ACTIVE = 1
      expect(await registry.isCredentialActive(sampleFingerprint)).to.be.true;

      // Verify reverse lookup
      expect(await registry.getFingerprintById(sampleCredentialId)).to.equal(sampleFingerprint);
    });

    it("should revert when registering with an invalid (bytes32(0)) fingerprint", async () => {
      await expect(
        registry.connect(issuer).registerCredential(sampleCredentialId, ethers.ZeroHash)
      ).to.be.revertedWithCustomError(registry, "InvalidFingerprint");
    });

    it("should revert when registering with an empty credentialId", async () => {
      await expect(
        registry.connect(issuer).registerCredential("", sampleFingerprint)
      ).to.be.revertedWithCustomError(registry, "EmptyCredentialId");
    });

    it("should revert if the same fingerprint is registered twice", async () => {
      await registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint);

      await expect(
        registry.connect(issuer).registerCredential("another-id", sampleFingerprint)
      ).to.be.revertedWithCustomError(registry, "CredentialAlreadyExists");
    });
  });

  describe("Credential Lifecycle: Suspension & Reactivation", () => {
    beforeEach(async () => {
      await registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint);
    });

    it("should allow issuer to suspend an active credential with reason", async () => {
      const tx = await registry.connect(issuer).suspendCredential(sampleFingerprint, "Academic integrity inquiry");
      await expect(tx)
        .to.emit(registry, "CredentialStatusChanged")
        .withArgs(sampleFingerprint, 1, 2, issuer.address, (await (await tx.wait())?.getBlock())?.timestamp, "Academic integrity inquiry");

      const record = await registry.getCredential(sampleFingerprint);
      expect(record.status).to.equal(2); // SUSPENDED = 2
      expect(await registry.isCredentialActive(sampleFingerprint)).to.be.false;
    });

    it("should revert if attempting to suspend an already suspended credential", async () => {
      await registry.connect(issuer).suspendCredential(sampleFingerprint, "First suspension");

      await expect(
        registry.connect(issuer).suspendCredential(sampleFingerprint, "Second suspension")
      ).to.be.revertedWithCustomError(registry, "CredentialAlreadyInStatus");
    });

    it("should allow issuer to reactivate a suspended credential back to ACTIVE", async () => {
      await registry.connect(issuer).suspendCredential(sampleFingerprint, "Under review");
      expect(await registry.isCredentialActive(sampleFingerprint)).to.be.false;

      const tx = await registry.connect(issuer).reactivateCredential(sampleFingerprint, "Review cleared");
      await expect(tx)
        .to.emit(registry, "CredentialStatusChanged")
        .withArgs(sampleFingerprint, 2, 1, issuer.address, (await (await tx.wait())?.getBlock())?.timestamp, "Review cleared");

      const record = await registry.getCredential(sampleFingerprint);
      expect(record.status).to.equal(1); // ACTIVE = 1
      expect(await registry.isCredentialActive(sampleFingerprint)).to.be.true;
    });

    it("should revert if attempting to reactivate an already ACTIVE credential", async () => {
      await expect(
        registry.connect(issuer).reactivateCredential(sampleFingerprint, "Reactivate redundant")
      ).to.be.revertedWithCustomError(registry, "CredentialAlreadyInStatus");
    });
  });

  describe("Credential Lifecycle: Revocation", () => {
    beforeEach(async () => {
      await registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint);
    });

    it("should allow issuer to permanently revoke an active credential", async () => {
      const tx = await registry.connect(issuer).revokeCredential(sampleFingerprint, "Degree conferred in error");
      await expect(tx)
        .to.emit(registry, "CredentialStatusChanged")
        .withArgs(sampleFingerprint, 1, 3, issuer.address, (await (await tx.wait())?.getBlock())?.timestamp, "Degree conferred in error");

      const record = await registry.getCredential(sampleFingerprint);
      expect(record.status).to.equal(3); // REVOKED = 3
      expect(await registry.isCredentialActive(sampleFingerprint)).to.be.false;
    });

    it("should revert if attempting to revoke an already revoked credential", async () => {
      await registry.connect(issuer).revokeCredential(sampleFingerprint, "First revocation");

      await expect(
        registry.connect(issuer).revokeCredential(sampleFingerprint, "Second revocation")
      ).to.be.revertedWithCustomError(registry, "CredentialAlreadyInStatus");
    });

    it("should never allow reactivating a permanently REVOKED credential", async () => {
      await registry.connect(issuer).revokeCredential(sampleFingerprint, "Fraudulent record");

      await expect(
        registry.connect(issuer).reactivateCredential(sampleFingerprint, "Attempted reversal")
      ).to.be.revertedWithCustomError(registry, "CannotReactivateRevoked");

      await expect(
        registry.connect(issuer).suspendCredential(sampleFingerprint, "Attempted suspension of revoked")
      ).to.be.revertedWithCustomError(registry, "CannotReactivateRevoked");
    });

    it("should revert when querying action on a non-existent fingerprint", async () => {
      await expect(
        registry.connect(issuer).revokeCredential(sampleFingerprint2, "Non-existent")
      ).to.be.revertedWithCustomError(registry, "CredentialNotFound");
    });
  });

  describe("Emergency Pause & Unpause", () => {
    it("should allow admin to pause and prevent new registrations", async () => {
      await registry.connect(admin).pause();

      await expect(
        registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint)
      ).to.be.revertedWithCustomError(registry, "EnforcedPause");
    });

    it("should allow admin to unpause and resume operations", async () => {
      await registry.connect(admin).pause();
      await registry.connect(admin).unpause();

      await expect(
        registry.connect(issuer).registerCredential(sampleCredentialId, sampleFingerprint)
      ).to.not.be.reverted;
    });

    it("should revert if non-admin attempts to pause", async () => {
      await expect(
        registry.connect(unauthorizedUser).pause()
      ).to.be.revertedWithCustomError(registry, "AccessControlUnauthorizedAccount");
    });
  });
});
