const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const vw=+process.argv[2]||430,vh=+process.argv[3]||900,tag=process.argv[4]||'f';const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Flash';S.ph='map';S.stage=0;S.pop=false;S.sel=null;render();playSeries(0,0)});
await p.waitForTimeout(400);await p.click('button:has-text("LOCK IN")');await p.waitForTimeout(1200);
await p.evaluate(()=>{window.__mut=[];const t=document.getElementById('app');window.__cnt={app:0};const mo=new MutationObserver(l=>{window.__cnt.app+=l.length});mo.observe(document.body,{childList:true,subtree:true})});
for(let i=0;i<10;i++){await p.waitForTimeout(300);console.log(i,await p.evaluate(()=>document.getAnimations().filter(a=>a.playState=='running').map(a=>(a.effect.target.className&&a.effect.target.className.baseVal!==undefined?a.effect.target.className.baseVal:a.effect.target.className)+'#'+(a.animationName||a.id)).slice(0,14).join(' ; ')))}
console.log(await p.evaluate(()=>[S.ph,JSON.stringify(window.__cnt),!!document.getElementById('lvh'),document.querySelector('.lv')?.outerHTML.length]));
console.log(errs);await b.close()})();
