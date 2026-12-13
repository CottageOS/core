# Core alpha release gates

## Current build

0.1.0-alpha.1 is a standalone Lovelace web component with no backend integration. Brand v1.0 tokens are copied from the canonical website repository into the self-contained bundle; reconcile token changes with the canonical source before releasing. No founder-specific configuration or third-party dashboard code is included.

## Validation performed

- JavaScript parsed and pure model checks executed in a JavaScript isolate (20 assertions).
- Mock-element render smoke checks: home name escaped, unavailable state shown, local navigation, optional attribution, responsive CSS present, no direct service calls.
- These are not real browser or Home Assistant compatibility tests.

## Release gates (not yet passed)

- [ ] Install side by side on a clean test instance, then on the founder's home with a separate dashboard.
- [ ] Verify HA area/device/entity registry availability and the visual editor's persistence.
- [ ] Verify native more-info event, normal user versus admin, and no unsolicited control calls.
- [ ] Real rendering on desktop, phone, portrait tablet, keyboard navigation and focus.
- [ ] Confirm contrast, long entity names, missing entities, room ordering, local images and light/dark themes.
- [ ] Choose distribution licence and attribution obligations.
- [ ] Define supported HA versions, release tags, rollback, Marketplace packaging and installation UX.
- [ ] Only then promote to daily usage or public stable release.

Energy should consume a versioned shared module contract. Do not embed household-specific entity IDs or automatically create electrical-control automations. Keep read-only monitoring as its first release.

## 0.2.0-alpha.1 onboarding

Six-step editor wizard, draft retained during navigation, existing configurations preserved, local room aliases/icons and responsive layout. 29 pure-model assertions passed in a JavaScript isolate plus 3 new render smoke checks. No real editor DOM interaction, native Save persistence, visual QA or clean-instance testing has yet been verified. Marketplace installation alone does not launch setup; add the card to a separate dashboard to enter the wizard. No backend integration, device writes or localStorage used. A fully automated installation/dashboard creation flow remains a later release gate.
