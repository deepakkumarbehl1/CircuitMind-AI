# Expanded manufacturer header checks

The [C6 v1.2 guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/esp32-c6-devkitc-1/user_guide.html#header-block)
and [S3 v1.1 guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#header-block)
were compared with the existing exact board definitions. The S3 comparison
covers N8, N8R2 and N16R8. N8R8 remains unverified.

Together with the C3 and P4 comparisons, six board definitions have 234
matching header functions. This does not establish complete electrical
verification. N16R8's reserved memory pins remain locked.

The pinned C3, C6 and S3 drawings contain 106 distinct header marks.
`node tools/verify-board-illustration-centers.cjs` measures their pixel
centers from the original artwork and checks the stored coordinates.
`node --test board-art-centers.test.js` checks every corresponding canvas
projection and aligned pin-map label. These are illustration coordinates,
not measured PCB coordinates. Source licensing is recorded in
`third_party/espressif-board-layouts/NOTICE.md`.

`node tools/browser-header-documentation.cjs` checks the production
inspector and pin maps. Screenshots and the browser result are included here.
Full manufacturer electrical verification remains incomplete.
