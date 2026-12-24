const {chromium,devices}=require('playwright');const S='./';
(async()=>{const b=await chromium.launch();for(const dev of ['Pixel 7','iPhone SE','iPad Mini']){const c=await b.newContext({...devices[dev]});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.fill('#s-new','本店');await p.click('#s-add');await p.waitForTimeout(300);
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('uriage-v1'));const sid=o.cfg.stores[0].id;const mon='2026-12';
for(let i=1;i<=15;i++){const k=mon+'-'+String(i).padStart(2,'0');if(new Date(k).getDay()===1)continue;const d={date:k,sid,slips:[],exp:[],memo:'',u:1};const n=3+(i*7)%9;
for(let j=0;j<n;j++)d.slips.push({id:'s'+i+'_'+j,a:2000+((i*j*37)%60)*100,t:j,p:'c'});if(i===12){d.ev='宴会';d.evS=126000}o.days[sid+'_'+k]=d}
localStorage.setItem('uriage-v1',JSON.stringify(o))});await p.reload();await p.waitForTimeout(400);await p.click('.store .pick');await p.waitForTimeout(400);
await p.click('#t-month');await p.waitForTimeout(500);
const D=dev.replace(/ /g,'');await p.locator('#v-month .calcard').screenshot({path:S+'cal_'+D+'.png'});
console.log(dev,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'clipped',await p.$$eval('.cal .s',e=>e.filter(x=>x.scrollWidth>x.clientWidth+1).length),'cells',await p.$$eval('.cal td[data-day]',e=>e.length));
await p.click('.cal td[data-day="2026-12-12"]');await p.waitForTimeout(400);console.log(' tap ->day',await p.isVisible('#v-day'),await p.textContent('#hdate'));
console.log(' errs',errs);await c.close()}await b.close()})();
