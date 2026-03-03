import { VersionedTransaction } from '@solana/web3.js';

const JUPITER_QUOTE_API = 'https://quote-api.jup.ag/v6';

export interface QuoteParams {
  inputMint: string;
  outputMint: string;
  amount: number;       // in smallest unit (lamports / USDC decimals etc.)
  slippageBps: number;  // 50 = 0.5%
}

export interface QuoteResponse {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  priceImpactPct: string;
  routePlan: {
    swapInfo: {
      ammKey: string;
      label: string;
      inputMint: string;
      outputMint: string;
      inAmount: string;
      outAmount: string;
      feeAmount: string;
      feeMint: string;
    };
    percent: number;
  }[];
}

// ── Get best quote ────────────────────────────────────────────────────────────
export async function getQuote(params: QuoteParams): Promise<QuoteResponse> {
  const url = new URL(`${JUPITER_QUOTE_API}/quote`);
  url.searchParams.set('inputMint',   params.inputMint);
  url.searchParams.set('outputMint',  params.outputMint);
  url.searchParams.set('amount',      String(params.amount));
  url.searchParams.set('slippageBps', String(params.slippageBps));
  url.searchParams.set('onlyDirectRoutes',    'false');
  url.searchParams.set('asLegacyTransaction', 'false');

  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any)?.error ?? `Jupiter quote error ${res.status}`);
  }
  return res.json();
}

// ── Build swap transaction ────────────────────────────────────────────────────
export async function getSwapTransaction(
  quoteResponse: QuoteResponse,
  userPublicKey: string,
): Promise<string> {
  const res = await fetch(`${JUPITER_QUOTE_API}/swap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      quoteResponse,
      userPublicKey,
      wrapAndUnwrapSol: true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: 'auto',
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any)?.error ?? `Jupiter swap error ${res.status}`);
  }

  const { swapTransaction } = await res.json();
  return swapTransaction as string; // base64 VersionedTransaction
}

// ── Deserialize base64 tx ─────────────────────────────────────────────────────
export function deserializeSwapTx(base64Tx: string): VersionedTransaction {
  const buf = Buffer.from(base64Tx, 'base64');
  return VersionedTransaction.deserialize(buf);
}