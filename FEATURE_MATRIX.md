# Core coverage

**Preview** means implemented with some exercised behaviour. **Partial** indicates a missing or unverified customer path. **Lab** indicates an isolated experiment. None of these labels denotes stable release.

| Area | State | Current behaviour and limit |
| --- | --- | --- |
| Identity | Preview | Home name, welcome, matched artwork, colour and material options, local paths, positioning, crop, restore and optional footer. One default home style. |
| Image import | Partial | Admin upload and re-encoding implemented. Real upload, permissions, old webviews and file lifecycle await testing. |
| Appearance | Preview | Sun or local time, manual override, optional next sun change, reset to dashboard default. Device-local, no account sync. |
| Navigation | Preview | Grouped drawer, internal routes, mobile navigation, native host retained, full screen where supported. Test back, refresh and tablet kiosk behaviour. |
| At home | Preview | Selected people show their name, initial and home/away status, with selected sensor values. No automatic calendar or location disclosure. |
| Rooms and favourites | Preview | Area discovery, names, columns, limited domain selection and native more-info controls. Test actual device permissions in a sandbox. |
| Routines | Preview | Existing visible scenes and scripts, custom name and illustration, reordering, confirmation and honest request status. Only mock calls exercised. |
| Weather | Preview | Current conditions, four daily slots if supplied, rain probability, wind, humidity, sun times and optional provider information. Depends on entity attributes. No universal warning feed. |
| Instruments | Preview | Pressure reference hand, wind compass, local clock and optional tide phase, next turns and height. Test additional providers, missing history, unusual tide cycles and units. |
| Collections | Preview | Manual repeats, skip and extra dates, date sensor or calendar, on-screen reminder. Next event only. No council discovery or push alerts. |
| Home layout | Partial | Hide, order and choose wide or compact sections with explicit controls. The collection indicator stays in the hero. No drag and drop. |
| Setup | Partial | Ten steps, optional sections, preview and config event. Fresh native strategy persistence, saved updates and rollback still need end-to-end testing. |
| Assistant | Partial | Administrator text conversation through a selected agent. Explicit session choice and optional short context. Real integrations unverified. No voice, streaming or direct account login. |
| Discover | Preview | Eight planned expansions, with no purchase controls. Security and Music remain proposals. |
| Extensions | Lab | Data manifests, permissions, dependency checks, local routes and signed document verification path. No trusted production key, installer or paid module. |
| Purchases | Lab | Separate offline order and grant simulation. No active purchase or redemption endpoint. |
| Accessibility and languages | Partial | British English, limited formatting preferences and home time zone. Keyboard controls, visible focus and reduced motion styles. No full translations or audit sign-off. |

Core is intended to remain free. Energy, Lights & Blinds, Vehicles, Cinema, Climate, Family, System and Guest are optional future products. No paid product is available or required for any preview feature.
