"""Play Little Sinners through actual desktop and mobile-landscape controls."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import expect, sync_playwright

URL = os.getenv("MBN_TEST_URL", "http://127.0.0.1:8878/my-beautiful-nightmares/devtest/")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("MBN_CHROMIUM") or None, args=["--no-sandbox"]
    )
    for width, height, mobile in [(1440, 900, False), (844, 390, True)]:
        page = browser.new_page(
            viewport={"width": width, "height": height}, is_mobile=mobile, has_touch=mobile,
        )
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(URL)
        page.evaluate("""async () => {
            const {newGame,localKey} = await import('./world.mjs');
            const progress = Object.assign(newGame(),{
                chapter:2,room:'meadow',story:{cemetery:{hedge:true}},
                found:['living-doll','monster-under-the-bed','undertaker','werewolf'],
                reduceMotion:matchMedia('(hover: none)').matches
            });
            localStorage.setItem(localKey,JSON.stringify(progress));
        }""")
        page.reload()

        def button(name):
            return page.get_by_role("button", name=name, exact=True)

        def hit(locator):
            if mobile:
                locator.tap()
            else:
                locator.click()

        def done():
            while page.locator(".bubble").count():
                advance_bubble(page.locator(".bubble"))

        def images():
            page.locator("#stage img").evaluate_all("images => Promise.all(images.map(image => image.decode()))")

        def go(name):
            hit(button(f"Go to {name}"))
            expect(page.locator("#room")).to_have_text(name)
            images()
            done()

        def act(target, choice=None, ability=False, settle=True):
            if choice:
                hit(button("Abilities" if ability else "Inventory"))
                card = page.locator(f'[data-choice="{choice}"]')
                card.locator("img").evaluate("image => image.decode()")
                hit(card)
                hit(button("Return to Scene"))
            hit(page.locator(f'[data-target="{target}"]'))
            images()
            if settle:
                done()

        hit(button("Continue"))
        hit(button("Go to Cathedral Exterior"))
        expect(button("Continue to Next Chapter")).to_be_visible(timeout=10000)
        hit(button("Continue to Next Chapter"))
        expect(page.locator(".bubble")).to_contain_text("Those rotten bullies are here!")
        expect(page.locator('#stage img[src$="/lottie.webp"]')).to_be_visible()
        done()
        expect(page.locator("#chapter-title")).to_have_text("Chapter Three — Little Sinners")
        act("cathedral-soil", "monster-under-the-bed", True)
        go("Moonlit Dock")
        act("fisher", "worm")
        go("Cathedral Exterior")
        go("Cathedral Interior")
        go("Cathedral Rooftop")
        act("bucket", "living-doll", True)
        act("pole", settle=False)
        expect(page.locator(".bubble")).to_contain_text("while he's still here")
        done()
        go("Cathedral Interior")
        hit(button("Talk"))
        act("sister", settle=False)
        expect(page.locator(".bubble")).to_contain_text("Lottie! You came!")
        expect(page.locator('#stage img[src$="/lottie.webp"]')).to_be_visible()
        done()
        go("Sacristy")
        hit(button("Hand"))
        act("web")
        act("robes")
        act("sacristy-chest", "undertaker", True, settle=False)
        expect(page.locator("#panel-title")).to_have_text("Last Memory")
        page.locator(".memory-art").evaluate("image => image.decode()")
        hit(button("Close"))
        done()
        go("Cathedral Interior")
        go("Cathedral Rooftop")
        act("brother", "spider")
        act("pole")
        go("Cathedral Interior")
        hit(button("Talk"))
        act("sister")
        go("Cathedral Exterior")
        go("Moonlit Dock")
        hit(button("Hand"))
        act("dock-steps")
        act("dock-water", "worm")
        if not mobile:
            expect(page.locator(".siren-tail")).to_be_attached()
            expect(page.locator(".siren-tail")).to_have_count(0, timeout=3500)
        go("Cathedral Exterior")
        go("Cathedral Interior")
        go("Sacristy")
        act("sacristy-chest", "sacristy-key")
        go("Cathedral Interior")
        go("Cathedral Rooftop")
        act("gargoyle", "bus-ticket")
        page.reload()
        hit(button("Continue"))
        expect(page.locator("#room")).to_have_text("Cathedral Rooftop")
        act("roof-flight", "gargoyle", True)
        act("bridge")
        act("bridge-flight", "gargoyle", True)
        act("return-roof")
        act("roof-flight", "gargoyle", True)
        act("crow-feather")
        act("bridge")
        act("troll", "crow-feather")
        act("troll", "fishing-line")
        expect(page.locator("#panel-title")).to_have_text("Chapter Three — Little Sinners Complete")
        expect(page.locator('[data-target="road"]')).to_have_count(0)
        expect(page.get_by_text("Monsters discovered · 4 of 4")).to_be_visible()
        hit(button("Continue Exploring"))
        hit(button("Abilities"))
        for id in ["gargoyle", "troll", "banshee", "siren"]:
            icon = page.locator(f'[data-choice="{id}"] img')
            expect(icon).to_have_attribute("src", f"./art/ability-{id}.webp")
            icon.evaluate("image => image.decode()")
        assert not errors, errors
        page.close()
        print(f"{width}×{height} Chapter Three passed")
    browser.close()
