# Chapter One public release

My Beautiful Nightmares has one game build at `/my-beautiful-nightmares/devtest/`. The directory keeps its original name so existing game bookmarks continue to work. The promotional page opens this build through its **Play Free Demo** button.

Continue reads the existing local keys `llw-mbn-chapter-one-v1` and `llw-mbn-chapter-one-v1-manual`. Future chapters should preserve these keys and compatibility with prior saves. If the save schema changes, validate migration from existing Chapter One autosaves and manual saves before publishing.

Run the Chapter One unit, artwork, and browser playthrough tests against a local checkout before publishing future chapter changes. Verify the live build after the existing Pages workflow completes. The release baseline is the owner-approved gameplay at `e2875e1631522e7934b1531eb424bff851c36050`. Git history preserves each subsequent release revision for rollback.
