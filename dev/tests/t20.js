const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const accts=[{id:'cash',name:'เงินสด',kind:'cash'},{id:'bank',name:'ธนาคาร',kind:'bank'},{id:'kbank',name:'กสิกร ออมทรัพย์',kind:'bank'}];
const months={'m-2026-11':[{id:'a',t:'in',amt:30000,cat:'c0',acc:'bank',date:'2026-11-25',ts:1},{id:'b',t:'in',amt:5000,cat:'c1',acc:'cash',date:'2026-11-10',ts:2},{id:'c',t:'ex',amt:12000,cat:'c5',acc:'bank',date:'2026-11-01',ts:3}],
 'm-2026-12':[{id:'d',t:'in',amt:20000,cat:'c0',acc:'kbank',date:'2026-12-01',ts:4}]};
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({accts,months}));
const W=t=>p.waitForTimeout(t||150);const where=async()=>(await p.$$eval('.sva',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')))).join(' | ');
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.click('[data-v=menu]');await p.click('.mi[data-v=save]');await W();
await p.click('[data-a=svleft][data-v="2026-11"]');await W();console.log('after save Nov:',await where(),'| total',await p.textContent('.nw .big'));
await p.click('[data-a=svT][data-v=in]');await W();await p.fill('#sva','8000');await p.selectOption('#svacc','kbank');await p.click('[data-a=svadd]');await W();
console.log('after add kbank:',await where());
await p.click('[data-a=svT][data-v=ex]');await W();console.log('sw default acc:',await p.inputValue('#svacc'),'| options:',await p.$$eval('#svacc option',o=>o.map(x=>x.textContent).join(', ')));
await p.selectOption('#svacc','cash');await p.fill('#sva','6000');await p.click('[data-a=svadd]');await W();console.log('over cash err:',await p.textContent('#sverr'));
await p.fill('#sva','2000');await p.click('[data-a=svadd]');await W();console.log('after withdraw cash 2000:',await where(),'| total',await p.textContent('.nw .big'));
await p.$eval('.sva',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'sv-acc.png'});
// edit a withdrawal to exceed
await p.click('#main .it >> text=นำเงินเก็บออกมาใช้');await W(300);await p.fill('#e_amt','6000');await p.click('[data-a=esave]');await W();console.log('edit over err:',await p.textContent('#eerr'));
await p.click('#fx');await W();
await p.click('[data-v=menu]');await p.click('.mi[data-v=worth]');await W();console.log('worth:',(await p.textContent('main')).replace(/\s+/g,' ').slice(0,500));
console.log('ERR',errs);await b.close()})();
