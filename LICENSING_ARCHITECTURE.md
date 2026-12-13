# Entitlements and package delivery · design review

Free Core must start with no account, key, telemetry or network call to the publisher. The working commercial proposal is a one-off purchase for optional products. Paid distribution stays separate from the free community repository. Nothing here offers products for sale or establishes terms.

## Local protocol exercise

1. Map a server-owned SKU to one or more module IDs. A simulated event carries a payment reference. A protected service must independently check merchant, price, payment status, currency and amount. Never grant access from a return page.
2. Verify the timestamp and signature over the raw webhook body. Enforce unique event and payment references in one transaction. The private lab includes a five-minute test window, a mock catalogue and an optional SQLite adapter.
3. Create a one-use random activation code with 192 bits of entropy. Store only its digest for lookup. A real deployment also needs reliable, encrypted delivery with redacted logs.
4. Bind a successful redemption to a random 128-bit installation identifier. Avoid hardware fingerprints, addresses or account data in the signed licence. A grant covers a list of module IDs, version, issuer and perpetual flag.
5. A signed package document binds its ID, version and SHA-256 digest to exact UTF-8 manifest bytes. Verify the signature, entitlement, permissions, compatibility and user-selected entities before rendering. The Core verifier uses compact ES256 envelopes with key IDs and distinct grant/package types.
6. Store the signed grant with an authorised local backup. Model recovery only after independent proof of purchase. A refund blocks future grants in the simulation. An existing perpetual offline grant cannot be erased remotely. A local administrator can alter their own client.

## Decisions before connecting a service

Use separate signing authorities for grants and release manifests. Bind each key to its role in the verifier, version the trust store and retain verification continuity for restores. The trial client has one empty key map. Do not provision it until separation, negative tests and independent review pass.

Evaluate a hosted checkout test environment with a protected server worker and transactional database. Verify payment delivery, replay, delayed events, out-of-order refunds, partial refunds, duplicate orders and retry-safe recovery. Authenticate recovery and downloads. Protect recovery against enumeration and abuse. Define retention, deletion, taxes, support and incident handling before collecting customer data.

Require an administrator to review permissions and the change log before installing. Keep a previous verified package for rollback, record minimum safe versions and provide a recovery route for lost installations. Keep ordinary offline operation independent of service uptime. Resolve how a customer transfers a purchase, shares it across installations or receives updates before making promises.

**Current limit** — state transitions were exercised with fictional orders. The native cryptographic adapter, hosted sandbox, distribution service, support portal and end-to-end activation remain outside the verified build.
