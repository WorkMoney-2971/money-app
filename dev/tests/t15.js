const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const months={};for(let m=1;m<=11;m++){const mm=String(m).padStart(2,'0');months['m-2026-'+mm]=[{id:'a'+m,t:'in',amt:50000,cat:'c0',acc:'bank',date:`2026-${mm}-25`,ts:1}]}
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({months}));
const W=t=>p.waitForTimeout(t||150);const sum=async()=>(await p.textContent('#tsum')).replace(/\s+/g,' ');
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.click('[data-v=menu]');await p.click('.mi[data-v=tax]');await W();
console.log('linked:',await sum());
// override linked salary
await p.click('[data-a=taxov][data-k=i1]');await W();await p.fill('[data-t=i1]','700000');await p.dispatchEvent('[data-t=i1]','change');await W();
console.log('override 700k:',await sum());
// add custom item
await p.click('[data-a=taxiadd]');await W();await p.fill('[data-ti][data-f=n]','ค่าตัวงานอีเวนต์');await p.dispatchEvent('[data-ti][data-f=n]','change');
await p.selectOption('[data-ti][data-f=k]','i9');await W();await p.fill('[data-ti][data-f=a]','200000');await W();console.log('live with item:',await sum());
await p.dispatchEvent('[data-ti][data-f=a]','change');await W();
await p.screenshot({path:'z-items.png',fullPage:true});
await p.reload();await W(400);await p.click('[data-v=menu]');await p.click('.mi[data-v=tax]');await W();
console.log('after reload:',await sum(),'| item name:',await p.inputValue('[data-ti][data-f=n]'));
// revert to app value
await p.click('[data-a=taxov][data-k=i1]');await W();console.log('revert:',await sum());
await p.click('[data-a=taxidel]');await W();console.log('deleted:',await sum());
await p.click('#undo');await W();console.log('undo:',await sum(),await p.$$eval('[data-ti][data-f=n]',e=>e.length));
console.log('ERR',errs);await b.close()})();
