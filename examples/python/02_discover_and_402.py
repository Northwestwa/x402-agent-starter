#!/usr/bin/env python3
"""Discover the NorthWest Wa x402 API and inspect HTTP 402 payment challenges, without paying.

Reads /.well-known/x402, /openapi.json and /llms.txt, then sends UNPAID requests to paid mainnet
routes and decodes the x402 v2 PAYMENT-REQUIRED header (price, network, payTo).
No wallet and no payment header are used.

Standard library only (Python 3.9+):  python3 02_discover_and_402.py

Note: when a route fetches a target URL (for example /mainnet/v1/x402-manifest-drift?origin=...),
always pass an external seller origin. Do not point api.northwestwa.com at itself.
"""
import base64
import json
import sys
import urllib.error
import urllib.request

BASE = "https://api.northwestwa.com"
UA = "x402-agent-starter/1.0 (+python urllib)"
USDC_DECIMALS = 6  # USDC uses 6 decimals on Base


def fetch(path):
    """Return (status, headers, body_bytes); HTTP error statuses are returned, not raised."""
    req = urllib.request.Request(BASE + path, headers={"accept": "*/*", "user-agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            return res.status, res.headers, res.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()


def usdc(amount):
    """Format an integer atomic USDC amount as a 4-decimal USDC price string."""
    s = str(amount)
    if not s.isdigit():
        return f"(non-integer amount: {s})"
    n = int(s)
    unit = 10 ** USDC_DECIMALS
    return f"{n // unit}.{(n % unit) // 100:04d} USDC"


def main():
    status, _, body = fetch("/.well-known/x402")
    wk = json.loads(body)
    details = wk.get("resource_details") or []
    print(
        f"GET /.well-known/x402 -> HTTP {status}, x402Version {wk.get('x402Version')}, "
        f"{len(wk.get('resources') or [])} resources, {len(details)} resource_details"
    )
    for d in details:
        route = str(d.get("url", "")).replace(BASE, "")
        print(f"  {str(d.get('method')):<4} {route}  {d.get('price_display', '')}")

    status, _, body = fetch("/openapi.json")
    spec = json.loads(body)
    info = spec.get("info") or {}
    print(
        f"\nGET /openapi.json -> HTTP {status}, \"{info.get('title')}\" v{info.get('version')}, "
        f"{len(spec.get('paths') or {})} paths"
    )

    status, _, body = fetch("/llms.txt")
    lines = body.decode("utf-8").splitlines()
    print(f"GET /llms.txt -> HTTP {status}, {len(lines)} lines; first line: {lines[0] if lines else ''}")

    paid = [
        "/mainnet/v1/x402-manifest-drift?origin=https://example.com",
        "/mainnet/v1/ca-solar-yield?municipality=Edmonton&province=AB",
    ]
    for path in paid:
        status, headers, body = fetch(path)
        print(f"\nGET {path} -> HTTP {status}")
        if status != 402:
            print("  (expected 402)")
            continue
        header = headers.get("payment-required")
        if header:
            pr = json.loads(base64.b64decode(header))
            source = "PAYMENT-REQUIRED header"
        else:
            try:
                pr = json.loads(body)
            except ValueError:
                pr = {}
            source = "JSON body"
        print(f"  challenge from: {source}; x402Version: {pr.get('x402Version')}")
        for a in pr.get("accepts") or []:
            print(
                f"  - scheme={a.get('scheme')} network={a.get('network')} amount={a.get('amount')} "
                f"({usdc(a.get('amount'))}) asset={a.get('asset')} payTo={a.get('payTo')}"
            )
    return 0


if __name__ == "__main__":
    sys.exit(main())
