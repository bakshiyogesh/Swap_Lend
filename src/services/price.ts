// Jupiter Price API V2
const JUPITER_PRICE_API = "https://api.jup.ag/price/v2";

export interface TokenPrice {
  id:    string;
  price: string; // USD price as string
}

export interface PriceResponse {
  data: Record<string, TokenPrice>;
}

// ── Fetch USD prices for multiple mints ───────────────────────────────────────
export async function getTokenPrices(mints: string[]): Promise<Record<string, number>> {
  if (!mints.length) return {};

  const url = new URL(JUPITER_PRICE_API);
  url.searchParams.set("ids", mints.join(","));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Jupiter price API error: ${res.status}`);

  const json: PriceResponse = await res.json();

  const prices: Record<string, number> = {};
  for (const [mint, data] of Object.entries(json.data)) {
    prices[mint] = parseFloat(data.price);
  }
  return prices;
}