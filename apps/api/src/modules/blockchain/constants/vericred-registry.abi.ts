/**
 * VeriCredRegistry Smart Contract ABI
 * Interface: IVeriCredRegistry, AccessControl, Pausable
 */
export const VERICRED_REGISTRY_ABI = [
  // Events
  'event CredentialRegistered(string indexed credentialId, bytes32 indexed fingerprint, address indexed issuer, uint64 timestamp)',
  'event CredentialStatusChanged(bytes32 indexed fingerprint, uint8 indexed previousStatus, uint8 indexed newStatus, address updater, uint64 timestamp, string reason)',
  'event Paused(address account)',
  'event Unpaused(address account)',
  'event RoleGranted(bytes32 indexed role, address indexed account, address indexed sender)',
  'event RoleRevoked(bytes32 indexed role, address indexed account, address indexed sender)',

  // Write Functions
  'function registerCredential(string calldata credentialId, bytes32 fingerprint) external',
  'function suspendCredential(bytes32 fingerprint, string calldata reason) external',
  'function reactivateCredential(bytes32 fingerprint, string calldata reason) external',
  'function revokeCredential(bytes32 fingerprint, string calldata reason) external',
  'function pause() external',
  'function unpause() external',

  // Read Functions
  'function getCredential(bytes32 fingerprint) external view returns (tuple(address issuer, uint64 issuedAt, uint64 statusUpdatedAt, uint8 status))',
  'function getFingerprintById(string calldata credentialId) external view returns (bytes32)',
  'function isCredentialActive(bytes32 fingerprint) external view returns (bool)',
  'function paused() external view returns (bool)',
  'function hasRole(bytes32 role, address account) external view returns (bool)',
  'function ISSUER_ROLE() external view returns (bytes32)',
  'function INSTITUTION_ADMIN_ROLE() external view returns (bytes32)',
  'function DEFAULT_ADMIN_ROLE() external view returns (bytes32)',
] as const;
