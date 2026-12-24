const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7']});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
console.log('store screen back ->',await p.evaluate(()=>window.__back()));
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(600);await p.click('[data-pick]');await p.waitForTimeout(800);
await p.click('#open-slip');await p.waitForTimeout(500);console.log('sheet open',await p.$eval('#sheet',e=>e.open),'back',await p.evaluate(()=>window.__back()));await p.waitForTimeout(600);console.log('sheet after',await p.$eval('#sheet',e=>e.open));
await p.click('#gear');await p.waitForTimeout(400);console.log('set back',await p.evaluate(()=>window.__back()));await p.waitForTimeout(400);console.log('onset',await p.evaluate(()=>document.body.classList.contains('onset')),'day visible',await p.isVisible('#v-day'));
console.log('day back',await p.evaluate(()=>window.__back()));await p.waitForTimeout(500);console.log('store visible',await p.isVisible('#v-store'),'back again',await p.evaluate(()=>window.__back()));
console.log('ERRS',JSON.stringify(errs));await b.close()})();
