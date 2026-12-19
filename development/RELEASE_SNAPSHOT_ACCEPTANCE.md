# Clean snapshot and runtime asset acceptance

Command:

```text
node tools/release-snapshot-acceptance.cjs
```

The validator reads the committed Git file list, the production `server.js`
resource map, `package.json` and `package-lock.json`. It does not delete or move
user files and does not treat `node_modules` as source-controlled release
content. The current run reported:

```json
{"status":"clean-tracked-runtime","serverEntries":55,"missing":[],"untracked":[]}
```

The start contract is `node server.js`, the lockfile exists, all 55 mapped
runtime resources exist, and all mapped application code/artwork is tracked.
The only installed dependency resource is classified separately as
`installed-dependency` (`node_modules/fflate/umd/index.js`).

During this audit, `server.js` was corrected to stop advertising the untracked
`assets/components/xl6009-ane.svg` artifact. XL6009 remains available through
the tracked hash-backed physical artwork in `assets/parts/`; the optional local
SVG is preserved untouched as a user-owned file.

This is a repository snapshot and runtime classification gate. A fresh machine
still needs the documented `npm ci` installation and browser permission; those
external steps are not silently claimed by this local check.
