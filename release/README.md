# Student release

`docs/` is the generated GitHub Pages student build. It includes the landing page, finished movies, tutorial, garden and spelling rooms; creation tools remain in the private workspace. Build with `node release/build.mjs <static-candidate> <student-media-export> docs`.

`bridge.mjs` connects the original game API calls to the anonymous Google service. Personal codes arrive in the fragment, are removed immediately, and remain in session storage. They are never bundled. Each bee keeps an independent local outbox; Google revisions prevent an older device from silently replacing newer progress.

The assigned ten words and their clue metadata are cached locally. The service worker preloads their same-origin audio at low priority and reuses it. At most 160 recordings are retained. Browser storage is best effort; clearing site data removes the cache. This does not make the whole game offline: sign-in-by-code, test answers, rewards, and new rounds still require the service. Dictionary human pronunciation is currently a separate external URL and must be checked against the school filter.

Garden saves batch for 15–55 seconds; tutorial/story checkpoints batch for 12–52 seconds; movement updates are limited to 60-second intervals. Story/movie transitions carry a verified local outbox to the next page, which retries in the background. The leave warning only appears if that local backup fails. Formal test transactions and garden travel still await their required central saves. Network errors retain local changes and retry with jitter and the same request ID. Do not open the same student save on two devices simultaneously.

## Verification

Run `node --test release/cache.test.mjs google-backend/*.test.mjs`.

Live anonymous service: 25 simultaneous reads succeeded, 2.74–4.61 seconds, same assigned words returned. This is a request-burst test, not a full 25-device classroom playtest. Browser verified personal entry, opening movie, tutorial movement prompt, ten-word cache, recordings, checkpoint reload and Continue link. Full Chapter 1 walkthrough and school-network testing remain necessary.

The duplicate-write burst also completed 25/25 requests with retries: 47 busy responses, maximum 40.9 seconds, and exactly one revision increase. This checks retry safety under contention; it does not simulate 25 independent students' whole sessions.

During buffered movie playback, eight first-garden assets (about 18.7 MB) are fetched sequentially at low priority into `spelling-bee-garden-start-v1`. Data Saver skips this enhancement. No second WebGL scene is started. Bump that cache name in both the preload module and worker when these assets change; HTML, scripts and movies are not served from this cache.

For dismissal, choose **Save & finish** in the garden menu, movie controls, competition details or Hall graphics controls. Wait for “Checkpoint saved” before changing devices. This covers saved game checkpoints and submitted answers. Unsubmitted typing is temporary. If the connection drops, keep the tab open and retry. After an unexpected close, reopen with the same bee code on the same device in the same browser profile to recover pending changes before switching devices. A newer central revision takes precedence over an outdated queue.

## Classroom rehearsal
Open the teacher dashboard with the private class file and expand Class playtest. One authenticated snapshot every minute while visible reads enabled 5F rows. Check-ins use observed milestones and save activity, do not persist, and reset after an observation gap. A recent save is not proof of online presence. The roster editor is a separate snapshot.

The teacher service uses the existing teacher deployment (version 10, previous 8). To prepare a future build run `node google-backend/install-monitor.mjs <private-clasp-checkout>` after generating Teacher.js. Keep the clasp checkout private. The student endpoint runs version 9, previously 6. To update a private Code.js checkout run `node google-backend/install-recorder.mjs <private-clasp-checkout>`. Preserve the separate student and teacher routes.

On school hardware, start with a spare bee, interrupt the movie, close the lid, reopen, and check that playback resumes on request. Disconnect Wi-Fi after collecting a seed, try Save & finish, reconnect and retry. After confirmation, open the same code on another Chromebook. Refresh after submitting a test answer and check the next question and HoneyHex balance. Browser visibility simulations cannot establish physical lid or school profile behaviour.

### Beta performance
Class playtest → Performance shows the last five minutes of measurements received by Google Sheets. The browser attaches counters to normal writes only. The last 48 samples per bee are stored in the game row, with older samples dropped earlier if necessary for save capacity. Download beta CSV exports retained checkpoints with server UTC timestamps and bee IDs. Keep the export private. It contains no invitation codes, private labels, answers, free-form messages or device identifiers.

FPS counts visible 3D renders over sampled intervals of at least one second. Long gaps of a second or more are ignored. The garden caps drawing near 30 FPS. Load measures navigation to movie data, tutorial entry button, prepared garden or first Hall render. Save measures the previous successful write on that page including retries, excluding local batching and queue time. Failure counts cover game service attempts, including retried requests. Errors count runtime errors, rejected promises, movie errors and graphics failures. Measurements require a subsequent successful write. An offline or crashed tab may never report a failure. Milestones are selected tutorial checkpoints present at save time. No dedicated student heartbeat runs.
