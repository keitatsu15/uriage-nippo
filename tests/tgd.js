const {chromium,devices}=require('playwright');const S='./';(async()=>{const b=await chromium.launch();
for(const dev of ['Pixel 7','iPhone SE']){const c=await b.newContext({...devices[dev]});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);console.log(dev,'guide at start',await p.$eval('#guide',e=>e.open));
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','本店');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(1000);
console.log('guide after store',await p.$eval('#guide',e=>e.open),await p.textContent('#g-step'),await p.textContent('#g-title'));
const fits=await p.$eval('#guide',e=>{const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),innerHeight,e.scrollHeight<=e.clientHeight+1]});console.log('fits',fits);
await p.screenshot({path:S+'gd1_'+dev.replace(/ /g,'')+'.png'});
for(let i=0;i<3;i++){await p.click('#g-next');await p.waitForTimeout(350);console.log(await p.textContent('#g-title'),await p.$eval('#guide',e=>e.scrollHeight<=e.clientHeight+1))}
await p.screenshot({path:S+'gd4_'+dev.replace(/ /g,'')+'.png'});
await p.click('#g-prev');await p.waitForTimeout(300);console.log('prev',await p.textContent('#g-title'));
await p.click('#g-skip');await p.waitForTimeout(400);console.log('closed',!(await p.$eval('#guide',e=>e.open)));
await p.reload();await p.waitForTimeout(800);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(900);console.log('not again',!(await p.$eval('#guide',e=>e.open)));
await p.click('#gear');await p.waitForTimeout(400);await p.click('#guide-open');await p.waitForTimeout(400);console.log('from settings',await p.$eval('#guide',e=>e.open),await p.textContent('#g-step'));
await p.click('#g-skip');await p.waitForTimeout(400);await p.click('#gear');await p.waitForTimeout(400);
console.log('noscroll',await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1));
console.log('ERRS',JSON.stringify(errs));await c.close()}
await b.close()})();
