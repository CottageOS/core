# CottageOS application design • v1.0 implementation

The approved CottageOS wordmark and compact mark are supplied in day and reversed variants. Use the approved vector masters without redrawing, recolouring or stretching them. The home name is the page's principal heading. Keep the marketing tagline on the website and welcome screen. In the application the optional footer carries attribution. The current header still includes the brand.

## Palette and materials

| Semantic token | Day | Night | Application |
| --- | --- | --- | --- |
| bg | #F5F1E9 | #19231E | Limestone over linen, deep green over slate |
| surface | #FCFAF5 | #23312A | Forms, controls and readings |
| surface-muted | #E7E9DF | #2D3B33 | Quiet groupings |
| text / text-muted | #293830 / #59665C | #F5F1E9 / #BBC7B9 | Primary and supporting copy |
| brand-primary / on-primary | #304B3D / #FFFFFF | #B4C6A7 / #203027 | Actions and selection |
| line / focus | #D8DCD1 / #72552F | #435348 / #E0B87A | Dividers and keyboard position |
| success / warning | #386348 / #805418 | #A5D6AB / #F4C47A | Status with a text explanation |
| danger / info | #A33C36 / #385D78 | #FFAAA3 / #A8CBE2 | Errors and guidance |

Source values live in `src/tokens.json`. The shell maps those values into scoped CSS custom properties. Keep brass #9D7545 for trims and detail. Restrict the mid-sage #788B70 to accents where contrast permits. A custom accent must meet 4.5 to 1 against its foreground and 3 to 1 against adjacent grounds. The default wins on failure.

Photographs appear through quiet tinted overlays. Keep the text surface around 94–95% opaque and use a fine mixed brass rule. The assistant has a slightly warmer leather ground, a medallion and a low-contrast waveform. Use a stronger shadow only for the raised bezel, floating drawer and dialogs. The plain material option suppresses photographs. Avoid heavy outlines on every row.

## Layout and type

Use Georgia with a Times fallback for titles and system sans for controls, readings and prose. Use tabular figures. Aim for 12 px metadata, 14 px secondary copy, 16 px body, 18 px lead, 20–24 px card headings, 28–32 px page titles and 48–76 px major home titles, scaling down for narrow screens. Small engraved values are decorative and require an adjacent readable value.

Use the 4, 8, 12, 16, 24, 32, 48, 64 and 96 px scale. A typical board gap is 16 px. Use 6 px small corners, 10 px controls, 12 px cards and 20–24 px hero corners. The application content caps at 1480 px. The website keeps its 1180 px limit.

- Wide displays retain a central page title and clock, a panoramic hero and optional paired compact widgets.
- At 900 px and below, give frequent destinations a bottom navigation bar. Reserve scrolling space for it.
- At 640 px and below, art and text gain separate vertical space. Use a compact mark, stack the assistant action and simplify dials. Test 365 px and narrower separately. Keep names wrappable and never crop the main action.
- Respect reduced motion. Use deliberate 120–220 ms transitions. The 210 ms pressure response is decorative. Moving it must never change the measurement.

## Shared controls

| Component | Behaviour and visual test |
| --- | --- |
| Header and drawer | Keep the current page obvious, group regular tasks before settings and leave a route to the host. Use native buttons and descriptive names for icon-only actions. |
| Hero and collection | The supplied JPEG stacks two matching 2:1 scenes. Keep the entrance in view and use the darker lower left for text. The next collection uses its name and date alongside colour. |
| Assistant | Use a short welcome, clear session state and one principal action. Offer setup when disconnected. No simulated listening. |
| Routine | Use one approved drawing, a short verb or title and optional explanatory text. Unavailable and busy controls must not submit. Confirmation names the actual action. |
| Form, modal and status | Provide a visible label, 44 px tap target where practical, a visible keyboard ring, progress and a useful error by the action. Dialogs use native focus management, Escape and Close. Check focus restoration in the host. |
| Forecast | Give the present reading visual priority. Pair illustrations with readable days, temperatures and rain chance when available. Missing forecasts get an explanation. |
| Instruments and charts | Match ticks, parchment and brass across instruments. Provide units, accessible readings and a clear unavailable state. Show the tide hand only when a valid cycle can be identified. Use actual history in detail views and avoid invented intervals. |
| Loading, empty and error | Explain what is pending, hide unused optional information, offer a sensible setup path and preserve the rest of the page on failure. Use text with colour and announce action outcomes. The forecast's combined waiting/unavailable state warrants refinement. |

## Review procedure

Use the private day and night component views for inspection. The fixtures in `tests/fictional.js` are the shared basis for an isolated review. Verify each component with real fonts, a 320 px viewport, a portrait tablet and a large screen. Repeat with long labels, missing weather, keyboard navigation, 200% zoom, screen readers and reduced motion. Never base a public visual on a live household view.
