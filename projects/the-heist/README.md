# The Heist • Black Diamond

Serve dist/ with any static web server. No dependencies, network calls, or build step. Run `node verify.cjs` for the deterministic puzzle checks.

Each solo run has five minutes. Set three dial values, draw four paths covering the grid, repeat three increasingly long sequences, align the rings, then arm the seals, stop the needle twice and hold to open. The loot score starts at $100,000 plus $500 per full second left, less $2,500 per error with a $10,000 floor on wins.

## Challenge model

Version 1 of design(seed, order, budget) uses a 32-bit seed, ordered mechanism IDs and a 14-point budget. The solo UI uses the full default order. The generator partitions a complete walk into four paths. Board validation accepts alternative solutions. The rings are triangularly coupled, so solving from outside in takes at most 15 turns.

The most recent 100 runs on this browser include the seed, version, start time, cumulative lock splits in milliseconds, mistakes, outcome and loot. Storage is optional. For asynchronous play, persist immutable challenge definitions with generator version, per-lock difficulty, order, budget and participants. Separate private solution data from the player payload and validate submitted actions and timing on a server before generating head-to-head records. V1 trusts its local client and has no accounts or backend.
