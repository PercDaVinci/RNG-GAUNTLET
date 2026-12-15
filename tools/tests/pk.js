const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const vw=+process.argv[2]||430,vh=+process.argv[3]||900,tag=process.argv[4]||'pk';const force=process.argv[5];
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.evaluate(s=>{window.PKSTYLE=s||undefined},force);await p.waitForTimeout(400);
await p.evaluate(()=>{clearInterval(iv);for(let k=0;k<3;k++)tick();stop()});
await p.waitForTimeout(500);
console.log('pack?',await p.evaluate(()=>[!!document.querySelector('.pkv'),S.rev&&S.rev.length,document.querySelector('.pkst').style.getPropertyValue('--g')||'0',document.querySelector('.pkst').className]));
await p.screenshot({path:`${tag}_0.png`});
const bb=await p.evaluate(()=>{const r=document.querySelector('.pkst').getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
const sx=bb[0]+bb[2]*.1,sy=bb[1]+bb[3]*.1;
await p.mouse.move(sx,sy);await p.mouse.down();
const steps=[.2,.45,.7];
for(const f of steps){await p.mouse.move(sx+bb[2]*f*(1),sy-(bb[3]*f*.0),{steps:8});await p.waitForTimeout(250);await p.screenshot({path:`${tag}_${Math.round(f*100)}.png`});console.log(f,await p.evaluate(()=>[document.querySelector('.pkst').style.getPropertyValue('--p'),document.querySelector('.pkst').style.getPropertyValue('--g')]))}
await p.mouse.move(sx+bb[2]*1.1,sy,{steps:8});await p.mouse.up();
for(const t of [200,500,800,1400]){await p.waitForTimeout(t==200?200:t-(t==500?200:t==800?500:800));await p.screenshot({path:`${tag}_pop${t}.png`})}
console.log(await p.evaluate(()=>[document.querySelector('.pkst')&&document.querySelector('.pkst').className,!!document.querySelector('.pknx')]));
await p.click('.pknx');await p.waitForTimeout(800);console.log('after',await p.evaluate(()=>[!!document.querySelector('.pkv'),S.rv,S.rev&&S.rev.length]));
await p.screenshot({path:`${tag}_end.png`});console.log(errs);await b.close()})();
