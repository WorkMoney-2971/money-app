const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const months={};for(let m=1;m<=11;m++){const mm=String(m).padStart(2,'0');months['m-2026-'+mm]=[{id:'a'+m,t:'in',amt:60000,cat:'c0',acc:'bank',date:`2026-${mm}-25`,ts:1},{id:'e'+m,t:'ex',amt:35000,cat:'c5',acc:'bank',date:`2026-${mm}-02`,ts:2}]}
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({months}));
const W=t=>p.waitForTimeout(t||150);const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ledger-v1')));
const bigOf=async v=>{await p.click('[data-v=menu]');await p.click(`.mi[data-v=${v}]`);await W();return (await p.textContent('.nw .big'))};
const taxSum=async()=>{await p.click('[data-v=menu]');await p.click('.mi[data-v=tax]');await W();return (await p.textContent('#tsum')).replace(/\s+/g,' ')};
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
console.log('worth before:',await bigOf('worth'));console.log('tax before:',await taxSum());
await p.click('[data-v=menu]');await p.click('.mi[data-v=inv]');await W();await p.screenshot({path:'i-0.png'});
// invest Nov leftover into RMF
await p.click('[data-a=ivfill][data-v="2026-11"]');await W();console.log('prefill amt:',await p.inputValue('#iva'));
await p.fill('#iva','20000');await p.selectOption('#ivc','iv3');await p.fill('#ivn','SCBRMF');await p.click('[data-a=ivadd]');await W();
// buy Thai stocks 30000 in Oct
await p.fill('#iva','30000');await p.fill('#ivd','2026-10-28');await p.selectOption('#ivc','iv0');await p.fill('#ivn','PTT');await p.click('[data-a=ivadd]');await W();
// set current value stocks 33000
await p.fill('[data-iv=iv0]','33000');await p.dispatchEvent('[data-iv=iv0]','change');await W();
console.log('inv big:',await p.textContent('.nw .big'),'|',(await p.textContent('.nw .split')).replace(/\s+/g,' '));
await p.screenshot({path:'i-1.png'});
// balances: Nov leftover
const s=await st();const nov=s.months['m-2026-11'];let t=0;nov.forEach(e=>{if(['in','sw','is'].includes(e.t))t+=e.amt;else if(['ex','sd','iv'].includes(e.t))t-=e.amt});console.log('Nov leftover now:',t);
console.log('worth after:',await bigOf('worth'));
console.log('worth text inv:',(await p.textContent('main')).includes('มูลค่าเงินลงทุนทั้งหมด'));
console.log('tax after:',await taxSum());
await p.click('[data-a=taxtab][data-v=ded]');await W();console.log('rmf hint src:',(await p.textContent('main')).includes('RMF (การลงทุน)'));
console.log('save menu:',await bigOf('save'),(await p.textContent('main')).includes('ลงทุน 20,000'));
// home tile
await p.click('[data-v=home]');await W();console.log('home inv tile:',(await p.textContent('main')).replace(/\s+/g,' ').match(/เงินลงทุน.{0,60}/)?.[0]);
// list shows invest entries + edit
await p.click('[data-v=list]');await W();
// categories: add, edit, delete with move
await p.click('[data-v=menu]');await p.click('.mi[data-v=inv]');await W();await p.click('[data-a=ivcats]');await W();
await p.fill('#icn','หุ้นปันผล');await p.click('[data-a=icadd]');await W();
await p.click('[data-a=ed][data-k=icat][data-id=iv0]');await W(300);await p.fill('#e_name','หุ้นไทย SET');await p.click('[data-a=esave]');await W();
console.log('renamed:',(await p.textContent('main')).includes('หุ้นไทย SET'));
await p.click('[data-a=ed][data-k=icat][data-id=iv0]');await W(300);await p.selectOption('#e_move','iv2');await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();
const s2=await st();console.log('after delete: entries moved to iv2:',Object.values(s2.months).flat().filter(e=>e.t==='iv'&&e.cat==='iv2').length,'cats:',s2.inv.cats.map(c=>c.name).join(','),'val:',JSON.stringify(s2.inv.val));
// edit investment entry from history
await p.click('[data-v=menu]');await p.click('.mi[data-v=inv]');await W();
await p.click('#main .it >> text=SCBRMF');await W(300);await p.fill('#e_amt','25000');await p.click('[data-a=esave]');await W();
console.log('after edit tax:',await taxSum());
// sell
await p.click('[data-v=menu]');await p.click('.mi[data-v=inv]');await W();await p.click('[data-a=ivT][data-v=ex]');await W();await p.fill('#iva','10000');await p.selectOption('#ivc','iv2');await p.click('[data-a=ivadd]');await W();
console.log('after sell:',await p.textContent('.nw .big'),(await p.textContent('.nw .split')).replace(/\s+/g,' '));
await p.screenshot({path:'i-2.png'});
console.log('worth yearly has invest row:',await (async()=>{await p.click('[data-v=menu]');await p.click('.mi[data-v=worth]');await W();return (await p.textContent('main')).replace(/\s+/g,' ').match(/นำไปลงทุนสุทธิ\S*/)?.[0]})());
console.log('ERR',errs);await b.close()})();
