# Squirrel Jump 2.0

An original WebGL 2 woodland runner for Curiosity Works Sandbox. Requires Node 20+ to build.

Run `npm ci && npm run build` here. Serve dist/ from HTTPS or localhost. The game needs no backend. Change the cache version in sw.js with each release.

Tap to start. Tap near the amber edge to jump, hold to leap farther. Spring mushrooms launch you automatically. Tap Duck for a short slide or hold it to stay low. Space jumps, Down or S ducks, and P pauses. One point per metre, ten per acorn, fifty per golden acorn. Best scores use the device's local date and browser storage. Runs are unlimited.

## Stages

Every 500 points the course pauses for 3.5 seconds. The total carries through the transition, including points above the mark.

1. Branch Run introduces beetles to jump and owls to duck under. High acorns reward held jumps.
2. Squirrel Vision moves into first person. Use the amber edge and cues to judge takeoff.
3. Timber Rush returns to the side camera on a continuous path. Jump orange barriers and duck under teal gates.

Each stage accelerates by up to 42%. Each complete circuit raises starting speeds another 6.4% of base speed, up to four increases.

## Smoke test

- Try 360×800, 390×844 and 412×915 portrait. Check title, fullscreen, pause, resume, mute, and retry.
- Tap when prompted, collect the first acorn, then run off the next edge. Retry and check the best survives reload.
- Hold from the edge on later gaps. Use the mushroom at the end of the fourth branch. Continue through dusk.
- Verify missed and cleared hazards, quick jumps versus high acorn pickups, all three transitions, and pause during a breather.
- After the service worker finishes installing, reload offline. Verify both install icons, play and restart.
- Profile on actual mobile GPUs before drawing performance conclusions. Adaptive rendering steps down resolution, shadow mapping and reflection frequency when frames slow.
