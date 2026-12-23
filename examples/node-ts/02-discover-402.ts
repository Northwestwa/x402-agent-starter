// Reads the free discovery surfaces of https://api.northwestwa.com, then sends UNPAID requests to
// paid mainnet routes and decodes the HTTP 402 x402 v2 payment requirements. No wallet, no payment header.
// Uses native fetch: no dependencies. Run with Node 22.18+ / 23.6+:
//   node 02-discover-402.ts
//
// Note: when probing an x402 seller with a route that fetches a target URL (for example
// /mainnet/v1/x402-manifest-drift?origin=...), always use an external seller origin.
// Do not point api.northwestwa.com at itself.

const BASE = "https://api.northwestwa.com";
const USDC_DECIMALS = 6; // USDC uses 6 decimals on Base

/** Format an integer atomic USDC amount as a 4-decimal USDC price string. */
function usdc(amount: string): string {
  if (!/^\d+$/.test(amount)) return `(non-integer amount: ${amount})`;
  const n = BigInt(amount);
  const unit = 10n ** BigInt(USDC_DECIMALS);
  const whole = n / unit;
  const frac4 = (n % unit) / 100n; // 6 decimals -> 4 decimals
  return `${whole}.${frac4.toString().padStart(4, "0")} USDC`;
}

function decodePaymentRequired(header: string | null): Record<string, any> | null {
  if (!header) return null;
  return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
}

// 1. Discovery surfaces (free)
const wk = (await (await fetch(`${BASE}/.well-known/x402`)).json()) as Record<string, any>;
const details: Record<string, any>[] = wk.resource_details ?? [];
console.log(`GET /.well-known/x402 -> x402Version ${wk.x402Version}, ${(wk.resources ?? []).length} resources, ${details.length} resource_details`);
for (const d of details) {
  console.log(`  ${String(d.method).padEnd(4)} ${String(d.url).replace(BASE, "")}  ${d.price_display ?? ""}`);
}

const openapi = (await (await fetch(`${BASE}/openapi.json`)).json()) as Record<string, any>;
console.log(`\nGET /openapi.json -> "${openapi.info?.title}" v${openapi.info?.version}, ${Object.keys(openapi.paths ?? {}).length} paths`);

const llms = await (await fetch(`${BASE}/llms.txt`)).text();
console.log(`GET /llms.txt -> ${llms.split("\n").length} lines; first line: ${llms.split("\n")[0]}`);

// 2. Unpaid requests to paid routes: expect HTTP 402 with a PAYMENT-REQUIRED header
const paid = [
  "/mainnet/v1/ca-solar-yield?municipality=Edmonton&province=AB",
  "/mainnet/v1/x402-manifest-drift?origin=https://example.com",
];

for (const path of paid) {
  const res = await fetch(BASE + path, { headers: { accept: "application/json" } });
  console.log(`\nGET ${path} -> HTTP ${res.status}`);
  if (res.status !== 402) {
    console.log("  (expected 402)");
    continue;
  }
  const pr = decodePaymentRequired(res.headers.get("payment-required"));
  if (!pr) {
    console.log("  no PAYMENT-REQUIRED header");
    continue;
  }
  console.log(`  x402Version: ${pr.x402Version}`);
  for (const a of pr.accepts ?? []) {
    console.log(`  - scheme=${a.scheme} network=${a.network} amount=${a.amount} (${usdc(String(a.amount))}) asset=${a.asset} payTo=${a.payTo}`);
  }
}
