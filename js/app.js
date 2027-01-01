import {parseAmount,todayLocal,monthSummary,budgetStatus,monthlyNeeded} from './logic.js';
import {firebaseConfig} from './config.js';
const $=id=>document.getElementById(id);
if(!firebaseConfig.apiKey){$('msg').textContent='Chưa có cấu hình Firebase. Mở HUONG-DAN.md, làm bước 1 và 2.';throw 0;}
const {signIn,signOutUser,onUser,watch,save,remove}=await import('./firebase.js');
const h=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e;};
const btn=(t,f,cls='link')=>h('button',{type:'button',className:cls,onclick:f},t);
const vnd=n=>n.toLocaleString('vi-VN')+' ₫';
const DEF={an:'Ăn uống',di:'Đi lại',mua:'Mua sắm',hd:'Hoá đơn',giai:'Giải trí',khac:'Khác'};
const data={expenses:[],categories:[],budgets:[],incomes:[],goals:[],deposits:[]};
let editing=null,unsub=[];
const cats=()=>({...DEF,...Object.fromEntries(data.categories.map(c=>[c.id,c.name]))});
const DATE=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const ICON={an:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />',di:'<path d="M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17" /><circle cx="16" cy="5" r="1" fill="currentColor" /><circle cx="18.5" cy="17.5" r="3.5" /><circle cx="5.5" cy="17.5" r="3.5" />',mua:'<path d="M16 10a4 4 0 0 1-8 0" /><path d="M3.103 6.034h17.794" /><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" />',hd:'<path d="M12 17V7" /><path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8" /><path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" />',giai:'<line x1="6" x2="10" y1="11" y2="11" /><line x1="8" x2="8" y1="9" y2="13" /><line x1="15" x2="15.01" y1="12" y2="12" /><line x1="18" x2="18.01" y1="10" y2="10" /><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5" />',khac:'<circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />',thu:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />'}; // Lucide (ISC)
const icon=id=>{const e=document.createElement('span');e.className='ic';e.ariaHidden='true';
  e.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICON[id]||ICON.tag}</svg>`;return e;};
// phần nghìn cuối hiện mờ hơn
const money=n=>{const m=/^(.*)([.,]\d{3})(\D*)$/.exec(vnd(n));return m?[m[1],h('span',{className:'dim'},m[2]+m[3])]:[vnd(n)];};
const short=n=>!n?'':n>=1e6?(n/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+'tr':Math.round(n/1e3)+'k';
const dmy=d=>d.split('-').reverse().join('/');
// fields: [tên, nhãn, kiểu (money|text|date|month), giá trị]
function form(title,fields){
  const dlg=$('ask'),err=h('p',{className:'err'});
  return new Promise(done=>{
    let out=null;
    const inputs=fields.map(([n,l,t,v=''])=>h('input',{name:n,type:t==='money'?'text':t,value:v,required:n!=='note'}));
    const f=h('form',{},h('h2',{},title),...inputs.map((el,i)=>h('label',{},fields[i][1],el)),err,h('button',{className:'pill'},'Lưu'),btn('Huỷ',()=>dlg.close()));
    f.onsubmit=ev=>{ev.preventDefault();const r={};
      for(const [i,[n,,t]] of fields.entries()){const v=inputs[i].value.trim();r[n]=t==='money'?parseAmount(v):v;
        if(t==='money'&&!r[n])return err.textContent='Số tiền chưa đúng. Ví dụ: 35k, 1,5tr';}
      out=r;dlg.close();};
    dlg.onclose=()=>done(out);
    dlg.replaceChildren(f);dlg.showModal();
  });
}
const del=(p,id)=>btn('Xoá',()=>confirm('Xoá mục này?')&&remove(p,id));
const row=(title,right,...actions)=>h('li',{},actions.length?h('button',{type:'button',className:'rowbtn title'},...[title].flat()):h('span',{className:'title'},...[title].flat()),h('b',{},right),h('span',{className:'acts'},...actions));

function render(){
  if(editing&&!data[type()].some(e=>e.id===editing))reset(); // khoản đang sửa đã bị xoá
  const c=cats(),month=$('month').value||todayLocal(new Date()).slice(0,7);
  const {total,byCategory}=monthSummary(data.expenses,month);
  const sel=document.querySelector('[name=cat]:checked')?.value;
  const pick=c[sel]?sel:Object.keys(c)[0];
  $('cat').replaceChildren(...Object.entries(c).map(([v,t])=>h('label',{},h('input',{type:'radio',name:'cat',value:v,checked:v===pick}),h('span',{},icon(v),t))));
  const [y,m]=month.split('-').map(Number);
  const months=[5,4,3,2,1,0].map(k=>todayLocal(new Date(y,m-1-k,1)).slice(0,7));
  const sums=months.map(k=>monthSummary(data.expenses,k).total),max=Math.max(1,...sums);
  $('chart').replaceChildren(...months.map((k,i)=>h('div',{title:vnd(sums[i])},h('em',{},short(sums[i])),h('i',{style:`height:${sums[i]/max*70}%`,hidden:!sums[i]}),'T'+Number(k.slice(5)))));
  const top=Object.entries(byCategory).sort((a,b)=>b[1]-a[1]).slice(0,4);
  $('top').replaceChildren(...(top.length?top.map(([id,v])=>h('div',{},icon(id),h('span',{},c[id]||'Khác'),h('b',{},vnd(v)))):[h('p',{},'Bấm + để ghi khoản đầu tiên.')]));
  const limits=Object.fromEntries(data.budgets.map(b=>[b.id,b.limit]));
  $('cats').replaceChildren(...Object.keys(c).sort((a,b)=>(byCategory[b]||0)-(byCategory[a]||0)).map(id=>{
    const spent=byCategory[id]||0,limit=limits[id];
    const li=row([icon(id),c[id]],limit?`${vnd(spent)} / ${vnd(limit)}`:vnd(spent),
      btn('Đổi tên',async()=>{const r=await form('Đổi tên mục',[['name','Tên mục','text',c[id]]]);if(r)save('categories',id,r);}),
      btn(limit?'Sửa hạn mức':'Đặt hạn mức',async()=>{const r=await form('Hạn mức mỗi tháng',[['limit','Số tiền','money',limit||'']]);if(r)save('budgets',id,r);}),
      ...(limit?[btn('Bỏ hạn mức',()=>remove('budgets',id))]:[]));
    if(limit){const s=budgetStatus(spent,limit);li.append(h('progress',{ariaLabel:'Đã dùng ngân sách '+c[id],max:limit,value:Math.min(spent,limit),className:s.level}),
      h('small',{className:s.level},s.level==='over'?'Vượt '+vnd(-s.remaining):(s.level==='warn'?'Sắp hết, còn ':'Còn ')+vnd(s.remaining)));}
    return li;
  }));
  const byDate=(a,b)=>b.date.localeCompare(a.date);
  const inMonth=l=>l.filter(x=>x.date.startsWith(month)).sort(byDate);
  const income=inMonth(data.incomes), thu=income.reduce((s,x)=>s+x.amount,0);
  $('total').replaceChildren(...money(thu-total));
  $('left').textContent=`Thu ${vnd(thu)} · Chi ${vnd(total)}`;
  const items=[...data.expenses.map(x=>({...x,type:'expenses'})),...data.incomes.map(x=>({...x,type:'incomes'}))];
  $('list').replaceChildren(...inMonth(items).map(e=>{const out=e.type==='expenses';
    return row([icon(out?e.category:'thu'),`${e.date.slice(8)}/${e.date.slice(5,7)} ${out?c[e.category]||'Khác':'Thu'}${e.note?' · '+e.note:''}`],(out?'−':'+')+vnd(e.amount),
      btn('Sửa',()=>{editing=e.id;setType(e.type,true);$('amount').value=e.amount;if(out){const r=document.querySelector(`[name=cat][value="${e.category}"]`);if(r)r.checked=true;}$('note').value=e.note||'';$('date').value=e.date;$('submit').textContent='Lưu thay đổi';$('sheet').showModal();}),del(e.type,e.id));}));
  if(!$('list').children.length)$('list').append(h('li',{},'Chưa có khoản nào trong tháng này.'));
  $('goals').replaceChildren(...data.goals.map(g=>{
    const deps=data.deposits.filter(d=>d.goalId===g.id).sort(byDate);
    const saved=deps.reduce((s,d)=>s+d.amount,0),need=monthlyNeeded(g.target,saved,g.deadline,todayLocal(new Date()));
    return h('li',{},h('button',{type:'button',className:'rowbtn title'},`${g.name} (hạn ${dmy(g.deadline)})`),h('b',{},`${vnd(saved)} / ${vnd(g.target)}`),
      h('progress',{max:g.target,value:Math.min(saved,g.target),ariaLabel:'Tiến độ '+g.name}),
      h('small',{},need?`Còn thiếu ${vnd(g.target-saved)}, mỗi tháng cần để ${vnd(need)}`:'Đã đủ'),
      h('span',{className:'acts'},
        btn('Bỏ tiền vào',async()=>{const r=await form('Bỏ tiền vào',[['amount','Số tiền','money']]);if(r)save('deposits',null,{goalId:g.id,...r,date:todayLocal(new Date())});}),
        btn('Sửa',()=>editGoal(g)),
        btn('Xoá',()=>{if(confirm('Xoá mục tiêu và các lần bỏ tiền?')){deps.forEach(d=>remove('deposits',d.id));remove('goals',g.id);}})),
      ...(deps.length?[h('small',{},'Đã bỏ vào'),h('ul',{},...deps.map(d=>row(dmy(d.date),vnd(d.amount),
        btn('Sửa',async()=>{const r=await form('Sửa khoản để dành',[['amount','Số tiền','money',d.amount],['date','Ngày','date',d.date]]);if(r)save('deposits',d.id,{goalId:g.id,...r});}),del('deposits',d.id))))]:[]));
  }));
}
async function editGoal(g){
  const r=await form('Mục tiêu',[['name','Tên mục tiêu','text',g?.name],['target','Cần bao nhiêu','money',g?.target],['deadline','Hạn (năm-tháng, vd 2027-12)','month',g?.deadline]]);
  if(!r)return;
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.deadline))return alert('Hạn cần dạng 2027-12');
  save('goals',g?.id,r);
}
const type=()=>document.querySelector('[name=type]:checked').value;
function setType(v,lock=false){for(const r of document.querySelectorAll('[name=type]')){r.checked=r.value===v;r.disabled=lock;}$('cat').hidden=v==='incomes';}
for(const r of document.querySelectorAll('[name=type]'))r.onchange=()=>setType(r.value);
const reset=()=>{const keep=editing?'expenses':type();editing=null;$('expense').reset();setType(keep);$('date').value=todayLocal(new Date());$('err').textContent='';$('submit').textContent='Lưu';};
$('expense').onsubmit=ev=>{
  ev.preventDefault();
  if(!$('amount').value)return;
  const amount=parseAmount($('amount').value);
  if(!amount||!DATE.test($('date').value))return $('err').textContent='Kiểm tra lại số tiền (ví dụ 35k, 1,5tr) và ngày.';
  const t=type(),note=$('note').value.trim(),date=$('date').value;
  save(t,editing,t==='expenses'?{amount,category:document.querySelector('[name=cat]:checked').value,note,date}:{amount,note,date});
  $('sheet').close();reset();
};
$('addCat').onclick=async()=>{const r=await form('Mục mới',[['name','Tên mục','text']]);if(r)save('categories',null,r);};
$('addGoal').onclick=()=>editGoal();
$('add').onclick=()=>{reset();$('sheet').showModal();};
$('close').onclick=()=>$('sheet').close();
$('sheet').onclose=()=>{if(editing)reset();};
function show(tab){for(const el of document.querySelectorAll('#app section'))el.hidden=el.id!==tab;
  $('app').dataset.tab=tab;
  for(const b of document.querySelectorAll('nav [data-tab]'))b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');}
for(const b of document.querySelectorAll('nav [data-tab]'))b.onclick=()=>show(b.dataset.tab);
show('home');
// chạm vào dòng để mở các thao tác (dùng hộp riêng để không đụng hộp nhập)
function openMenu(li){
  const acts=li?.querySelector(':scope>.acts');if(!acts)return;
  const m=$('menu');
  m.replaceChildren(h('h2',{},li.querySelector(':scope>.title').textContent),
    ...[...acts.children].map(b=>btn(b.textContent,()=>{m.close();b.click();},'item'+(b.textContent.startsWith('Xoá')?' danger':''))),
    btn('Đóng',()=>m.close(),'item'));
  m.showModal();
}
$('app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('rowbtn'))openMenu(e.target.closest('li'));});
$('month').onchange=render;
$('login').onclick=()=>signIn().catch(e=>$('msg').textContent='Chưa đăng nhập được: '+e.code);
$('logout').onclick=signOutUser;
onUser(user=>{
  unsub.forEach(f=>f());unsub=[];
  for(const k in data)data[k]=[];
  $('gate').hidden=!!user;$('app').hidden=!user;
  if(!user)return;
  $('month').value=todayLocal(new Date()).slice(0,7);reset();
  unsub=Object.keys(data).map(k=>watch(k,v=>{data[k]=v;render();}));
});
