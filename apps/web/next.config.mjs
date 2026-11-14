/** @type {import('next').NextConfig} */

// Build-time validation for production safety
const isProduction = process.env.NODE_ENV === 'production';
const isDevBypass = process.env.VERICRED_ALLOW_DEV_BUILD === 'true';

if (isProduction && !isDevBypass) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const registryAddress = process.env.NEXT_PUBLIC_REGISTRY_ADDRESS;
  const FAKE_ADDRESS = '0x0165878A594ca255338adfa4d48449f69242Eb8F'.toLowerCase();

  if (!apiUrl || !apiUrl.startsWith('http')) {
    throw new Error(
      '[PRODUCTION BUILD ABORT] NEXT_PUBLIC_API_URL is missing or invalid. A live HTTPS API endpoint is required for production builds. (Set VERICRED_ALLOW_DEV_BUILD=true only for local offline testing).'
    );
  }

  const isValidAddress = /^0x[0-9a-fA-F]{40}$/.test(registryAddress || '');
  if (!registryAddress || !isValidAddress) {
    throw new Error(
      '[PRODUCTION BUILD ABORT] NEXT_PUBLIC_REGISTRY_ADDRESS is missing or not a valid 20-byte EVM hex address. Please deploy the Sepolia contract and configure the legitimate address.'
    );
  }

  if (registryAddress.toLowerCase() === FAKE_ADDRESS) {
    throw new Error(
      '[PRODUCTION BUILD ABORT] NEXT_PUBLIC_REGISTRY_ADDRESS is set to the un-deployed dummy address (0x0165878A594ca255338adfa4d48449f69242Eb8F). Refusing to compile production bundle with fake registry address.'
    );
  }
}

const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
