# Node / TypeScript examples

Requires Node.js 20 or newer. `01` and `02` have no dependencies and run directly on
Node 22.18+ / 23.6+ (TypeScript type stripping is on by default). On older Node 20/22 releases, run
them with `npx tsx <file>`.

```bash
cd examples/node-ts

# Free, no install needed (Node 22.18+):
node 01-free-samples.ts
node 02-discover-402.ts

# Or with tsx on any Node 20+:
npx tsx 01-free-samples.ts
npx tsx 02-discover-402.ts
```

| File | What it does | Pays? |
| --- | --- | --- |
| `01-free-samples.ts` | Calls the free `/v1/ca-solar-yield/sample`, `/v1/ca-energy-projects/sample` and `/v1/x402-manifest-drift/sample` routes. | No |
| `02-discover-402.ts` | Reads `/.well-known/x402`, `/openapi.json` and `/llms.txt`, then sends unpaid requests to two paid mainnet routes and decodes the HTTP 402 `PAYMENT-REQUIRED` header. | No |
| `03-paid-x402-call.ts` | Template that pays a 402 challenge with USDC on Base using `@x402/fetch` + `@x402/evm`. | **Yes, real USDC** |

## Paid call template (spends real USDC)

```bash
npm install          # installs @x402/fetch, @x402/evm, viem and typescript
npm run typecheck

# Only when you intend to pay. Use a dedicated low-balance spending wallet.
export PRIVATE_KEY=0x...          # never commit this; never use a primary wallet
export MAX_USDC_PER_CALL=0.35     # per-call cap in USDC (highest mainnet price)
node --experimental-strip-types 03-paid-x402-call.ts
```

The template reads `PRIVATE_KEY` only from the environment, pays only Base mainnet USDC
(`eip155:8453`), and refuses any quote above `MAX_USDC_PER_CALL`.
