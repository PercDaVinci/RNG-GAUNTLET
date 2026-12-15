const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const vw=+process.argv[3]||430;const p=await b.newPage({viewport:{width:vw,height:1100},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(600);await p.evaluate(()=>{MENU=false;render()});
await p.click('button:has-text("Standard Issue")');await p.waitForTimeout(300);
await p.evaluate(()=>{clearInterval(iv);const by=[];for(let r=0;r<8;r++){const c=P.filter(p=>rar(p.ovr)==r);if(c.length)by.push(c[0]);if(c.length>1)by.push(c[Math.floor(c.length/2)])}
 const h=by.slice(0,12).map((p,i)=>CV.card({p,rr:rar(p.ovr),ovr:i==1?null:p.ovr,slot:SNM[i%SNM.length],icon:R[rar(p.ovr)][1],archetype:AN[p.a],desc:dsc(p),cls:i==3?'lk':''})).join('');
 document.getElementById('app').innerHTML='<div class="grid">'+h+'</div><div style="display:flex;gap:12px;margin-top:12px"><div class="rv" style="position:static"><div class="c cv rvc"></div></div></div>';
 const big=by.filter(p=>rar(p.ovr)>=6).slice(-1)[0]||by[by.length-1];document.querySelector('.rv').innerHTML=CV.card({p:big,rr:rar(big.ovr),ovr:big.ovr,slot:'PG - 1/1',icon:R[rar(big.ovr)][1],archetype:AN[big.a],desc:dsc(big),cls:'rvc'});});
await p.mouse.move(1,1);await p.waitForTimeout(1200);await p.screenshot({path:process.argv[2],fullPage:true});console.log(errs);await b.close()})();
