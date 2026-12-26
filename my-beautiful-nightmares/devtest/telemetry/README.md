# MBN anonymous event requests

The game requests one fixed text file when a new campaign begins, a saved game is loaded from the title screen, or the final title appears. Chapter transitions and chapter replays are excluded. These events count actions, not unique people or verified completions.

Requests omit credentials and referrers, contain no identifiers or save data, and respect Do Not Track and Global Privacy Control. Failed requests are ignored. The hosting provider can still process ordinary network metadata under its existing logging policies.

Use Cloudflare request analytics filtered to each exact path under /my-beautiful-nightmares/devtest/telemetry/. Counts may be sampled, delayed, blocked, or inflated by direct requests. Exclude known internal traffic where supported. Existing Lantern Keeper reports do not yet include these paths explicitly. Add them to its reporting queries separately after review.

Run the unit tests with node --test game-telemetry.test.mjs from the game directory.
