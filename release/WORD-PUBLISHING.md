# Word publishing

Create, record and approve words in the private teacher workspace. Open **Words → Publish words** to see missing recordings, personal-word counts and workspace next-garden previews. Download the publishing package when ready. The package is private; do not commit it.

Daily-writing words are intentional teacher choices. Ready personal words take priority regardless of grade or level approval. Missing clues/audio stay queued. Shared-bank filler still uses approved levels. Existing seeds are not collected twice. Lumen's introductory hive remains first.

## Word recording format

Keep the original files in the private workspace. Both the full build and incremental publisher use FFmpeg with libmp3lame to create 64 kbps mono MP3s. Install ffmpeg on PATH or set FFMPEG_PATH to its executable before publishing. For the current Windows workspace, run this from the spelling-bee repository in PowerShell.

```powershell
$env:FFMPEG_PATH = (Resolve-Path '../teaching-story/outputs/pages-media-tools/node_modules/ffmpeg-static/ffmpeg.exe').Path
```

Public word filenames use the SHA-256 of the original recording so existing Google rows and saved rounds retain their URLs. Already compressed 64 kbps mono MP3s pass through unchanged. Only the five word recording fields go through this step. Tutorial scenes sharing a word clip reuse the same MP3.

## Publish new words with audio

In the signed-in teacher workspace, choose **Words → Publish words → Download new words with audio**. This compares the approved catalog with GitHub Pages and downloads the difference. Keep the bundle private. It includes original recordings and excludes assignments. Run the command below without LIVE_INPUTS_JSON. Bundled recordings require no token. Compare the output with the live WordBank and append only the new rows after verifying Pages. For report.repaired entries, merge only the listed recording fields into the existing WordBank JSON after checking the live text and voice. Skip the assignment steps for this workflow.

## Prepare a release

Run from this repository:

```text
node release/prepare-words.mjs PACKAGE_JSON docs/student-content.json PRIVATE_OUTPUT LIVE_INPUTS_JSON
```

For legacy packages without bundled recordings, the audio endpoints also require teacher identity. Prefer the signed-in download above. For service-compatible endpoints provide the temporary Sites export token on stdin, never in a command argument or saved file. The tool downloads from the existing private teacher site. Output must be outside this repository.

The optional private live-inputs file has `mapping` (workspace bee ID to Google bee ID) and `saves` (current GameSaves JSON snapshots). No guessed matching: unmapped bees are reported. Snapshots must be refreshed before applying assignments. Prepared settings retain unrelated current settings; names never enter the public catalog.

The tool validates audio response type and byte size, deduplicates recordings by content hash and prepares:

- `student-content.json` and new `media/` files for GitHub Pages.
- `word-bank-rows.json` for Google WordBank.
- `private-assignments.json` with next-garden previews, expected save revisions and proposed settings.
- `report.json` with added and retained words and unmapped bees.

The publisher appends new words and fills missing audio slots on existing words when text and voice match. Published text, existing recordings, scenes and movies stay unchanged. Edits to existing published words are retained on the creation site, not applied by this tool. This protects in-progress gardens until versioned word updates are available.

## Apply in order

1. Review the report and live previews. Resolve unready gardens and unmapped bees. A workspace preview is not evidence of current Google progress.
2. Copy only `student-content.json` and the new `media/` files into `docs/`. Do not copy any private JSON files.
3. Commit/push the student assets, await successful Pages deployment and verify the new media URLs.
4. Back up the existing Google WordBank, then apply the prepared word rows. Do not delete earlier words. Allow the server word cache up to 60 seconds to refresh.
5. Re-read each mapped bee's current settings and save revision. If either changed since preparation, rebuild the private assignment plan. Apply settings only to column E of that bee's Bees row. Never change its ID, access hash, enabled flag, or GameSaves row.
6. The Google backend adopts current server settings only after a perfect test when creating the next garden. Existing rounds, attempts, balances and rewards are preserved. Duplicate requests do not apply assignments twice.

The backend wrapper must be deployed with the `latestSettings` support in this release before step 5. No automatic public publishing endpoint is exposed. Publishing remains an assisted release, not a browser button that pushes directly to GitHub or Google.

## Checks

```text
node --test release/*.test.mjs google-backend/*.test.mjs
```

The private creation workspace also tests personal-word priority, missing-audio queues, privacy allowlists and a 400-word package.
