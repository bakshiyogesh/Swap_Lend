// Marginfi V2 Service
// Docs: https://docs.marginfi.com

import {
  MarginfiClient,
  getConfig,
  MarginfiAccountWrapper,
  Bank,
} from "@mrgnlabs/marginfi-client-v2";
import { Connection, PublicKey } from "@solana/web3.js";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface BankInfo {
  mint:              string;
  symbol:            string;
  name:              string;
  logoColor:         string;
  decimals:          number;
  depositApy:        number; // % e.g. 4.2
  borrowApy:         number; // % e.g. 6.8
  totalDeposits:     number; // in UI units
  totalBorrows:      number;
  availableLiquidity:number;
  utilizationRate:   number; // 0-1
  depositLimit:      number;
  price:             number; // USD
}

export interface UserPosition {
  mint:          string;
  symbol:        string;
  logoColor:     string;
  depositAmount: number;
  borrowAmount:  number;
  depositValue:  number; // USD
  borrowValue:   number; // USD
}

export interface UserAccountSummary {
  totalDepositValue: number;
  totalBorrowValue:  number;
  netValue:          number;
  healthFactor:      number; // 0-1, <0.25 = liquidation risk
  freeCollateral:    number;
}

// ── Token metadata (matches your constants) ───────────────────────────────────
const TOKEN_META: Record<string, { symbol: string; name: string; logoColor: string; decimals: number }> = {
  "So11111111111111111111111111111111111111112":  { symbol: "SOL",  name: "Solana",    logoColor: "#9945FF", decimals: 9 },
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": { symbol: "USDC", name: "USD Coin", logoColor: "#2775CA", decimals: 6 },
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB": { symbol: "USDT", name: "Tether",   logoColor: "#26A17B", decimals: 6 },
  "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN":  { symbol: "JUP",  name: "Jupiter",  logoColor: "#E84142", decimals: 6 },
};

// ── Initialize Marginfi client ────────────────────────────────────────────────
export async function getMarginfiClient(
  connection: Connection,
  publicKey:  PublicKey,
): Promise<MarginfiClient> {
  const config = await getConfig("production");
  const wallet = {
    publicKey,
    signTransaction:     async (tx: any) => tx, // signing handled by MWA
    signAllTransactions: async (txs: any[]) => txs,
  };

  return MarginfiClient.fetch(config, wallet as any, connection);
}

// ── Fetch all banks with APY + liquidity ──────────────────────────────────────
export async function getBanks(
  client: MarginfiClient,
): Promise<BankInfo[]> {
  const banks: BankInfo[] = [];

  for (const [mintStr, bank] of client.banks) {
    const meta = TOKEN_META[mintStr];
    if (!meta) continue; // skip unknown tokens for now

    const depositRate = bank.computeInterestRates().lendingRate.toNumber() * 100;
    const borrowRate  = bank.computeInterestRates().borrowingRate.toNumber() * 100;
    const price       = client.getOraclePriceByBank(bank)?.priceRealtime?.price?.toNumber() ?? 0;

    const totalDeposits  = bank.getTotalAssetQuantity().toNumber();
    const totalBorrows   = bank.getTotalLiabilityQuantity().toNumber();
    const utilization    = totalDeposits > 0 ? totalBorrows / totalDeposits : 0;

    banks.push({
      mint:               mintStr,
      symbol:             meta.symbol,
      name:               meta.name,
      logoColor:          meta.logoColor,
      decimals:           meta.decimals,
      depositApy:         depositRate,
      borrowApy:          borrowRate,
      totalDeposits,
      totalBorrows,
      availableLiquidity: Math.max(0, totalDeposits - totalBorrows),
      utilizationRate:    utilization,
      depositLimit:       bank.config.depositLimit.toNumber(),
      price,
    });
  }

  // Sort: USDC first, then SOL, then by deposit APY
  return banks.sort((a, b) => {
    if (a.symbol === "USDC") return -1;
    if (b.symbol === "USDC") return 1;
    if (a.symbol === "SOL")  return -1;
    if (b.symbol === "SOL")  return 1;
    return b.depositApy - a.depositApy;
  });
}

// ── Fetch user's Marginfi account + positions ─────────────────────────────────
export async function getUserAccount(
  client:    MarginfiClient,
  publicKey: PublicKey,
): Promise<{ account: MarginfiAccountWrapper | null; positions: UserPosition[]; summary: UserAccountSummary }> {
  const accounts = await client.getMarginfiAccountsForAuthority(publicKey);

  if (!accounts.length) {
    return {
      account:   null,
      positions: [],
      summary:   { totalDepositValue: 0, totalBorrowValue: 0, netValue: 0, healthFactor: 1, freeCollateral: 0 },
    };
  }

  const account = accounts[0];
  const positions: UserPosition[] = [];

  for (const balance of account.activeBalances) {
    const meta  = TOKEN_META[balance.bankPk.toBase58()];
    if (!meta) continue;

    const bank         = client.getBankByPk(balance.bankPk);
    const price        = bank ? client.getOraclePriceByBank(bank)?.priceRealtime?.price?.toNumber() ?? 0 : 0;
    const depositAmt   = balance.computeQuantityUi(bank!).assets.toNumber();
    const borrowAmt    = balance.computeQuantityUi(bank!).liabilities.toNumber();

    if (depositAmt > 0 || borrowAmt > 0) {
      positions.push({
        mint:          balance.bankPk.toBase58(),
        symbol:        meta.symbol,
        logoColor:     meta.logoColor,
        depositAmount: depositAmt,
        borrowAmount:  borrowAmt,
        depositValue:  depositAmt * price,
        borrowValue:   borrowAmt  * price,
      });
    }
  }

  const portfolioSummary = account.computeHealthComponents(
    client.banks, client.oraclePrices
  );

  const summary: UserAccountSummary = {
    totalDepositValue: portfolioSummary.assets.toNumber(),
    totalBorrowValue:  portfolioSummary.liabilities.toNumber(),
    netValue:          portfolioSummary.assets.minus(portfolioSummary.liabilities).toNumber(),
    healthFactor:      account.computeHealthFactor(client.banks, client.oraclePrices)?.toNumber() ?? 1,
    freeCollateral:    account.computeFreeCollateral(client.banks, client.oraclePrices)?.toNumber() ?? 0,
  };

  return { account, positions, summary };
}