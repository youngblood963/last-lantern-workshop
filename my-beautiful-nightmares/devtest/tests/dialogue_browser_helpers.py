"""Dismiss ordinary feedback via its optional keyboard shortcut; only protected
story dialogue has a clickable advancement control."""
def advance_bubble(bubble):
    if 'ordinary-dialogue' in (bubble.get_attribute('class') or ''):
        if bubble.page.locator('#cancel').is_visible():
            # Escape would clear an intentionally retained item selection.
            bubble.wait_for(state='detached',timeout=30000)
        else:
            bubble.page.keyboard.press('Escape')
    else:
        bubble.click()
