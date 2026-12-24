const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const dev of ['Pixel 7','iPhone SE','iPhone 13']){const c=await b.newContext({...devices[dev],acceptDownloads:true});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(500);
if(!(await p.isVisible('#s-new')))await p.click('#s-open');await p.fill('#s-new','駅前店ながい');await p.keyboard.press('Enter');await p.waitForTimeout(700);if(await p.isVisible('[data-pick]'))await p.click('[data-pick]');await p.waitForTimeout(600);
await p.click('#t-month');await p.waitForTimeout(400);await Promise.all([p.waitForEvent('download'),p.click('#xlsx')]);await p.waitForTimeout(400);console.log(dev,'toast',await p.textContent('#tmsg'));
await p.click('#t-day');await p.waitForTimeout(500);
// go to a wednesday-ish long date: try several days
let worst=0;for(let i=0;i<7;i++){const r=await p.evaluate(()=>{const n=document.querySelector('#d-next').getBoundingClientRect(),h=document.querySelector('#hdate').getBoundingClientRect(),pv=document.querySelector('#d-prev').getBoundingClientRect();return [Math.round(n.right),innerWidth,Math.round(h.right),Math.round(n.left),Math.round(pv.left)]});worst=Math.max(worst,r[0]-r[1]);if(r[2]>r[3])console.log('overlap',r);await p.click('#d-prev');await p.waitForTimeout(250)}
console.log('max overflow px',worst,'btn',await p.textContent('#open-slip'));
await p.screenshot({path:'./lk_'+dev.replace(/ /g,'')+'.png'});console.log('ERRS',JSON.stringify(errs));await c.close()}
await b.close()})();
