# Inline font regression

Three Chrome runs used the same localhost header policy and browser harness.

| Build | Run started UTC | SHA-256 file manifest | Console errors |
|---|---|---|---:|
| Initial | 2026-12-25T10:39:11.958Z | `4ecae1a9b536347d9b1600cb7ce45fcd9edbe2e1602944780955014f38742127` | 8 |
| Rebuilt | 2026-12-25T10:40:12.036Z | `3ab59aa319c2aef9c444ad66d0685d05f097e428538a5e0e8a77501d336c6b87` | 0 |
| Exit disclosure | 2026-12-25T10:43:44.861Z | `b11484ceeb45175b7c208ff3f46bdc9b670d46c3e190a29996713fcee622a03b` | 0 |

The first run blocked a bundled WOFF2 data URL under the site's same-origin font policy. All eight error records referred to that inline font. Vite now emits standalone assets with `build.assetsInlineLimit` set to zero. The same policy remained in force during the second run. Its twelve state assertions passed across four viewport sizes. The browser log and screenshots in this directory reflect the third run after the addition of an exit comparison and reversible removal of evidence. See [the original redacted console records](before-font-fix.json) for comparison.

These checks exercise local replay and rendering. Live mixnet transport and paired latency samples are separate experiments.
