# Classroom performance study

Use **Teacher dashboard → Class playtest → Performance** during a session. Export the CSV before older checkpoints roll off. The dashboard refreshes every minute and considers five minutes of saves. It separates rendering in the latest scene from recent save and error history across scenes.

| What the class experiences | Measurement | First thing to investigate |
| --- | --- | --- |
| Jerky camera or dais | Active rendered intervals, elapsed milliseconds, average FPS, count over 100 ms, longest interval | Rendering workload if repeated across players |
| Smooth movement while waiting for a pod | Time near an eligible pod with a missing model until model ready or illustration fallback | Cold downloads, streaming queue, decoding |
| Waiting on a test flower | Model preparation after the turn, excluding intentional turn and rise | Which species repeats across devices |
| Delay getting a question | Time awaiting the current question response | Request queue, connection and server time combined |
| Delay saving | Previous successful write duration including its retries | Compare class-wide peaks with failed requests |

## Rules for interpretation

- Version 2 uses visible animation runs. Hall keystrokes, stationary redraws and voluntary sleeps contribute no frame intervals. The garden targets about 30 FPS. A real visible gap over one second stays in the sample. FPS is blank below one second of accumulated animation. A stall may still be present. Render calls are a proxy for screen presentation.
- Initial flags are under 20 FPS, three stalls over 100 ms or one at least 500 ms, a flower or question wait of at least two seconds, a save of at least five seconds, or any failure or error. These are investigation prompts, not diagnoses.
- Each accepted save carries bounded numeric counters, the longest observed flower wait with its catalogue number and fallback status, and the most recent question timing. No extra student requests, typed text, URLs or device identifiers. A missing value is not zero. The CSV adds a flower name locally. It cannot rank every flower by average load since it retains only the longest completed wait per checkpoint. A failed load with no subsequent save can be invisible.
- Keep version 1 FPS out of comparisons. For version 2 compare each scene separately. Pool intervals as 1000 × sum(frames) / sum(active_ms). Compare stalls per active minute, medians and upper-tail waits, and count distinct reporting bees. Do not treat save samples as independent students.

## Next trial

1. Use the same Chromebook and test round twice, first with uncached graphics and then after Download flower graphics. Keep graphics settings fixed.
2. Pause between letters and between questions. Verify no artificial stalls. Compare the pan, turn and flower reveal with the observed waits.
3. Export each run separately. A faster warm run suggests asset delivery contributes. Slow warm model preparation warrants a decoding and GPU trace. Simultaneous long saves warrant a separate backend timing check.
4. Deploy the numeric field allowlist to the save services before releasing the recorder and dashboard. Verify a disposable bee on each backend, including the old-client case. No change to the student links is required.
