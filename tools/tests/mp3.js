const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{const u=new Set();for(let i=0;i<12;i++){const x=i==11?rc(C.filter(c=>!u.has(c.n))):rp(i,u);S.sl[i]={...x};u.add(x.n)}S.lk.fill(true);S.min=[32,32,32,32,32,22,15,14,12,9,8];S.tn='T';S.ph='map';S.stage=3;S.path=['0,0','1,1','2,0'];S.sel=null;render()});
await p.evaluate(()=>{window.__r=0;const o=render;window.render=function(){window.__r++;console.log('render',scrollY);return o.apply(this,arguments)};const sb=window.scrollBy;window.scrollBy=function(){console.log('scrollBy',JSON.stringify(arguments[0]));return sb.apply(window,arguments)}});p.on('console',m=>console.log('PG',m.text()));const n=await p.$$('svg.map g[onclick]');await n[0].click({force:true});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[scrollY,document.documentElement.scrollHeight,innerHeight,document.querySelector('.map').getBoundingClientRect().top,getComputedStyle(document.documentElement).scrollBehavior]));
await p.screenshot({path:'gz_m_scout2.png'});await b.close()})();
