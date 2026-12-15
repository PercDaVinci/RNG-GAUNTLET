const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(400);
for(let n=0;n<12;n++){
 await p.evaluate(()=>{clearInterval(iv);for(let k=0;k<3;k++)tick();stop()});await p.waitForTimeout(250);
 const pk=await p.evaluate(()=>!!document.querySelector('.pkv'));
 let guard=0;
 while(await p.evaluate(()=>!!document.querySelector('.pkv'))&&guard++<8){
  // open by taps
  for(let t=0;t<9;t++){const bb=await p.evaluate(()=>{const r=document.querySelector('.pkst');return r?[r.getBoundingClientRect().x,r.getBoundingClientRect().y,r.getBoundingClientRect().width,r.getBoundingClientRect().height]:null});if(!bb)break;await p.mouse.click(bb[0]+bb[2]/2,bb[1]+bb[3]/2);await p.waitForTimeout(120);if(await p.$('.pknx'))break}
  await p.waitForSelector('.pknx',{timeout:6000});await p.click('.pknx');await p.waitForTimeout(500);
 }
 const ok=await p.evaluate(()=>{const i=S.sl.findIndex((x,i)=>i<12&&!S.lk[i]);return [i,S.paused,S.ph]});
 await p.evaluate(()=>{pick(S.lk.findIndex(x=>!x))});await p.waitForTimeout(150);
}
console.log('phase',await p.evaluate(()=>[S.ph,S.lk.filter(Boolean).length]));console.log(errs);await b.close()})();
