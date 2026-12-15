const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='MX';S.ph='map';S.stage=2;S.rev=null;S.paused=true;clearInterval(iv);S.modal='squad';S.sq='ros';render()});
await p.waitForTimeout(400);await p.evaluate(()=>{const m=document.querySelector('.mo');m.scrollTop=1200});await p.waitForTimeout(200);
console.log('mox count',await p.evaluate(()=>document.querySelectorAll('.mox').length),'top',await p.evaluate(()=>document.querySelector('.mox').getBoundingClientRect().top));
await p.screenshot({path:'mx1.png'});await p.click('.mox');await p.waitForTimeout(300);console.log('closed',await p.evaluate(()=>[S.modal,!!document.querySelector('.mo')]));
console.log(errs);await b.close()})();
