# x402 Agent Starter

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northwestwa-x402-agent-starter-65ad7b25/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northwestwa-x402-agent-starter-65ad7b25)

Copy-paste examples for connecting AI agents to the NorthWest Wa x402 + MCP API at
`https://api.northwestwa.com`. NorthWest Wa is an independent business in Edmonton, Alberta.

- **MCP:** `https://api.northwestwa.com/mcp` (Streamable HTTP), 36 tools: 17 free `*_sample` tools and
  19 paid tools. Listed on the MCP Registry as `com.northwestwa/x402-preflight@0.14.0`. The API
  currently runs release v22.
- **Paid routes:** 20 paid mainnet endpoints in total, priced from 0.0050 USDC to 0.3500 USDC per call:
  19 paid paths under `/mainnet/v1/` on `https://api.northwestwa.com` (24 method + path combinations
  listed in the manifest), plus the separate Uptime Oracle on its own host.
- **Japan endpoints (new in v22):** `jp-counterparty-dossier` (0.2500 USDC) compiles a deterministic
  Japanese business counterparty dossier from public Japanese registry sources, and
  `jp-property-hazard-check` (0.1500 USDC) checks the mapped natural-hazard zones (flood, tsunami,
  storm surge, landslide and steep slope) for a Japanese address or coordinate. Both are reference
  information only, and the hazard check is not a formal Japanese property disclosure
  (重要事項説明).
