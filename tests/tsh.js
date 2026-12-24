const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const dev of ['Pixel 7','iPhone SE']){const c=await b.newContext({...devices[dev],deviceScaleFactor:1});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.fill('#s-new','本店');await p.click('#s-add');await p.waitForTimeout(300);if(await p.isVisible('#v-store'))await p.click('.store .pick');
await p.click('#open-slip');
for(const v of [3480,12800,5600,4200,8800,6100])await (async()=>{await p.fill('#slip-in',String(v));await p.press('#slip-in','Enter')})();
console.log('focus kept',await p.evaluate(()=>document.activeElement.id),'msg',await p.textContent('#sh-txt'));
if(dev==='Pixel 7')await p.screenshot({path:'sh_slip.png'});
await p.click('#sh-undo');console.log('after undo sales',await p.textContent('#f-sales'));
await p.click('#sh-close');
await p.click('#open-exp');await p.fill('#exp-in','2500');await p.fill('#exp-memo','酒屋');await p.click('#exp-add');
if(dev==='Pixel 7')await p.screenshot({path:'sh_exp.png'});
await p.keyboard.press('Escape');
await p.click('#memo-open');await p.fill('#dmemo','雨');await p.click('#sh-close');
await p.click('#open-slip');await p.fill('#slip-in','9900');await p.click('#slip-add');await p.mouse.click(200,5);console.log('closed by backdrop',!(await p.evaluate(()=>document.querySelector('#sheet').open)));
await p.waitForTimeout(6500);
console.log(dev,'sales',await p.textContent('#f-sales'),'exp',await p.textContent('#f-exp'),'rows',await p.$$eval('#slips .ri',r=>r.map(x=>x.innerText.replace(/\s+/g,' ')).slice(0,4)));
console.log('noscroll',await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight));
await p.screenshot({path:`sh_main_${dev.split(' ')[0]}.png`});
// delete exp from list
await p.click('#slips [data-de]');console.log('exp after del',await p.textContent('#f-exp'));
await c.close()}
console.log('errors',errs);await b.close()})();
