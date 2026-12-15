const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:430,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>{MENU=false;render()});await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Persist Squad';S.ph='map';S.tab='draft';render()});
console.log('saved',await p.evaluate(()=>!!localStorage.getItem('rng-run-v1')));
await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:'p1_menu.png'});
console.log('resume card',await p.$$eval('.mmc',a=>a.map(x=>x.innerText.replace(/\n/g,' ').slice(0,60))));
await p.click('.mmc.m4');await p.waitForTimeout(600);
console.log('after resume',await p.evaluate(()=>({ph:S.ph,tn:S.tn,n:S.sl.filter(Boolean).length,teams:TEAMS.length,menu:MENU})));
await p.screenshot({path:'p2_resumed.png'});
// elimination
await p.evaluate(()=>{S.stage=3;S.ser={t:[0,'Test Foes'],w:[1,4]};S.ph='map';recRun('ELIMINATED','Test Foes');});
// champion rec in a second run
await p.evaluate(()=>{S.rec=0;S.stage=8;recRun('CHAMPION','')});
console.log('hist',await p.evaluate(()=>JSON.parse(localStorage.getItem('rng-hist-v1')).map(x=>x.kind+x.stage)),'run cleared',await p.evaluate(()=>!localStorage.getItem('rng-run-v1')));
await p.evaluate(()=>{MENU=true;render()});await p.screenshot({path:'p3_menu2.png'});
await p.click('.mmc.m5');await p.waitForTimeout(400);await p.click('.hsm >> nth=1');await p.waitForTimeout(300);
await p.screenshot({path:'p4_hist.png'});
console.log(errs);await b.close()})();
