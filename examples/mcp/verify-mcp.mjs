#!/usr/bin/env node
// Zero-dependency check that the NorthWest Wa MCP server is reachable over Streamable HTTP.
// Sends MCP "initialize" and "tools/list" (both free) and prints the live tool count and names.
// Never calls tools/call, so nothing is paid.
//
// Usage: node verify-mcp.mjs [mcp-url]

const MCP_URL = process.argv[2] || "https://api.northwestwa.com/mcp";

async function rpc(method, params, id) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status}: ${text.slice(0, 200)}`);
  // Streamable HTTP servers may answer as JSON or as a single SSE "data:" event.
  const payload = text.trimStart().startsWith("{")
    ? text
    : text.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
  const msg = JSON.parse(payload);
  if (msg.error) throw new Error(`${method}: ${JSON.stringify(msg.error)}`);
  return msg.result;
}

try {
  const init = await rpc(
    "initialize",
    { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "verify-mcp", version: "1.0.0" } },
    1,
  );
  const info = init.serverInfo || {};
  console.log(`MCP server: ${info.title || info.name} (version ${info.version}, protocol ${init.protocolVersion})`);

  const list = await rpc("tools/list", {}, 2);
  const tools = list.tools || [];
  console.log(`Tools: ${tools.length}`);
  for (const t of tools) console.log(`  - ${t.name}`);
  process.exit(tools.length > 0 ? 0 : 1);
} catch (err) {
  console.error("MCP check failed:", err.message);
  process.exit(1);
}
