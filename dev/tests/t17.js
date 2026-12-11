const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const months={};for(let m=1;m<=11;m++){const mm=String(m).padStart(2,'0');months['m-2026-'+mm]=[{id:'a'+m,t:'in',amt:60000,cat:'c0',acc:'bank',date:`2026-${mm}-25`,ts:1},{id:'e'+m,t:'ex',amt:35000,cat:'c5',acc:'bank',date:`2026-${mm}-02`,ts:2}]}
months['m-2025-12']=[{id:'z',t:'in',amt:40000,cat:'c0',acc:'bank',date:'2025-12-25',ts:1},{id:'z2',t:'ex',amt:30000,cat:'c5',acc:'cash',date:'2025-12-03',ts:1}];
months['m-2026-11'].push({id:'sd1',t:'sd',amt:20000,cat:'',acc:'bank',date:'2026-11-30',ts:3});
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({months,debts:[{id:'d1',dir:'borrow',name:'แม่',amt:5000}]}));
const W=t=>p.waitForTimeout(t||150);
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.click('[data-v=menu]');console.log('menu sub:',await p.textContent('.mi[data-v=worth] small'));
await p.click('.mi[data-v=worth]');await W();
console.log('big:',await p.textContent('.nw .big'));
await p.screenshot({path:'w-1.png'});
const txt=(await p.textContent('main')).replace(/\s+/g,' ');console.log(txt.slice(0,900));
await p.$eval('.card.yr',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'w-2.png'});
// toggle tax off
await p.click('[data-a=wlk][data-v=t]');await W();console.log('tax off big:',await p.textContent('.nw .big'));
await p.click('[data-a=wlk][data-v=c]');await W();console.log('cash off big:',await p.textContent('.nw .big'));
await p.click('[data-a=wlk][data-v=c]');await p.click('[data-a=wlk][data-v=t]');await W();console.log('both on big:',await p.textContent('.nw .big'));
await p.click('.cr.wl[data-v=tax]');await W();console.log('went to:',await p.textContent('#vt'));
await p.reload();await W(300);console.log('hist:',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('ledger-v1')).worth)));
console.log('ERR',errs);await b.close()})();
