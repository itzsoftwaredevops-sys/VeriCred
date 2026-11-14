import 'reflect-metadata';
import { validateEnvironment } from '../src/config/env.validation';

describe('Environment Validation & RPC Config', () => {
  const baseValidConfig = {
    DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/test_db',
    JWT_SECRET: 'super-secret-jwt-key-for-testing-at-least-32-chars',
    CHAIN_ID: 11155111,
    CONTRACT_ADDRESS: '0x1234567890123456789012345678901234567890',
    RELAYER_PRIVATE_KEY: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
  };

  it('should validate cleanly when RPC_URL is valid', () => {
    const config = {
      ...baseValidConfig,
      RPC_URL: 'https://sepolia.infura.io/v3/fake-key',
    };
    const validated = validateEnvironment(config);
    expect(validated.RPC_URL).toBe('https://sepolia.infura.io/v3/fake-key');
  });

  it('should fallback to SEPOLIA_RPC_URL if RPC_URL is omitted', () => {
    const config = {
      ...baseValidConfig,
      SEPOLIA_RPC_URL: 'https://rpc.sepolia.org',
    };
    const validated = validateEnvironment(config);
    expect(validated.RPC_URL).toBe('https://rpc.sepolia.org');
  });

  it('should throw an error if RPC_URL does not use http/https/ws/wss', () => {
    const config = {
      ...baseValidConfig,
      RPC_URL: 'ftp://invalid-rpc-server',
    };
    expect(() => validateEnvironment(config)).toThrow('RPC_URL');
  });

  it('should throw an error if neither RPC_URL nor SEPOLIA_RPC_URL is provided', () => {
    const config = { ...baseValidConfig };
    expect(() => validateEnvironment(config)).toThrow('RPC_URL');
  });
});
