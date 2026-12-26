# The Heist • Operation Onyx

Serve dist/ with any static web server. No dependencies, external requests or build step. Run `node verify.cjs` for the puzzle checks. The bundled bolt bank is ready to play. To rebuild it offline, run `node make-bank.cjs` and repeat verification.

## Missions

- Onyx gives five minutes for Laser Refraction IV, Sliding Bolts IV, Code Breaker III, Pressure Plates IV, Dual Stabilizers II and the final release.
- Training preserves the original Black Diamond vault with its own best times.
- Build Vault lets a player spend up to 100 credits on one to ten locks from the five new mechanisms, with repeats. Levels 1–5 cost 5, 10, 15, 25 and 40. The release is always last and free. Launching saves the layout locally.

## Scoring

For Onyx and custom games each rejected submission deducts five seconds. Three consecutive misses at a lock cause a ten-second lockdown while the clock runs. A hint deducts 15 seconds. A confirmed skip deducts 60 seconds and $40,000 and excludes the run from best times. The final release cannot be skipped.

A win earns $100,000 plus $500 per full second remaining, minus $2,500 per error and any skip deductions, with a $10,000 minimum. Clean unassisted runs in the new modes add $25,000. The summary separates elapsed time from clock deductions. Best times include penalties and are grouped by mode and ordered layout.

## Challenge model

Version 2 mission(seed, deck, bank) accepts a 32-bit seed and ordered mechanism/level pairs. Replay rerolls the seed. Mirror search follows the ray and branches on unseen orientations. Sliding Bolts uses breadth-first search with a slide of any length counting once. Code Breaker narrows distinct-digit candidates until exactly one fits all clues. Pressure Plates enumerates first-row patterns and forces subsequent rows. Dual Stabilizers requires five continuous seconds of tracking. One-finger mode slows the bands. A hint automates the right grip.

The game stores up to 100 runs in local browser storage. Each includes seed, version, mode, layout, elapsed time, cumulative splits, hints, skips, mistakes and loot. Future asynchronous competition should persist versioned immutable challenges and validate actions and timing server-side. This build is local single-player with no accounts, remote opponents or shared records.
