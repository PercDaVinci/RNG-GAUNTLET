const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(400);
const run=async(minR,maxR)=>{await p.evaluate(([a,b])=>{clearInterval(iv);for(let i=0;i<11;i++){if(S.lk[i])continue;const pool=PLAYER_DB?0:0;}
 // force rarities: pick players by ovr range
 for(let i=0;i<11;i++){if(S.lk[i])continue;let x,g=0;do{x=rp(i,new Set());g++}while((rar(x.ovr)<a||rar(x.ovr)>b)&&g<4000);S.sl[i]={...x}}
 stop()},[minR,maxR]);await p.waitForTimeout(400);return p.evaluate(()=>[!!document.querySelector('.pkv'),S.rev&&S.rev.map(i=>rar(S.sl[i].ovr))])};
console.log('low (0-3):',await run(0,3));
await p.evaluate(()=>{S.rev=null;PK.unmount();spin();clearInterval(iv)});
console.log('high (4+):',await run(4,7));
console.log(errs);await b.close()})();
