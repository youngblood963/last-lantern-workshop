from pathlib import Path
from io import BytesIO
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

file = Path(__file__).resolve().parents[1] / 'index.html'

def assert_background_image(locator, filename):
    assert locator.is_visible(), filename
    info = locator.evaluate("""async (el) => {
      const style = getComputedStyle(el);
      const url = style.backgroundImage.match(/^url\\(["']?(.*?)["']?\\)$/)?.[1];
      if (!url) return {url:null,width:0};
      const img=new Image();img.src=url;await img.decode();
      return {url:img.src,width:img.naturalWidth,height:img.naturalHeight};
    }""")
    assert info['url'].endswith('/'+filename), info
    assert info['width'] > 0 and info['height'] > 0, info

def assert_drawn(locator, filename):
    assert_background_image(locator, filename)
    before=Image.open(BytesIO(locator.screenshot(animations="disabled"))).convert("RGB")
    locator.evaluate("(el) => el.style.backgroundImage = 'none'")
    after=Image.open(BytesIO(locator.screenshot(animations="disabled"))).convert("RGB")
    locator.evaluate("(el) => el.style.removeProperty('background-image')")
    changed=sum(1 for pix in ImageChops.difference(before,after).getdata() if max(pix)>12)
    assert changed>100, (filename,changed)
    print(f"{filename} is visibly rendered ({changed} changed pixels)")

with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(file.as_uri())
    assert page.locator(".back").evaluate("(img) => img.complete && img.naturalWidth > 0")
    assert page.locator("#time").inner_text()=="8:00 AM"
    assert_drawn(page.locator(".item-photo"),"curios.png")
    assert_background_image(page.locator("#customer"),"customers.png")
    assert_background_image(page.locator("#counter-object"),"curios.png")
    page.get_by_role("button",name=r"Pay £",exact=False).click()
    assert page.locator("#time").inner_text()=="8:45 AM"
    assert_background_image(page.locator(".shelf-slot.occupied"),"curios.png")
    page.locator(".shelf-slot.occupied").click()
    page.get_by_role("button",name="Keep in personal case").click()
    assert_background_image(page.locator("#prize-art"),"curios.png")
    assert page.locator("#time").inner_text()=="8:45 AM"
    page.reload()
    assert_background_image(page.locator("#prize-art"),"curios.png")
    assert page.locator("#time").inner_text()=="8:45 AM"
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert_drawn(page.locator(".item-photo"),"curios.png")
    assert not errors, errors
    browser.close()
print("Brass Broker rendered-art smoke passed: customer, counter, item photo, shelves, personal case, reload, mobile width.")

