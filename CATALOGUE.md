# Draft catalogue entry · internal review

| Field | Proposed value |
| --- | --- |
| Display name | CottageOS Core |
| Repository | [CottageOS/core](https://github.com/CottageOS/core) |
| Type | Dashboard, frontend plugin |
| Budget and access | Free Core. Optional external integrations can have their own costs. |
| Summary | A personalised home screen with day and evening artwork, favourite controls, routines, weather and optional coastal instruments. |
| Minimum target | Home Assistant 2026.12.0, current browser with custom elements, native dialogs and container queries |
| File | `cottageos-core.js` in the repository root, loaded as a module |
| Strategy / card | `custom:cottageos` / `custom:cottageos-core` |
| Suggested topics | home-assistant, lovelace, dashboard, hacs, smart-home |
| Dependencies | No required paid products or third-party frontend packages. Optional weather, sun, conversation, calendar and sensor data come from the host. |
| Support | [Setup guide](README.md), [changes](CHANGELOG.md), [privacy and reporting](SECURITY.md) |
| Status | Development alpha for testing. No listing or approval claimed. |

## Submission work

Use only fictional screenshots approved for publication. Prepare equal crops of the day and evening home, a phone layout and a portrait instrument view with fictional readings. Review every label and image metadata. Text alternatives should describe visible differences, weather and the primary action. Keep marketplace content entirely free of proprietary expansion downloads.

[HACS dashboard documentation](https://www.hacs.xyz/docs/publish/plugin/) describes a repository-name match. The [manifest reference](https://www.hacs.xyz/docs/publish/start/) also supports an explicit filename for a plugin. The existing file is called `cottageos-core.js` in a repository named `core`. Preserve the established resource during this alpha and verify actual selection using the [validator](https://www.hacs.xyz/docs/publish/action/) and a clean managed install. Do not switch paths under active users or register duplicate versions as a workaround.

The development workflow includes a separate read-only plugin validation job with comments disabled and no skipped checks. It may correctly flag missing public media, licence or other metadata. Confirm the result independently. Marketplace eligibility, current intake rules, release licence, consent to publish media, an accessible reporting channel, verified compatibility and final owner approval remain outstanding.
