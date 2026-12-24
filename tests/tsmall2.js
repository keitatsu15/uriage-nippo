const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
const c=await b.newContext({...devices['Pixel 7']});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(800);
await p.click('#gear');await p.waitForTimeout(300);await p.click('[data-inm="day"]');await p.click('#gear');await p.waitForTimeout(400);
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#t-cs','30000');await p.fill('#t-ep','10000');await p.fill('#t-cnt','8');await p.click('#t-save');await p.waitForTimeout(700);
console.log('cnt',await p.textContent('#f-cnt'));
await p.click('#cnt-edit');await p.waitForTimeout(300);console.log('dialog',await p.textContent('#dmsg'),'| default',await p.inputValue('#dinput'));await p.click('#dyes');await p.waitForTimeout(400);console.log('after save unchanged',await p.textContent('#f-cnt'));
await p.click('#slips .ri.s:has-text("現金") [data-ds]');await p.waitForTimeout(300);await p.click('#dyes');await p.waitForTimeout(700);
console.log('after deleting cash',await p.textContent('#f-cnt'),await p.textContent('#f-sales'),'|',await p.textContent('#toast'));
await p.click('#toast button');await p.waitForTimeout(700);console.log('after undo',await p.textContent('#f-cnt'),await p.textContent('#f-sales'));
const g=await p.evaluate(()=>JSON.parse(localStorage.getItem('uriage-v1')).days);console.log(JSON.stringify(Object.values(g)[0].slips.map(x=>[x.p,x.a,x.g||0])));
// delete ep then cash -> 0
await p.click('#slips .ri.s:has-text("電子決済") [data-ds]');await p.waitForTimeout(300);await p.click('#dyes');await p.waitForTimeout(700);console.log('del ep',await p.textContent('#f-cnt'));
await p.click('#slips .ri.s:has-text("現金") [data-ds]');await p.waitForTimeout(300);await p.click('#dyes');await p.waitForTimeout(700);console.log('del both',await p.textContent('#f-cnt'));
console.log('date max',await p.$eval('#date',e=>e.max));
await p.evaluate(()=>{const e=document.getElementById('date');e.value='2099-01-01';e.dispatchEvent(new Event('change'))});await p.waitForTimeout(500);console.log('after future pick',await p.textContent('#hdate'),'|',await p.textContent('#toast'));
console.log('ERRS',JSON.stringify(errs));await b.close()})();
