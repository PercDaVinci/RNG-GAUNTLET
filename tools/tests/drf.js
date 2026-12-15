const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [vw,vh] of [[430,860],[1280,800]]){const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(900);await p.evaluate(()=>{for(let i=0;i<5;i++)S.lk[i]=true;render()});await p.waitForTimeout(300);
console.log(vw,'draft',await p.evaluate(()=>document.documentElement.scrollHeight));await p.screenshot({path:'drf_'+vw+'.png'});
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);clearInterval(iv);S.ph='check';render()});await p.waitForTimeout(300);
console.log(vw,'check',await p.evaluate(()=>document.documentElement.scrollHeight));await p.screenshot({path:'chk_'+vw+'.png'});await p.close()}
console.log(errs);await b.close()})();
