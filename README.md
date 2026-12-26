# One More Request

## Current browser check

Verify transfer replays one real Nym session on BSC testnet. A simulated transfer changed the viewer’s file requests from 2 to 0 to 2. Before and after, ipify observed the same listed exit. Remove an echo to see the check pause. The Node run took 71.538 seconds. Raw IPs were discarded. No token moved. The RPC and image host did not supply independent logs.

## Judge walkthrough · 26 December 2026

**Verify transfer** checks one recorded Nym tunnel around a simulated Beacon transfer. At BSC testnet block 150697451, the old viewer skipped both files and the new one loaded both. A separate service observed the same listed exit address on either side of the file reads. No NFT moved on chain. We still lack the file host and RPC logs.

[Open the interactive check](https://one-more-request-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](media/capture.json)

[Interactive demo](https://one-more-request-kyuminkim.vercel.app/) · [English pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Sponsor integration](https://github.com/openai-lover/one-more-request/blob/b2b1d2ab3a433b76ffd3b8ababcdfa14df50125e/src/transport/live.ts) · [Release checks](deployments/release.json)

[Open the demo](https://one-more-request-kyuminkim.vercel.app/) · [Routing report](ROUTING_REPORT.md) · [Protected transport](src/transport/live.ts)

1. Run the comparison. Find the operator that can see both clues.
2. Watch the old owner lose access in a separate local transfer test.
3. Remove a record, inspect evidence and try an optional live testnet read.

The comparison uses three copies of the bundled PNG. Joint visibility is a design inference. Live requests, local contract execution, and synthetic failures are separate experiments. No public wallet connection or financial action is offered.

The [local browser bypass check](evidence/csp/README.md) observed three enforced blocks and six successful controls. Verify the saved record with `node evidence/csp/check.mjs`. No tunnel or public endpoint was involved in this control.

## A recorded session with two echoes

Choose **Verify transfer**, then **Remove second echo**. The picture still verifies locally but the pair cannot be confirmed. Restore the observation to compare both times. The [saved Node measurement](evidence/public/session-audit.json) took 71.538 seconds in total. It is a single session, separate from the earlier 30-pair comparison. The browser checks the recorded order, freshness flags, BSC response and file bytes. It cannot reproduce an address comparison from redacted data.

**Try Nym live** is optional. Starting a protected read contacts the Nym topology service and a gateway. The browser uses mixFetch for BSC testnet requests and two pairs of public file reads. Only the extra unchecked option adds two tunneled IPv4 ipify echoes and two topology reads for comparison. The validator can see the connection and the echo service may retain logs. This feature has no direct IP fallback. Keep it off to exclude the echo host. A missing, stale or mismatched observation remains inconclusive.

Run `node --test tests/session.test.mjs` offline. The [routing report](ROUTING_REPORT.md#two-echoes-in-the-same-tunnel) gives the consent boundary and reproduction command. This check offers evidence about the echo host only. It cannot independently prove that the other destinations saw the same address.

## A second Nym read

In a [fresh Node SDK run](evidence/public/node-tunnel.json), mixFetch read BSC testnet block 150518540 before and after fetching the pinned JSON and PNG. Both block hashes matched the earlier [Chrome compatibility read](evidence/public/compatibility.json) and [two public RPCs](evidence/public/read-check.json). Both file digests matched the direct controls. After disconnect, the first request to a different host in this process failed with a closed transport. **Release stays on hold.** The local observers cannot independently establish the exit or what the destination received.

After installing dependencies, run `node scripts/read-evidence.mjs` offline to rebuild both lab bundles in memory, check the recorded Node and browser runs and recalculate the 180 timing rows. The [routing report](ROUTING_REPORT.md#checking-the-recorded-nym-reads) describes how to repeat either opt-in network check. These experiments are separate from the public replay.

## Run and verify

Use Node 24.12+ and npm ci, npm run lint, npm test, npm run verify:case, npm run build, then npm run preview. Chrome must be installed for the optional probes. The verifier checks the local transfer, byte integrity and policy, including unsupported networks and damaged evidence. It cannot authenticate remote observations.

- npm run probe repeats a browser SDK compatibility check, including a public test image.
- npm run measure issues real requests to the BSC testnet and pinned GitHub files in separate browser contexts. It overwrites the lab timing evidence. Use only on a consenting test device.
- node scripts/exit.mjs performs synthetic comparison checks. The optional scripts/echo.mjs requires explicit consent for both source addresses to reach a third-party echo host.
- In contracts, run npm ci and npm test for the independent loopback experiment. No token of value is involved.

Built by KYUMIN KIM with Codex. SDK versions are locked. Manrope and Newsreader are self-hosted with their licenses. See [image provenance](art/ORIGIN.md). No anonymity guarantee or approval to ship a production wallet.

## Reproducibility

[Browser measurements](evidence/browser/README.md) · [Video and captions](media/README.md) · [Review decisions](review/decisions.md) · [Submission evidence](submission/requirements.md)

The signed-out checks in the release record cover a browser demonstration and playback. They cannot establish live settlement, sponsor approval or acceptance by the event. To reproduce the web release, check out the source commit recorded there, install with npm ci, run npm run build and copy media/pitch.mp4, media/captions.en.srt and media/thumbnail.png into dist. Serve dist over HTTPS with the repository's headers when provided. Keep the prior build for rollback.
