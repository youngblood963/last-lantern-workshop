"""Decode and verify the Chapter One runtime art, including alpha and grayscale."""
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
transparent |= illustrated
grayscale = (opaque - {"forest", "meadow", "picnic", "tea", "title-screen", "study"}) | {
    "neighbor", "shelf", "shelf-empty",
}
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
