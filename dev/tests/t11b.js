const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const months={'m-2020-03':[{id:'a',t:'in',amt:50000,cat:'c0',acc:'bank',date:'2020-03-25',ts:1},{id:'b',t:'in',amt:8000,cat:'c1',acc:'bank',date:'2020-03-10',ts:2},{id:'c',t:'in',amt:500,cat:'c3',acc:'bank',date:'2020-03-11',ts:3}]};
await p.addInitScript(s=>{if(!localStorage.getItem('seeded')){localStorage.setItem('ledger-v1',s);localStorage.setItem('seeded','1')}},JSON.stringify({months}));
const W=t=>p.waitForTimeout(t||150);
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
await p.click('[data-v=menu]');await p.screenshot({path:'x-menu.png'});await p.click('.mi[data-v=tax]');await W();
const sum=()=>p.textContent('#tsum');
await p.fill('[data-t=i1]','600000');await p.fill('[data-t=wht]','20000');
await p.click('[data-a=taxtab][data-v=ded]');await W();
await p.fill('[data-t=sso]','9000');await p.dispatchEvent('[data-t=sso]','change');await W();
console.log('case1 sum:',await sum());
// over cap test
await p.fill('[data-t=sso]','20000');await W();console.log('sso hint:',await p.textContent('[data-h=sso]'));
await p.fill('[data-t=sso]','9000');await p.dispatchEvent('[data-t=sso]','change');
await p.screenshot({path:'x-ded.png'});
await p.click('[data-a=taxtab][data-v=res]');await W();await p.screenshot({path:'x-res.png',fullPage:false});
console.log('res text has net 431,000:',(await p.textContent('main')).includes('431,000'));
// calc checks directly
const r=await p.evaluate(()=>{const c=(g)=>taxCalc(2569,g);return{
 a:c({i1:600000,sso:9000,wht:20000}).tax,
 b:c({i1:3000000,sp:1,k1:1,k2:1,par:2,sso:10500,life:100000,hl:25000,pen:300000,pvd:200000,rmf:500000,esg:300000,home:100000,d2:50000,d1:20000}),
 alt:c({i8:20000000}),
 div:c({dinc:1,i4b:100000,i1:200000}),
 ex65:c({ex65:1,i1:300000})};});
console.log('a',r.a,'| b tax',r.b.tax,'net',r.b.net,'A',r.b.A,'D',r.b.D,'u.pen',r.b.u.pen,'u.rmf',r.b.u.rmf,'u.pvd',r.b.u.pvd,'life',r.b.u.life);
console.log('alt',r.alt.tax,r.alt.method,'| div',r.div.tax,r.div.credit,r.div.due,'| ex65',r.ex65.tax,r.ex65.net);
await p.click('[data-a=taxtab][data-v=inc]');await W();
await p.click('[data-a=taxy][data-v="2568"]');await W();console.log('2568 sum:',await sum());
await p.click('[data-a=taxtab][data-v=info]');await W();
await p.click('.tg summary >> text=ภาษีมูลค่าเพิ่ม');await p.fill('#vatv','1070');await W();console.log('vat:',await p.textContent('#vatout'));
await p.click('.tg summary >> text=ภาษีหัก ณ ที่จ่าย');await p.fill('#whv','10000');await W();console.log('wht:',await p.textContent('#whout'));
await p.screenshot({path:'x-info.png'});
// reload persistence
await p.reload();await W(400);console.log('persist:',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('ledger-v1')).tax)));
// dark
await p.emulateMedia({colorScheme:'dark'});await p.click('[data-v=menu]');await p.click('.mi[data-v=tax]');await W();await p.screenshot({path:'x-dark.png'});
console.log('ERR',errs);await b.close()})();
