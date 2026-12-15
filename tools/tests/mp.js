const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [name,vw,vh] of [['m',430,900],['d',1200,900]]){
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Map Test';S.ph='map';S.stage=name=='m'?2:3;S.path=name=='m'?['0,0','1,0']:['0,0','1,1','2,0'];S.sel=null;S.fresh=0;render()});
await p.waitForTimeout(500);await p.screenshot({path:`mp_${name}0.png`});
const nodes=await p.$$('svg.map g[onclick]');console.log(name,'clickable nodes',nodes.length);
await nodes[0].click({force:true});await p.waitForTimeout(400);const s1=await p.evaluate(()=>JSON.stringify(S.sel));await p.screenshot({path:`mp_${name}1.png`});
if(nodes.length>1){const n2=await p.$$('svg.map g[onclick]');await n2[1].click({force:true});await p.waitForTimeout(300);console.log(name,s1,'->',await p.evaluate(()=>JSON.stringify(S.sel)),'sheet count',await p.evaluate(()=>document.querySelectorAll('.scc').length));await p.screenshot({path:`mp_${name}2.png`})}
await p.close()}
console.log(errs);await b.close()})();
