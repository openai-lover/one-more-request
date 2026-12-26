# Account check · SUBMITTED

## Current browser check

Verify transfer replays one real Nym session on BSC testnet. A simulated transfer changed the viewer’s file requests from 2 to 0 to 2. Before and after, ipify observed the same listed exit. Remove an echo to see the check pause. The Node run took 71.538 seconds. Raw IPs were discarded. No token moved. The RPC and image host did not supply independent logs.

2026-12-25 UTC · [Website](https://one-more-request-kyuminkim.vercel.app/) · [Pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [X post](https://x.com/AlphaGgang/status/2136669248785375462) · [Event](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)

The [HackQuest project](https://www.hackquest.io/ko/projects/One-More-Request) received a submission success message for Nym. The BNB Privacy Hackathon dashboard listed this entry. The saved four URLs and both track selections matched on reopening. Judging eligibility and prize results are separate.

The Node SDK tunnel replayed BSC 97 block 150518540 and both files. The block hash matched the saved browser observation and two direct RPCs. A new request was rejected after disconnect. [Limits and timings](../ROUTING_REPORT.md).

[Form fields](form.en.md) · [Link record](links.json). The introductory post was verified in the publishing account. Anonymous access to X can vary. No live payment or public chain write.

## Earlier event and technical review

# Public event checks

Read on 2026-12-25 at 10:20 UTC. This record covers published rules only. Account status, dashboard notices, required form fields beyond public instructions and any actual receipts require separate confirmation.

[HackQuest event and partner briefs](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon) showed registration and submissions open. The [BNB Chain announcement](https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes) gives the submission window as December 15, 2026 at 12:00 UTC through January 15, 2027 at 23:59 UTC (January 16 at 08:59 KST). Internal target is 24 hours earlier. Judging closes January 22 at 23:59 UTC. HackQuest labels this last time as a reward announcement. BNB Chain places finalist presentations and results later, without a confirmed date or attendance policy. Keep all evidence accessible through those events and recheck the live form before submitting.

Four distinct URLs are required for the source, working website, introductory X post and pitch video. See links.json for actual availability. A draft, registration, gallery entry, or partner response alone does not prove final acceptance. Test each URL in a signed-out browser, including playback and the complete demo.

The [platform guide](https://www.hackquest.io/blog/Best-Practices-for-Successful-Web3-Hackathon-Project-Submissions) recommends public code, setup instructions, address and explorer links for deployments and a working demo. It generally allows genuinely independent projects and adapted previous work while ruling out lightly modified duplicates. The event pages do not confirm this account's entry limit, team-size limits, eligibility for a solo applicant resident in South Korea, a blanket requirement that all code be new, or a universal license or AI disclosure policy. The AI preparation prompt does not settle submission policy. Document prior contributions, AI use, rights and dependency licenses. Participant eligibility and all account-specific checks remain unverified.

## Partner checks

Use the linked HackQuest brief for the selected partner. The following checks concern public requirements, not integration results.

- Nym requires a working BNB app routing traffic via the mixnet. Cover every outbound call and justify exceptions, compare the same echo service's observed source addresses, test bypasses and compare at least three real flows with and without Nym. Weights are coverage 30%, report 25%, BNB functionality 25%, BNB stack 20%. No address privacy claim. Excludes grid strategies, MEV-sensitive trades, large uploads and B402 merchant-to-facilitator traffic.

| Check | Evidence | Finding |
| --- | --- | --- |
| Routing coverage | [Report](../ROUTING_REPORT.md) and [allowlisted calls](../src/transport/live.ts) | Partial. Public BSC 97 read plus image and metadata. No complete independent collector. |
| Real flow comparison | [Raw sample](../evidence/timing.csv) | 30 paired warm runs, three stages, 180 completed reads. |
| Same echo | [First](../evidence/public/echo-first.json) and [second](../evidence/public/exit.json) | The first comparison was inconclusive. The second pair differed and matched a fresh exit list. Independent of other runs. |
| BNB functionality | [Deployed sample](../evidence/public/deployed.json), [follow-up](../evidence/public/deployed-recheck.json) and [ERC-721 test](../contracts/README.md) | One completed read and one inconclusive retry in those builds. Only a local ownership transfer. |
| Leakage tests | [Browser control](../evidence/csp/README.md) and [policy](../src/policy.ts) | The local production build blocked three direct loads to a second loopback origin. All six controls reached it. The separate decision matrix is synthetic. No claim of complete traffic isolation. |
| Entry | [Saved entry fields](form.en.md) and [link record](links.json) | See the saved form and account check above. |

The [final isolated public run](../evidence/public/deployed-final.json) completed a read at block 150521791 and verified the PNG. The separate [shutdown experiment](../evidence/lifecycle/result.json) rejected one request for a previously unread image. The release still lacks independent origin records and a matched testnet transfer.

## Publication check

[Source](https://github.com/openai-lover/one-more-request) · [Demo](https://one-more-request-kyuminkim.vercel.app/) · [Pitch](https://one-more-request-kyuminkim.vercel.app/pitch.mp4) · [Recorded checks](../deployments/release.json)

Two signed-out Chrome viewports completed the replay, evidence, fault and restart checks. The public MP4 matched the local SHA-256 digest and reached the end in accelerated muted playback. The app and media show limited demonstrations. See the dated submission record above for the current status.
