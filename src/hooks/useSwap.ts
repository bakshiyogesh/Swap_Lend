import { useState, useCallback, useRef } from "react";
import {
  transact,
  Web3MobileWallet,
} from "@solana-mobile/mobile-wallet-adapter-protocol-web3js";
import { VersionedTransaction } from "@solana/web3.js";
import { getQuote, getSwapTransaction, QuoteResponse } from "@/services/jupiter";
import { TOKENS, Token } from "@/constants";

type WalletHook = {
  publicKey: import("@solana/web3.js").PublicKey | null;
  connection: import("@solana/web3.js").Connection;
  connected: boolean;
};

const APP_IDENTITY = {
  name: "Swap & Lend",
  uri:  "https://swap-lend.com",
  icon: "favicon.ico",
};

export type SwapStatus = "idle" | "quoting" | "ready" | "swapping" | "success" | "error";

export function useSwap(wallet: WalletHook) {
  const [tokenIn,     setTokenIn]     = useState<Token>(TOKENS[0]);  // SOL default
  const [tokenOut,    setTokenOut]    = useState<Token>(TOKENS[1]);  // USDC default
  const [amountIn,    setAmountIn]    = useState("");
  const [amountOut,   setAmountOut]   = useState("");
  const [status,      setStatus]      = useState<SwapStatus>("idle");
  const [error,       setError]       = useState<string | null>(null);
  const [signature,   setSignature]   = useState<string | null>(null);
  const [quote,       setQuote]       = useState<QuoteResponse | null>(null);
  const [priceImpact, setPriceImpact] = useState<string | null>(null);
  const [slippageBps, setSlippageBps] = useState(50); // 0.5%

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Fetch quote with 600ms debounce ────────────────────────────────────────
  const fetchQuote = useCallback(
    (value: string, tIn: Token, tOut: Token) => {
      setError(null);
      setAmountOut("");
      setQuote(null);
      setPriceImpact(null);

      if (!value || isNaN(Number(value)) || Number(value) <= 0) {
        setStatus("idle");
        return;
      }

      if (debounceRef.current) clearTimeout(debounceRef.current);
      setStatus("quoting");

      debounceRef.current = setTimeout(async () => {
        try {
          const amountSmallest = Math.floor(
            parseFloat(value) * Math.pow(10, tIn.decimals)
          );

          const q = await getQuote({
            inputMint:   tIn.mint,
            outputMint:  tOut.mint,
            amount:      amountSmallest,
            slippageBps,
          });

          const outUi = (
            Number(q.outAmount) / Math.pow(10, tOut.decimals)
          ).toFixed(tOut.decimals > 4 ? 4 : 2);

          setQuote(q);
          setAmountOut(outUi);
          setPriceImpact(parseFloat(q.priceImpactPct).toFixed(3));
          setStatus("ready");
        } catch (e: any) {
          setError(e?.message ?? "Failed to fetch quote");
          setStatus("error");
        }
      }, 600);
    },
    [slippageBps]
  );

  // ── Amount / token handlers ─────────────────────────────────────────────────
  const onAmountInChange = useCallback(
    (value: string) => {
      setAmountIn(value);
      fetchQuote(value, tokenIn, tokenOut);
    },
    [fetchQuote, tokenIn, tokenOut]
  );

  const onSelectTokenIn = useCallback(
    (t: Token) => {
      setTokenIn(t);
      fetchQuote(amountIn, t, tokenOut);
    },
    [amountIn, tokenOut, fetchQuote]
  );

  const onSelectTokenOut = useCallback(
    (t: Token) => {
      setTokenOut(t);
      fetchQuote(amountIn, tokenIn, t);
    },
    [amountIn, tokenIn, fetchQuote]
  );

  const flipTokens = useCallback(() => {
    setTokenIn(tokenOut);
    setTokenOut(tokenIn);
    setAmountIn(amountOut);
    fetchQuote(amountOut, tokenOut, tokenIn);
  }, [tokenIn, tokenOut, amountOut, fetchQuote]);

  // ── Execute swap ─────────────────────────────────────────────────────────────
  // Uses your existing wallet.connection and MWA transact
  const executeSwap = useCallback(async () => {
    if (!quote || !wallet?.publicKey) return;

    setStatus("swapping");
    setError(null);
    setSignature(null);

    try {
      // Step 1: Get the serialized swap tx from Jupiter
      const base64Tx = await getSwapTransaction(
        quote,
        wallet.publicKey.toBase58()
      );

      // Step 2: Deserialize into VersionedTransaction
      const txBuffer = Buffer.from(base64Tx, "base64");
      const tx = VersionedTransaction.deserialize(txBuffer);

      // Step 3: Sign + send via MWA (same pattern as your sendSOL)
      const sig = await transact(async (mwaWallet: Web3MobileWallet) => {
        // Re-authorize each MWA session (required by protocol)
        await mwaWallet.authorize({
          chain: "solana:mainnet-beta",
          identity: APP_IDENTITY,
        });

        // Sign the VersionedTransaction
        const [signedTx] = await mwaWallet.signTransactions({
          transactions: [tx],
        });

        // Get fresh blockhash to avoid tx expiry
        const { blockhash, lastValidBlockHeight } =
          await wallet.connection.getLatestBlockhash();

        // Send via your wallet's existing RPC connection
        const signature = await wallet?.connection?.sendRawTransaction(
          signedTx.serialize(),
          { skipPreflight: false, preflightCommitment: "confirmed", maxRetries: 3 }
        );

        // Wait for confirmation
        await wallet?.connection?.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed"
        );

        return signature;
      });

      setSignature(sig);
      setStatus("success");
      // Clear inputs on success
      setAmountIn("");
      setAmountOut("");
      setQuote(null);
    } catch (e: any) {
      setError(e?.message ?? "Swap failed");
      setStatus("error");
    }
  }, [quote, wallet?.publicKey, wallet?.connection]);

  return {
    tokenIn, tokenOut,
    amountIn, amountOut,
    slippageBps, setSlippageBps,
    status, error, signature, quote, priceImpact,
    onAmountInChange,
    onSelectTokenIn,
    onSelectTokenOut,
    flipTokens,
    executeSwap,
  };
}