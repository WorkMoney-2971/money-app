const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const W=t=>p.waitForTimeout(t||120);const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ledger-v1')));
await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'../source.html')).href);await W(400);
// entries: food cash, transfer cash->bank, rent bank
await p.click('#fab');await p.fill('#famt','100');await p.click('[data-cat=c9]');await p.click('#fsave');await W();
await p.click('#fab');await p.click('.ty [data-t=tr]');await p.fill('#famt','500');await p.click('#fsave');await W();
await p.click('#fab');await p.fill('#famt','4000');await p.click('[data-cat=c5]');await p.click('[data-acc=bank]');await p.click('#fsave');await W();
// --- category: rename default + color, reorder, delete with move
await p.click('[data-v=menu]');await p.click('.mi[data-v=cat]');
await p.click('[data-a=ed][data-k=cat][data-id=c9]');await W();await p.screenshot({path:'e-cat.png'});
await p.fill('#e_name','อาหารและเครื่องดื่ม');await p.fill('#e_color','#123456');await p.click('[data-a=esave]');await W();
let s=await st();console.log('rename cat:',s.cats.find(c=>c.id==='c9').name,s.cats.find(c=>c.id==='c9').color);
await p.click('[data-a=mv][data-id=c9][data-v="-1"]');await W();s=await st();console.log('order ex:',s.cats.filter(c=>c.type==='ex').map(c=>c.id).join(','));
await p.click('[data-a=ed][data-k=cat][data-id=c9]');await W();await p.selectOption('#e_move','c13');await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();
s=await st();console.log('del cat moved:',!s.cats.some(c=>c.id==='c9'),Object.values(s.months).flat().filter(e=>e.cat==='c13').length===1);
// delete unused default category without move
await p.click('[data-a=ed][data-k=cat][data-id=c7]');await W();await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();
await p.click('[data-a=catreset]');await W();s=await st();console.log('reset restores c7 & c9:',s.cats.some(c=>c.id==='c7')&&s.cats.some(c=>c.id==='c9'));
// --- account: rename cash, delete bank moving to cash (transfer should drop)
await p.click('#back');await p.click('.mi[data-v=accts]');
await p.click('[data-a=ed][data-k=acct][data-id=cash]');await W();await p.fill('#e_name','กระเป๋าเงิน');await p.click('[data-a=esave]');await W();
await p.click('[data-a=ed][data-k=acct][data-id=bank]');await W();await p.screenshot({path:'e-acct.png'});await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();
s=await st();const it=Object.values(s.months).flat();console.log('acct:',s.accts.map(a=>a.name).join(','),'| entries',it.length,'all cash:',it.every(e=>e.acc==='cash'),'transfer dropped:',!it.some(e=>e.t==='tr'));
// last account cannot be deleted
await p.click('[data-a=ed][data-k=acct][data-id=cash]');await W();console.log('last acct delete hidden:',!(await p.$('[data-a=edel]')));await p.click('#fx');
// --- recur / quick / goal / debt / worth edits
await p.click('#back');await p.click('.mi[data-v=recur]');await p.fill('#ra','599');await p.click('[data-a=addrec]');await W();
await p.click('[data-a=ed][data-k=recur]');await W();await p.fill('#e_amt','650');await p.selectOption('#e_t','in');await W();await p.fill('#e_day','15');await p.click('[data-a=esave]');await W();
s=await st();console.log('recur:',s.recur[0].amt,s.recur[0].t,s.recur[0].day,s.cats.find(c=>c.id===s.recur[0].cat).type);
await p.click('#back');await p.click('.mi[data-v=quick]');await p.fill('#qa','45');await p.fill('#qn','กาแฟ');await p.click('[data-a=addq]');await W();
await p.click('[data-a=ed][data-k=quick]');await W();await p.fill('#e_note','ชาเย็น');await p.fill('#e_amt','35');await p.click('[data-a=esave]');await W();s=await st();console.log('quick:',s.quick[0].note,s.quick[0].amt);
await p.click('#back');await p.click('.mi[data-v=goals]');await p.fill('#gn','ทริป');await p.fill('#gt','10000');await p.click('[data-a=addgoal]');await W();
await p.click('[data-a=ed][data-k=goal]');await W();await p.fill('#e_name','ทริปญี่ปุ่น');await p.fill('#e_saved','2500');await p.fill('#e_due','2027-04-01');await p.click('[data-a=esave]');await W();s=await st();console.log('goal:',s.goals[0].name,s.goals[0].saved,s.goals[0].due);
await p.click('#back');await p.click('.mi[data-v=debts]');await p.fill('#dn','บี');await p.fill('#da','300');await p.click('[data-a=adddebt]');await W();
await p.click('[data-a=ed][data-k=debt]');await W();await p.screenshot({path:'e-debt.png'});await p.selectOption('#e_dir','borrow');await p.check('#e_paid');await p.click('[data-a=esave]');await W();s=await st();console.log('debt:',s.debts[0].dir,s.debts[0].paid);
await p.click('#back');await p.click('.mi[data-v=worth]');await p.fill('#wn','ทอง');await p.selectOption('#wg','prop');await p.fill('#wv','20000');await p.click('[data-a=wadd]');await W();
await p.click('[data-a=ed][data-k=worth]');await W();await p.selectOption('#e_kind','liab');await W();await p.selectOption('#e_group','loan');await p.fill('#e_name','ผ่อนทอง');await p.click('[data-a=esave]');await W();s=await st();console.log('worth:',s.worth.items[0].name,s.worth.items[0].kind,s.worth.items[0].group);
await p.click('[data-a=ed][data-k=worth]');await W();await p.click('[data-a=edel]');await W();await p.click('[data-a=edel]');await W();s=await st();console.log('worth deleted:',s.worth.items.length===0);
// entry sheet still works after edit sheets
await p.click('#fab');await p.fill('#famt','20');await p.press('#famt','Enter');await W();s=await st();console.log('entry after edits:',Object.values(s.months).flat().length);
await p.click('[data-v=menu]');await p.click('.mi[data-v=cat]');await p.screenshot({path:'e-catlist.png'});
console.log('ERR',errs);await b.close()})();
