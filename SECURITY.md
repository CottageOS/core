# Security and privacy

## Reporting a concern

Use **Security → Report a vulnerability** on the repository if private reporting is available. If it is unavailable, contact a maintainer privately to establish a secure channel. A public issue may request a private contact without describing the flaw. Never include a token, code, private dashboard, location, screenshot of a real home or customer record. Supply the affected version and a minimal fictional reproduction through the private channel. Confirm a monitored reporting route before beta.

## What the preview does

- Restricts local image paths to supported raster formats or an image-service ID. Upload checks the administrator, file type and signature, 8 MiB input, decoded dimensions and output size, then re-encodes a JPEG. Removing the link leaves any stored upload intact. A public static path is unsuitable for sensitive media.
- Escapes dynamic labels and chat answers. Restricts internal paths and approved entity domains. A selected script or scene can run only through the host session following explicit confirmation. Home Assistant handles authorisation. A script may itself do something sensitive. Inspect every script before putting it on a shared dashboard.
- Keeps chat text in memory and uses the host connection. Rejects control-capable agents. [Assistant guidance](ASSISTANT.md) describes exposure and costs. Provider tools, prompts and logging require independent review. Prompt text is never a permission boundary.
- Keeps browser preferences limited to appearance and a pressure reference. Dashboard viewers may see entity identifiers, labels, photos and selected personal data. Limit dashboard and entity access in Home Assistant. UI hiding cannot secure a device.
- Limits extension documents to signed declarative data. There are no production keys in the preview. No automatic updater or remote module code runs.

## Review still required

Treat the dashboard resource as trusted code with access to the signed-in session. Review release integrity, dependencies and workflow permissions. Test malformed integrations and paths, image decode resource limits before dimension checks, role changes while dialogs are open, stored XSS, duplicate resources, browser storage and history isolation. Verify assistant tool isolation at the provider. Test wrong-role keys, forged grants, stale signatures, replay, unauthorised redemption, key rotation and rollback. Audit sensitive logs, test fixtures, EXIF data and release packaging. Verify restricted users with actual host permissions.

No independent penetration assessment, end-to-end signature validation or production readiness sign-off has been completed. Do not ship with unresolved high-severity issues.
