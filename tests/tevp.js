const {chromium,devices}=require('playwright');const S='./';(async()=>{const b=await chromium.launch();
for(const dev of ['Pixel 7','iPhone SE']){
const c=await b.newContext({...devices[dev],acceptDownloads:true});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(800);
await p.click('#ev-open');await p.waitForTimeout(400);await p.click('#evs [data-ev]:nth-child(2)');await p.waitForTimeout(400);
await p.fill('#ev-s','30000');await p.keyboard.press('Enter');await p.waitForTimeout(100);console.log(dev,'focus after enter',await p.evaluate(()=>document.activeElement.id));
await p.keyboard.type('25');await p.waitForTimeout(200);
await p.screenshot({path:S+'evp_sheet_'+dev.replace(/ /g,'')+'.png'});
await p.click('#sh-close');await p.waitForTimeout(400);
console.log('row',await p.$eval('#slips .evr',e=>e.innerText.replace(/\s+/g,' ')));
await p.click('#ev-open');await p.waitForTimeout(400);console.log('reopen',await p.inputValue('#ev-s'),await p.inputValue('#ev-p'));await p.click('#sh-close');await p.waitForTimeout(400);
await p.click('#t-month');await p.waitForTimeout(500);console.log('month',await p.$eval('#evsum',e=>e.innerText.replace(/\s+/g,' ')));
if(dev==='Pixel 7'){const [d]=await Promise.all([p.waitForEvent('download'),p.click('#xlsx')]);await d.saveAs(S+'evp.xlsx')}
// remove event and undo
await p.click('#t-day');await p.waitForTimeout(400);await p.click('#ev-open');await p.waitForTimeout(400);if(await p.$eval('#dlg',e=>e.open)){await p.click('#dyes');await p.waitForTimeout(500)}await p.click('#evs [data-ev=""]');await p.waitForTimeout(700);
console.log('removed',await p.$$eval('#slips .evr',x=>x.length));await p.click('#tundo');await p.waitForTimeout(400);console.log('undo row',await p.$eval('#slips .evr',e=>e.innerText.replace(/\s+/g,' ')));
console.log('ERRS',JSON.stringify(errs));await c.close()}
await b.close()})();
