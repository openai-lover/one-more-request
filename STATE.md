# SUBMITTED · One More Request

## Judge walkthrough · 26 December 2026

Verify transfer replays one real Nym session on BSC testnet. A simulated transfer changed the viewer’s file requests from 2 to 0 to 2. Before and after, ipify observed the same listed exit. Remove an echo to see the check pause. The Node run took 71.538 seconds. Raw IPs were discarded. No token moved. The RPC and image host did not supply independent logs.

[Open the interactive check](https://one-more-request-kyuminkim.vercel.app/) · [Watch the new pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Verification capture](media/capture.json)

## Previous submission record

2026-12-25 UTC · Nym · KYUMIN KIM

[Website](https://one-more-request-kyuminkim.vercel.app/) · [Pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [X post](https://x.com/AlphaGgang/status/2136669248785375462) · [Event](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)

The [HackQuest project](https://www.hackquest.io/ko/projects/One-More-Request) received a submission success message for Nym. The BNB Privacy Hackathon dashboard listed this entry. The saved four URLs and both track selections matched on reopening. Judging eligibility and prize results are separate.

The Node SDK tunnel replayed BSC 97 block 150518540 and both files. The block hash matched the saved browser observation and two direct RPCs. A new request was rejected after disconnect. [Limits and timings](../ROUTING_REPORT.md).

See [form fields](submission/form.en.md), [actual links](submission/links.json), [event requirements](submission/requirements.md) and [published app checks](deployments/release.json). No public chain write or real payment. The announced deadline is 2027-01-15 23:59 UTC.

## Earlier development notes


The comparison, real Nym test reads, separate echo observation and local ownership experiment are documented in [the report](ROUTING_REPORT.md). The release lacks an independently collected, matched BSC 97 transfer in the same build. Reproduce offline with `npm run verify:case`. Recheck the authorization and test account before any on-chain action. Do not merge the separate observations.
