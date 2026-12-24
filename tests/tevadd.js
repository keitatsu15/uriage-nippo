const {chromium,devices}=require('playwright');const S='./';(async()=>{const b=await chromium.launch();
for(const dev of ['Pixel 7','iPhone SE']){
const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(800);
await p.click('#ev-open');await p.waitForTimeout(400);console.log(dev,'add visible before pick',await p.isVisible('#ev-add'));
await p.click('#evs [data-ev]:nth-child(2)');await p.waitForTimeout(400);console.log('add visible',await p.isVisible('#ev-add'));
await p.fill('#ev-s','30000');await p.fill('#ev-p','25');await p.screenshot({path:S+'evadd_'+dev.replace(/ /g,'')+'.png'});
const fit=await p.$eval('#sheet',e=>e.scrollHeight<=e.clientHeight+1);console.log('sheet fits',fit);
await p.click('#ev-add');await p.waitForTimeout(600);console.log('closed',!(await p.$eval('#sheet',e=>e.open)),'|',await p.textContent('#tmsg'));
await p.click('#ev-open');await p.waitForTimeout(400);await p.fill('#ev-p','30');await p.keyboard.press('Enter');await p.waitForTimeout(600);console.log('enter closes',!(await p.$eval('#sheet',e=>e.open)),await p.textContent('#tmsg'));
console.log('ERRS',JSON.stringify(errs));await c.close()}
await b.close()})();
