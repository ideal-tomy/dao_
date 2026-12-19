from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 import os
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu'])
 for w in [320,390,768,1024,1440]:
  t=b.new_page(viewport={'width':w,'height':844})
  t.goto(Path('public/skill.html').resolve().as_uri())
  t.click('#equal')
  assert '6,000' in t.inner_text('#message')
  print(w,t.locator('#share').bounding_box()['y'],t.locator('#chart').bounding_box())
  assert not t.locator('main').evaluate('m=>Array.from(m.querySelectorAll("section,div,p")).some(e=>{const s=getComputedStyle(e);return [s.borderLeftWidth,s.borderRightWidth,s.borderTopWidth,s.borderBottomWidth].filter(x=>parseFloat(x)>0).length>=3})')
  t.screenshot(path=f"{w}.png",full_page=True)
  t.click('#open')
  for j in range(7):
   t.eval_on_selector('#share',f'e=>{{e.value={j*500}; e.dispatchEvent(new Event("input"))}}')
   assert sum(int(x.replace(',','')[:-1]) for x in t.locator('.amount').all_inner_texts())==12000
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.click('#back');t.click('#reset');assert '1,714' in t.inner_text('#message')
