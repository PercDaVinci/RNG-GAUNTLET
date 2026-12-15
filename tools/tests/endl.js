const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Endless Test';S.sl.forEach((x,i)=>{if(i<11)x.b=40});S.ph='map';S.stage=7;S.path=[];render()});
// win fight 8 via forced series result
await p.evaluate(()=>{S.stage=8;next();});
console.log('ph',await p.evaluate(()=>S.ph));await p.screenshot({path:'e1_champ.png'});
console.log('btns',await p.$$eval('#app button',a=>a.map(x=>x.innerText.replace(/\n/g,' ').slice(0,30))));
await p.click('button:has-text("ENDLESS")').catch(e=>console.log('no endless btn'));await p.waitForTimeout(600);
console.log('endless',await p.evaluate(()=>({ph:S.ph,e:S.endless,st:S.stage,t:TEAMS.length})));await p.screenshot({path:'e2_map.png'});
// play 4 endless stages with real sim at skip
for(let k=0;k<5;k++){
 const st=await p.evaluate(()=>({ph:S.ph,st:S.stage}));
 if(st.ph=='shop'){console.log('shop at',st.st);await p.evaluate(()=>{S.ph='map';render()})}
 await p.evaluate(()=>{S.sel=[S.stage,0];render()});
 const fb=await p.$('button:has-text("PLAY THE")');if(!fb){console.log('no play btn',await p.$$eval('#app button',a=>a.map(x=>x.innerText.slice(0,20))));break}
 await fb.click();await p.waitForTimeout(400);const lk=await p.$('button:has-text("LOCK IN")');if(lk)await lk.click();await p.waitForTimeout(1500);
 await p.evaluate(()=>{S.pop=false});
 const sk=await p.$('button:has-text("SERIES")');if(sk){p.once('dialog',d=>d.accept());await sk.click()}
 await p.waitForFunction(()=>['won','over','lost'].includes(S.ph),null,{timeout:40000}).catch(()=>console.log('timeout'));
 const r=await p.evaluate(()=>({ph:S.ph,st:S.stage,pw:+pow().toFixed(1),opp:S.ser&&S.ser.t[2]}));console.log(k,r);
 if(r.ph=='over'||r.ph=='lost')break;
 // spoils
 const pull=await p.$('button:has-text("PULL")');if(pull&&await pull.isEnabled()){await pull.click();await p.waitForTimeout(5200)}
 const ps=await p.$('button:has-text("PASS")');if(ps){await ps.click();await p.waitForTimeout(300)}const c=await p.$('button:has-text("CONTINUE")');if(c&&await c.isEnabled())await c.click();await p.waitForTimeout(600);
 console.log('->',await p.evaluate(()=>({ph:S.ph,st:S.stage,t:TEAMS.length})));
}
await p.screenshot({path:'e3_end.png'});
console.log('hist',await p.evaluate(()=>(JSON.parse(localStorage.getItem('rng-hist-v1')||'[]')).map(x=>x.kind+x.stage)));
console.log(errs);await b.close()})();
