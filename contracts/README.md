# Local ownership experiment

Use Node 22.12+ and npm. From the repository root run

```sh
cd contracts
npm ci
npm test
```

This recompiles the OpenZeppelin ERC-721, starts a disposable Anvil node bound to loopback on chain 31337 and writes a fresh `local.json`. The only network connections during the test are the local RPC and a loopback mirror of the two public assets. No wallet setup is needed. Block hashes and timings vary. Never use Anvil development identities to hold assets.

Three synthetic accounts receive tokens 101–103. The first two URIs deliberately use reserved invalid hosts. Only 103 is tested. Its metadata URI pins a public source revision, and the contract stores the SHA-256 of the supplied probe bytes. The test checks the expected URI and reads a local mirror of those exact assets. A separate HTTP listener counts hits, without recording IPs.

| Viewer and block | Metadata GETs | Image GETs |
| --- | ---: | ---: |
| Original owner before transfer | 1 | 1 |
| Original owner after transfer | 0 | 0 |
| New owner at the same later block | 1 | 1 |

The test checks receipt success, contract address, decoded Transfer, token and owners. Calls use explicit heights and compare block hashes before and after each inspection. The prior byte buffer is cleared before checking access. These blocks have no BSC finality. This run measures the local ownership gate. It provides no evidence for Nym routing, a browser cache, a remote origin, an approved BSC test token or a public deployment.

Dependencies retain their upstream licenses. See the pinned npm lockfile for OpenZeppelin Contracts, solc, Anvil and viem.
