# Install the NorthWest Wa MCP server in Cline

Instructions for Cline (or another setup agent) to connect the user to the NorthWest Wa remote MCP
server. The server is hosted at `https://api.northwestwa.com/mcp` and uses the Streamable HTTP
transport.

## What this server is

- Remote MCP server: `https://api.northwestwa.com/mcp` (Streamable HTTP, JSON-RPC over POST).
- 36 tools: 17 free `*_sample` tools that return fixed example responses, and 19 paid tools.
- Discovery and docs: [`/llms.txt`](https://api.northwestwa.com/llms.txt),
  [`/.well-known/x402`](https://api.northwestwa.com/.well-known/x402),
  [`/openapi.json`](https://api.northwestwa.com/openapi.json),
  [`/v1/docs`](https://api.northwestwa.com/v1/docs).
- Source examples: [Northwestwa/x402-agent-starter](https://github.com/Northwestwa/x402-agent-starter).

## Setup

There is no repository to clone and no package to install or build. No API key, token, account or
custom headers are required to connect, list tools, or call the free sample tools.

1. Open Cline's MCP settings file, `cline_mcp_settings.json`:
   - Cline CLI: `~/.cline/data/settings/cline_mcp_settings.json` (or the path in
     `CLINE_MCP_SETTINGS_PATH`).
   - IDE extensions: MCP Servers icon in the Cline panel, **Configure** tab,
     **Configure MCP Servers**.
   - Alternatively, in the IDE extension, use the **Remote Servers** tab: Server Name
     `northwestwa-x402`, Server URL `https://api.northwestwa.com/mcp`, Transport Type
     **Streamable HTTP**, then **Add Server**.
2. Add or merge this entry under `mcpServers`. Do not remove the user's other servers.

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

3. Keep `"type": "streamableHttp"`. If `type` is omitted, Cline treats the entry as the legacy SSE
   transport.
4. Do not add an `Authorization` header or an API key. The server does not use them.
5. Leave `autoApprove` empty so the user approves each tool call.

## Verify

1. Confirm `northwestwa-x402` appears in Cline's MCP Servers list as connected and lists 36 tools.
2. Ask Cline to call the free tool `x402_preflight_sample` with no arguments. A successful result is
   JSON that includes `"tier":"free"` and `"sample":true`.
3. Optional terminal check (Node 18+), from a clone of the starter repo. It only calls `initialize`
   and `tools/list`, so nothing is paid:

```bash
node examples/mcp/verify-mcp.mjs
```

Expected output starts with the server name and `Tools: 36`.

Optional raw check with curl (`initialize` is free):

```bash
curl -sS -X POST https://api.northwestwa.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"check","version":"0"}}}'
```

Note: a plain browser `GET` of `https://api.northwestwa.com/mcp` returns `405 Method Not Allowed`
(`allow: POST`). That is expected and does not mean the server is down.

## Paid tools and x402

- Paid tools cost 0.0050 to 0.3500 USDC per call, paid with [x402](https://github.com/coinbase/x402)
  v2 in USDC on Base mainnet (`eip155:8453`). There are no API keys or subscriptions.
- A paid tool called without payment returns a result with `isError: true`. Its
  `structuredContent` holds the x402 `PaymentRequired` quote; `accepts` lists the scheme, network,
  amount, asset and `payTo`. Quoting is not a charge.
- To complete a paid call, an x402-capable client signs the quote and calls the tool again with
  `params._meta["x402/payment"]` set to the payment payload. Invalid requests that return an error
  are not charged.
- Use free `*_sample` tools to preview a response schema before any paid call.
- Wallet safety: use a dedicated spending wallet with a small USDC balance, keep private keys out of
  config files and repositories, and remember that Base mainnet payments are real funds and cannot be
  reversed.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Server does not connect | The URL is exactly `https://api.northwestwa.com/mcp` and the entry has `"type": "streamableHttp"`. |
| Connection tries SSE or fails right away | `"type"` is missing, so Cline falls back to legacy SSE. Add `"type": "streamableHttp"`. |
| Asking for an API key | None is needed. Remove any placeholder header or key. |
| Tools missing | Restart or re-enable the server in MCP settings, then check with `node examples/mcp/verify-mcp.mjs`. |
| A tool returns `isError: true` with "Payment required" | That tool is paid. Read the quote in `structuredContent`, or call the matching `*_sample` tool for free. |
| Timeout | Increase the MCP timeout in Cline's MCP settings and test the endpoint with the curl command above. |
