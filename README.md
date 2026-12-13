# CottageOS Core

A smarter home, beautifully organised.

CottageOS Core is the free foundation for personal Home Assistant dashboards. This repository contains **0.1.0-alpha.1**, an early development build, not a stable release or a Marketplace listing. It is an independent project, not affiliated with Home Assistant.

## What works in this alpha

- A responsive home dashboard using CottageOS brand v1.0.
- Home name, optional local photo, light/dark/system theme and optional contrast-checked accent.
- Automatic room discovery using Home Assistant's frontend area, entity and device registries, with manual room selection.
- Room light counts, supported device states and manually configured favourites.
- Device details through Home Assistant's own more-info dialog; Core does not issue service calls.
- Optional navigation links to locally installed modules, and optional CottageOS attribution.
- Visual card editor; configuration lives in Home Assistant's dashboard configuration, not an external account.

No cloud account, analytics, external requests or AI service are required. The alpha does not modify your automations or install backend integrations. Home Assistant permissions still apply. The card is not an access-control boundary.

## Side-by-side installation (development only)

Use a separate test dashboard, preferably on a test HA instance. Do not replace an existing dashboard or set this alpha as the default.

1. Copy `cottageos-core.js` from a pinned commit into your HA config's `www/cottageos/` directory. For initial install, create the directory if necessary.
2. In Settings → Dashboards → Resources, add `/local/cottageos/cottageos-core.js?v=0.1.0-alpha.1` as JavaScript Module. If resources are managed by YAML, follow your instance's existing resource-management method instead. Do not register twice.
3. Create a new storage-mode dashboard with a distinct URL, e.g. `cottageos-preview`.
4. Add a panel view with one custom card, or use the minimal dashboard example below in the raw configuration editor for **the new dashboard only**.
5. Edit the card through Home Assistant's visual editor. Set the home name, optional local image, favourite entities and rooms, apply settings, then save the dashboard.
6. Review phone, tablet and desktop before using it daily. To remove the alpha, remove only its new dashboard and resource, then delete the copied JS file.

```yaml
title: My Home
views:
  - title: Home
    path: home
    type: panel
    cards:
      - type: custom:cottageos-core
        name: My Home
        theme: system
        auto_rooms: true
        show_attribution: false
```

Optional properties: `image` (local /local/ image path), `accent` (#RRGGBB), `areas` (list of HA area IDs; nonempty selection takes precedence), `favorites` (list of entity IDs), `modules` (list of objects containing name and local path). Missing entities remain labelled unavailable. Automatic discovery is restricted to lights, climate, covers and fans; hidden, disabled and diagnostic/config entities are excluded. Other supported entities can be explicitly selected as favourites. The room list is limited to 40 areas and 12 devices per area in this alpha; additional devices can be favourited.

## Development

Run `node tests/model.test.mjs` (Node 20+). The pure model tests do not replace browser testing. Current target: recent Home Assistant frontend; supported version range is not established until clean-instance validation. No HACS/Marketplace release has been made. Source is public for development; a distribution licence has not yet been selected, so do not assume an open-source licence grant.

## Next steps

Clean-instance test; real-world preview at the founder's installation; visual editor and mobile/accessibility QA; shared module API; release packaging and documented supported versions. Energy will be independently packaged and connect through the shared UI patterns. Keep existing energy controls separate.
