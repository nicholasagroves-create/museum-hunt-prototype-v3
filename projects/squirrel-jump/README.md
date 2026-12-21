# Squirrel Jump 2.5.5

An original WebGL 2 woodland runner for Curiosity Works Sandbox. Requires Node 20+ to build.

Run `npm ci && npm run build` here. Serve dist/ from HTTPS or localhost. Solo play needs no backend. The optional shared leaderboard uses the separate scores service. Change the cache version in sw.js with each release.

Tap to start. Tap near the amber edge to jump, hold to leap farther. Spring mushrooms launch you automatically. Tap Duck for a short slide or hold it to stay low. Space jumps, Down or S ducks, and P pauses. One point per metre, ten per acorn, fifty per golden acorn. Best scores use the Eastern date and local browser storage. Runs are unlimited.

## Stages

The first nine stages last 750 points each. Each handoff keeps moving for 1.4 seconds without scoring or collisions. The view settles before hazards appear. The total carries through the transition, including points above the mark.

1. Branch Run introduces beetles to jump and owls to duck under. High acorns reward held jumps.
2. Squirrel Vision moves into first person. Use the amber edge and cues to judge takeoff.
3. Timber Rush returns to the side camera on a continuous path. Jump orange barriers and duck under teal gates.
4. Sky Ride starts at 2,250. The squirrel jumps onto a blue jay. Tap once per wingbeat to rise, and glide between taps. Thread the gaps between thorns. At 3,000 the squirrel dismounts onto an autumn leaf.
5. Leaf Racers and its Forest Frenzy segment use the left Up and Down buttons to select lanes. Slide between them or tap either one. Tap Jump on the right to clear logs. Mushrooms launch automatically. Keyboard uses Up, Down and Space.
6. Tree Climber scrolls vertically. Tap or use Space to swap trunks before branches and spiders.
7. River Rapids uses three channels. Press Left or Right once per lane. Press Jump to clear crossbars. Keyboard uses Left, Right and Space.
8. Spider Canyon swings automatically. Tap once when the ring turns green to arc onto the next vine. The squirrel grabs it automatically.
9. Midnight Escape uses moonlight and a heartbeat. Fireflies illuminate takeoff and landing just before a gap.
10. Forest Frenzy switches between Timber Rush, Leaf Racers, Tree Climber, Spider Canyon and Sky Ride every 250 points starting at 6,750. At 8,000 points Branch Run returns with cumulative speed.

## Practice

Open `/?practice=all` to test any stage for this page only. This public shortcut leaves earned unlocks and ranked scoring unchanged.

Reach a stage in a ranked game to unlock it in this browser. Branch Run starts unlocked. Practice starts at the selected stage's first-lap speed, with a moving introduction. Finish or retry that stage without changing unlocks, personal bests or public scores. Choose Start ranked run to return to competition. Clearing site storage clears unlocks.

Speed follows total points across stages and laps. Higher scores also shorten timing windows and narrow the flight gaps. Transitions are automatic and award no points.

## Smoke test

- Try 360×800, 390×844 and 412×915 portrait. Check title, fullscreen, pause, resume, mute, and retry.
- Tap when prompted, collect the first acorn, then run off the next edge. Retry and check the best survives reload.
- Hold from the edge on later gaps. Use the mushroom at the end of the fourth branch. Continue through dusk.
- Verify missed and cleared hazards, quick jumps versus high acorn pickups, all ten transitions, and pause during a breather.
- After the service worker finishes installing, reload offline. Verify both install icons, play and restart.
- Profile on actual mobile GPUs before drawing performance conclusions. Adaptive rendering steps down resolution, shadow mapping and reflection frequency when frames slow.

## Daily leaderboard

Build the static site separately from the Node service in scores/. Set REDIS_URL privately to an isolated Redis-compatible store and GAME_ORIGIN to the exact HTTPS game origin. The API listens on PORT and serves GET /health and POST /daily. Run npm ci and node server.mjs in scores/. Run node --test there to check the replay fixtures.

The public board shows the top 100 and the caller's own rank. Posting is optional. A browser-generated random key identifies a player, with a daily digest in the score store. Names are public and unique for the Eastern day. Ties favor earlier submissions. Old keys expire 28 hours after the last write. The free store has no disk persistence. Changing browsers or clearing storage creates another player. Input verification checks physics, not human identity.

The browser and server share scores/engine.mjs. Only rules 7 submissions enter the release leaderboard. Older builds must reload and start a new run. The daily board, nickname reservations and local best are scoped to this release. Deploy the verifier before the static client when changing rules. Events encode the 120 Hz tick times eight plus the input code (jump 0, release jump 1, duck 2, release duck 3, pause 4, steer 5–7). In Leaf Racers, 0 switches lanes and 2 jumps. In Tree Climber, 0 changes walls. In Spider Canyon, 0 launches on the forward swing. Accepted runs must finish on the declared tick. The service discards inputs after replay. Payload limits allow up to 12,000 events and 60 minutes of simulated play.
