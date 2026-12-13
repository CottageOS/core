# Release decision · hold for testing

The current build is an alpha. Each empty box needs evidence or an explicit decision before release.

## Distribution

- [x] Build one local ES module from source, compare the generated file with the committed file and check for accidental fixture code.
- [x] Retain the existing root resource filename and declare the version floor in hacs.json.
- [x] Prepare [draft catalogue copy](CATALOGUE.md), [instructions](README.md), [asset notes](ASSET_PROVENANCE.md) and [changes](CHANGELOG.md).
- [ ] Verify the current official Marketplace requirements and repository eligibility. Obtain a successful dashboard validator result and review any differences between Marketplace and HACS.
- [ ] Confirm that the installer honours the explicit filename, loads one module, presents the community strategy, persists the editor and updates correctly on fresh and existing test instances.
- [ ] Verify the licence, public screenshot approval, repository description, topics, issue handling and private reporting route. Keep unapproved images outside the public repository.
- [ ] Confirm the actual hosted CI result. Run Node and Chrome independently. Review all external workflow dependencies, including the HACS wrapper's upstream container reference.
- [ ] Record a successful downgrade and a recovery from a saved dashboard. Compare the browser resource version and UI to the expected build after clearing caches.

## Product and privacy

- [ ] Complete [the manual test matrix](TEST_PLAN.md), including device accessibility, a restricted account, prolonged use, multiple providers, image upload and missing integrations.
- [ ] Verify direct and strategy editing, order, visibility, named selections, optional steps and configuration loss prevention with synthetic households.
- [ ] Sign off day and night visuals, colour over photographs, motion, responsive layout, long names and localisation. Keep personal screens, private entities and keys out of public artefacts.
- [ ] Complete security review. Resolve critical and high findings. Keep unverified provider flows disabled or remove them from the candidate.
- [ ] Keep paid functionality independent. A free release may proceed independently of a commercial pilot only when the paid path is safely inert and its status is clear.

## Release mechanics

1. Obtain approval for distribution terms, version and the public content. Review the exact commit and release note diff.
2. Rebuild from a clean checkout, re-run tests and produce a SHA-256 digest. Test the final release file in a separate instance.
3. After explicit approval, create a versioned prerelease with the single JavaScript file, digest, minimum versions, update and recovery notes. Test a managed upgrade from the previous release before promotion.
4. Submit only verified free community content to an eligible catalogue. Record acceptance before changing the website. Never imply official approval based on a working custom repository.

No public release, paid deployment or catalogue submission has been authorised by this checklist.
