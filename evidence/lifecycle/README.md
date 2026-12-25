# Isolated tunnel shutdown check

This lab asks whether one new image request returned a response after an explicit disconnect. The replay never runs this program. It uses the existing project SDK, validator and CSP in a separate Vite entry and Chrome context. The two destinations are the pinned public repository through the mixnet and Nym's validator and selected gateway infrastructure. The before and after observer calls go only to the loopback server. There is no echo service, wallet, RPC, personal identifier or public write.

## Reproduction

Install the project lockfile with `npm ci` at the application root and have Google Chrome available. From this lab directory run `node run.mjs` with the application path as an optional argument. The runner creates a disposable local bundle and writes a new `result.json`. Keep previous results before repeating. Use a new process and document on each run.

The first call opens a TLS gateway. The program requests only metadata and reads its entire body. It validates the response status, body digest, expected PNG identifier and expected digest. It waits another 1.2 seconds, disconnects, then checks the state. The sole PNG request in this fresh document calls `mixFetch` directly, without an application guard or reconnection. An additional five seconds and a loopback end control follow the attempt.

## What is observable

- Context-level browser requests, route interception, CSP console reports and security violation events are different views of an attempt. They can overlap. They should never be added as counts of unique transmissions.
- Both loopback controls must be observed by Chrome and the local server. Service workers are disabled. Route interception blocks direct requests to the raw repository even if the browser policy were relaxed. Any detected attempt would count against the release.
- This is a different browser bundle from the deployed app. The lab cannot establish a full negative for dedicated workers, the network, the exit or the origin. It does not correlate this event to a blockchain transfer, an independent collector or an exit-list snapshot. The image is fresh in this document only. Earlier independent sessions may have fetched the same public object.
- State and error output is restricted to fixed categories. The runner saves no addresses, gateway names, console text, stack traces, cookies, request bodies or network logs.

## Recorded result

One Chrome 159.0.8154.113 run on 25 December 2026, 10:47:53–10:48:25 UTC. TLS setup took 11,151.2 ms. The 123-byte metadata response completed and matched its pinned SHA-256 in 14,318.1 ms. Disconnect completed in 5.8 ms. The first PNG attempt in this document was rejected in 0.8 ms, with no response and the SDK still reporting shutdown. Both loopback controls were observed. No direct raw-host browser attempt, CSP violation or new WebSocket was observed after shutdown. Each stage duration includes the local state checks and any content verification. This sample is separate from the 30-pair timings.

There was one attempt. The sanitized rejection category was `closed transport`. No direct fallback was observed within these checks. The overall release remains on hold. This experiment tests SDK behavior in a fresh lab document and provides no end-to-end origin-level attestation.

Run `node verify.mjs` for an offline consistency check in this directory. That command validates the two controls, expected sequence, state, counts, client digest and lack of a visible direct attempt. A successful record check is limited to local consistency.

Run `node --test verify.test.mjs` for the recorded case and seven synthetic evidence mutations. These tests make no network calls.
