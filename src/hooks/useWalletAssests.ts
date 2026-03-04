import { useState, useCallback, useEffect } from "react";
import { PublicKey, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { getTokenPrices } from "@/services/price";
import { TOKENS } from "@/constants";

export interface TokenAsset {
  symbol:    string;
  name:      string;
  mint:      string;
  logoColor: string;
  decimals:  number;
  balance:   number;
  usdPrice:  number;
  usdValue:  number;
}

export interface RecentTx {
  signature: string;
  date:      Date;
  type:      "send" | "receive" | "swap" | "unknown";
  amount:    number | null;
  symbol:    string;
  status:    "confirmed" | "failed";
}

export function useWalletAssets(
  publicKey: PublicKey | null,
  connection: Connection,
) {
  const [assets,       setAssets]       = useState<TokenAsset[]>([]);
  const [transactions, setTransactions] = useState<RecentTx[]>([]);
  const [totalUsd,     setTotalUsd]     = useState(0);
  const [loading,      setLoading]      = useState(false);
  const [refreshing,   setRefreshing]   = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  // ── Fetch all balances + prices ───────────────────────────────────────────
  const fetchAssets = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);

    try {
      // 1. All mints to fetch prices for
      const mints = TOKENS.map((t) => t.mint);
      const prices = await getTokenPrices(mints);

      // 2. SOL balance
      const solLamports = await connection.getBalance(publicKey);
      const solBalance  = solLamports / LAMPORTS_PER_SOL;
      const solMint     = TOKENS[0].mint; // So111...
      const solPrice    = prices[solMint] ?? 0;

      // 3. SPL token balances in one call
      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(
        publicKey,
        { programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA") }
      );

      // 4. Build asset list
      const result: TokenAsset[] = TOKENS.map((token) => {
        let balance = 0;

        if (token.symbol === "SOL") {
          balance = solBalance;
        } else {
          const account = tokenAccounts.value.find(
            (a) => a.account.data.parsed.info.mint === token.mint
          );
          balance = account?.account.data.parsed.info.tokenAmount.uiAmount ?? 0;
        }

        const usdPrice = prices[token.mint] ?? 0;
        const usdValue = balance * usdPrice;

        return {
          ...token,
          balance,
          usdPrice,
          usdValue,
        };
      });

      // Sort: SOL first, then by USD value descending
      result.sort((a, b) => {
        if (a.symbol === "SOL") return -1;
        if (b.symbol === "SOL") return 1;
        return b.usdValue - a.usdValue;
      });

      setAssets(result);
      setTotalUsd(result.reduce((sum, t) => sum + t.usdValue, 0));
    } catch (e: any) {
      setError(e?.message ?? "Failed to fetch balances");
    } finally {
      setLoading(false);
    }
  }, [publicKey, connection]);

  // ── Fetch recent transactions ─────────────────────────────────────────────
  const fetchTransactions = useCallback(async () => {
    if (!publicKey) return;
    try {
      const sigs = await connection.getSignaturesForAddress(publicKey, { limit: 10 });

      const txs: RecentTx[] = sigs.map((sig) => ({
        signature: sig.signature,
        date:      new Date((sig.blockTime ?? 0) * 1000),
        type:      "unknown" as const,
        amount:    null,
        symbol:    "SOL",
        status:    sig.err ? "failed" : "confirmed",
      }));

      setTransactions(txs);
    } catch {
      // silently fail for transactions
    }
  }, [publicKey, connection]);

  // ── Pull to refresh ───────────────────────────────────────────────────────
  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchAssets(), fetchTransactions()]);
    setRefreshing(false);
  }, [fetchAssets, fetchTransactions]);

  // ── Auto-fetch on mount / publicKey change ────────────────────────────────
  useEffect(() => {
    if (publicKey) {
      fetchAssets();
      fetchTransactions();
    } else {
      setAssets([]);
      setTransactions([]);
      setTotalUsd(0);
    }
  }, [publicKey]);

  return {
    assets,
    transactions,
    totalUsd,
    loading,
    refreshing,
    error,
    refresh,
  };
}