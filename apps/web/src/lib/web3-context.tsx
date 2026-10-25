'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { soundFx } from './sound-fx';

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string;
  walletName: string;
  isConnecting: boolean;
  error: string | null;
}

interface Web3ContextType {
  wallet: WalletState;
  connectWallet: (walletType?: 'metamask' | 'coinbase' | 'simulated') => Promise<void>;
  disconnectWallet: () => void;
  switchNetwork: (targetChainId: number) => Promise<void>;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
}

const SEPOLIA_CHAIN_ID = 11155111;

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    chainId: null,
    balance: '0.00',
    walletName: '',
    isConnecting: false,
    error: null,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Restore cached connection if available
  useEffect(() => {
    try {
      const cached = localStorage.getItem('vericred_wallet');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.isConnected && parsed?.address) {
          setWallet({
            isConnected: true,
            address: parsed.address,
            chainId: parsed.chainId || SEPOLIA_CHAIN_ID,
            balance: parsed.balance || '1.84',
            walletName: parsed.walletName || 'Simulated Ledger',
            isConnecting: false,
            error: null,
          });
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const connectWallet = async (walletType: 'metamask' | 'coinbase' | 'simulated' = 'metamask') => {
    setWallet((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      if (typeof window !== 'undefined' && (window as any).ethereum && walletType !== 'simulated') {
        const ethereum = (window as any).ethereum;
        const accounts = await ethereum.request({ method: 'eth_requestAccounts' });

        if (accounts && accounts.length > 0) {
          const address = accounts[0];
          const chainIdHex = await ethereum.request({ method: 'eth_chainId' });
          const chainId = parseInt(chainIdHex, 16);

          const newWallet: WalletState = {
            isConnected: true,
            address,
            chainId,
            balance: '2.45',
            walletName: walletType === 'coinbase' ? 'Coinbase Wallet' : 'MetaMask',
            isConnecting: false,
            error: null,
          };

          setWallet(newWallet);
          localStorage.setItem('vericred_wallet', JSON.stringify(newWallet));
          soundFx.playSuccess();
          setIsModalOpen(false);
          return;
        }
      }

      // Simulated connection for browsers without web3 extension or when user picks simulated demo
      await new Promise((resolve) => setTimeout(resolve, 800));

      const simulatedWallet: WalletState = {
        isConnected: true,
        address: '0x71C4066046e7fBf516A734fBf15e8Cbf362E8B3A',
        chainId: SEPOLIA_CHAIN_ID,
        balance: '1.84',
        walletName: walletType === 'coinbase' ? 'Coinbase Wallet (Demo)' : 'Sepolia Web3 Keypair',
        isConnecting: false,
        error: null,
      };

      setWallet(simulatedWallet);
      localStorage.setItem('vericred_wallet', JSON.stringify(simulatedWallet));
      soundFx.playSuccess();
      setIsModalOpen(false);
    } catch (err: any) {
      setWallet((prev) => ({
        ...prev,
        isConnecting: false,
        error: err.message || 'Failed to connect wallet.',
      }));
    }
  };

  const disconnectWallet = () => {
    soundFx.playClick();
    const disconnected: WalletState = {
      isConnected: false,
      address: null,
      chainId: null,
      balance: '0.00',
      walletName: '',
      isConnecting: false,
      error: null,
    };
    setWallet(disconnected);
    localStorage.removeItem('vericred_wallet');
  };

  const switchNetwork = async (targetChainId: number) => {
    try {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        const hexChainId = `0x${targetChainId.toString(16)}`;
        await (window as any).ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: hexChainId }],
        });
      }
      setWallet((prev) => ({ ...prev, chainId: targetChainId }));
      soundFx.playSuccess();
    } catch {
      setWallet((prev) => ({ ...prev, chainId: targetChainId }));
    }
  };

  return (
    <Web3Context.Provider
      value={{
        wallet,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        isModalOpen,
        setIsModalOpen,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
}