- **Payment:** [x402](https://github.com/coinbase/x402) v2 on Base mainnet (`eip155:8453`) in USDC.
  No API keys, accounts or subscriptions are required; an agent pays per call from its own wallet.
- **Free samples:** `/v1/*/sample` routes return fixed example responses at no cost.
- **Discovery:** [`/.well-known/x402`](https://api.northwestwa.com/.well-known/x402),
  [`/openapi.json`](https://api.northwestwa.com/openapi.json),
  [`/llms.txt`](https://api.northwestwa.com/llms.txt), and docs at
  [`/v1/docs`](https://api.northwestwa.com/v1/docs) (a styled HTML page in browsers, raw Markdown for
  `curl`, bots and `Accept: text/markdown`).
- **Canada Solar hub:** [`https://northwestwa.com/canada-solar/`](https://northwestwa.com/canada-solar/)
  is a free web guide to solar and energy data for all 13 provinces and territories, built on the same
  Canadian datasets as the paid Canadian endpoints below.

The live HTTP `402` response of a paid route is authoritative for price, network and payee.

## Quick start

| I want to... | Go to |
| --- | --- |
| Add the MCP server to Cursor or Claude Desktop | [`examples/mcp/`](examples/mcp/README.md) |
| Connect Cline to the remote MCP server | [Use with Cline](#use-with-cline) |
| Check the MCP server is reachable and lists 36 tools | [`examples/mcp/verify-mcp.mjs`](examples/mcp/verify-mcp.mjs) |
| Call free samples from Node / TypeScript | [`examples/node-ts/01-free-samples.ts`](examples/node-ts/01-free-samples.ts) |
| Discover routes and read a `402` quote from Node / TypeScript | [`examples/node-ts/02-discover-402.ts`](examples/node-ts/02-discover-402.ts) |
| Pay a `402` challenge with x402 from TypeScript | [`examples/node-ts/03-paid-x402-call.ts`](examples/node-ts/03-paid-x402-call.ts) |
| Do the same from Python (standard library only) | [`examples/python/`](examples/python/README.md) |
| See how seller manifests compare with live `402` quotes in the wild | [`reports/x402-ecosystem-drift-2026-12.md`](reports/x402-ecosystem-drift-2026-12.md) |

## Use with Cline

[Cline](https://github.com/cline/cline) can connect directly to the remote MCP server at
`https://api.northwestwa.com/mcp` over Streamable HTTP. There is nothing to clone, install or build,
and no API key, account or headers are needed to connect.

**Option A: Remote Servers tab (IDE extension).** Open the **MCP Servers** icon in the Cline panel,
open the **Remote Servers** tab, enter a server name (for example `northwestwa-x402`), enter the URL
`https://api.northwestwa.com/mcp`, choose **Streamable HTTP**, and click **Add Server**.

**Option B: edit the MCP settings JSON.** Open `cline_mcp_settings.json` (Cline CLI:
`~/.cline/data/settings/cline_mcp_settings.json`; IDE extensions: MCP Servers icon, **Configure** tab,
**Configure MCP Servers**) and add this entry under `mcpServers`:

```json
{
  "mcpServers": {
    "northwestwa-x402": {
      "type": "streamableHttp",
      "url": "https://api.northwestwa.com/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

Keep `"type": "streamableHttp"`. Cline treats a remote entry without a `type` as the legacy SSE
transport.

**Verify.** The server should show as connected with 36 tools. Ask Cline:

> Use the northwestwa-x402 server to call the `x402_preflight_sample` tool and show me the result.

`x402_preflight_sample` is free. You can also check the server from a terminal with
[`examples/mcp/verify-mcp.mjs`](examples/mcp/verify-mcp.mjs) (Node 18+), which prints `Tools: 36`.

**Free and paid tools.** `initialize` and `tools/list` are free, and the 17 tools whose names end in
`_sample` return free fixed example responses. The other 19 tools are paid per call with x402
(0.0050 to 0.3500 USDC on Base mainnet, `eip155:8453`). Called without payment, a paid tool returns a
result with `isError: true` whose `structuredContent` holds the x402 `PaymentRequired` quote
(`accepts` lists the amount, network, asset and `payTo`); nothing is charged for that quote. To
complete a paid call, the client must sign the quote and retry with
`params._meta["x402/payment"]`, as described in [How an x402 call works](#how-an-x402-call-works)
and the [paid TypeScript example](examples/node-ts/03-paid-x402-call.ts). Leave `autoApprove` empty so
you review each tool call before it runs.

Agent-readable install notes: [`llms-install.md`](llms-install.md).

## Paid mainnet routes

Prices as listed in `/.well-known/x402` on December 23, 2026.

| Route | Price |
| --- | --- |
| `GET /mainnet/v1/preflight` | 0.0050 USDC |
| `GET /mainnet/v1/ca-energy-site-brief` | 0.3500 USDC |
| `GET /mainnet/v1/ca-grid-emissions-intensity` | 0.1500 USDC |
| `GET /mainnet/v1/ca-clean-energy-incentives` | 0.2500 USDC |
| `GET /mainnet/v1/jp-counterparty-dossier` | 0.2500 USDC |
| `GET /mainnet/v1/jp-property-hazard-check` | 0.1500 USDC |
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

The 20th paid mainnet endpoint is the **Uptime Oracle** (`GET /mainnet/v1/uptime?url=<https URL>`,
0.0100 USDC), which runs on its own host and is not one of the 19 routes above.

### Canadian energy endpoints

| Endpoint | Example request |
| --- | --- |
| `ca-energy-site-brief` (0.3500 USDC) | `GET /mainnet/v1/ca-energy-site-brief?municipality=<name>[&province=<XX>]` |
| `ca-grid-emissions-intensity` (0.1500 USDC) | `GET /mainnet/v1/ca-grid-emissions-intensity?province=<XX\|CA>[&year=<YYYY>][&include_history=true\|false][&kwh=<n>]` |
| `ca-clean-energy-incentives` (0.2500 USDC) | `GET /mainnet/v1/ca-clean-energy-incentives?[province=<XX\|CA>][&municipality=<name>][&technology=<slug>][&applicant_type=<type>][&incentive_type=<type>][&include_federal=true\|false]` |

Each of these has a free sample, for example
[`/v1/ca-grid-emissions-intensity/sample`](https://api.northwestwa.com/v1/ca-grid-emissions-intensity/sample).
The data is reference information from public government sources, not a forecast or advice.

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
