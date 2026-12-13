# CottageOS Core

![CottageOS — approved brand logo](https://raw.githubusercontent.com/CottageOS/core/main/brand/logo.svg)

A smarter home, beautifully organised.

CottageOS Core is the free foundation for personal Home Assistant dashboards. This repository contains **0.5.0-alpha.1**, an early development build, not a stable release or a Marketplace listing. It is an independent project, not affiliated with Home Assistant.

## What works in this alpha

- A responsive, hero-led home landing page using the approved CottageOS logo and brand v1.0. The homeowner's name and image take centre stage.
- Home name, optional local day and evening hero images, copyable AI image-generation prompt, light/dark/system theme and optional contrast-checked accent.
- Automatic room discovery using Home Assistant's frontend area, entity and device registries, with manual room selection.
- Local date and time, optional live weather and up to six manually chosen favourite device shortcuts; no automatic device wall on the home page.
- Device details through Home Assistant's own more-info dialog; Core does not issue service calls.
- Optional navigation links to locally installed modules, and optional CottageOS attribution.
- Six-step guided setup in the native Home Assistant visual card editor; home name, welcome message, local photo, theme/accent, responsive room layout, selected rooms, custom display names and icons, favourites, local module links and review. Configuration lives in the saved Home Assistant dashboard, not an external account.

No cloud account, analytics, external requests or AI service are required. The alpha does not modify your automations or install backend integrations. Home Assistant permissions still apply. The card is not an access-control boundary.

## Early access through Home Assistant Marketplace / HACS

**Development preview only:** catalogue approval has not been obtained, and this build is not yet verified on a clean Home Assistant instance. Do not replace your existing dashboard.

<!-- ha-marketplace:exclude-start -->
For early-access testing, open [CottageOS Core in Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=CottageOS&repository=core&category=plugin), or go to Settings → Marketplace → Add from link and enter `CottageOS/core` (Dashboard category). Connect GitHub and review the community-content warning yourself. Older HACS users can add the same repository as a Dashboard custom repository, but compatibility before 2026.12 is not yet tested.
<!-- ha-marketplace:exclude-end -->

If installing through the Marketplace, it registers the module automatically. Reload the frontend. Go to **Settings → Dashboards → Add dashboard → Community dashboards → CottageOS**. Complete the six-step setup wizard, then confirm the dashboard creation with Add to sidebar enabled. No YAML or extra resource registration is needed. This is the native dashboard strategy flow; installing the resource alone does not create a sidebar entry. Alternatively, add the CottageOS Core card to an existing dashboard using the visual editor. The minimum version declared for the initial release is 2026.12.0, as a conservative development target, not a tested compatibility guarantee.

## Side-by-side manual installation (development only)

Use a separate test dashboard, preferably on a test HA instance. Do not replace an existing dashboard or set this alpha as the default.

1. Copy `cottageos-core.js` from a pinned commit into your HA config's `www/cottageos/` directory. For initial install, create the directory if necessary.
2. In Settings → Dashboards → Resources, add `/local/cottageos/cottageos-core.js?v=0.5.0-alpha.1` as JavaScript Module. If resources are managed by YAML, follow your instance's existing resource-management method instead. Do not register twice.
3. Create a new storage-mode dashboard with a distinct URL, e.g. `cottageos-preview`.
4. Add a panel view with one custom card, or use the minimal dashboard example below in the raw configuration editor for **the new dashboard only**.
5. Edit the card through Home Assistant's visual editor, follow the six-step setup, select Finish setup, then save the dashboard. Installing the frontend resource alone does not create a dashboard; the Community dashboards picker launches the wizard before creating it.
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
        setup_complete: false
        theme: system
        auto_rooms: true
        show_attribution: true
```

Optional additional properties: `night_image` (local /local/ image path; switches according to sun.sun when available; otherwise uses 18:00/06:00 in the configured HA timezone), `greeting`, `room_columns` (0 automatic or 1–3), `room_preferences` (objects with id, name and icon). `setup_complete: false` displays the onboarding reminder; existing configurations without this flag retain their current behaviour. The wizard only modifies this card configuration. Home Assistant locale and units are inherited; standalone household profiles and automatic dashboard creation are future work.

Optional properties: `image` (local /local/ image path), `accent` (#RRGGBB), `areas` (list of HA area IDs; nonempty selection takes precedence), `favorites` (list of entity IDs), `modules` (list of objects containing name and local path). Missing entities remain labelled unavailable. Automatic discovery is restricted to lights, climate, covers and fans; hidden, disabled and diagnostic/config entities are excluded. Other supported entities can be explicitly selected as favourites. Room discovery is limited to 40 areas. The home page renders no automatic device list; up to six selected favourites are displayed. Existing favourites are preserved.

## Development

Run `node tests/model.test.mjs` (Node 20+). The pure model tests do not replace browser testing. Current target: recent Home Assistant frontend; supported version range is not established until clean-instance validation. No HACS/Marketplace release has been made. Source is public for development; a distribution licence has not yet been selected, so do not assume an open-source licence grant.

## Coming to CottageOS

Core is intended to remain free. Optional separately distributed modules are planned: Energy (solar, batteries, EVs and cost insights), Cinema (media and lighting), Climate, Family, System and Guest. These are roadmap items, not available downloads or required purchases. No paid feature is bundled into this Marketplace plugin. See [CottageOS.com](https://cottageos.com) for the project.

## Next steps

Clean-instance test; real-world preview at the founder's installation; visual editor and mobile/accessibility QA; shared module API; release packaging and documented supported versions. Energy will be independently packaged and connect through the shared UI patterns. Keep existing energy controls separate.

## Design direction: home first

The homepage is a welcoming landing page, not a device inventory. The large hero, personal greeting, local date/time, optional live weather and selected shortcuts are free Core functionality. Optional module links appear only when configured; they are local navigation links, not proof that a paid package is installed. Detailed lighting, vehicles, energy, cinema and other controls belong in their own future modules. The current alpha does not include those packages or automated module discovery. The hero image prompt in setup can be copied into a user's own image-capable AI; image generation is optional and external to CottageOS. Save results in the HA www directory and enter the local paths. No photograph is uploaded by CottageOS. The built-in illustration is a generic fallback, not a depiction of the user's actual home. Attribution is now on by default for new configurations; explicit existing opt-outs are honoured.

Select an existing `weather` entity in the setup wizard, or leave it blank. The optional `weather_entity` setting is stored locally in the dashboard. Missing readings display as unavailable rather than fabricated values.

### Your hero image

Core starts with a fictional illustration, with no real property photo, address or house number included. Administrators can use **Personalise your home image** on the hero to open the native editor for a uniquely identified stored Core card; when that is not available, the button provides dashboard settings guidance. Choose local daytime/evening images in the wizard and save through Home Assistant. The copyable AI prompt is optional. No image upload service or photo collection is included.

## Core home experience (0.4 alpha)

A new fictional, locally rendered architectural scene has matching day/evening lighting, with no real property or address. Core now has an accessible disclosure navigation menu, a mobile navigation strip, Today (local time and optional weather), six chosen home shortcuts, a separate Favourites view, configured local dashboard links and a Discover view that clearly labels all future packages as planned. No automatic package detection, commercial entitlement system or advanced module control is included. The visual editor and actual menu interactions require live QA; no settings are written without native Home Assistant confirmation.

## Free weather and coastal instruments (0.5 alpha)

Core reuses the original generic slate, linen, leather and four countryside weather illustrations, bundled locally in the JavaScript resource so Marketplace installs them together. The imagery is decorative; readings and daily forecasts are supplied by Home Assistant, never inferred from artwork. Configure any compatible HA weather provider (e.g. Met.no or Met Office; some providers require their own API key). Forecasts use the native daily forecast subscription and show an unavailable message if unsupported. Pressure is converted to hPa only when its unit is recognised; wind, pressure and tide freshness are checked. Brass dial faces are newly drawn and calibrated, with no location engraved. The optional TidesAtlas integration (https://github.com/TidesAtlas/ha-tidesatlas) supplies a chosen station's `*_tide`, `*_next_high_tide`, `*_next_low_tide` and `*_tide_height` sensors; standard entity suffixes are required in this alpha. Choose the tide sensor in setup. The tide hand only displays when adjacent actual predicted turns bracket the current time, using available recorder history. Missing data remains unavailable. Tide predictions are not suitable for navigation. Inland homes omit the tide dial; all instruments can be hidden. Core does not install backend integrations or create helpers automatically. Weather and tide providers may contact their respective external services; Core itself makes no direct external API calls. The original location-labelled plate was intentionally not redistributed. Reference-hand gestures, pressure/wind charts, all 16 weather scenes and forecast icon artwork are still pending. Original artwork ownership and distribution licensing must be documented before stable release.
