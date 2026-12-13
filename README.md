# CottageOS Core

**A smarter home, beautifully organised.**

Core brings the routines, weather and favourite controls in your Home Assistant installation together in a personalised home page. The default artwork shows the fictional Willow House. Replace it with a picture of your own home or use the day and evening pair as supplied.

**0.6.0-alpha.1 is a development preview.** The free dashboard works independently of any paid module. No purchase, registration or licence server is required. There is no new stable release or catalogue approval. See [current evidence](PROJECT_STATE.md), [feature coverage](FEATURE_MATRIX.md) and [known gaps](RELEASE_CHECKLIST.md).

## Try it safely

Use a separate test installation with a backup, Home Assistant 2026.12.0 or later and an up-to-date browser. This version floor is a target. Clean installation and upgrades through Marketplace or HACS still require verification. The current default branch and previously installed versions may differ.

1. Download the [single JavaScript module from this branch](./cottageos-core.js) in raw form. Copy it to the test instance under `config/www/cottageos-core.js`. Do not overwrite an existing installation or load two versions together.
2. In Home Assistant, enable advanced mode for your profile if necessary. Under **Settings → Dashboards → Resources**, add `/local/cottageos-core.js?v=060a1` as a JavaScript module. Reload the frontend. An administrator should be able to find CottageOS in the community dashboard creation flow.
3. Add a new dashboard, give it a separate URL and select CottageOS. Leave your default dashboard alone. Alternatively use a new panel view with one **CottageOS Core** custom card. Both entry points include the editor. If the picker does not appear, check the module request and duplicate resources before proceeding.
4. Use the guided setup. Start with your home name. Leave weather, tides, people, bins, assistant and routines empty until you want them. Review the result, save it and reload. Use the native dashboard or card editor to change settings. The settings shortcut also provides directions.
5. Confirm the footer version, day/night switch and layout. Verify user visibility before putting a dashboard on a shared display. A routine can have real consequences. Start with a harmless test scene and check its actions before adding it.

### Using a community repository

The repository address is `https://github.com/CottageOS/core`. The intended category is dashboard/frontend content. Only use a distribution channel that explicitly offers the desired version. Adding the repository does **not** select this development branch. Keep managed files and their resource URLs managed by the installer. Verify the actual file and browser version after each upgrade.

### Personalise your home

- **Appearance** follows the Home Assistant sun state, with local time as a fallback. Day and Night overrides apply to this user on this browser. Choose Auto to return. The normal Home Assistant navigation remains available outside full screen.
- **Photography** accepts supported local raster paths or an administrator upload when available. Start with a wide image and leave the lower left quiet. Removing the reference restores the default art. It does not delete uploaded files. Images under `/local/` can be public. Avoid private photos, faces, addresses and number plates.
- **Rooms and favourites** use the entities available to your account. Favourites open the standard device detail control. Household presence and sensor summaries require explicit selection.
- **Weather** uses a weather entity with daily forecasts if supported. Pressure and wind require suitable attributes. Select a tide source only if you have a compatible feed. No tide feed is required inland. The instruments are for home display only.
- **Collections** accepts a starting day, an interval in days, skipped dates, extra dates or a compatible date sensor/calendar. A fortnightly collection repeats every 14 days. Reminders appear on screen. No council lookup, notifications or automations are created.
- **Assistant** is optional. See [connection and privacy](ASSISTANT.md) before selecting an agent. An external provider may charge you. Core never needs its API key.

## Recovery

Before updating, save the entire dashboard configuration and previous file or managed version. To revert, restore the matching pair, reload the resource with a fresh version query for manual installations and fully refresh clients. Check for duplicate registrations. For an isolated test, switch back to your original dashboard and leave the test view unused until you have confirmed there are no other consumers of the resource.

## Build and support

Use Node 22+ and a modern Chrome installation. There is no runtime package install. Edit `src/`, run `node tools/build.mjs`, then follow [the test plan](TEST_PLAN.md). The build embeds the approved artwork for a single local module. See [architecture](ARCHITECTURE.md), [design](DESIGN_SPEC.md), [asset register](ASSET_PROVENANCE.md), [SDK](MODULE_SDK.md), [licensing design](LICENSING_ARCHITECTURE.md), [roadmap](ROADMAP.md) and [changelog](CHANGELOG.md).

Use [issues](https://github.com/CottageOS/core/issues) for non-sensitive, reproducible faults with fictional examples. Use [private security guidance](SECURITY.md) for sensitive matters. Distribution terms for a wider release are pending. Access to this repository does not grant separate rights to logos, images or a paid product.
