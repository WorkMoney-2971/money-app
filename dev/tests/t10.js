const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const months={'m-2026-11':[{id:'a',t:'in',amt:25000,cat:'c0',acc:'bank',date:'2026-11-25',ts:1},{id:'b',t:'ex',amt:3000,cat:'c9',acc:'cash',date:'2026-11-10',ts:2},{id:'c',t:'ex',amt:12000,cat:'c5',acc:'bank',date:'2026-11-01',ts:3}],
 'm-2026-12':[{id:'d',t:'in',amt:20000,cat:'c0',acc:'bank',date:'2026-12-01',ts:4},{id:'e',t:'ex',amt:23000,cat:'c5',acc:'bank',date:'2026-12-02',ts:5}]};
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({months}));
const W=t=>p.waitForTimeout(t||150);const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ledger-v1')));
const bal=ym=>p.evaluate(ym=>{const s=JSON.parse(localStorage.getItem('ledger-v1'));let t=0;(s.months['m-'+ym]||[]).forEach(e=>{if(e.t==='in'||e.t==='sw')t+=e.amt;else if(e.t==='ex'||e.t==='sd')t-=e.amt});return t},ym);
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.screenshot({path:'s-home0.png'});
console.log('insights mention savings:',(await p.textContent('main')).includes('ยังไม่ได้นำเข้าเงินเก็บ'));
await p.click('[data-v=menu]');await p.click('.mi[data-v=save]');await W();await p.screenshot({path:'s-save0.png'});
await p.click('[data-a=svleft][data-v="2026-11"]');await W();
console.log('Nov balance after save:',await bal('2026-11'));
// over-withdraw blocked
await p.fill('#sva','99999');await p.click('[data-a=svadd]');await W();console.log('over-withdraw msg:',await p.textContent('#sverr'));
await p.fill('#sva','3000');await p.selectOption('#svacc','bank');await p.selectOption('#svto','cash');await p.fill('#svn','ค่าใช้จ่ายเยอะ');await p.click('[data-a=svadd]');await W();
console.log('Dec balance after withdraw:',await bal('2026-12'));
await p.screenshot({path:'s-save1.png'});
// edit withdraw to 2500, then delete it
await p.click('#main .it >> text=นำเงินเก็บออกมาใช้');await W(300);await p.fill('#e_amt','2500');await p.click('[data-a=esave]');await W();
let s=await st();console.log('edited sw amt:',Object.values(s.months).flat().find(e=>e.t==='sw').amt);
await p.click('[data-v=home]');await W();await p.screenshot({path:'s-home1.png'});
const txt=await p.textContent('main');console.log('home expense still 23,000:',txt.includes('23,000'),'| savings tile:',txt.includes('เงินเก็บสะสม'));
await p.click('[data-v=menu]');await p.click('.mi[data-v=save]');await W();
await p.click('#main .it >> text=นำเงินเก็บออกมาใช้');await W(300);await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();
s=await st();console.log('after delete sw count:',Object.values(s.months).flat().filter(e=>e.t==='sw').length,'| savings bal text:',(await p.textContent('.nw .big')));
// undo save-leftover
await p.click('[data-a=svleft][data-v="2026-12"]').catch(()=>console.log('no Dec save button (negative) OK'));
console.log('ERR',errs);await b.close()})();
