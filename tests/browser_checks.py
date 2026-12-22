from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
name=root.name
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('LAB_CHROMIUM') or None,headless=True,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1440,'height':1000},offline=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    requests=[]
    page.on('request',lambda req:requests.append(req.url))
    page.goto((root/'docs/index.html').as_uri())
    page.wait_for_selector('.metric')
    def check(cond, label):
        assert cond,label
        print('PASS '+label)
    data=page.evaluate('window.LAB_DATA')
    if 'tickets' in data:
        check(page.locator('#tickets tbody tr').count()==data['metrics']['tickets']==7,'Java ticket count matches DOM')
        check(page.locator('#metrics strong').all_text_contents()==['6','2','2','1'],'Java dashboard metrics match fixture')
        check(page.locator('#devices .device').count()==6 and page.locator('#deployments tbody tr').count()==3,'device and deployment counts')
        page.select_option('#client','Aster Works');page.select_option('#priority','P1')
        check(page.locator('#tickets tbody tr').count()==1 and 'SD-101' in page.locator('#tickets').inner_text(),'combined ticket filters')
        page.click('#tickets [data-select="SD-101"]');page.click('#review')
        check('Diagnostic review documented' in page.locator('#timeline').inner_text(),'ticket selection and review timeline')
        page.select_option('#client','All clients');page.select_option('#priority','P3');page.click('#tickets [data-select="SD-105"]');page.click('#escalate')
        check('Escalation requested' in page.locator('#timeline').inner_text() and page.locator('#metrics strong').nth(2).inner_text()=='3','manual escalation updates count and timeline')
        check('Failure' in page.locator('#deployments').inner_text(),'simulated failure rendered')
        page.click('#reset');check(page.locator('#tickets tbody tr').count()==7 and page.locator('#metrics strong').nth(2).inner_text()=='2','reset restores baseline')
    else:
        check(page.locator('#finding-table tbody tr').count()==data['metrics']['findings']==7,'Java findings count matches DOM')
        check(page.locator('#metrics strong').all_text_contents()==['4 / 6','3 / 7','7','4'],'Java dashboard metrics match fixture')
        check(page.locator('#users tbody tr').count()==7 and page.locator('#devices .device').count()==6,'identity and device counts')
        page.click('#table-view');page.select_option('#severity','High');check(page.locator('#finding-table tbody tr').count()==4,'severity filter')
        page.select_option('#client','Aster Works');check(page.locator('#finding-table tbody tr').count()==1,'combined client filter')
        page.click('#finding-table [data-select]');check('Excess privilege' in page.locator('#detail').inner_text(),'excess privilege detail')
        page.click('#remediate');check('remediation proposal' in page.locator('#timeline').inner_text(),'remediation audit record')
        page.click('#reset');page.select_option('#sort','Record')
        subjects=page.locator('#finding-table [data-select]').all_text_contents();check(subjects==sorted(subjects),'record sorting')
        page.select_option('#workflow-user','U-07');page.select_option('#operation','Offboarding');page.click('#preview')
        check('Disabled; None' in page.locator('#proposal').inner_text(),'offboarding preview')
        page.click('#commit');check('U-07' in page.locator('#timeline').inner_text() and 'At risk' in page.locator('#users').inner_text(),'dry-run audit does not edit baseline')
        page.click('#reset');check(page.locator('#timeline li').count()==3,'reset restores fixture audit')
    check(not errors,'no browser page errors')
    check(all(r.startswith('file:') for r in requests),'offline local static assets only')
    page.screenshot(path=str(root/'tests/desktop.png'),full_page=True)
    page.set_viewport_size({'width':390,'height':844})
    check(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),'mobile viewport has no page-level horizontal overflow')
    page.screenshot(path=str(root/'tests/mobile.png'),full_page=True)
    browser.close()
