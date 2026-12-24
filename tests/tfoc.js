const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();for(const dev of ['Pixel 7','iPhone SE']){const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.fill('#s-new','本店');await p.click('#s-add');await p.waitForTimeout(300);await p.click('.store .pick');await p.waitForTimeout(400);await p.click('#t-exp');await p.waitForTimeout(400);
await p.click('#mexp-open');await p.waitForTimeout(300);await p.locator('#exp-in').blur();await p.tap('#cats button:nth-child(3)');await p.waitForTimeout(200);
console.log(dev,'focused',await p.evaluate(()=>document.activeElement.id),'selected',await p.$eval('#cats [aria-pressed="true"], #cats .on',e=>e.textContent).catch(()=>'?'));
await p.keyboard.type('4500');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('#sh-close');await p.waitForTimeout(300);
console.log(' added',await p.$eval('#mexl',e=>e.innerText.replace(/\s+/g,' ')));console.log(' errs',errs);await c.close()}await b.close()})();
