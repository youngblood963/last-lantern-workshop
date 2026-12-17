"""Dismiss ordinary feedback via its optional keyboard shortcut; only protected
story dialogue has a clickable advancement control."""
def advance_bubble(bubble):
    if 'ordinary-dialogue' in (bubble.get_attribute('class') or ''):
        bubble.page.keyboard.press('Escape')
        if bubble.count() and 'ordinary-dialogue' in (bubble.get_attribute('class') or ''):
            bubble.page.keyboard.press('Escape')
    else:
        bubble.click()
