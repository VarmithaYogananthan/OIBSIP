"""Check the all-levels hub on the project-hosting path."""
import argparse
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base-url', required=True)
parser.add_argument('--chromium', required=True)
parser.add_argument('--screenshots', type=Path)
args = parser.parse_args()
base = args.base_url.rstrip('/') + '/'
static = [
    'WebDev-L1-LandingPage/', 'WebDev-L1-Portfolio/', 'WebDev-L1-TemperatureConverter/',
    'WebDev-L2-Calculator/', 'WebDev-L2-TributePage/', 'WebDev-L2-TodoApp/',
]
guides = ['LEVEL2_README.md', 'WebDev-L3-PizzaDelivery/README.md']

with sync_playwright() as pw:
    chrome = pw.chromium.launch(executable_path=args.chromium, headless=True,
                                 args=['--no-sandbox', '--no-zygote', '--single-process'])
    page = chrome.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    assert page.goto(base).ok
    expect(page.get_by_role('heading', level=1)).to_have_count(1)
    expect(page.locator('article.card')).to_have_count(8)
    for width in (320, 390, 768, 1440):
        page.set_viewport_size({'width': width, 'height': 950})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        for link in page.locator('.card-link').all():
            expect(link).to_be_visible()
        if args.screenshots and width in (390, 1440):
            args.screenshots.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=str(args.screenshots / f'OIBSIP-showcase-{width}.png'), full_page=True)
    page.keyboard.press('Tab')
    expect(page.get_by_role('link', name='Skip to content')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#main')).to_be_focused()
    for path in static:
        assert page.goto(base).ok
        page.locator(f'a[href="{path}"]').click()
        assert page.url == urljoin(base, path), path
        expect(page.get_by_role('heading', level=1).first).to_be_visible()
    for path in guides:
        assert page.goto(base).ok
        expect(page.locator(f'.card-link[href="{path}"]')).to_be_visible()
        assert page.request.get(urljoin(base, path)).ok, path
    assert not errors, errors
    chrome.close()

print('Showcase verified: eight cards, four viewport widths, keyboard navigation and every project link.')
