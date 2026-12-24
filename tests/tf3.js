const {chromium,devices}=require('playwright');const S='./';
(async()=>{const b=await chromium.launch();
for(const dev of ['Pixel 7','iPhone SE']){
const c=await b.newContext({...devices[dev],acceptDownloads:true});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(600);
// add slips + labor
await p.click('#open-slip');await p.waitForTimeout(400);for(const a of ['5000','3000']){await p.fill('#slip-in',a);await p.keyboard.press('Enter');await p.waitForTimeout(150)}await p.click('#sh-close');await p.waitForTimeout(400);
await p.click('#open-exp');await p.waitForTimeout(400);await p.fill('#exp-in','9000');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('#sh-close');await p.waitForTimeout(400);
// ④ edit slip amount
await p.click('#slips [data-sa] >> nth=0');await p.waitForTimeout(300);console.log(dev,'dlg',await p.textContent('#dmsg'),await p.inputValue('#dinput'),await p.$eval('#dinput',e=>e.inputMode));
await p.fill('#dinput','6500');await p.click('#dyes');await p.waitForTimeout(500);console.log('sales after edit',await p.textContent('#f-sales'),await p.textContent('#tmsg').catch(()=>''));
await p.click('#tundo');await p.waitForTimeout(400);console.log('after undo',await p.textContent('#f-sales'));
await p.click('#slips [data-ea]');await p.waitForTimeout(300);await p.fill('#dinput','12000');await p.click('#dyes');await p.waitForTimeout(500);console.log('labor',await p.textContent('#f-exp'));
// receipts edit
await p.click('#t-exp');await p.waitForTimeout(400);await p.click('#mexp-open');await p.waitForTimeout(400);await p.click('#cats [data-cat] >> nth=1');await p.keyboard.type('40000');await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('#sh-close');await p.waitForTimeout(400);
await p.click('#mexl [data-mea]');await p.waitForTimeout(300);await p.fill('#dinput','42000');await p.click('#dyes');await p.waitForTimeout(500);console.log('receipt',await p.textContent('#mexl .am'));
// ⑤ Excel save -> closed
await p.click('#t-month');await p.waitForTimeout(400);const [d]=await Promise.all([p.waitForEvent('download'),p.click('#xlsx')]);await p.waitForTimeout(400);
console.log('mlock',await p.isVisible('#m-lock'),await p.textContent('#m-lock'));
await p.click('#t-day');await p.waitForTimeout(400);console.log('badge',await p.$$eval('#hdate .lockb',x=>x.length),'hdate',await p.textContent('#hdate'));
await p.screenshot({path:S+'lock_'+dev.replace(/ /g,'')+'.png'});await p.click('#open-slip');await p.waitForTimeout(400);console.log('guard dlg',await p.$eval('#dlg',e=>e.open),'sheet',await p.$eval('#sheet',e=>e.open));
await p.click('#dno');await p.waitForTimeout(400);console.log('after cancel sheet',await p.$eval('#sheet',e=>e.open),'still closed badge',await p.$$eval('#hdate .lockb',x=>x.length));
await p.click('#slips [data-ds] >> nth=0');await p.waitForTimeout(400);console.log('guard msg',(await p.textContent('#dmsg')).slice(0,14));await p.click('#dyes');await p.waitForTimeout(500);
console.log('next dlg (delete confirm)',await p.$eval('#dlg',e=>e.open),(await p.textContent('#dmsg')).slice(0,20));await p.click('#dno');await p.waitForTimeout(400);
console.log('unlocked badge',await p.$$eval('#hdate .lockb',x=>x.length));
// ⑥ day total mode
await p.click('#gear');await p.waitForTimeout(400);await p.click('[data-inm="day"]');await p.waitForTimeout(200);await p.click('#gear');await p.waitForTimeout(400);
console.log('btn',await p.textContent('#open-slip'));
await p.click('#d-prev');await p.waitForTimeout(400);
await p.click('#open-slip');await p.waitForTimeout(400);console.log('tot title',await p.textContent('#sh-title'));
await p.fill('#t-cs','52000');await p.fill('#t-ep','18000');await p.fill('#t-cnt','14');await p.click('#t-save');await p.waitForTimeout(500);
console.log('day',await p.textContent('#f-sales'),await p.textContent('#f-pay'),await p.textContent('#f-cnt'),await p.textContent('#rsum'),'avg',await p.textContent('#f-avg'));
await p.click('#open-slip');await p.waitForTimeout(400);console.log('prefill',await p.inputValue('#t-cs'),await p.inputValue('#t-ep'),await p.inputValue('#t-cnt'));await p.click('#sh-close');await p.waitForTimeout(400);
await p.click('#d-next');await p.waitForTimeout(400);await p.click('#open-slip');await p.waitForTimeout(400);await p.click('#sh-close');await p.waitForTimeout(400);
console.log('noscroll',await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
await p.screenshot({path:S+'f3_'+dev.replace(/ /g,'')+'.png'});
console.log('ERRS',JSON.stringify(errs));await c.close()}
await b.close()})();
