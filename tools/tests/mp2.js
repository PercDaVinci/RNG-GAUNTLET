const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [name,vw,vh] of [['m',430,900],['d',1280,800]]){
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);
await p.screenshot({path:`gz_${name}_menu.png`});
await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='Map Test';S.ph='map';S.stage=3;S.path=['0,0','1,1','2,0'];S.sel=null;S.fresh=0;render()});
await p.waitForTimeout(400);
if(name=='d'){const n=await p.$$('svg.map g[onclick]');const bb=await n[0].boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(400);console.log('hover sel',await p.evaluate(()=>JSON.stringify(S.sel)))}
else{const n=await p.$$('svg.map g[onclick]');await n[0].click({force:true});await p.waitForTimeout(900)}
await p.screenshot({path:`gz_${name}_scout.png`});
console.log(name,'sheet overflow',await p.evaluate(()=>{const c=document.querySelector('.scc');return [c.scrollHeight,c.clientHeight]}));
await p.close()}
console.log(errs);await b.close()})();
