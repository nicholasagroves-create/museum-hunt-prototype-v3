# Squirrel Jump 2.0

An original WebGL 2 woodland runner for Curiosity Works Sandbox. Requires Node 20+ to build.

Run `npm ci && npm run build` here. Serve dist/ from HTTPS or localhost. The game needs no backend. Change the cache version in sw.js with each release.

Tap to start. Tap near the amber edge to jump, hold to leap farther. Spring mushrooms launch you automatically. Space jumps, P pauses. One point per metre, ten per acorn, fifty per golden acorn. Best scores use the device's local date and browser storage. Runs are unlimited.

## Smoke test

- Try 360×800, 390×844 and 412×915 portrait. Check title, fullscreen, pause, resume, mute, and retry.
- Tap when prompted, collect the first acorn, then run off the next edge. Retry and check the best survives reload.
- Hold from the edge on later gaps. Pass the seventh platform using the mushroom. Continue through dusk.
- After the service worker finishes installing, reload offline. Verify both install icons, play and restart.
- Profile on actual mobile GPUs before drawing performance conclusions. Adaptive rendering steps down resolution, shadow mapping and reflection frequency when frames slow.
