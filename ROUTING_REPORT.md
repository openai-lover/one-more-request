# Routing report

**Hold release.** The site offers an illustrative one-click comparison and a separate live, opt-in read. Never infer a fully audited wallet from this rehearsal.

## Recorded measurements

Chrome 159 on the same computer, 25 December 2026 UTC. Two new isolated contexts, sequential alternating route order, 30 warm pairs following a separate initial batch. Each batch sends a BSC testnet chain ID request, fetches the pinned JSON, then fetches and verifies a 17,377-byte PNG. The file is a smaller rendition of the local collectible. The initial Nym connection in this benchmark took 13,220 ms. A separate preliminary compatibility check took 31,032 ms for setup, 6,891 ms to fetch a third-party test PNG and 47,844 ms total including a chain check and finalized header read. Do not combine these samples.

| Read, ms | Direct median | Direct p95 | Nym median | Nym p95 | Successful per route |
|---|---:|---:|---:|---:|---:|
| Chain ID | 82 | 88 | 816 | 1,423 | 30/30 |
| Metadata | 8 | 10 | 740 | 2,002 | 30/30 |
| PNG | 9.5 | 11 | 2,519.5 | 4,310 | 30/30 |
| Serial batch | 103 | 107 | 4,117.5 | 7,636 | 30/30 |

[Raw rows](evidence/timing.csv) · [Pilot and lab bundle digest](evidence/public/lab.json) · [First compatibility probe](evidence/public/compatibility.json) · [Exit comparison](evidence/public/exit.json).

No stage failures among 180 warm reads. p95 uses rank 29 of 30 successful samples. Batch intervals are independently timed, excluding rendering, contract calls and tunnel setup. Public CDN caches and different paths affect the result. Direct reads specify no-store. The SDK has no equivalent cache control. No cover traffic or timing protections were disabled. The 45-second playback does not measure network speed.

## Boundary and coverage

| Destination | Transport and reason | What can be seen |
|---|---|---|
| Site shell, local fonts, print, SDK chunk and embedded measurements | Direct HTTPS to Vercel | Hosting sees a visit. No user card selection is sent. |
| Topology, exit list | HTTPS to validator.nymtech.net before routing | Bootstrap is observable. No selected path is included. |
| Gateway | TLS WebSocket chosen by the SDK | Entry can see client IP. Gateway selection and traffic timing are observable. |
| Testnet BSC RPC | mixFetch HTTPS POST to bsc-testnet-dataseed.bnbchain.org | Chain ID, finalized header and pinned height cross-check. The IPR sees a destination IP and port. |
| Metadata and test PNG | mixFetch HTTPS GET to raw.githubusercontent.com | GitHub sees a request path and egress IP. The protected page disallows direct fetch to either data host. |
| Echo | Isolated opt-in lab only, api.ipify.org | Separate source comparison, independent of batch and site measurements. No raw addresses retained by this tool. Third-party log retention is outside our control. |
| Comparative lab and first compatibility test | Direct controls scoped to a lab page and fresh profile. httpbin.org is only a preliminary mixFetch target. | No credentials or wallet input. No general-purpose relay. |
| Evidence and external references | Local summaries, optional user-initiated outbound navigation to GitHub | A link click leaves the site. No individual card query. |

## Evidence and residual risk

These observer roles follow the [Nym browser model](https://nym.com/docs/developers/browser-routing) and [routing guidance](https://nym.com/docs/developers/routing-report). An ordinary terminating reverse proxy still receives the visitor IP and path together. Independent [OHTTP relays](https://www.rfc-editor.org/rfc/rfc9458.html) can split observation too. The motivation for Nym is to carry ordinary HTTPS and RPC over one transport. Timing, fingerprints, public addresses and collusion can defeat separation.

The live path has an explicit allowlist, a single setup promise, a one-shot tunnel and no automatic direct retry. WASM and the blob worker need CSP allowances. Same-origin resources, allowed gateway sockets, topology and the hosting provider remain trust boundaries. A timeout does not prove cancellation. The live check is a read-only compatibility test. It does not establish that no other request escaped. There is no per-host signed collector, instrumented reverse proxy, complete worker trace, matched testnet transfer or post-shutdown fresh-card proof. An intentional direct attempt fails the policy even when blocked. Missing evidence prevents release. The 125-case matrix is synthetic.

A separate [local ERC-721 experiment](contracts/README.md) executed token 103 on Anvil 31337. The old viewer requested both files before transfer and neither afterward. A new-owner control requested both. Those are loopback counts. They are independent of BSC 97 and Nym. The displayed full-size image digest and smaller network payload digest are distinct.

## Independent exit observation

An explicitly authorized Chrome probe contacted api.ipify.org from separate contexts via direct fetch and mixFetch. The first pair differed but we could not parse the topology timestamp. We retained the inconclusive result. The second pair at 10:41:30 UTC also differed. The Nym response matched an exit_ipr candidate among 626 listed nodes, epoch 17. The topology snapshot was from 10:37:11 UTC, within the five-minute freshness rule. No original addresses or stable derivatives were recorded. Rerun only with the device operator's consent via node scripts/echo.mjs --consent-ipify-both. This is independent of the timed batches.

## Deployed live button

Each attempt used a clean Chrome context. These separate checks include setup and used the actual button. They are outside the warm sample. The total reported by the app ends after block revalidation and excludes the final display. The automation timer also includes page load and UI actions.

| UTC start on 25 Dec | Observation | Public read |
| --- | --- | --- |
| [10:41:41](evidence/public/deployed.json) | BSC 150521052, setup 31.3 s, total 50.0 s, PNG verified | Completed with one unclassified console error |
| [10:44:47](evidence/public/deployed-recheck.json) | Read incomplete after 38.959 s on the automation clock, no PNG | Inconclusive. A resource returned 404. Causality unknown. |
| [10:47:35](evidence/public/deployed-final.json) | BSC 150521791, setup 11.1 s, total 25.0 s, PNG verified | Completed without console errors |

These were three revisions of the same feature. Between the second and last checks we supplied a local favicon and made the last attempted stage visible if a read stops. Two of three attempts completed. This does not establish a failure rate or attribute any of these particular reads to the separate exit observation.

## New asset after shutdown

In a [separate browser lab](evidence/lifecycle/README.md) we consumed and validated the entire 123-byte metadata response. After explicit disconnection the SDK reported shutdown. The first request for the PNG in that fresh document failed with a closed transport in 0.8 ms. Both loopback controls were observed. During five seconds after the attempt no direct request or CSP violation was observed. [One recorded run](evidence/lifecycle/result.json) cannot rule out every worker or origin-side transmission. This test does not use the deployed bundle.
