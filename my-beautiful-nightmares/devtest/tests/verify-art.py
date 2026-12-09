"""Decode and verify the Chapter One runtime art, including alpha and grayscale."""
from pathlib import Path

from PIL import Image, ImageChops


art = Path(__file__).resolve().parents[1] / "art"
opaque = {
    "basement", "backyard", "bedroom", "door", "kitchen", "living", "porch",
    "street", "yard", "forest", "meadow", "picnic", "tea",
}
transparent = {
    "bed-monster", "doll", "double", "guide", "lottie", "neighbor", "shadow",
    "shelf", "shelf-empty", "filigree", "wordmark", "item-music-left", "item-music-right", "item-music",
    "item-flashlight", "item-battery", "item-light", "item-cookie", "item-key",
}
grayscale = (opaque - {"forest", "meadow", "picnic", "tea"}) | {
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
        else:
            assert im.mode == "RGB", name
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
print("Verified the title artwork and three transparent cursor icons.")
