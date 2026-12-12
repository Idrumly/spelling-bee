# Google game storage pilot

The existing anonymous Apps Script deployment now serves the game API alongside the original save-check API. `WordBank` contains published words, approved level metadata and public media paths. `GameSaves` stores one versioned record per bee across 16 bounded JSON cells. Existing `Saves` pilot data is preserved.

Credentials are not in this repository. The deployment uses its existing `SPREADSHEET_ID` and `PILOT_TOKEN_HASH` Script Properties. An optional `BEE_TOKEN_<sha256>` property maps a future individual code to an enabled row in `Bees`. Student provisioning and the teacher dashboard are not connected yet. The sheet currently contains a pretend bee only.

`game-service.mjs` owns word selection, seed awards, fees, test answers, prizes, milestone gates and the library-memory gate. `transaction.mjs` rejects stale saves and deduplicates retries. `storage.gs` serializes updates with a script lock and writes each entire save row together. The current pilot retains ten-word garden/test rules; later review-word test schedules remain future work.

Build `Code.gs` with `build.mjs`, supplying an esbuild library path, the original pilot Code.gs, the approved student content export, and a private output directory. Upload the generated word-bank rows to WordBank, replace Code.gs in the existing Apps Script project, and update the existing deployment to a new version. No new OAuth scope is needed.

## Verification

Run `node --test google-backend/game-service.test.mjs google-backend/client.test.mjs save-check/google-save.test.mjs`.

The `/game-check/` page exercises the real game-shaped API from GitHub Pages without bundling a code. It moves only the pretend bee's saved position and never grants a reward. It is a connection preview, not the playable release. Runtime adapters, student links, teacher controls, and the student-only game build still need integration and end-to-end playtesting.

## Student beta integration

The `/spelling/play.html` build now connects to this service through `release/bridge.mjs`. `Bees` columns D and E hold the access-code SHA-256 hash and game settings JSON. Raw codes stay outside the repository and workbook. Beta Bee 01 is provisioned at Grade Level, class grade 5, starting grade 4, with automatic adjustment enabled. Teacher provisioning controls remain future work.

Version 5 uses a cached word catalog, lock-free reads for existing sessions, and a short write-lock wait with client jittered retries. The class total is cached for 30 seconds. See `release/README.md` for caching, save timing and validation limits. The earlier connection-only status above describes version 4.
