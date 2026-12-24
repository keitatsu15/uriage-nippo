const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();for(const dev of ['Pixel 7','iPhone SE']){const c=await b.newContext({...devices[dev],acceptDownloads:true});await c.addInitScript(()=>{const o=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){if(this.id==='guide')return;return o.call(this)}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8765/index.html');await p.fill('#s-new','本店');await p.click('#s-add');await p.waitForTimeout(300);
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('uriage-v1'));const sid=o.cfg.stores[0].id;const mon='2026-12';
for(let i=1;i<=15;i++){const k=mon+'-'+String(i).padStart(2,'0');if(new Date(k).getDay()===1)continue;const d={date:k,sid,slips:[],exp:[],memo:'',u:Date.now()};const n=3+(i*7)%9;
for(let j=0;j<n;j++)d.slips.push({id:'s'+i+'_'+j,a:2000+((i*j*37)%60)*100,s:'手',t:j,p:j%3===0?'e':'c'});
d.exp.push({id:'e'+i,c:'人件費',a:8000+(i%3)*1000,m:'',t:1});if(i===12){d.ev='宴会';d.evS=26000}o.days[sid+'_'+k]=d}
localStorage.setItem('uriage-v1',JSON.stringify(o))});await p.reload();await p.waitForTimeout(500);
await p.click('.store .pick');await p.waitForTimeout(400);
console.log(dev,'nav',await p.$$eval('#nav button',e=>e.map(x=>x.textContent.trim())));
await p.click('#open-exp');await p.waitForTimeout(300);console.log('day sheet title',await p.textContent('#sh-title'),'cats hidden',await p.$eval('#cats-wrap',e=>e.hidden));
await p.fill('#exp-in','9000');await p.press('#exp-in','Enter');await p.waitForTimeout(200);await p.click('#sh-close');await p.waitForTimeout(300);
console.log('day exp',await p.textContent('#f-exp'),'rsum',await p.textContent('#rsum'),'row',await p.textContent('#slips .ri.e'));
if(dev==='Pixel 7')await p.screenshot({path:'./tn_day.png'});
console.log('day noscroll',await p.evaluate(()=>document.scrollingElement.scrollHeight<=innerHeight+1));
await p.click('#t-ten');await p.waitForTimeout(500);
console.log('ten',await p.$$eval('.tenc',e=>e.map(x=>x.innerText.replace(/\s+/g,' '))));
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
if(dev==='Pixel 7')await p.screenshot({path:'./tn_ten.png',fullPage:true});
await p.click('#t-exp');await p.waitForTimeout(400);
await p.click('#mexp-open');await p.waitForTimeout(300);console.log('m title',await p.textContent('#sh-title'),'cats',await p.$$eval('#cats button',e=>e.map(x=>x.textContent).join(',')));
for(const [cat,a,m] of [['固定費','80000','家賃'],['食材','45000',''],['駐車場','12000','']]){await p.click(`#cats [data-cat="${cat}"]`);await p.fill('#exp-in',a);await p.fill('#exp-memo',m);await p.click('#exp-add');await p.waitForTimeout(150)}
await p.click('#sh-close');await p.waitForTimeout(500);
await p.click('#t-month');await p.waitForTimeout(500);
console.log('m tiles',await p.textContent('#m-sales'),'-',await p.textContent('#m-exp'),await p.textContent('#m-net'),await p.textContent('#m-net-s'));
console.log('mcats',await p.textContent('#mcats'));

console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
if(dev==='Pixel 7'){await p.screenshot({path:'./tn_month.png',fullPage:true});const [d]=await Promise.all([p.waitForEvent('download'),p.click('#xlsx')]);await d.saveAs('./ten.xlsx')}
// day sheet again should be labor mode
await p.click('#t-day');await p.waitForTimeout(300);await p.click('#open-exp');await p.waitForTimeout(200);console.log('back to day title',await p.textContent('#sh-title'),await p.$eval('#cats-wrap',e=>e.hidden));
console.log('errors',errs);await c.close()}
await b.close()})();
