const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [vw,vh,f] of [[430,900,'g_m.png'],[1280,860,'g_d.png']]){const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:vw<500?2:1});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Map';S.ph='map';S.stage=3;S.perks=['film','disc'];S.path=['0,0','1,0','2,1'];S.sel=null;S.fresh=Date.now();render()});
await p.waitForTimeout(1500);await p.screenshot({path:f});await p.close()}
await b.close()})();
