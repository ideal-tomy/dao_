import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluateAxes} from '../../src/executive/model-v2.mjs';
import {cases} from '../../src/executive/cases.mjs';
import {inspectText} from '../../tests/executive-colors.mjs';
const data=JSON.parse(fs.readFileSync('public/skill-preview/data.js','utf8').replace(/^[\s\S]*?=\s*/,'').replace(/;\s*$/,''));
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
const url=(process.env.SIM_URL||'http://localhost:3000')+'/skill-preview.html';
const output='docs/dao-skill-trial/review/';
fs.mkdirSync(output,{recursive:true});
const failures=[],visited=[];
const people=cases.find(c=>c.id==='skill').v2People;
data.allocations.forEach((a,i)=>assert.deepEqual(a,evaluateAxes(people,i).rows.map(r=>r.amount)));
try {
for(const width of [1440,390,320,768,1024,850,1366,1920,1280]){
 const p=await browser.newPage({viewport:{width,height:width===1440?860:844},permissions:[]});
 p.setDefaultTimeout(4500);
 p.on('pageerror',e=>failures.push(e.message));
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}}}));
 await p.goto(url);
 await p.waitForSelector('#range');
 if(width===1280)await p.evaluate(()=>document.documentElement.style.fontSize='125%');
 const click=x=>p.locator(x).first().click();
 const set=n=>p.locator('#range').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},n);
 const snap=async(name,save=true)=>{
  const problems=await p.evaluate(()=>{
    const errors=[];
    if(document.documentElement.scrollWidth>innerWidth)errors.push('horizontal overflow');
    if(document.querySelectorAll('main .primary').length>1)errors.push('primary');
    if(document.querySelectorAll('nav [aria-current=page]').length!==1||!document.querySelector('.location'))errors.push('location');
    for(const e of document.querySelectorAll('main section,main div,main p,fieldset')){
     const s=getComputedStyle(e);
     if(['Left','Right','Top','Bottom'].filter(k=>parseFloat(s['border'+k+'Width'])>0).length>=3)errors.push('boxed '+e.className);
    }
    for(const e of document.querySelectorAll('a,button,summary,select,label.choice,input[type=range]')){
     const r=e.getBoundingClientRect();
     if(!r.width)continue;
     if(r.height<44||r.width<44||r.right>innerWidth+1)errors.push('size '+e.textContent.slice(0,15));
     if(/^(次へ|戻る|OK|確定|詳細|実行)$/.test(e.textContent.trim()))errors.push('ambiguous');
    }
    return errors;
  });
  const {issues}=await p.evaluate(inspectText,[[24,35,43],[0,84,69],[134,40,32],[255,255,255]]);
  for(const x of problems.concat(issues))failures.push([width,name,x]);
  visited.push([width,name]);
  if(save&&[1440,390].includes(width))await p.screenshot({path:output+width+'-'+name+'.png',fullPage:true});
 };
 await snap('initial',false);
 for(let n=0;n<=3000;n+=500){
  await set(n);
  const values=await p.locator('.amount strong').allTextContents();
  assert.deepEqual(values.map(x=>Number(x.replace(/\D/g,''))),[5143,5429,5714,6000,6286,6571,6857].slice(n/500,n/500+1).flatMap(v=>[v,12000-v]));
 }
 await click('[data-do=reset]');assert.equal(await p.inputValue('#range'),'0');
 await click('[data-do=equal]');await snap('1-work');
 await click('.primary');await p.waitForSelector('#quote');await snap('2-later');
 await click('.copy');await p.waitForSelector('[role=status]:not(:empty)');
 await click('footer a[href="#records"]');await p.waitForSelector('fieldset');
 assert(await p.isDisabled('.primary'));
 await p.locator('[name=base]').first().focus();await p.keyboard.press('ArrowDown');
 assert(await p.isChecked('[value="1"]'));await snap('3-records');
 await click('.primary');await p.waitForSelector('#target');assert.equal(await p.locator('tbody tr:first-child td').count(),1);
 await snap('unselected',false);await p.selectOption('#target','3');
 assert.deepEqual(await p.locator('tbody td:last-child').allTextContents(),['＋682','−491','−191']);
 await snap('4-compare');await click('[data-do=clear]');assert.equal(await p.inputValue('#target'),'');
 await p.selectOption('#target','2');assert.equal(await p.locator('tbody td:nth-child(3)').first().innerText(),'4,000');
 await click('footer a[href="#policy"]');await p.waitForSelector('#money');await snap('5-policy');
 for(let n=0;n<=100;n+=5){
  await set(n);
  assert.deepEqual(await p.locator('#money tbody td:nth-child(3)').allTextContents(),data.policy[n/5].map(r=>r[1].toLocaleString('ja-JP')));
 }
 await click('[data-do=restore]');await click('[data-do=review]');await snap('review',false);await p.keyboard.press('Escape');
 await click('#menu');await snap('map',false);await click('#map a[href="#work"]');await p.waitForSelector('#bars');assert.equal(await p.inputValue('#range'),'1500');
 assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
 await p.close()
}
}finally{
 await browser.close();
 fs.writeFileSync(output+'checks.json',JSON.stringify({visited,failures},null,2));
}
console.log(visited.length,failures.length);
assert.equal(failures.length,0);
