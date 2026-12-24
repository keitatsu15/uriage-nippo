const {chromium,devices}=require('playwright');const S='./';(async()=>{const b=await chromium.launch();
const c=await b.newContext({...devices['Pixel 7']});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(800);
// negative: labor bigger than sales
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#slip-in','3000');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('#sh-close');await p.waitForTimeout(400);
await p.click('#open-exp');await p.waitForTimeout(400);await p.fill('#exp-in','8000');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('#sh-close');await p.waitForTimeout(400);
console.log('net',await p.textContent('#f-net'));
// manual count
await p.click('#cnt-edit');await p.waitForTimeout(300);await p.fill('#dinput','5');await p.click('#dyes');await p.waitForTimeout(400);console.log('manual cnt',await p.textContent('#f-cnt'));
// switch to total mode
await p.click('#gear');await p.waitForTimeout(300);await p.click('[data-inm="day"]');await p.click('#gear');await p.waitForTimeout(400);
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#t-cs','20000');await p.fill('#t-cnt','4');await p.click('#t-save');await p.waitForTimeout(400);
console.log('mix dlg',await p.$eval('#dlg',e=>e.open),(await p.textContent('#dmsg')).slice(0,40),'|',await p.textContent('#dyes'));
await p.click('#dno');await p.waitForTimeout(400);console.log('after cancel sales',await p.textContent('#f-sales'),'sheet open',await p.$eval('#sheet',e=>e.open));
await p.click('#t-save');await p.waitForTimeout(400);await p.click('#dyes');await p.waitForTimeout(700);
console.log('after ok',await p.textContent('#f-sales'),await p.textContent('#f-cnt'),'sheet',await p.$eval('#sheet',e=>e.open),'|',await p.textContent('#tmsg'));
await p.click('#tundo');await p.waitForTimeout(400);console.log('undo',await p.textContent('#f-sales'),await p.textContent('#f-cnt'));
// second add no re-ask
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#t-cs','1000');await p.click('#t-save');await p.waitForTimeout(500);console.log('no re-ask',!(await p.$eval('#dlg',e=>e.open)),await p.textContent('#f-sales'));
// next day: total first then slip mode add -> ask
await p.click('#d-prev');await p.waitForTimeout(400);await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#t-cs','9000');await p.click('#t-save');await p.waitForTimeout(500);console.log('no ask when only total',!(await p.$eval('#dlg',e=>e.open)));
await p.click('#gear');await p.waitForTimeout(300);await p.click('[data-inm="slip"]');await p.click('#gear');await p.waitForTimeout(400);
await p.click('#open-slip');await p.waitForTimeout(400);await p.fill('#slip-in','2000');await p.keyboard.press('Enter');await p.waitForTimeout(400);console.log('slip mix dlg',await p.$eval('#dlg',e=>e.open),(await p.textContent('#dmsg')).slice(0,30));
await p.click('#dyes');await p.waitForTimeout(600);console.log('slip added',await p.textContent('#f-sales'),'slip-in',JSON.stringify(await p.inputValue('#slip-in')));
console.log('ERRS',JSON.stringify(errs));await b.close()})();
