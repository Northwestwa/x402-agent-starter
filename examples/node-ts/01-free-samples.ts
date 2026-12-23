// Calls free sample routes on https://api.northwestwa.com and prints key fields.
// Samples are fixed example responses (marked "sample": true, "charged": false). Nothing is paid.
// Uses native fetch: no dependencies. Run with Node 22.18+ / 23.6+ (TypeScript type stripping on by default):
//   node 01-free-samples.ts

const BASE = "https://api.northwestwa.com";

async function getJson(path: string): Promise<Record<string, any>> {
  const res = await fetch(BASE + path, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`GET ${path} -> HTTP ${res.status}`);
  return (await res.json()) as Record<string, any>;
}

const solar = await getJson("/v1/ca-solar-yield/sample");
const o = solar.selected_orientation ?? {};
console.log("GET /v1/ca-solar-yield/sample");
console.log(`  sample=${solar.sample} charged=${solar.charged}`);
console.log(`  municipality: ${solar.match?.municipality}, ${solar.match?.province}`);
console.log(`  orientation: ${o.orientation} (${o.label})`);
console.log(`  annual: ${o.annual_kwh_per_kwp} kWh/kWp for ${solar.kwp} kWp -> ${o.annual_kwh} kWh`);

const energy = await getJson("/v1/ca-energy-projects/sample");
console.log("\nGET /v1/ca-energy-projects/sample");
console.log(`  sample=${energy.sample} charged=${energy.charged}`);
console.log(`  query: ${JSON.stringify(energy.query)}`);
console.log(`  total_matches: ${energy.total_matches}, returned: ${energy.returned}`);
for (const p of energy.projects ?? []) {
  console.log(`  - ${p.project_name} | ${p.province} | ${p.status_2025} | ${p.cleantech_type ?? p.sector} | ${p.capital_cost_musd_2025} M CAD (2025)`);
}

const drift = await getJson("/v1/x402-manifest-drift/sample");
console.log("\nGET /v1/x402-manifest-drift/sample");
console.log(`  sample=${drift.sample} charged=${drift.charged}`);
console.log(`  origin: ${drift.origin}`);
console.log(`  declared: ${drift.declared_resource_count}, probed: ${drift.probed_count}, drift_status: ${drift.drift_status}`);
console.log(`  summary: ${JSON.stringify(drift.summary)}`);
for (const f of drift.findings ?? []) {
  console.log(`  - [${f.severity}] ${f.code} ${f.resource}: expected ${JSON.stringify(f.expected)}, got ${JSON.stringify(f.actual)}`);
}
