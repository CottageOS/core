# Architecture

## Delivery and lifecycle

The build script reads local JSON, CSS and JavaScript sources in a fixed order. It embeds artwork and styles and emits one ES module, `cottageos-core.js`. A single resource keeps installation simple and avoids runtime calls to external asset hosts. Review the raw byte budget of 2.3 MB before adding further art. A later split should be measured against offline availability, caching and installer behaviour.

The registration layer defines the community dashboard strategy, native editors and card exactly once. Importing it registers components. A user creates or edits a dashboard using Home Assistant. The strategy generates one panel view containing the Core card. This keeps the host navigation and administration routes intact. Full screen uses the browser's user-initiated API where available. Avoid global style changes and private host shadow-tree manipulation.

| Source | Responsibility | Important boundary |
| --- | --- | --- |
| model.js | Configuration, calendar arithmetic, rooms, widgets and defaults | Normalise old input to schema 2 and restrict IDs and paths |
| brand.js and style.css | Tokens, marks, icons, appearance and prompts | Scoped styles and local imagery |
| registry.js | Manifest validation, capability filtering, JWS verification and registration | No executable plugins |
| weather.js | Time zone, conditions, forecast, readings and dial geometry | Missing or stale data must stay visibly distinct |
| views.js | Page composition, navigation, widgets and dialogs | Escape text and labels, keep action identifiers separate |
| app.js | Subscription lifetime, controlled actions and session state | Host session is authoritative |
| editor.js | Ten steps, selection, review, upload and config events | No automatic dashboard write on load |
| register.js | Community strategy and fallback custom card | One resource per frontend |

## State and data

The Home Assistant object drives display. On the home view, updates compare selected states, timestamps, permissions, forecast and minute changes. Rooms are derived on their own page. A 30-second timer refreshes time-sensitive views. A subscription provides daily weather. A bounded 24-hour history request supports previous tide turns and chart data, refreshed at most every 15 minutes for the same selection. Connection changes, request generation checks and teardown limit stale callbacks.

Appearance and a pressure reference are browser preferences scoped to the current user. They are shared across that user's Core cards on one origin. Clearing local storage resets them. Chat is held in memory and cleared on disconnect, user change or configuration reset. Provider retention is separate. Dashboard selections belong to the dashboard and may be visible to all viewers. Hiding a widget is presentation only.

## Reconfiguration and failure

Inputs from earlier versions pass through defaults and bounded allowlists. The editor overlays normalised values on the original configuration when saving. The generated strategy view contains validated fields. Preserve the original persisted configuration as a rollback point and test unknown options on both entry paths. A missing module is skipped, a failed widget gets a local fallback and the rest of Core can work without an assistant or additional product.

Internal navigation uses a `#cottageos-` route and a drawer with native dialog behaviour. Use one shell per panel to avoid multiple listeners sharing a route. Multi-card navigation, browser back behaviour in companion apps and older webviews are test targets.
