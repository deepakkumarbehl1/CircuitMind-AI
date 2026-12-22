# Runtime dependency licensing inventory

Versions are taken from the committed lockfile; this is not legal advice. Direct packages are `@resvg/resvg-js` 2.6.2 (MPL-2.0), `@xmldom/xmldom` 0.9.12 (MIT), `fflate` 0.8.4 (MIT), `playwright` 1.66.0 (Apache-2.0), and `sharp` 0.35.6 (Apache-2.0). Transitive packages include `playwright-core`, `semver`, `tslib`, `detect-libc`, `@emnapi/runtime` and platform-specific `sharp` packages; `libvips` carries LGPL terms.

The final release must collect authentic LICENSE/NOTICE files from the exact installed/shipped tree, retain the lockfile, and include only packages actually distributed. The final notice bundle is not yet claimed complete.


## Release notice collection

The [manifest](../third_party/npm-notices/manifest.json) records the locked tree and authentic installed-platform license files with hashes. Three packages without a bundled license use a labelled companion upstream notice. Run `node tools/release-notice-audit.cjs` after installing the lockfile. Other platforms' optional dependencies require their own notices if bundled. `npm audit --json` reported zero known vulnerabilities during release review.
