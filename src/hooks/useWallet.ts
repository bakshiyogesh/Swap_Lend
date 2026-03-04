import { useState, useCallback, useEffect, useMemo } from "react";
import {
  transact,
  Web3MobileWallet,
} from "@solana-mobile/mobile-wallet-adapter-protocol-web3js";
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  clusterApiUrl,
} from "@solana/web3.js";
import { useWalletStore } from "@/services/wallet-store";

const APP_IDENTITY = {
  name: "Swap & Lend",
  uri: "https://swap-lend.com",
  icon: "favicon.ico",
};

export function useWallet() {
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [sending, setSending] = useState(false);
  const isDevnet = useWalletStore((s) => s.isDevnet);
  const [solBalance, setSolBalance] = useState<number>(0);
  const [error,      setError]      = useState<string | null>(null);
const authToken    = useWalletStore((s) => s.authToken);
const setAuthToken = useWalletStore((s) => s.setAuthToken);
  const cluster = isDevnet ? "devnet" : "mainnet-beta";
  const connection = useMemo(() => new Connection(clusterApiUrl(cluster), "confirmed"), [cluster]);

  // ============================================
  // CONNECT — Ask Phantom to authorize our app
  // ============================================


  useEffect(() => {
    if(publicKey){
      setPublicKey(publicKey.toBase58() as any);
    }
  }, [publicKey]);
  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const authResult = await transact(
        async (wallet: Web3MobileWallet) => {
          // This opens Phantom, shows an "Authorize" dialog
          // User taps "Approve" → we get their public key
          const result = await wallet.authorize({
            chain: `solana:${cluster}`,
            identity: APP_IDENTITY,
          });
          return result;
        }
      );

      // authResult.accounts[0].address is a base64 public key
      const pubkey = new PublicKey(
        Buffer.from(authResult.accounts[0].address, "base64")
      );
      setAuthToken(authResult.auth_token);
      setPublicKey(pubkey);
      useWalletStore.setState({ walletPublicKey: pubkey.toBase58(), isWalletConnected: pubkey ?true:false });
      const bal = await getSolBalance(pubkey);
      setSolBalance(bal);
      return pubkey;
    } catch (error: any) {
      console.error("Connect failed:", error);
      setError(error?.message ??"Failed to connect wallet");
      throw error;
    } finally {
      setConnecting(false);
    }
  }, [cluster]);

  // DISCONNECT
  const disconnect = useCallback(async () => {
  try {
    if (authToken) {
      await transact(async (wallet: Web3MobileWallet) => {
        await wallet.deauthorize({ auth_token: authToken });
      });
    }
  } catch (e) {
    console.warn("Deauthorize failed:", e);
  } finally {
    setAuthToken(null);  // ← clear token
    setPublicKey(null);  // ← triggers useEffect → clears store
    setSolBalance(0);
    setError(null);
    useWalletStore.setState({ walletPublicKey: null, isWalletConnected: false });
  }
}, [authToken]);

  // GET BALANCE
  const getBalance = useCallback(async () => {
    if (!publicKey) return 0;
    const balance = await connection.getBalance(publicKey);
    return balance / LAMPORTS_PER_SOL;
  }, [publicKey, connection]);


  async function getSolBalance(publicKey: PublicKey): Promise<number> {
  const lamports = await connection.getBalance(publicKey);
  return lamports / 1e9;
}
  // ============================================
  // SEND SOL — Build, sign, and send a transaction
  // ============================================
  const sendSOL = useCallback(
    async (toAddress: string, amountSOL: number) => {
      if (!publicKey) throw new Error("Wallet not connected");

      setSending(true);
      try {
        // Step 1: Build the transaction
        const toPublicKey = new PublicKey(toAddress);
        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: toPublicKey,
            lamports: Math.round(amountSOL * LAMPORTS_PER_SOL),
          })
        );

        // Step 2: Get recent blockhash (needed for transaction)
        const { blockhash } = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = publicKey;

        // Step 3: Send to Phantom for signing + submission
        const txSignature = await transact(
          async (wallet: Web3MobileWallet) => {
            // Re-authorize (Phantom needs this each session)
            await wallet.authorize({
              chain: `solana:${cluster}`,
              identity: APP_IDENTITY,
            });

            // Sign and send — Phantom shows the transaction details
            // User approves → Phantom signs → sends to network
            const signatures = await wallet.signAndSendTransactions({
              transactions: [transaction],
            });

            return signatures[0];
          }
        );

        return txSignature;
      } finally {
        setSending(false);
      }
    },
    [publicKey, connection, cluster]
  );

  async function getTokenBalance(
  publicKey: PublicKey,
  mintAddress: string,
): Promise<number> {
  try {
    const mint = new PublicKey(mintAddress);
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
      publicKey,
      { mint },
    );
    if (!tokenAccounts.value.length) return 0;
    const info = tokenAccounts.value[0].account.data.parsed.info;
    return info.tokenAmount.uiAmount ?? 0;
  } catch {
    return 0;
  }
}

const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : null;

 const fetchTokenBalance = useCallback(
    (mint: string) => {
      if (!publicKey) return Promise.resolve(0);
      return getTokenBalance(publicKey, mint);
    },
    [publicKey],
  );


  
  return {
    publicKey,
    connected: !!publicKey,
    connecting,
    sending,
    connect,
    shortAddress,
    solBalance,error,
    disconnect,
    getBalance,
    sendSOL,
    getTokenBalance,
    fetchTokenBalance,
    connection,
  };
}