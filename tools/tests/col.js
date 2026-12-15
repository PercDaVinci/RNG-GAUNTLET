const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [vw,vh] of [[430,860],[1280,800]]){const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8802/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{MENU=false;P.slice(0,60).forEach(x=>CV.collect(x));S.tab='col';render()});await p.waitForTimeout(500);
console.log(vw,await p.evaluate(()=>[document.documentElement.scrollHeight,document.querySelectorAll('.cvgp .c.cv').length]));await p.screenshot({path:'col_'+vw+'.png'});
await p.click('.cvpg button:last-child');await p.waitForTimeout(300);console.log(await p.evaluate(()=>CV.pg));await p.close()}
console.log(errs);await b.close()})();
