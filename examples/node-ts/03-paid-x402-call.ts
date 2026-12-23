// Template: pay an x402 HTTP 402 challenge with USDC on Base mainnet (eip155:8453).
//
// SAFETY
// - Use a dedicated spending wallet that holds only a small USDC balance. Never use a primary wallet.
// - Read the private key ONLY from the environment (PRIVATE_KEY). Never hardcode it or commit a .env file.
// - Keep a per-call cap (MAX_USDC_PER_CALL). The x402 client also applies its own default per-payment cap.
// - Payments are real money on Base mainnet and cannot be reversed.
//
// Packages (x402 v2 client libraries): @x402/fetch, @x402/evm, viem
//   npm install
//   PRIVATE_KEY=0x... node --experimental-strip-types 03-paid-x402-call.ts
//
// This file is a template. Running it with a funded key WILL spend USDC.

import { wrapFetchWithPayment, x402Client, decodePaymentResponseHeader } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";

const BASE_MAINNET = "eip155:8453";
const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913".toLowerCase();
const USDC_DECIMALS = 6;

const url =
  process.argv[2] ??
  "https://api.northwestwa.com/mainnet/v1/ca-solar-yield?municipality=Edmonton&province=AB";

// Per-call cap in USDC (default 0.3500 USDC, the highest mainnet price on api.northwestwa.com).
const maxUsdcPerCall = Number(process.env.MAX_USDC_PER_CALL ?? "0.35");
const maxAtoms = BigInt(Math.round(maxUsdcPerCall * 10 ** USDC_DECIMALS));

const pk = process.env.PRIVATE_KEY;
if (!pk || !/^0x[0-9a-fA-F]{64}$/.test(pk)) {
  console.error("Set PRIVATE_KEY (0x + 64 hex chars) for a dedicated low-balance spending wallet.");
  process.exit(1);
}

const account = privateKeyToAccount(pk as `0x${string}`);

const client = new x402Client()
  .register(BASE_MAINNET, new ExactEvmScheme(account))
  // Only pay Base mainnet USDC, and never more than the per-call cap.
  .registerPolicy((_version, requirements) =>
    requirements.filter(
      (r) =>
        r.network === BASE_MAINNET &&
        r.asset.toLowerCase() === BASE_USDC &&
        /^\d+$/.test(r.amount) &&
        BigInt(r.amount) <= maxAtoms,
    ),
  );

const fetchWithPayment = wrapFetchWithPayment(fetch, client);

// Show the quote before paying (unpaid request).
const quote = await fetch(url);
if (quote.status !== 402) {
  console.log(`HTTP ${quote.status}: no payment required, nothing paid.`);
  console.log(await quote.text());
  process.exit(0);
}
const header = quote.headers.get("payment-required");
const terms = header ? JSON.parse(Buffer.from(header, "base64").toString("utf8")) : null;
console.log("Payment options:", JSON.stringify(terms?.accepts ?? [], null, 2));

const res = await fetchWithPayment(url);
console.log(`HTTP ${res.status}`);
const receipt = res.headers.get("payment-response");
if (receipt) console.log("Settlement:", decodePaymentResponseHeader(receipt));
console.log(await res.text());
