const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const cats=[{id:'c0',type:'in',name:'เงินเดือน',color:'#0f8a5f'},{id:'c1',type:'in',name:'เงินพวงมาลัย',color:'#2bb3a3'},{id:'c2',type:'in',name:'อื่นๆ (รายรับ)',color:'#888'},{id:'c5',type:'ex',name:'ค่าห้อง',color:'#d4483b'},{id:'c6',type:'ex',name:'ประกันสังคม',color:'#3d6fd6'}];
const months={};for(let m=1;m<=11;m++){const mm=String(m).padStart(2,'0');months['m-2026-'+mm]=[{id:'a'+m,t:'in',amt:50000,cat:'c0',acc:'bank',date:`2026-${mm}-25`,ts:1},{id:'b'+m,t:'in',amt:30000,cat:'c1',acc:'cash',date:`2026-${mm}-12`,ts:2},{id:'c'+m,t:'in',amt:2000,cat:'c2',acc:'cash',date:`2026-${mm}-13`,ts:2},{id:'d'+m,t:'ex',amt:875,cat:'c6',acc:'bank',date:`2026-${mm}-25`,ts:3},{id:'e'+m,t:'ex',amt:8000,cat:'c5',acc:'bank',date:`2026-${mm}-01`,ts:3}]}
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({cats,months}));
const W=t=>p.waitForTimeout(t||150);
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.click('[data-v=home]');await W();
const tile=await p.$('[data-a=taxgo]');console.log('home tile:',tile?await tile.textContent():null);
await tile.scrollIntoViewIfNeeded();await p.screenshot({path:'y-home.png'});
await p.click('[data-v=menu]');console.log('menu sub:',await p.textContent('.mi[data-v=tax] small'));
await p.click('.mi[data-v=tax]');await W();
console.log('sum:',(await p.textContent('#tsum')).replace(/\s+/g,' '));
await p.click('[data-a=taxtab][data-v=inc]');await W();await p.screenshot({path:'y-inc.png',fullPage:true});
// add a new salary entry → tax updates
await p.click('#fab').catch(()=>{});await W(300);
const hasForm=await p.$('#famt');if(hasForm){await p.click('[data-t=in]');await p.fill('#famt','100000');await p.click('[data-cat=c0]');await p.fill('#fdate','2026-12-01');await p.click('#fsave').catch(()=>{});await W(300);}
await p.click('[data-v=menu]');await p.click('.mi[data-v=tax]');await W();console.log('after add sum:',(await p.textContent('#tsum')).replace(/\s+/g,' '));
// remap พวงมาลัย to x
await p.click('.lkc summary');await p.selectOption('[data-tm=c1]','x');await W();console.log('after remap:',(await p.textContent('#tsum')).replace(/\s+/g,' '));
await p.click('.lkc [data-a=taxlink]');await W();console.log('link off:',(await p.textContent('#tsum')).replace(/\s+/g,' '),await p.evaluate(()=>JSON.parse(localStorage.getItem("ledger-v1")).tax.off));
await p.click('.lkc [data-a=taxlink]');await W();console.log('link on:',await p.evaluate(()=>JSON.parse(localStorage.getItem("ledger-v1")).tax.off));
console.log('ERR',errs);await b.close()})();
