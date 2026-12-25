# Direct request control in Chrome

**Release remains on hold.** On December 25, 2026 at 16:12:42 UTC, a local copy of the production app rejected three deliberately induced loads to a second loopback origin. Chrome reported an enforced Content Security Policy (CSP) violation for each. The collector received none of those three requests. Separate permitted controls reached the collector before and after the test.

[Result](result.json) · [Browser test](run.mjs) · [Offline verifier](verify.mjs) · [Negative controls](check.mjs) · [Nym routing checklist](https://nym.com/docs/developers/routing-report)

| Browser operation | Control before | App responses | Collector hits from app | Control after |
| --- | --- | --- | ---: | --- |
| Fetch metadata | Loaded | connect-src enforced | 0 | Loaded |
| XMLHttpRequest for metadata | Loaded | connect-src enforced | 0 | Loaded |
| Image element loading the PNG | Loaded | img-src enforced | 0 | Loaded |

## What happened

An isolated Chrome 159 session loaded the app from one temporary loopback port. A second loopback port served copies of the public JSON and PNG. The collector allowed the local app origin for CORS. The two ports made these different origins. Playwright allowed both loopback origins through its request filter. The six positive controls used a separate minimal document that permitted this collector. Its policy applies only to the control document. The production document used the headers from [vercel.json](../../vercel.json) unchanged.

The test waited for the enabled comparison button and checked that the app could read its own metadata. The runner then initiated each direct operation in the document. It required an error, a trusted browser violation event matching the expected target, policy and enforced directive, and zero collector hits. A timeout or a failed control would be inconclusive. No nonlocal route attempt, WebSocket attempt or unhandled page error was observed. The browser used a disposable profile with service workers blocked. The loopback collector retained counts only.

The complete local build digest and index digest matched the [earlier browser recording](../browser/report.json). The header digest matched the [independent shutdown experiment](../lifecycle/result.json). The CSP string matched both saved browser observations in the [deployment record](../../deployments/release.json). The experiment ran on local assets with no network call to the published app, gateway, echo service, RPC or GitHub.

## Repeat

Run the offline consistency check from the repository root with Node 25.9.0. It rejects 17 synthetic contradictions. These controls do not add browser measurements.

```sh
node evidence/csp/check.mjs
```

For a fresh local run, install the locked project dependencies, build a clean dist and use an installed Google Chrome. Use the build before copying pitch media into dist. Chrome and two temporary loopback listeners must be permitted. The script prints a JSON record without overwriting this one.

```sh
npm ci
npm run build
node evidence/csp/run.mjs
```

The browser runner exits with code 2 for an inconclusive run or unexpected outcome. Earlier setup attempts could not start a local listener or load the preliminary control with name resolution disabled. Explicitly permitting the loopback address in the disposable browser resolved this. None of those attempts supplied a CSP measurement.

## Limits

This deliberately induced negative control is separate from the UI's synthetic policy exercise, tunnel lifecycle experiment, and public Nym reads. It tests an origin outside the allowlist in one browser. It says nothing about coverage of allowed destinations, gateways, workers, alternate transports, other browsers or the network path of a live app request. No tunnel was started. The static recording is unsigned. Independent destination observations and a matched BSC ownership transfer remain open.
