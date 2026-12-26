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
| Echo | api.ipify.org, separate opt-in | The earlier lab compared a direct and a tunneled response. The new viewer only attempts two tunneled echoes if the checkbox is selected. The app retains no raw addresses. Third-party log retention is outside our control. |
| Comparative lab and first compatibility test | Direct controls scoped to a lab page and fresh profile. httpbin.org is only a preliminary mixFetch target. | No credentials or wallet input. No general-purpose relay. |
| Evidence and external references | Local summaries, optional user-initiated outbound navigation to GitHub | A link click leaves the site. No individual card query. |

## Evidence and residual risk

These observer roles follow the [Nym browser model](https://nym.com/docs/developers/browser-routing) and [routing guidance](https://nym.com/docs/developers/routing-report). An ordinary terminating reverse proxy still receives the visitor IP and path together. Independent [OHTTP relays](https://www.rfc-editor.org/rfc/rfc9458.html) can split observation too. The motivation for Nym is to carry ordinary HTTPS and RPC over one transport. Timing, fingerprints, public addresses and collusion can defeat separation.

The live path has an explicit allowlist, a single setup promise, a one-shot tunnel and no automatic direct retry. WASM and the blob worker need CSP allowances. Same-origin resources, allowed gateway sockets, topology and the hosting provider remain trust boundaries. A timeout does not prove cancellation. The live check is a read-only compatibility test. It does not establish that no other request escaped. There is no per-host signed collector, instrumented reverse proxy, complete worker trace, matched testnet transfer or post-shutdown fresh-card proof. An intentional direct attempt fails the policy even when blocked. Missing evidence prevents release. The 125-case matrix is synthetic.

A separate [local ERC-721 experiment](contracts/README.md) executed token 103 on Anvil 31337. The old viewer requested both files before transfer and neither afterward. A new-owner control requested both. Those are loopback counts. They are independent of BSC 97 and Nym. The displayed full-size image digest and smaller network payload digest are distinct.

## Browser bypass control

The [local production build test](evidence/csp/README.md) targeted a second loopback origin with fetch, XMLHttpRequest and an image element. Chrome 159 enforced the same CSP string recorded for both deployed viewports. Two connect-src violations and one img-src violation were recorded. The collector received zero of the three deliberately induced direct loads. A separate positive control document reached the same collector on all six attempts surrounding the test. The app's own same-origin metadata read also succeeded.

This [record](evidence/csp/result.json) tests browser enforcement on local production assets. The UI rule test is synthetic. The local browser did not initiate an SDK tunnel or contact a public data host. A blocked attempt in a normal user session would still fail the release policy. The test gives no assurance about paths outside this check. Run `node evidence/csp/check.mjs` to check the saved evidence offline.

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

## Checking the recorded Nym reads

On 25 December 2026 at 11:25 UTC, a separate Node client asked [BNB Chain's dataseed](https://bsc-testnet-dataseed.bnbchain.org/) and [PublicNode](https://bsc-testnet-rpc.publicnode.com/) for chain 97, a finalized height and three historical blocks. Both providers reported a finalized tip beyond all three. They returned identical block numbers, hashes and timestamps. The direct comparison also matched 123 bytes of metadata and 17,377 PNG bytes from the [pinned public files](https://github.com/openai-lover/one-more-request/tree/8b50823944ab1930414e3c7186984c71f8ede65f/public) against local SHA-256 values. It took 742 ms excluding the offline rebuild. This is separate from the browser measurements.

| Evidence | What was retained | What could be checked |
| --- | --- | --- |
| [Original Nym compatibility read](evidence/public/compatibility.json) | Height 150518540 and block hash | Both providers reproduced the [original hash](https://testnet.bscscan.com/block/150518540). |
| [First deployed read](evidence/public/deployed.json) | Height 150521052 | Both providers agree now. No original hash was saved. |
| [Incomplete deployed read](evidence/public/deployed-recheck.json) | No image or height | It remains inconclusive. |
| [Final deployed read](evidence/public/deployed-final.json) | Height 150521791 | Both providers agree now. No original hash was saved. |

A [local verification](scripts/read-evidence.mjs) rebuilds the benchmark and shutdown JavaScript bundles in memory. Their digests matched the original measurements. It checks the SDK entry, version lock, lifecycle client, response header configuration, PNG validator and the shutdown controls. It validates all 180 warm observations in alternating order and recomputes the median and p95 for eight timing groups. The [saved comparison](evidence/public/read-check.json) contains the input hashes. These detect changes relative to that record. The record is unsigned and cannot attest to the original network path.

Run `node scripts/read-evidence.mjs` offline after installing dependencies. The optional `--online` flag directly contacts the two public testnet RPCs and raw.githubusercontent.com from a separate Node process. Those hosts can see the caller's connection. It submits no wallet data and performs no echo lookup. It does not use the deployed app, run automatically on a tunnel failure or contribute to the benchmark. Compare fresh output with the saved record without overwriting that record. Changing lab evidence through a new measurement intentionally invalidates the old comparison.

## A fresh Nym tunnel in Node

A [separate run](evidence/public/node-tunnel.json) on 25 December 2026 at 11:26:50 UTC used Node 25.9.0, @nymproject/mix-fetch 3.1.2 and mix-tunnel 0.3.7. The tunnel used TLS and the SDK's default traffic protections. The Node runtime keeps its temporary tunnel identity in memory. It uses a different execution environment from the browser worker. The process read a fixed historical block, with the comparison file's digest recorded alongside the result.

| Operation in sequence | Elapsed | Observation |
| --- | ---: | --- |
| Open tunnel | 11,657 ms | Ready |
| Check BSC chain | 24,846 ms | Chain 97 |
| Read historical header | 855 ms | Block 150518540, matching the original Chrome hash and both direct providers |
| Consume metadata | 6,838 ms | 123 bytes, SHA-256 matched |
| Validate PNG | 1,317 ms | 17,377 bytes, SHA-256 matched |
| Read same header | 1,694 ms | Same hash |
| Disconnect | 3 ms | SDK reported shutdown |
| First call to a different RPC host in this process | 1 ms | Closed transport, no response |

Total wall time was 52,227 ms including a five-second observation window. All active reads used mixFetch. The public testnet dataseed served the chain and header checks. The fixture host was raw.githubusercontent.com. The attempted request after shutdown targeted bsc-testnet-rpc.publicnode.com. The earlier direct comparison ran in a separate process.

The [observer](scripts/nym-node.mjs) wraps outer fetch before loading the SDK. Only validator.nymtech.net is allowed for bootstrap. Two local sentinel attempts were blocked before network use. We counted seven validator requests and two secure WebSocket constructions. No blocked direct data fetch, matching Undici HTTP creation event or post-disconnect WebSocket construction was observed. An in-process monitor can miss other networking paths. Socket construction alone does not demonstrate successful connection. There is no origin collector, independent exit match, new browser run, IP echo, transfer or wallet action in this check.

Run `node scripts/nym-node.mjs --live` from the installed project root to open another tunnel on a consenting test device. It sends only fixed test reads. The validator and entry gateway can observe a connection. The isolated process sets a 105-second deadline, masks console messages and exits after writing one aggregate record. A timeout is inconclusive and does not prove cancellation. Keep any fresh output separate from the original evidence.

The [offline record check](scripts/node-record.mjs) requires the original comparison bytes, valid sequence, both historical hash matches, both file matches, shutdown, the expected rejection, two controls and the observation window. A visible direct data request takes precedence over incomplete evidence. The overall release decision remains HOLD.

## A gated Nym session · 26 December 2026 UTC

At BSC 97 finalized block 150669419, the [Node SDK run](evidence/public/ownership-nym.json) opened a Nym tunnel, checked the chain and header, and submitted [constructor bytecode](contracts/Session.sol) with eth_call at that exact block. Beacon #103 changed owners within this disposable EVM call. The code checks tokenURI and imageDigest before and after the transfer. No contract or transfer was persisted. Both block reads agreed. The application counted two file requests, then zero for the former owner, then two for the new one. Both PNGs passed SHA-256 checks. A separate [direct control](evidence/public/ownership-direct.json) at its own block also recorded 2 → 0 → 2. The Nym run took 47.112 seconds including setup. The control took 1.219 seconds. Each is one observation. Neither belongs in the warm benchmark.

The optional live button runs this same session at a fresh block with mixFetch. The old single-image public button tests above describe the earlier revision. The signed-in user is never requested. Verify transfer rechecks the saved result with same-origin local files. Both paths restrict the metadata location to the fixed GitHub asset in the coverage table. The browser cannot infer that the origin received a request or that a viewer has exclusive access to a public file. An independent destination record, matched exit, and a persistent two-height testnet transfer are still pending. Release remains on hold.

Rebuild and compare the request bytes using `node scripts/compile-session.mjs`. Run `npm test` for modified-field checks. To make fresh public test reads with a consenting operator, run `node scripts/ownership.mjs --nym` or, on a separate isolated control, `node scripts/ownership.mjs --direct`. The direct control exposes the control device to RPC and GitHub. The Nym operator and gateway can observe bootstrap. The probes never use a wallet.

## Two echoes in the same tunnel

On 26 December 2026 the [Node experiment](scripts/session-audit.mjs) used the same [transport](src/transport/live.ts) as the live viewer. A preliminary attempt stopped during tunnel setup, before any echo. The [completed run](evidence/public/session-audit.json) used one TLS-protected Nym session and the public BSC testnet dataseed. It checked chain 97, a finalized header, the temporary transfer in one eth_call, and the header hash again after fetching the files. Both file pairs passed the digest checks. No transaction was sent.

| Observation | UTC | Result |
| --- | --- | --- |
| First ipify response, plain IPv4 | 08:47:52.948 | Listed exit address. Snapshot age 280.932 s. |
| File reads between observations | Same SDK session | Two for the original viewer, zero for the former owner, two for the new owner. |
| Second ipify response, JSON | 08:48:10.746 | Same listed address. Snapshot age 298.730 s. |

Both topology fetches returned the same Nym snapshot with 623 entries, epoch 39, refreshed at 08:43:12.016 UTC. The second comparison was close to our five-minute limit. The comparator requires complete pagination, a matching IPv4 entry with exit_ipr enabled, and a snapshot aged −15 to 300 seconds at each observation. The 15-second future tolerance covers clock skew. Different exits or an unavailable record leave the paired claim unconfirmed. The two times do not represent independent topology sources.

The outer fetch guard allowed only the validator. Its counter observed nine calls. No blocked direct fetch or direct Undici HTTP event to the three data hosts was seen. This monitor cannot observe every transport. It also cannot identify the exit used for a particular BSC or GitHub request. The comparison relies solely on the addresses returned by ipify. We saved the comparison flags, times, aggregate topology counts and public synthetic contract output. No raw address, address digest or stable proxy identifier was saved. The summary is unsigned. The service operators may keep logs.

The [local audit](src/transport/audit.ts) checks the redacted timeline and replays file reads against bundled samples. It cannot independently verify historical source addresses. The [control tests](tests/session.test.mjs) reject a missing or stale echo, a different exit, a reversed timeline, bypass observations and altered ownership evidence.

To repeat with the device operator’s consent, run `node scripts/session-audit.mjs --consent-ipify-tunnel-only`. The command sends both echo requests via Nym, never a direct comparison. It prints an aggregate record without replacing the sample. The browser’s optional checkbox is off by default. Its topology requests are direct to the same validator already used at startup. Browser permissions or network conditions may prevent a result. The live browser echo option was not measured in this Node run. The timeout bounds local observation and does not prove network cancellation. Release stays on hold pending matched RPC and image-host records and a persistent transfer.
