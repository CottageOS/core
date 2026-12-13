# Module SDK 1 · experimental

Core owns rendering, navigation, configuration and actions. A contribution supplies bounded data. Modules cannot inject templates, styles, JavaScript or service names. No customer-facing installation flow is enabled yet.

## Reference manifest

The following is a fictional fixture for the registry. A pasted manifest cannot activate an expansion.

```json
{
  "sdk": 1,
  "id": "orchard",
  "name": "Orchard",
  "description": "An optional reading from the garden",
  "version": "1.0.0",
  "minCore": "0.6.0",
  "minHA": "2026.12.0",
  "access": "paid",
  "requires": ["sensor"],
  "permissions": ["read-selected"],
  "widgets": [{"title": "Garden", "entity": "sensor.garden"}],
  "routines": []
}
```

- Choose a unique lower-case ID starting with a letter, 2–33 letters, digits or hyphens. Reserved page names are invalid. Versions use three numeric fields. The alpha compares the numeric Core version only. Prerelease compatibility needs an explicit release policy.
- Declare minimum versions and loaded integration domains. Both widgets and routines arrays are required and each holds up to six entries. A reading requires **read-selected** plus an already selected sensor. A routine requires **routine-confirm** plus an existing visible scene or script selected in Core.
- `registry(env).add(manifest)` returns Ready or a reason. The registry copies accepted fields, rejects duplicates and supports remove and enumeration. The displayed module contributes a grouped panel, drawer destination and page under the module ID. Routine invocation delegates to Core's confirmation path.
- Production entry runs through `loadPackages`, with at most 12 configured envelopes containing a manifest string, signature and optional paid grant. The UTF-8 manifest is limited to 16 KiB. Check its exact bytes before parsing. Invalid documents yield a generic status in Discover. The empty trust store blocks installation.
- Removal from the in-memory registry is tested. Persistent installation, consent receipts, independent widget placement, schema migration, author tools, signature key separation in the verifier, rollback and controlled delivery are future work. Do not add an executable plugin loader.

## Development

Run `node tests/features.mjs` for permission, version, dependency, duplicate and removal checks. Run `node tests/browser.mjs` for the ephemeral signature fixtures in `tests/signatures.js`. These are test-only identities. No public key should be added to ship a sample. Extend the checks before adding any new capability.
