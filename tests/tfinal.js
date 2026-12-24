const {chromium,devices}=require('playwright');const S='./';(async()=>{const b=await chromium.launch();
const c=await b.newContext({...devices['Pixel 7'],acceptDownloads:true});await c.clock.install({time:new Date('2027-01-01T06:30:00')});
await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(600);
await p.click('#s-open').catch(()=>{});await p.fill('#s-new','駅前店');await p.keyboard.press('Enter');await p.waitForTimeout(600);
console.log('stores',await p.$$eval('[data-pick] b',x=>x.map(y=>y.textContent)));
await p.click('[data-pick]');await p.waitForTimeout(800);
console.log('6:30 on Jan1 opens',await p.textContent('#hdate'));
// add slip on Dec 31
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#slip-in','12000');await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.keyboard.press('Escape');await p.waitForTimeout(600);
console.log('sales',await p.textContent('#f-sales'),await p.textContent('#f-cnt'));
console.log('next disabled',await p.$eval('#d-next',e=>e.disabled));
// ten view & month view
await p.click('#t-ten');await p.waitForTimeout(600);console.log('ten',(await p.textContent('#v-ten')).replace(/\s+/g,' ').slice(0,160));
await p.click('#tn-next');await p.waitForTimeout(500);console.log('ten next ->',(await p.textContent('#v-ten')).replace(/\s+/g,' ').slice(0,60));
await p.click('#t-month');await p.waitForTimeout(600);console.log('month',(await p.textContent('#v-month')).replace(/\s+/g,' ').slice(0,120));
await p.click('#m-next');await p.waitForTimeout(500);console.log('month next',(await p.textContent('#v-month')).replace(/\s+/g,' ').slice(0,80));
for(let i=0;i<13;i++){await p.click('#m-next');await p.waitForTimeout(80)}console.log('month +14',(await p.textContent('#v-month')).replace(/\s+/g,' ').slice(0,40));
for(let i=0;i<14;i++){await p.click('#m-prev');await p.waitForTimeout(80)}
// excel export Dec 2026
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#xlsx')]);await dl.saveAs(S+'final.xlsx');await p.waitForTimeout(500);console.log('xlsx saved',dl.suggestedFilename());
// exp view Feb 2028 leap
await p.click('#t-ten');await p.waitForTimeout(300);for(let i=0;i<14;i++){await p.click('#tn-next');await p.waitForTimeout(60)}console.log('ten feb2028',(await p.textContent('#v-ten')).replace(/\s+/g,' ').match(/2028年2月.{0,0}|21日?〜[0-9]+日?|21〜[0-9]+/g));
// reload persistence
await p.reload();await p.waitForTimeout(800);await p.click('[data-pick]');await p.waitForTimeout(800);console.log('after reload',await p.textContent('#hdate'),await p.textContent('#f-sales'));
// store rename/delete via menu
await p.click('#sw').catch(()=>{});await p.waitForTimeout(600);
const more=await p.$$('[data-more]');console.log('more buttons',more.length);
if(more.length>1){await more[1].click();await p.waitForTimeout(300);await p.click('[data-ren]');await p.waitForTimeout(300);await p.fill('#dinput','南口店');await p.click('#dyes');await p.waitForTimeout(500);
 console.log('renamed',await p.$$eval('[data-pick] b',x=>x.map(y=>y.textContent)));
 const m2=await p.$$('[data-more]');await m2[1].click();await p.waitForTimeout(300);await p.click('[data-delst]');await p.waitForTimeout(300);console.log('del dialog',await p.textContent('#dmsg'));await p.click('#dno');await p.waitForTimeout(300);}
console.log('ERRS',JSON.stringify(errs));await b.close()})();
