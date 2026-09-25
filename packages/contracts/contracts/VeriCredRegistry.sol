// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./interfaces/IVeriCredRegistry.sol";

/**
 * @title VeriCredRegistry
 * @notice Decentralized registry for anchoring academic credential fingerprints.
 * @dev Complies with strict zero-PII data privacy regulations. Anchors only RFC 8785 SHA-256 fingerprints.
 */
contract VeriCredRegistry is IVeriCredRegistry, AccessControl, Pausable {
    bytes32 public constant INSTITUTION_ADMIN_ROLE = keccak256("INSTITUTION_ADMIN_ROLE");
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");

    // Mapping from canonical SHA-256 fingerprint (bytes32) to on-chain Record
    mapping(bytes32 => Record) private _credentials;

    // Mapping from string credentialId (UUIDv4) to fingerprint for reverse lookup
    mapping(string => bytes32) private _idToFingerprint;

    // Custom errors for gas efficiency
    error CredentialAlreadyExists(bytes32 fingerprint);
    error CredentialNotFound(bytes32 fingerprint);
    error CredentialAlreadyInStatus(bytes32 fingerprint, Status status);
    error CannotReactivateRevoked(bytes32 fingerprint);
    error InvalidFingerprint();
    error EmptyCredentialId();

    /**
     * @param defaultAdmin Address assigned DEFAULT_ADMIN_ROLE, INSTITUTION_ADMIN_ROLE, and ISSUER_ROLE
     */
    constructor(address defaultAdmin) {
        _grantRole(DEFAULT_ADMIN_ROLE, defaultAdmin);
        _grantRole(INSTITUTION_ADMIN_ROLE, defaultAdmin);
        _grantRole(ISSUER_ROLE, defaultAdmin);
    }

    /**
     * @notice Register a newly issued credential fingerprint.
     * @param credentialId Unique off-chain identifier (UUIDv4 string)
     * @param fingerprint 32-byte SHA-256 digest of canonical credential payload
     */
    function registerCredential(
        string calldata credentialId,
        bytes32 fingerprint
    ) external override onlyRole(ISSUER_ROLE) whenNotPaused {
        if (fingerprint == bytes32(0)) revert InvalidFingerprint();
        if (bytes(credentialId).length == 0) revert EmptyCredentialId();
        if (_credentials[fingerprint].status != Status.NONE) {
            revert CredentialAlreadyExists(fingerprint);
        }

        _credentials[fingerprint] = Record({
            issuer: msg.sender,
            issuedAt: uint64(block.timestamp),
            statusUpdatedAt: uint64(block.timestamp),
            status: Status.ACTIVE
        });

        _idToFingerprint[credentialId] = fingerprint;

        emit CredentialRegistered(credentialId, fingerprint, msg.sender, uint64(block.timestamp));
    }

    /**
     * @notice Temporarily suspend a credential (e.g., during investigation).
     * @param fingerprint 32-byte SHA-256 digest of the credential
     * @param reason Explanation for suspension
     */
    function suspendCredential(
        bytes32 fingerprint,
        string calldata reason
    ) external override onlyRole(ISSUER_ROLE) whenNotPaused {
        Record storage record = _credentials[fingerprint];
        if (record.status == Status.NONE) revert CredentialNotFound(fingerprint);
        if (record.status == Status.REVOKED) revert CannotReactivateRevoked(fingerprint);
        if (record.status == Status.SUSPENDED) revert CredentialAlreadyInStatus(fingerprint, Status.SUSPENDED);

        Status previous = record.status;
        record.status = Status.SUSPENDED;
        record.statusUpdatedAt = uint64(block.timestamp);

        emit CredentialStatusChanged(
            fingerprint,
            previous,
            Status.SUSPENDED,
            msg.sender,
            uint64(block.timestamp),
            reason
        );
    }

    /**
     * @notice Reactivate a suspended credential back to ACTIVE status.
     * @param fingerprint 32-byte SHA-256 digest of the credential
     * @param reason Explanation for reactivation
     */
    function reactivateCredential(
        bytes32 fingerprint,
        string calldata reason
    ) external override onlyRole(ISSUER_ROLE) whenNotPaused {
        Record storage record = _credentials[fingerprint];
        if (record.status == Status.NONE) revert CredentialNotFound(fingerprint);
        if (record.status == Status.REVOKED) revert CannotReactivateRevoked(fingerprint);
        if (record.status == Status.ACTIVE) revert CredentialAlreadyInStatus(fingerprint, Status.ACTIVE);

        Status previous = record.status;
        record.status = Status.ACTIVE;
        record.statusUpdatedAt = uint64(block.timestamp);

        emit CredentialStatusChanged(
            fingerprint,
            previous,
            Status.ACTIVE,
            msg.sender,
            uint64(block.timestamp),
            reason
        );
    }

    /**
     * @notice Permanently revoke a credential. Irreversible terminal state.
     * @param fingerprint 32-byte SHA-256 digest of the credential
     * @param reason Permanent revocation justification
     */
    function revokeCredential(
        bytes32 fingerprint,
        string calldata reason
    ) external override onlyRole(ISSUER_ROLE) whenNotPaused {
        Record storage record = _credentials[fingerprint];
        if (record.status == Status.NONE) revert CredentialNotFound(fingerprint);
        if (record.status == Status.REVOKED) revert CredentialAlreadyInStatus(fingerprint, Status.REVOKED);

        Status previous = record.status;
        record.status = Status.REVOKED;
        record.statusUpdatedAt = uint64(block.timestamp);

        emit CredentialStatusChanged(
            fingerprint,
            previous,
            Status.REVOKED,
            msg.sender,
            uint64(block.timestamp),
            reason
        );
    }

    /**
     * @notice Query the full on-chain record by fingerprint.
     */
    function getCredential(bytes32 fingerprint) external view override returns (Record memory) {
        return _credentials[fingerprint];
    }

    /**
     * @notice Look up the fingerprint associated with a string credential ID.
     */
    function getFingerprintById(string calldata credentialId) external view override returns (bytes32) {
        return _idToFingerprint[credentialId];
    }

    /**
     * @notice Check whether a credential fingerprint is active.
     */
    function isCredentialActive(bytes32 fingerprint) external view override returns (bool) {
        return _credentials[fingerprint].status == Status.ACTIVE;
    }

    /**
     * @notice Pause contract registrations in emergency.
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /**
     * @notice Unpause contract.
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}
