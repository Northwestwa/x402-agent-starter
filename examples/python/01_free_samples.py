#!/usr/bin/env python3
"""Call free sample routes on https://api.northwestwa.com and print key fields.

Samples are fixed example responses (marked "sample": true, "charged": false). Nothing is paid.
Standard library only (Python 3.9+):  python3 01_free_samples.py
"""
import json
import sys
import urllib.request

BASE = "https://api.northwestwa.com"
UA = "x402-agent-starter/1.0 (+python urllib)"


def get_json(path):
    req = urllib.request.Request(BASE + path, headers={"accept": "application/json", "user-agent": UA})
    with urllib.request.urlopen(req, timeout=20) as res:
        if res.status != 200:
            raise RuntimeError(f"GET {path} -> HTTP {res.status}")
        return json.load(res)


def main():
    solar = get_json("/v1/ca-solar-yield/sample")
    o = solar.get("selected_orientation") or {}
    m = solar.get("match") or {}
    print("GET /v1/ca-solar-yield/sample")
    print(f"  sample={solar.get('sample')} charged={solar.get('charged')}")
    print(f"  municipality: {m.get('municipality')}, {m.get('province')}")
    print(f"  orientation: {o.get('orientation')} ({o.get('label')})")
    print(f"  annual: {o.get('annual_kwh_per_kwp')} kWh/kWp for {solar.get('kwp')} kWp -> {o.get('annual_kwh')} kWh")

    energy = get_json("/v1/ca-energy-projects/sample")
    print("\nGET /v1/ca-energy-projects/sample")
    print(f"  sample={energy.get('sample')} charged={energy.get('charged')}")
    print(f"  query: {json.dumps(energy.get('query'))}")
    print(f"  total_matches: {energy.get('total_matches')}, returned: {energy.get('returned')}")
    for p in energy.get("projects") or []:
        print(
            f"  - {p.get('project_name')} | {p.get('province')} | {p.get('status_2025')} | "
            f"{p.get('cleantech_type') or p.get('sector')} | {p.get('capital_cost_musd_2025')} M CAD (2025)"
        )

    drift = get_json("/v1/x402-manifest-drift/sample")
    print("\nGET /v1/x402-manifest-drift/sample")
    print(f"  sample={drift.get('sample')} charged={drift.get('charged')}")
    print(f"  origin: {drift.get('origin')}")
    print(
        f"  declared: {drift.get('declared_resource_count')}, probed: {drift.get('probed_count')}, "
        f"drift_status: {drift.get('drift_status')}"
    )
    print(f"  summary: {json.dumps(drift.get('summary'))}")
    for f in drift.get("findings") or []:
        print(
            f"  - [{f.get('severity')}] {f.get('code')} {f.get('resource')}: "
            f"expected {json.dumps(f.get('expected'))}, got {json.dumps(f.get('actual'))}"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
