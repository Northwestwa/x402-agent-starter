# x402 Ecosystem Drift Report, December 2026

A point-in-time check of whether public x402 sellers' `/.well-known/x402` manifests match the live
HTTP `402` payment terms their declared resources return. Prepared by NorthWest Wa, an independent
business in Edmonton, Alberta.

This is a read-only consistency check of seller-published data at the time of the check. It is not a
security audit, a rating, or an endorsement of any seller. Results can change whenever a seller
updates its service.

## Snapshot

- **Checked:** December 22, 2026, 6:14:56 PM to about 6:15:12 PM MT (00:14:56 to 00:15:12 UTC, December 23).
- **Hosts:** 10 public external x402 seller origins.
- **Resources probed:** 111 declared same-origin resources (at most 15 per host).
- **In sync:** 62 of 111 probed resources matched on every compared field.
- **Host verdicts:** 2 hosts `in_sync`, 8 hosts `drift_detected`.
- **Price, payTo, network drift:** none observed. No probed resource quoted a price, payee or network
  that differed from its manifest, and no origin used more than one `payTo` per network.

## Methodology

- **Probe:** the `x402-manifest-drift` check (NorthWest Wa endpoint #15). For each origin it reads the
  seller's own `/.well-known/x402` manifest, lists the declared resources on that same origin, and sends
  one unpaid bare request to each of up to 15 of them (the declared method, or `GET` when no method is
  declared; the other method is tried only if the first returns `405`). It then compares the manifest
  with the live `402` quote.
- **Settings:** `max_resources=15` for every host.
- **Read-only and unpaid:** no payment header was sent, nothing was signed, and no payment was made.
- **SSRF-safe:** every request and redirect hop is checked so that private, loopback and reserved
  addresses are refused, and redirects off the audited origin are not followed.
- **Compared fields:** price, `payTo`, network/asset, whether the bare request returns `402`, and
  challenge schema details such as `resource.description` length and the format of `accepts[].amount`.
- **Client caveat:** the probe ran on Node.js `fetch`. Two resources on `Host A`
  (`/v1/scrape`, `/v1/scrape/residential`) could not be read by Node because their response headers exceed
  Node's default header size limit (`UND_ERR_HEADERS_OVERFLOW`, confirmed by re-running the request).
  The same URLs return HTTP `402` to `curl`, whose `payment-required` header is about 20.7 to 20.9 KB.
  These two are recorded as *unreachable* by this client, not as seller drift.
- **Selection:** seven hosts had been checked earlier on December 22, 2026 during endpoint testing;
  three more public hosts that publish a `/.well-known/x402` manifest were added for this snapshot
  (`Host H`, `Host I`, `Host J`). All ten were re-checked in the window above.
- **Scope limits:** hosts with more than 15 declared resources were checked on their first 15 manifest
  entries only. Bare requests cannot tell whether a resource behaves differently for a different method,
  body or headers.

## Results by host

| Host | Manifest HTTP | Declared resources | Probed | In sync | Verdict | Observed findings |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| `Host A` | 200 | 12 | 12 | 10 | `in_sync` | 2 unreachable from Node.js `fetch` (header overflow; both return `402` to `curl`) |
| `Host B` | 200 | 12 | 12 | 9 | `drift_detected` | 3 descriptions over 480 chars (485, 503, 508) |
| `Host C` | 200 | 194 | 15 | 14 | `drift_detected` | 1 description over 480 chars (563) |
| `Host D` | 200 | 21 | 15 | 9 | `drift_detected` | 6 descriptions over 480 chars (483 to 496) |
| `Host E` | 200 | 674 | 15 | 15 | `in_sync` | none |
| `Host F` | 200 | 75 | 15 | 4 | `drift_detected` | 11 bare requests not `402` (5 x `200`, 5 x `404`, 1 x `400`) |
| `Host G` | 200 | 107 | 15 | 0 | `drift_detected` | 15 challenge problems (`accepts[3].amount` not an integer string); 11 descriptions over 480 chars (485 to 498) |
| `Host H` | 200 | 3 | 3 | 1 | `drift_detected` | 2 bare requests not `402`: `POST /api` returned `400`, `GET /api/health` returned `200` |
| `Host I` | 200 | 2 | 2 | 0 | `drift_detected` | 2 bare `GET` requests returned `404` (`/search`, `/contents`) |
| `Host J` | 200 | 7 | 7 | 0 | `drift_detected` | 7 challenge problems (`accepts[2].amount` not an integer string) |
| **Total** | | **1,107** | **111** | **62** | **2 in sync / 8 drift** | |

All ten manifests returned HTTP 200 with valid JSON that listed resources.

## Patterns observed

### 1. `resource.description` longer than 480 characters (21 resources, 4 hosts)

Seen on `Host G` (11), `Host D` (6), `Host B` (3) and
`Host C` (1). The check flags descriptions over 480 characters because Coinbase CDP
verification has rejected descriptions longer than about 480 to 500 characters, which can keep a
resource out of Bazaar discovery.

**Suggestion:** keep `resource.description` at or below 420 characters where possible, and never above
480. Put longer usage notes in `llms.txt`, OpenAPI descriptions or documentation links.

### 2. Non-integer `accepts[].amount` on XRPL options (22 resources, 2 hosts)

On all 15 probed `Host G` resources and all 7 `Host J` resources, one entry in
`accepts[]` used a decimal amount: for example `"0.002"` on `Host G/api/pulse` and `"0.01"` on
`Host J/api/v1/diagnose`. In both cases that entry was the `xrpl:0` option paying an
issued RLUSD asset; the other options on the same responses used integer atomic strings. The x402 v2
`amount` field is defined as an integer string in the asset's smallest unit.

**Suggestion:** express every `accepts[].amount` as an integer string in the smallest unit of that
asset, including XRPL issued-asset options, or confirm with the XRPL scheme documentation which unit
and format clients expect.

### 3. Declared resources whose bare request does not return `402` (15 resources, 3 hosts)

- `Host F`: 11 of 15 probed resources returned `200` (5), `404` (5) or `400` (1) to a bare `GET`.
- `Host I`: both declared resources (`/search`, `/contents`) returned `404` to a bare `GET`.
- `Host H`: `POST /api` returned `400` and `GET /api/health` returned `200`. The seller's
  manifest describes `/api` as a multiplexer where some actions are free and payment depends on the
  request body, so a bare request without a body may not be expected to return `402`.

Scanners and registries that identify paid routes by a bare `402` response (for example x402scan-style
registration) may not detect routes that answer `200`, `400` or `404` to a bare request.

**Suggestion:** where a route is meant to be paid, return HTTP `402` with the payment challenge to a
bare request, and validate input after payment terms are established. Where a listed route is free or
only paid for some inputs, say so in the manifest entry so clients do not treat it as drift.

### 4. Large payment headers and client limits (1 host)

On `Host A`, two `402` responses carried a `payment-required` header of about 20.7 to 20.9 KB.
Node.js `fetch` rejected them with `UND_ERR_HEADERS_OVERFLOW`, while `curl` read them normally.

**Suggestion:** keep challenge headers compact (for example, move large schemas or examples into the
response body or a linked document) so clients with default header limits can read the quote.

## Reproduce

- Free example of the report format:
  `GET https://api.northwestwa.com/v1/x402-manifest-drift/sample`
- Live check of any external seller origin (0.1500 USDC per call, Base mainnet USDC):
  `GET https://api.northwestwa.com/mainnet/v1/x402-manifest-drift?origin=https://seller.example.com&max_resources=15`

Use an external seller origin as the `origin` value.

The raw JSON output for each host in this snapshot is kept separately from this repository.
