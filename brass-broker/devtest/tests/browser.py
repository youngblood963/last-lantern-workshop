from pathlib import Path
from playwright.sync_api import sync_playwright

file = Path(__file__).resolve().parents[1] / 'index.html'
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(file.as_uri())
    assert page.locator(".back").evaluate("(img) => img.complete && img.naturalWidth > 0")
    assert page.locator("#time").inner_text() == "8:00 AM"
    assert page.locator("#trade-panel h2").is_visible()
    page.get_by_role("button", name="Pass", exact=True).click()
    assert page.locator("#time").inner_text() == "8:45 AM"
    page.locator("#prize-case").click()
    assert page.locator("#dialog").is_visible()
    page.locator("#dialog-close").click()
    page.reload()
    assert page.locator("#time").inner_text() == "8:45 AM"
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.get_by_role("button", name="Pass", exact=True).is_visible()
    assert not errors, errors
    browser.close()
print("Brass Broker browser smoke passed: scene, interaction clock, personal collection, reload, mobile width.")
