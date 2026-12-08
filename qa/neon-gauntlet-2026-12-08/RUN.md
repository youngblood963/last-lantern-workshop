# Reproducing or resuming the Gauntlet

Use repository commit `2b67b5d` as the game baseline. Copy `gauntlet.mjs`, `controlled-gauntlet.mjs` and `maintenance-gauntlet.mjs` to `neon-in-the-snow/devtest/` in a disposable worktree. Run with Node 24. The game modules are used directly and the harness never reads a browser or owner save.

- Fresh run: `node neon-in-the-snow/devtest/gauntlet.mjs NEW_OUTPUT_DIRECTORY`
- Resume from a checkpoint: `node neon-in-the-snow/devtest/gauntlet.mjs NEW_OUTPUT_DIRECTORY /path/to/day-25.json`
- Resume preserves the saved stats, mode, inventory, completed work and recorded randomness. New random outcomes after resumption use the game RNG. Keep all original checkpoint journals in addition to the resumed journal.
- Projection: `node neon-in-the-snow/devtest/maintenance-gauntlet.mjs /path/to/day-30.json maintenance.json`
- Controlled checks: create a fresh `gauntlet-output` directory and run `node neon-in-the-snow/devtest/controlled-gauntlet.mjs`.

The archived checkpoint files contain playable local-save data. Use only in an isolated browser profile.
