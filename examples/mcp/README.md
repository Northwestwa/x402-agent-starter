# MCP client setup

The NorthWest Wa MCP server is at `https://api.northwestwa.com/mcp` (Streamable HTTP).
`initialize` and `tools/list` are free. Paid tools quote their price with x402 on Base mainnet
(USDC, `eip155:8453`) when called without payment.

## Cursor

Copy [`cursor-mcp.json`](cursor-mcp.json) to `.cursor/mcp.json` in your project (or merge the
`northwestwa-x402` entry into your existing `mcpServers`), then reload Cursor.

## Claude Desktop

Copy [`claude-desktop-config.json`](claude-desktop-config.json) into your Claude Desktop config file
(`claude_desktop_config.json`), then restart Claude Desktop. It uses the `mcp-remote` bridge, which
needs Node.js installed.

## Claude Code

```bash
claude mcp add --transport http northwestwa-x402 https://api.northwestwa.com/mcp
```

## Verify (no install needed, Node 18+)

```bash
node verify-mcp.mjs
```

Expected output starts with the server name and `Tools: 36`, followed by the tool names.
The script only calls `initialize` and `tools/list`; it never calls a tool, so nothing is paid.
