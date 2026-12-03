"""5案を最初から締め画面まで実際にタップして通す。iPhone(WebKit)で撮影、PC(Chromium)は表示崩れだけ撮る。
usage: (リポジトリ直下で) python3 -m http.server 8766 & python3 tools/check.py"""
import sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:8766/'
W = 900  # アニメ待ち

def tap(pg, sel, n=0):
    pg.locator(sel).nth(n).click(); pg.wait_for_timeout(W)

def run_a(pg, s):
    tap(pg, '#go'); tap(pg, '#go'); s('intro3'); tap(pg, '#go')
    pg.fill('[data-in=name]', 'Maria, Leo'); tap(pg, '[data-st="1"]'); s('q1'); tap(pg, '#nx')
    tap(pg, '[data-k=age] .chip', 2); tap(pg, '[data-k=accessQ] .chip', 0); tap(pg, '#nx')
    tap(pg, '.card', 0); s('q3'); tap(pg, '#nx')
    tap(pg, '.step .chip', 1); tap(pg, '.step .chip', 3); tap(pg, '#nx')
    tap(pg, '#sk')
    tap(pg, '.step .chip', 1); tap(pg, '.step .chip', 3); tap(pg, '#nx')
    tap(pg, '[data-k=love] .chip', 0); tap(pg, '[data-k=avoid] .chip', 4); tap(pg, '#nx')
    pg.locator('[data-range]').fill('4'); pg.wait_for_timeout(300); s('q8'); tap(pg, '#nx')
    tap(pg, '#sk')
    tap(pg, '[data-k=contact] .chip', 0); pg.fill('[data-in=contactId]', '+34 600 000 000'); tap(pg, '#nx')

def run_b(pg, s):
    tap(pg, '.chip', 0); tap(pg, '.chip', 2); s('p1'); tap(pg, '#cta')
    for i in (0, 1, 7): tap(pg, '.pg .chip', i)
    s('p2'); tap(pg, '#cta')
    tap(pg, '.pg .chip', 1); tap(pg, '#cta')
    tap(pg, '.pg .chip', 0); tap(pg, '.pg .chip', 9); tap(pg, '.pg .chip', 9); s('p4'); tap(pg, '#cta')
    tap(pg, '[data-k=paceL] .chip', 1); tap(pg, '#cta')
    pg.fill('[data-in=name]', 'Maria, Leo'); tap(pg, '[data-k=contact] .chip', 1); pg.fill('[data-in=contactId]', '@maria'); s('p6'); tap(pg, '#cta')

def run_c(pg, s):
    pg.wait_for_selector('#qr .chip'); tap(pg, '#qr .chip')
    def text(v): pg.wait_for_selector('#tx:not([disabled])'); pg.fill('#tx', v); pg.press('#tx', 'Enter'); pg.wait_for_timeout(W)
    def one(i=0): pg.wait_for_selector('#qr .chip'); pg.wait_for_timeout(500); tap(pg, '#qr .chip', i)
    def many(*ix):
        pg.wait_for_selector('#qr [data-send]'); pg.wait_for_timeout(500)
        for i in ix: tap(pg, '#qr .chip', i)
        tap(pg, '#qr [data-send]')
    text('Maria, Leo'); one(1); one(2); s('chat'); one(0); many(0); many(1, 3);
    pg.wait_for_selector('#qr [data-skip]'); pg.wait_for_timeout(500); tap(pg, '#qr [data-skip]')
    many(0, 1); many(0); pg.wait_for_selector('#qr [data-none]'); pg.wait_for_timeout(500); tap(pg, '#qr [data-none]')
    one(3); pg.wait_for_selector('#qr [data-skip]'); pg.wait_for_timeout(500); tap(pg, '#qr [data-skip]')
    one(0); text('+34 600 000 000'); pg.wait_for_timeout(2500)

def run_d(pg, s):
    pg.wait_for_timeout(1500); s('deck')
    b = pg.locator('.cd:not(.back)').bounding_box(); x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 60, y, steps=5); s('drag'); pg.mouse.move(x + 160, y, steps=5); pg.mouse.up(); pg.wait_for_timeout(W)
    for a in ['nah', 'nah', 'yes'] + ['yes', 'must', 'nah', 'yes'] + ['nah'] * 8 + ['yes', 'nah', 'must'] + ['nah'] * 5:
        pg.wait_for_timeout(250); tap(pg, f'[data-a={a}]') if pg.locator('.acts:not(.off)').count() else None
    pg.wait_for_timeout(1500); tap(pg, '.cd:not(.back) [data-k=avoid] .chip', 4); s('special'); tap(pg, '.cd:not(.back) [data-done]')
    tap(pg, '.cd:not(.back) [data-k=titles] .chip', 0); tap(pg, '.cd:not(.back) [data-done]')
    pg.fill('.cd:not(.back) [data-in=name]', 'Maria, Leo'); tap(pg, '.cd:not(.back) [data-k=contact] .chip', 2); pg.fill('.cd:not(.back) [data-in=contactId]', 'maria@example.com'); tap(pg, '.cd:not(.back) [data-done]')
    pg.wait_for_timeout(1500); s('match'); tap(pg, '#bt')

def run_e(pg, s):
    pg.wait_for_timeout(1200); s('coach'); tap(pg, '.coach')
    def sec(i, fn): tap(pg, f'.row[data-i="{i}"]'); fn(); tap(pg, '#save')
    sec(0, lambda: (pg.fill('[data-in=name]', 'Maria, Leo'), tap(pg, '[data-k=sizeS] .chip', 1), tap(pg, '[data-k=age] .chip', 2), s('sheet')))
    s('stamped')
    sec(1, lambda: tap(pg, '#shb .chip', 0)); sec(2, lambda: tap(pg, '#shb .chip', 3)); sec(3, lambda: tap(pg, '#shb .chip', 1))
    sec(6, lambda: (tap(pg, '[data-k=contact] .chip', 0), pg.fill('[data-in=contactId]', '+34 600')))
    s('ready'); tap(pg, '#go')

ok = True
with sync_playwright() as p:
    for eng, dev in ((p.webkit, p.devices['iPhone 13']), (p.chromium, {'viewport': {'width': 1440, 'height': 900}})):
        b = eng.launch()
        for k, fn in zip('abcde', (run_a, run_b, run_c, run_d, run_e)):
            pg = b.new_page(**dev); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            tag = 'sp' if 'is_mobile' in dev else 'pc'
            pg.goto(U + k + '/', wait_until='networkidle'); pg.wait_for_timeout(600)
            shot = (lambda n, k=k, tag=tag, pg=pg: pg.screenshot(path=f'shots/{k}-{tag}-{n}.png')) if tag == 'sp' else (lambda n: None)
            shot('0')
            try:
                fn(pg, shot); pg.wait_for_timeout(1200); shot('celebrate'); pg.wait_for_timeout(4500)
                fin = pg.locator('.fin').count(); stops = pg.locator('.route li').count()
                pg.screenshot(path=f'shots/{k}-{tag}-final.png')
            except Exception as e:
                fin, stops = 0, 0; errs.append(repr(e)[:300]); pg.screenshot(path=f'shots/{k}-{tag}-FAIL.png')
            good = fin == 1 and stops >= 4 and not errs; ok &= good
            print(tag, k, 'OK' if good else 'NG', f'fin={fin} stops={stops}', errs[:2])
            pg.close()
        b.close()
sys.exit(0 if ok else 1)
