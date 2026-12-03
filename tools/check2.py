"""第2弾(v2/)の5案を最初から締め画面まで実際にタップして通す。iPhone(WebKit)で撮影、PC(Chromium)は崩れだけ撮る。
usage: (リポジトリ直下で) python3 -m http.server 8766 & python3 tools/check2.py"""
import sys
from playwright.sync_api import sync_playwright
U = 'http://localhost:8766/v2/'
ANS = {  # 各質問で押すもの
 'who': lambda pg: (pg.fill('.step:last-child [data-in=name]', 'Maria, Leo'), pg.click('.step:last-child [data-st="1"]')),
 'age': lambda pg: (pg.click('.step:last-child [data-k=age] .chip >> nth=2'), pg.click('.step:last-child [data-k=accessQ] .chip >> nth=0')),
 'areas': lambda pg: pg.click('.step:last-child .card >> nth=0'),
 'titles': lambda pg: (pg.click('.step:last-child .chip >> nth=7'), pg.click('.step:last-child .chip >> nth=1')),
 'chars': None,
 'things': lambda pg: (pg.click('.step:last-child .chip >> nth=0'), pg.click('.step:last-child .chip >> nth=1'), pg.click('.step:last-child .chip >> nth=3')),
 'food': lambda pg: (pg.click('.step:last-child [data-k=love] .chip >> nth=0'), pg.click('.step:last-child [data-k=avoid] .chip >> nth=4')),
 'pace': lambda pg: pg.locator('.step:last-child [data-range]').fill('4'),
 'merch': None,
 'contact': lambda pg: (pg.click('.step:last-child [data-k=contact] .chip >> nth=0'), pg.fill('.step:last-child [data-in=contactId]', '+34 600 000 000')),
}
SNAP = {'who', 'titles', 'food', 'contact'}
bad = []
with sync_playwright() as p:
    for eng, dev in ((p.webkit, p.devices['iPhone 13']), (p.chromium, {'viewport': {'width': 1440, 'height': 900}})):
        b = eng.launch()
        for k in 'abcde':
            pg = b.new_page(**dev); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            sp = 'is_mobile' in dev
            s = (lambda n: pg.screenshot(path=f'shots/v2{k}-sp-{n}.png')) if sp else (lambda n: None)
            pg.goto(U + k + '/', wait_until='networkidle'); pg.wait_for_timeout(800); s('0')
            for _ in range(3): pg.click('#go'); pg.wait_for_timeout(700)
            seen = []
            for _ in range(30):
                if not pg.locator('#q').count(): break
                try: sid = pg.locator('.step:last-child').get_attribute('data-id', timeout=1500)
                except Exception: break
                if sid in seen and seen[-1] == sid: pg.wait_for_timeout(600); continue
                seen.append(sid); pg.wait_for_timeout(700)
                f = ANS[sid]
                if f: f(pg); pg.wait_for_timeout(700)
                if sid in SNAP: s(sid)
                if pg.locator('#q').count() and pg.locator('.step:last-child').get_attribute('data-id') == sid:
                    (pg.click('#sk') if f is None else pg.click('#nx'))
                    pg.wait_for_timeout(250); s(f'{sid}-after') if sid in ('things', 'chars') else None
                pg.wait_for_timeout(1100 if k == 'a' else 700)
            if k == 'c':
                pg.wait_for_timeout(900); s('wrap1')
                for n in range(4): pg.click('#wr'); pg.wait_for_timeout(1300); s(f'wrap{n + 2}') if n < 2 else None
            if k == 'e':
                pg.wait_for_timeout(900); s('machine'); pg.click('#turn', force=True); pg.wait_for_timeout(1600); s('open')
            pg.wait_for_timeout(1200); s('celebrate'); pg.wait_for_timeout(5000)
            pg.screenshot(path=f'shots/v2{k}-{"sp" if sp else "pc"}-final.png', full_page=False)
            fin, stops = pg.locator('.fin').count(), pg.locator('.route li').count()
            ok = fin == 1 and stops >= 4 and not errs and len(seen) == 10
            print(eng.name, k, 'OK' if ok else 'NG', 'steps', len(seen), 'stops', stops, errs[:2])
            if not ok: bad.append(k)
        b.close()
sys.exit(1 if bad else 0)
