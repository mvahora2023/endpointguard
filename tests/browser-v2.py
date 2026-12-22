"""Optional real-browser acceptance; requires an existing Playwright Chromium installation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('LAB_CHROMIUM') or None, headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':1440,'height':1000},offline=True)
    page=ctx.new_page();errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda req:requests.append(req.url))
    page.goto((root/'docs/index.html').as_uri());page.wait_for_selector('.metric')
    def check(condition,label):
        assert condition,label
        print('PASS '+label)
    sd=page.locator('body').get_attribute('class')=='sd'
    if sd:
        page.fill('#ticket-search','spooler');check(page.locator('#tickets tbody tr').count()==1,'ticket search')
        page.click('#tickets [data-select="SD-102"]');page.locator('#checklist input').first.check();page.click('#review')
        check('Checklist: 1/4' in page.locator('#timeline').inner_text(),'checklist review')
        page.click('#resolve');check('Resolved' in page.locator('#detail').inner_text(),'ticket resolution')
        page.select_option('#deploy-device','WS-06');page.click('#deploy-preview');page.click('#deploy-run')
        check('Failure' in page.locator('#deploy-result').inner_text(),'deployment simulation')
    else:
        page.fill('#finding-search','MFA');check(page.locator('#investigation-cards article').count()==2,'finding cards search')
        page.click('#table-view');check(page.locator('#finding-table').is_visible(),'table mode')
        page.click('#reset');page.select_option('#workflow-user','U-02');page.select_option('#operation','Permission review');page.click('#preview')
        check('Standard' in page.locator('#wizard-compare').inner_text(),'before/after wizard');page.click('#commit')
        page.fill('#audit-search','U-02');check('U-02' in page.locator('#timeline').inner_text(),'audit search')
    page.click('#reset');page.click('#theme');check(not errors,'theme switch no page errors')
    page.click('#theme');page.click('#start-demo')
    for _ in range(3 if sd else 4):page.click('#guide-next')
    check(not page.locator('#guided').is_visible(),'guided demo completion')
    page.click('#reset')
    page.set_viewport_size({'width':390,'height':844})
    check(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),'mobile page width')
    check(not errors,'no JS errors');check(all(r.startswith('file:') for r in requests),'no remote asset loads')
    browser.close()
