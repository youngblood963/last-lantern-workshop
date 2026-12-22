# Neon in the Snow — Stage One DEVTEST
December 21, 2026. Owner-approved present-day simplification only.

## Approved progression (later stages not implemented)
1. Restore Melody Junction, Electronic Horizons, Portrait Studio, Stereo Central and Trailhead Outfitters.
2. Restore the remaining five upper-western storefronts.
3. Major restoration projects for Sunnyside Roller Rink and Sunnyside Video Arcade.
4. Unlock Upper East Concourse once western restoration requirements are fulfilled.

Stage One has a fixed area; no milestone unlock triggers are installed yet. All mall graph records, art and major project definitions are unchanged. 1986 routing and merchants remain intact.

## Stage One behavior
After the existing opening, only Hidden Room, Employee Corridor, Employee Service Area, Upper Atrium Balcony, West Storefronts 1, the five stores, rink and arcade are accessible in the present. Blocked exits display the barrier explanation using existing scene navigation in both modes. Map inspections remain possible but cannot travel to a locked destination. Old present-day saves at a locked location relocate to the balcony, retaining inventory, cash, restoration and campaign progress; obsolete locked route history is discarded. 1986 save locations are not relocated.

Only the five storefronts expose the original Restore Location task flow and existing requirements. Furnishings, cosmetics, infrastructure projects and repurposing remain deferred; existing completed state is preserved. Ordinary and automatic construction outside scope is paused, not deleted. Past shopping remains available and furnishings may be bought and retained in inventory instead of automatically installed. DEVTOOLS is still a deliberate testing interface. The campaign clock and survival/resource model are not redesigned, meaning restricted infrastructure may make extended survival more difficult; review separately before expanding.

## Targeted tests
Run from neon-in-the-snow/devtest:
`node --test tests/stage-one.test.mjs tests/navigation.test.mjs tests/portal-samples.test.mjs tests/early-game.test.mjs tests/community-ui.test.mjs`

35 passed locally: intro and ATM persistence, 1986 graph traversal, return portal, exact present-day reachable set, blocked edge and jump guards, legacy save relocation, restoration menu, existing task completion and no early unlock. Node runtime and menu-model tests; no visual live browser test (Chromium executable unavailable). No production deployment, paid services, art or narration generation.
