const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const tag=process.argv[2]||'a';
for(const [vw,vh] of [[430,860],[1280,800]]){const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);clearInterval(iv);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Neon Wolves';S.ph='shop';S.stage=2;S.cash=80;S.path=['0,0','1,0'];render()});
await p.waitForTimeout(500);await p.screenshot({path:`ig_${tag}_shop_${vw}.png`});console.log(vw,'shop',await p.evaluate(()=>document.documentElement.scrollHeight));
await p.evaluate(()=>{S.ph='map';S.sel=[2,0];render()});await p.waitForTimeout(300);await p.click('button:has-text("PLAY THE")');await p.waitForTimeout(400);await p.click('button:has-text("LOCK IN")');
await p.waitForTimeout(9000);await p.screenshot({path:`ig_${tag}_live_${vw}.png`,fullPage:true});console.log(await p.evaluate(()=>[...document.querySelectorAll(".hxs > *, .lv > *")].map(e=>e.className+":"+Math.round(e.getBoundingClientRect().height)).join(" | ")));console.log(vw,'live',await p.evaluate(()=>document.documentElement.scrollHeight));await p.close()}
console.log(errs);await b.close()})();
