# One More Request

## Judge walkthrough · 26 December 2026

Verify transfer replays one real Nym session on BSC testnet. A simulated transfer changed the viewer’s file requests from 2 to 0 to 2. Before and after, ipify observed the same listed exit. Remove an echo to see the check pause. The Node run took 71.538 seconds. Raw IPs were discarded. No token moved. The RPC and image host did not supply independent logs.

[Open the interactive check](https://one-more-request-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](../media/capture.json)

## Previous submission record

## HackQuest entry fields

BNB Privacy Hackathon · SUBMITTED · 2026-12-25 UTC

Project — One More Request

Prize track — Nym

Codebase URL — https://github.com/openai-lover/one-more-request

App website URL — https://one-more-request-kyuminkim.vercel.app/

URL of your X post introducing the product — https://x.com/AlphaGgang/status/2136669248785375462

Video pitch URL — https://one-more-request-kyuminkim.vercel.app/pitch.mp4

Custom Track — Nym

The [HackQuest project](https://www.hackquest.io/ko/projects/One-More-Request) received a submission success message for Nym. The BNB Privacy Hackathon dashboard listed this entry. The saved four URLs and both track selections matched on reopening. Judging eligibility and prize results are separate.

The Node SDK tunnel replayed BSC 97 block 150518540 and both files. The block hash matched the saved browser observation and two direct RPCs. A new request was rejected after disconnect. [Limits and timings](../ROUTING_REPORT.md).

## Supporting project description

Nym · KYUMIN KIM · Solo

**Same picture. Who sees both?**

A collectible can make a second network request when a wallet displays the art. An ordinary image proxy sees both the visitor and the requested path. One More Request helps a wallet engineer see how those observations change with Nym and decide whether a release should proceed.

## What to try

1. Select **Run the comparison**. Three copies of the same image share a digest. The highlighted rows show where the design gives one observer both clues.
2. Watch a local ERC-721 transfer change which files the old owner loads. Remove an observation to hold the release. Simulate an attempted direct request to block it.
3. Open **Inspect evidence** for recorded timings. **Try Nym live** starts an optional BSC testnet check after consent. It checks a finalized header, retrieves metadata and a PNG, and checks the block again. It may take over a minute or stop without a result. No wallet is needed.

## Evidence

We used the Nym browser SDK and compared 30 paired batches. The three sequential reads had a warm median of 103 ms directly and 4,117.5 ms via Nym. A separate observation compared both routes through one echo service. Its second run matched a listed exit. We retained no raw addresses. This does not identify the exit for other requests.

The [routing report](https://github.com/openai-lover/one-more-request/blob/main/ROUTING_REPORT.md) covers the paths, risks and reproducible measurements. Use Node 24.12 or newer, install with `npm ci`, then run `npm test` and `npm run verify:case`. The optional `npm run measure` sends real network requests and replaces the local timing sample. Run only with consent.

## Limits and credits

The public view is an illustration. The ownership change ran on a private local EVM. There is no integrated public BSC token transfer or independent observation of every destination. Wallet addresses, timing and collusion can still identify activity. The release remains on hold. KYUMIN KIM developed the concept and used OpenAI Codex for implementation, media and verification. The test print is AI-generated. Dependency and font notices apply. No additional open-source grant is asserted.

## Review links

[Website](https://one-more-request-kyuminkim.vercel.app/) · [Pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Source](https://github.com/openai-lover/one-more-request) · [Verification](https://github.com/openai-lover/one-more-request/blob/main/submission/requirements.md)

OpenAI tools assisted with implementation and media.
