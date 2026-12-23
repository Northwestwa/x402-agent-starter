# Python examples

Both scripts use only the Python standard library (Python 3.9+). No `pip install` is needed.

```bash
cd examples/python
python3 01_free_samples.py
python3 02_discover_and_402.py
```

| Script | What it does | Pays? |
| --- | --- | --- |
| `01_free_samples.py` | Calls the free `/v1/ca-solar-yield/sample`, `/v1/ca-energy-projects/sample` and `/v1/x402-manifest-drift/sample` routes and prints key fields. | No |
| `02_discover_and_402.py` | Reads `/.well-known/x402`, `/openapi.json` and `/llms.txt`, then sends unpaid requests to `/mainnet/v1/x402-manifest-drift?origin=https://example.com` and `/mainnet/v1/ca-solar-yield?municipality=Edmonton&province=AB`, and decodes each HTTP 402 challenge (amount, 4-decimal USDC price, network, `payTo`). | No |

To pay a 402 challenge from Python, see the x402 Python client in the
[x402 repository](https://github.com/coinbase/x402). Use a dedicated low-balance spending wallet and a
per-call cap.
