# XL6009 illustrated pin review

The annotated image on page 1 of the [ANE manual](https://www.aneindia.com/wp-content/uploads/2014/10/XL6009-Manual.pdf#page=1)
shows IN+ at top left, IN- at bottom left, OUT+ at top right and OUT- at
bottom right. The local source PDF SHA-256 was
`5e43cd6ccaa8c8126bef087273d13df2557f51cda29c7d40473b8c5cfde60877`.
The PDF is not redistributed here.

The original CircuitMind SVG uses the same relative corners. Its SHA-256 is
`bf0e1cca65c18d4664a0bd1dbfc54df0cf3b4df82bdce6ad5e5129f5424d1b72`.
The coordinates in the component definition refer to that drawing. They do not
establish measured PCB coordinates, a specific board revision or electrical
ratings. The inspector and pin map retain that limitation.

The [browser capture](01-xl6009-source-review.png) shows the source link and
warning in Circuit Studio. `node tools/browser-artwork-final.cjs` checks the
inspector and pin-map link. `node --test pin-agreement.test.js` verifies the
artwork hash, drawing coordinates and rejection of changed mappings.
The full regression suite passed 423 tests and the acceptance validator passed
41 focused tests.
