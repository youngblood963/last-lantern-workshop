"""Decode and verify the runtime art, including alpha and grayscale."""
from pathlib import Path

from PIL import Image, ImageChops


art = Path(__file__).resolve().parents[1] / "art"
opaque = {
    "basement", "backyard", "bedroom", "door", "kitchen", "living", "porch",
    "street", "study", "yard", "title-screen", "forest", "meadow", "picnic", "tea",
}
transparent = {
    "study-chest-open", "study-door-opening", "mumbles", "bed-monster", "doll", "double", "guide", "lottie", "neighbor", "shadow",
    "shelf", "shelf-empty", "filigree", "wordmark", "item-music-left", "item-music-right", "item-music",
    "item-flashlight", "item-battery", "item-light", "item-cookie", "item-key",
}
illustrated = {
    *(f"item-{name}" for name in ("music-left","music-right","music","flashlight","battery","light","cookie","key","chest-key","broken-bell","clapper","repaired-bell","study-key")),
    *(f"tool-{name}" for name in ("eye","hand","talk","inventory","abilities","sanctuary","options")),
    *(f"ability-{name}" for name in ("living-doll","monster-under-the-bed","shadow-creature","doppelganger","mumbles")),
}
chapter_two_scenes = {
    "cemetery-entrance": (1672, 941), "graveyard": (1672, 941), "cottage-front": (1670, 941),
    "cottage-rear": (1670, 942), "cottage-interior": (1670, 941), "mausoleum": (1672, 941),
    "mausoleum-lidless": (1672, 941), "wolf-meadow": (1672, 941), "meadow-cleared": (1672, 941),
    "cemetery-entrance-open": (1672, 941), "casket-empty": (1536, 1024), "casket": (1536, 1024), "last-memory": (1254, 1254),
}
illustrated |= {f"item-{name}" for name in (
    "toy", "cottage-key", "shovel", "ointment", "nightshade", "tonic", "treatment",
    "toe", "rib", "jaw", "bones", "crowbar"
)}
illustrated |= {f"ability-{name}" for name in ("undertaker", "werewolf", "skeleton", "zombie")}
alpha_overlays = {
    "werewolf-itchy", "werewolf-well", "undertaker-true", "undertaker-human", "grave-filled",
    "bench-shadow", "grave-open", "sarcophagus-lid", "zombie", "skeleton",
}
transparent |= illustrated | alpha_overlays
grayscale = (opaque - {"forest", "meadow", "picnic", "tea", "title-screen", "study"}) | {
    "neighbor", "shelf", "shelf-empty",
}
opaque |= chapter_two_scenes.keys()
assert {p.stem for p in art.glob("*.webp")} == opaque | transparent
for name in sorted(opaque | transparent):
    with Image.open(art / f"{name}.webp") as im:
        assert im.format == "WEBP", name
        im.load()
        if name in transparent:
            assert im.mode == "RGBA", name
            low, high = im.getchannel("A").getextrema()
            assert low == 0 and high >= 250, name
            if name in illustrated:
                assert im.size == (256, 256), name
                x1,y1,x2,y2 = im.getchannel("A").getbbox()
                assert 0 < x1 < x2 < 256 and 0 < y1 < y2 < 256, name
        else:
            assert im.mode == "RGB", name
        if name in chapter_two_scenes:
            assert im.size == chapter_two_scenes[name], name
        if name == "study":
            assert im.size == (1672, 941)
            red, _, blue = im.split()
            assert ImageChops.difference(red,blue).getextrema()[1] <= 8
        if name in grayscale:
            red, green, blue = im.convert("RGB").split()
            assert ImageChops.difference(red, green).getextrema()[1] <= 1, name
            assert ImageChops.difference(red, blue).getextrema()[1] <= 1, name
print(f"Decoded and verified {len(opaque | transparent)} images.")

for name in ("eye", "hand", "talk"):
    with Image.open(art / f"cursor-{name}.png") as im:
        im.load()
        assert im.mode == "RGBA" and im.size == (32, 32)
        assert im.getchannel("A").getextrema() == (0, 255)
with Image.open(art.parent.parent / "poster.webp") as poster:
    poster.load()
    assert poster.size == (1672, 941)
with Image.open(art / "title-screen.webp") as title:
    assert title.size == (1672, 941)
print("Verified the title artwork and three transparent cursor icons.")

for name, expected_duration, expected_frames in (
    ("doll-crawl", 3600, 13), ("bed-dig", 3800, 13),
    ("razor-claws", 3200, 9), ("helping-hand", 3200, 9), ("rot", 3200, 9), ("wolf-startle", 3200, 9),
    ("doll-porch", 3200, 9), ("mumbles-porch", 3200, 9),
):
    with Image.open(art / f"{name}.gif") as effect:
        assert effect.format == "GIF" and effect.n_frames == expected_frames and "loop" not in effect.info, name
        duration = 0
        seen = set()
        for index in range(effect.n_frames):
            effect.seek(index)
            duration += effect.info["duration"]
            frame = effect.convert("RGBA")
            assert frame.getpixel((0,0))[3] == 0, (name,index)
            assert bool(frame.getbbox()) == (index < effect.n_frames-1), (name,index)
            seen.add(frame.tobytes())
        assert duration == expected_duration and len(seen) == effect.n_frames, name
print("Verified the one-shot ability GIFs and each illustrated frame.")
