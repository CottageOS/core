# Test evidence and repeatable checks

## Observations · 13 December 2026

| Exercise | Result | Limit |
| --- | --- | --- |
| Deterministic build | Reconstructed the bundle from the committed source order and read it back from GitHub byte for byte. 2,041,833 UTF-8 bytes. | File verification cannot establish what a browser installed. |
| Model and strategy | 82 assertions passed | V8, in-memory source and assertion adapter |
| Features, registry and safety | 45 assertions passed | Includes rejection, registration, removal and missing integration scenarios |
| Distribution | 86 assertions passed | Local package fields, version, embedded artwork and content guards. Native digest output and official validators still pending. |
| Presentation | 108 assertions passed | Structural snapshot, hostile labels on every route and 50 foreground/background checks. Secondary text minimum on flat tested surfaces was 4.92 to 1. This excludes textured and photographic compositions. |
| Home Assistant renderer | 25 Core interactions and three isolated demonstration checks passed at widths of 320, 390, 820, 1024 and 1440 px | A separate preview registration used shared application sources and fictional fixtures. No physical controls, provider calls or real permission changes. |
| Rendering cost | 200 unchanged updates with 800 extra entities took about 4–5 ms in the renderer | One synthetic loop, no claim about real device load or frame rates |
| Live read-only display | Conditions, forecast, pressure, tide, wind and time were visible in the isolated preview | One installation and a limited time sample |
| Visual review | Compared desktop, portrait tablet and phone views. Reviewed both fictional palettes and private component views. | Manual inspection, no calibrated image diff |
| Commercial lab | 18 simulated order-flow assertions passed | Fakes only. No hosted checkout, SQLite execution or native crypto proof. |

The 321 local assertions were evaluated in V8 with local file access and Node assertion plumbing adapted. These are assertion counts, not 321 end-to-end scenarios. The browser exercise covered navigation, a simulated scene requiring confirmation, a simulated text response, refusal of a control agent, editor submission, retained options, a missing tide source, time modes and disconnection. It exercised an emitted editor configuration, not a saved Home Assistant database round trip. Web Crypto was unavailable in the renderer. No green hosted workflow or independent browser run is claimed.

## Reproduce from a checkout

Use Node 22+ with Chrome installed, or set CHROME_BIN to its executable. The browser harness starts a loopback server on a random port, uses temporary browser profiles and serves synthetic data only.

```sh
node tools/build.mjs --check
node tests/package.mjs
node tests/model.test.mjs
node tests/features.mjs
node tests/presentation.mjs
node tests/browser.mjs
```

The private demonstration checks cover gallery duplication, device-event isolation and a temporary reconfiguration. They are separate from the distributed fixture.

The last command must pass the signature suite with fresh ephemeral keys and validate the browser output. Capture the browser version and actual inner viewport. A requested window size may be clamped by the browser. Test keyboard traversal independently.

## Manual matrix before beta

1. Create a clean instance at the target floor and one on the current supported version. Record exact host, browser, installer and frontend versions. Start empty. Select the community strategy, skip all optional stages, save and reopen as a restricted account. Add one integration at a time.
2. Restore a fictional 0.5 configuration. Change one setting, reload, compare all retained data and unknown fields, then roll back the module and saved dashboard. Repeat with the proposed managed installer and caches.
3. Use inland and coastal examples. Test stale sensors, unsupported units, missing pressure, history disabled, failed forecast subscriptions, missing turns, both clock changes, midnight and sun crossing. Verify the tide hand only appears with a defensible phase. Repeat with network and host disconnected independently.
4. Try a valid raster upload, oversized file, malicious URL and expired session. Check source image removal separately. Test role changes, device access, double taps, script failure, agent denial and external provider logging. Keep connected actions disabled on test agents.
5. Inspect 320, 390, 820 portrait, 1024 landscape and 1440 px layouts at 100% and 200%, both modes, reduced motion, keyboard-only, VoiceOver and NVDA. Check dialog focus, large names, contrast on photos, 44 px targets and safe areas. Record baseline captures only from fictional data.
6. Run SDK and commercial checks with independent keys, malformed and tampered inputs, unsupported versions, expiry policies, lost installation, refunds, replayed events, duplicate codes and offline restore. Confirm failure leaves Core working. Review [security](SECURITY.md) and record issues before tagging.
