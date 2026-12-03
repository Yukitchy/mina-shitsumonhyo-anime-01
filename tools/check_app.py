"""本番 app/ を導入→10問→締め画面まで通す。送信はルートで横取りして中身だけ検査（本番シートに試験行を入れない）。
usage: python3 tools/check_app.py [URL]  既定は http://localhost:8765/app/"""
import sys, urllib.parse
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/app/'
L = '.step:last-child '
ANS = {
 'who': lambda pg: (pg.fill(L + '[data-in=name]', 'Maria, Leo'), pg.fill(L + '[data-in=home]', 'Madrid, Spain'), pg.click(L + '[data-st="1"]')),
 'age': lambda pg: (pg.click(L + '[data-k=age] .chip >> nth=2'), pg.click(L + '[data-k=accessQ] .chip >> nth=0')),
 'areas': lambda pg: (pg.click(L + '.tile >> nth=0'), pg.click(L + '.tile >> nth=1'), pg.click(L + '.tile >> nth=4'), pg.fill(L + '.other', 'Kichijoji')),
 'titles': lambda pg: (pg.click(L + '.chip >> nth=7'), pg.click(L + '.chip >> nth=1')),
 'chars': lambda pg: pg.fill(L + '[data-in=chars]', 'Gojo'),
 'things': lambda pg: (pg.click(L + '.chip >> nth=0'), pg.click(L + '.chip >> nth=1'), pg.click(L + '.chip >> nth=3'), pg.click(L + '.chip >> nth=9')),
 'food': lambda pg: (pg.click(L + '[data-k=love] .chip >> nth=0'), pg.click(L + '[data-k=avoid] .chip >> nth=4')),
 'pace': lambda pg: pg.locator(L + '[data-range]').fill('4'),
 'merch': lambda pg: (pg.fill(L + '[data-in=date]', '2026-12-20'), pg.fill(L + '[data-in=merch]', 'Gojo figure')),
 'contact': lambda pg: (pg.click(L + '[data-k=contact] .chip >> nth=0'), pg.fill(L + '[data-in=contactId]', '+34 600 000 000'), pg.click(L + '[data-k=help] .chip >> nth=0'), pg.click(L + '[data-k=help] .chip >> nth=5')),
}
bad, sent = [], []
with sync_playwright() as p:
    for name, eng, dev in (('sp', p.webkit, p.devices['iPhone 13']), ('pc', p.chromium, {'viewport': {'width': 1440, 'height': 900}})):
        b = eng.launch(); pg = b.new_page(**dev); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/formResponse', lambda r: (sent.append(r.request.post_data), r.fulfill(status=200, body='ok')))
        pg.goto(U, wait_until='networkidle'); pg.wait_for_timeout(600); pg.screenshot(path=f'shots/app-{name}-0.png')
        for _ in range(3): pg.click('#go'); pg.wait_for_timeout(700)
        seen = []
        for _ in range(14):
            if pg.locator('.fin').count(): break
            sid = pg.locator('.step:last-child').get_attribute('data-id'); seen.append(sid); pg.wait_for_timeout(900)
            ANS[sid](pg); pg.wait_for_timeout(400)
            if sid == 'areas':
                pg.screenshot(path=f'shots/app-{name}-areas.png')
                n = pg.locator(L + '.tile img').evaluate_all('a => a.filter(i => i.naturalWidth > 0).length')
                if n != 4: bad.append(f'{name}: area photos loaded {n}/4')
                if pg.locator(L + '.tile[aria-pressed=true]').count() != 3: bad.append(f'{name}: tile selection')
            if pg.locator('.step:last-child').get_attribute('data-id') != sid: continue  # 自動送り
            if pg.locator('#nx').is_disabled(): bad.append(f'{name}: {sid} continue disabled'); break
            pg.click('#nx'); pg.wait_for_timeout(700)
        pg.wait_for_timeout(5000); pg.screenshot(path=f'shots/app-{name}-fin.png', full_page=True)
        if not pg.locator('.fin').count(): bad.append(f'{name}: no finale (seen {seen})')
        if pg.locator('.fin > .btn').count(): bad.append(f'{name}: demo button left')
        if errs: bad.append(f'{name}: js errors {errs}')
        print(name, 'steps', len(seen), seen); b.close()
if len(sent) != 2: bad.append(f'sent {len(sent)} times')
if sent:
    for k, v in urllib.parse.parse_qsl(sent[0]): print(' ', k, '=', v.replace('\n', ' / '))
print('NG' if bad else 'OK', bad)
