# x402 Agent Starter

Copy-paste examples for connecting AI agents to the NorthWest Wa x402 + MCP API at
`https://api.northwestwa.com`. NorthWest Wa is an independent business in Edmonton, Alberta.

- **MCP:** `https://api.northwestwa.com/mcp` (Streamable HTTP), 26 tools.
- **Paid routes:** 14 paid mainnet paths under `/mainnet/v1/` (19 method + path combinations listed in
  the manifest), priced from 0.0050 USDC to 0.2500 USDC per call.
- **Payment:** [x402](https://github.com/coinbase/x402) v2 on Base mainnet (`eip155:8453`) in USDC.
  No API keys, accounts or subscriptions are required; an agent pays per call from its own wallet.
- **Free samples:** `/v1/*/sample` routes return fixed example responses at no cost.
- **Discovery:** [`/.well-known/x402`](https://api.northwestwa.com/.well-known/x402),
  [`/openapi.json`](https://api.northwestwa.com/openapi.json),
  [`/llms.txt`](https://api.northwestwa.com/llms.txt), and docs at
  [`/v1/docs`](https://api.northwestwa.com/v1/docs).

The live HTTP `402` response of a paid route is authoritative for price, network and payee.

## Quick start

| I want to... | Go to |
| --- | --- |
| Add the MCP server to Cursor or Claude Desktop | [`examples/mcp/`](examples/mcp/README.md) |
| Check the MCP server is reachable and lists 26 tools | [`examples/mcp/verify-mcp.mjs`](examples/mcp/verify-mcp.mjs) |
| Call free samples from Node / TypeScript | [`examples/node-ts/01-free-samples.ts`](examples/node-ts/01-free-samples.ts) |
| Discover routes and read a `402` quote from Node / TypeScript | [`examples/node-ts/02-discover-402.ts`](examples/node-ts/02-discover-402.ts) |
| Pay a `402` challenge with x402 from TypeScript | [`examples/node-ts/03-paid-x402-call.ts`](examples/node-ts/03-paid-x402-call.ts) |
| Do the same from Python (standard library only) | [`examples/python/`](examples/python/README.md) |
| See how seller manifests compare with live `402` quotes in the wild | [`reports/x402-ecosystem-drift-2026-12.md`](reports/x402-ecosystem-drift-2026-12.md) |

## Paid mainnet routes

Prices as listed in `/.well-known/x402` on December 22, 2026.

| Route | Price |
| --- | --- |
| `GET /mainnet/v1/preflight` | 0.0050 USDC |
| `GET`, `POST /mainnet/v1/x402-manifest-drift` | 0.1500 USDC |
| `GET /mainnet/v1/ca-energy-projects` | 0.2000 USDC |
| `GET /mainnet/v1/ca-solar-yield` | 0.0500 USDC |
| `GET /mainnet/v1/ca-counterparty-dossier` | 0.2500 USDC |
| `GET`, `POST /mainnet/v1/mcp-server-audit` | 0.1500 USDC |
| `GET`, `POST /mainnet/v1/sitemap-page-audit` | 0.2000 USDC |
| `GET /mainnet/v1/domain-mail-fixpack` | 0.2500 USDC |
| `GET /mainnet/v1/link-map` | 0.0050 USDC |
| `GET /mainnet/v1/feed-snapshot` | 0.0050 USDC |
| `GET /mainnet/v1/page-fingerprint` | 0.0050 USDC |
| `GET /mainnet/v1/japan-directory` | 0.0050 USDC |
| `GET`, `POST /mainnet/v1/ai-readiness` | 0.0050 USDC |
| `GET`, `POST /mainnet/v1/agent-commerce-audit` | 0.1500 USDC |

Invalid requests (`400`) and not-found responses (`404`) are not settled, so the caller is not charged.

The separate Uptime Oracle endpoint runs on its own host and is not one of these 14 routes.

## How an x402 call works

1. The agent requests a paid route without payment.
2. The server answers `HTTP 402 Payment Required` with a base64 `PAYMENT-REQUIRED` header describing
   the accepted payment (scheme, network, amount, asset, `payTo`).
3. The agent's x402 client signs a payment authorization and retries with the payment header.
4. The server verifies and settles the payment and returns the result.

## Wallet safety

- Use a dedicated spending wallet with a small USDC balance. Never use a primary wallet.
- Load private keys only from environment variables or a secrets manager. Never commit them.
- Set a per-call spending cap (see `MAX_USDC_PER_CALL` in the paid example).
- Payments on Base mainnet are real funds and cannot be reversed.

## Note for sellers and testers

Routes that fetch a target URL, such as `/mainnet/v1/x402-manifest-drift?origin=...`, should be given an
external seller origin. Pointing `api.northwestwa.com` at its own hostname is not a valid test.

## License

[MIT](LICENSE)
