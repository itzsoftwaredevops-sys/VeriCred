// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IVeriCredRegistry
 * @notice Interface for VeriCred decentralized academic credential anchoring registry.
 */
interface IVeriCredRegistry {
    enum Status {
        NONE,       // 0: Does not exist on-chain
        ACTIVE,     // 1: Valid and active
        SUSPENDED,  // 2: Temporarily held under academic review
        REVOKED     // 3: Permanently invalidated
    }

    struct Record {
        address issuer;
        uint64 issuedAt;
        uint64 statusUpdatedAt;
        Status status;
    }

    event CredentialRegistered(
        string indexed credentialId,
        bytes32 indexed fingerprint,
        address indexed issuer,
        uint64 timestamp
    );

    event CredentialStatusChanged(
        bytes32 indexed fingerprint,
        Status indexed previousStatus,
        Status indexed newStatus,
        address updater,
        uint64 timestamp,
        string reason
    );

    function registerCredential(string calldata credentialId, bytes32 fingerprint) external;
    function suspendCredential(bytes32 fingerprint, string calldata reason) external;
    function reactivateCredential(bytes32 fingerprint, string calldata reason) external;
    function revokeCredential(bytes32 fingerprint, string calldata reason) external;

    function getCredential(bytes32 fingerprint) external view returns (Record memory);
    function getFingerprintById(string calldata credentialId) external view returns (bytes32);
    function isCredentialActive(bytes32 fingerprint) external view returns (bool);
}
