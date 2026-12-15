const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [vw,vh] of [[430,860],[1280,800]]){
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:1});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='T';S.ph='map';S.stage=2;S.path=['0,0','1,0'];S.pre=[2,0];S.modal='squad';render()});
for(const t of [0,1,2,3]){await p.evaluate(t=>sqT(t),t);await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const m=document.querySelector('.sqm'),bd=document.querySelector('.sqbd');return[m.getBoundingClientRect().height,bd.scrollHeight,bd.clientHeight]});console.log(vw,t,r);
 await p.screenshot({path:`sq3_${vw}_${t}.png`})}
await p.close()}
console.log(errs);await b.close()})();
