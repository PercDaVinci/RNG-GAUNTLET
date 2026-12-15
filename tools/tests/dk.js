const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(400);
const draft=async()=>{for(let n=0;n<12;n++){const idx=await p.evaluate(()=>S.lk.findIndex(x=>!x));if(idx<0)break;await p.click('button:has-text("STOP")');
 await p.waitForTimeout(350);for(let g=0;g<8&&await p.$('.pkv');g++){for(let t=0;t<10&&!(await p.$('.pknx'));t++){const bb=await p.evaluate(()=>{const r=document.querySelector('.pkst').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});await p.mouse.click(bb[0],bb[1]);await p.waitForTimeout(110)}await p.waitForSelector('.pknx',{timeout:6000});await p.click('.pknx');await p.waitForTimeout(500)}
 await p.waitForTimeout(1000);await p.click(`.grid .c >> nth=${idx}`);await p.waitForTimeout(150)}};
await draft();await p.waitForTimeout(500);console.log('ph',await p.evaluate(()=>S.ph));await p.screenshot({path:'dk1.png'});
await p.click('button:has-text("DROP A PLAYER")');await p.waitForTimeout(300);await p.screenshot({path:'dk2.png'});
await p.click('.grid .c >> nth=3');await p.waitForTimeout(500);console.log('ph',await p.evaluate(()=>[S.ph,S.lk.filter(x=>!x).length,S.rr]));
await draft();console.log('ph after',await p.evaluate(()=>S.ph));console.log('drop btn',!!(await p.$('button:has-text("DROP A PLAYER")')));
await p.click('button:has-text("KEEP THIS TEAM")');console.log(await p.evaluate(()=>S.ph));console.log(errs);await b.close()})();
