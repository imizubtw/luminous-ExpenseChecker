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
const ask=(label,old='')=>prompt(label,old)?.trim();
function askAmount(label,old){const t=ask(label,old);if(!t)return null;const v=parseAmount(t);if(!v)alert('Số tiền chưa đúng. Ví dụ: 35k, 1,5tr, 35000');return v;}
function askMatch(label,old,re){const t=ask(label,old);if(t&&!re.test(t)){alert('Sai định dạng: '+label);return null;}return t||null;}
const DATE=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, MONTH=/^\d{4}-(0[1-9]|1[0-2])$/;
const del=(p,id)=>btn('Xoá',()=>confirm('Xoá mục này?')&&remove(p,id));
const row=(title,right,...actions)=>h('li',{},h('span',{},title),h('b',{},right),h('span',{className:'acts'},...actions));

function render(){
  if(editing&&!data[type()].some(e=>e.id===editing))reset(); // khoản đang sửa đã bị xoá
  const c=cats(),month=$('month').value||todayLocal(new Date()).slice(0,7);
  const {total,byCategory}=monthSummary(data.expenses,month);
  const sel=$('cat').value;
  $('cat').replaceChildren(...Object.entries(c).map(([v,t])=>h('option',{value:v},t)));
  if(c[sel])$('cat').value=sel;
  const limits=Object.fromEntries(data.budgets.map(b=>[b.id,b.limit]));
  $('cats').replaceChildren(...Object.keys(c).sort((a,b)=>(byCategory[b]||0)-(byCategory[a]||0)).map(id=>{
    const spent=byCategory[id]||0,limit=limits[id];
    const li=row(c[id],vnd(spent),
      btn('Đổi tên',()=>{const name=ask('Tên mục',c[id]);if(name)save('categories',id,{name});}),
      btn(limit?'Sửa hạn mức':'Đặt hạn mức',()=>{const v=askAmount('Hạn mức mỗi tháng',limit||'');if(v)save('budgets',id,{limit:v});}),
      ...(limit?[btn('Bỏ hạn mức',()=>remove('budgets',id))]:[]));
    if(limit){const s=budgetStatus(spent,limit);li.append(h('progress',{max:limit,value:Math.min(spent,limit),className:s.level}),
      h('small',{className:s.level},s.level==='over'?'Vượt '+vnd(-s.remaining):(s.level==='warn'?'Sắp hết, còn ':'Còn ')+vnd(s.remaining)));}
    return li;
  }));
  const byDate=(a,b)=>b.date.localeCompare(a.date);
  const inMonth=l=>l.filter(x=>x.date.startsWith(month)).sort(byDate);
  const income=inMonth(data.incomes), thu=income.reduce((s,x)=>s+x.amount,0);
  $('total').textContent=vnd(thu-total);
  $('left').textContent=`Thu ${vnd(thu)} · Chi ${vnd(total)}`;
  const items=[...data.expenses.map(x=>({...x,type:'expenses'})),...data.incomes.map(x=>({...x,type:'incomes'}))];
  $('list').replaceChildren(...inMonth(items).map(e=>{const out=e.type==='expenses';
    return row(`${e.date.slice(8)}/${e.date.slice(5,7)} ${out?c[e.category]||'Khác':'Thu'}${e.note?' · '+e.note:''}`,(out?'−':'+')+vnd(e.amount),
      btn('Sửa',()=>{editing=e.id;cancel.hidden=false;setType(e.type,true);$('amount').value=e.amount;if(out)$('cat').value=e.category;$('note').value=e.note||'';$('date').value=e.date;$('submit').textContent='Lưu thay đổi';$('amount').focus();}),del(e.type,e.id));}));
  if(!$('list').children.length)$('list').append(h('li',{},'Chưa có khoản nào trong tháng này.'));
  $('goals').replaceChildren(...data.goals.map(g=>{
    const deps=data.deposits.filter(d=>d.goalId===g.id).sort(byDate);
    const saved=deps.reduce((s,d)=>s+d.amount,0),need=monthlyNeeded(g.target,saved,g.deadline,todayLocal(new Date()));
    return h('li',{},h('span',{},`${g.name} (hạn ${g.deadline})`),h('b',{},`${vnd(saved)} / ${vnd(g.target)}`),
      h('progress',{max:g.target,value:Math.min(saved,g.target)}),
      h('small',{},need?`Còn thiếu ${vnd(g.target-saved)}, mỗi tháng cần để ${vnd(need)}`:'Đủ rồi 🎉'),
      h('span',{className:'acts'},
        btn('Bỏ tiền vào',()=>{const v=askAmount('Số tiền bỏ vào');if(v)save('deposits',null,{goalId:g.id,amount:v,date:todayLocal(new Date())});}),
        btn('Sửa',()=>editGoal(g)),
        btn('Xoá',()=>{if(confirm('Xoá mục tiêu và các lần bỏ tiền?')){deps.forEach(d=>remove('deposits',d.id));remove('goals',g.id);}})),
      h('ul',{},...deps.map(d=>row(d.date,vnd(d.amount),
        btn('Sửa',()=>{const v=askAmount('Số tiền',d.amount);if(v)save('deposits',d.id,{goalId:g.id,amount:v,date:d.date});}),del('deposits',d.id)))));
  }));
}
function editGoal(g){
  const name=ask('Tên mục tiêu',g?.name);if(!name)return;
  const target=askAmount('Cần bao nhiêu tiền?',g?.target);if(!target)return;
  const deadline=askMatch('Hạn (năm-tháng, ví dụ 2027-12)',g?.deadline,MONTH);if(deadline)save('goals',g?.id,{name,target,deadline});
}
const cancel=btn('Huỷ sửa',()=>reset());cancel.hidden=true;cancel.style.gridColumn='1/-1';$('expense').append(cancel);
const type=()=>document.querySelector('[name=type]:checked').value;
function setType(v,lock=false){for(const r of document.querySelectorAll('[name=type]')){r.checked=r.value===v;r.disabled=lock;}$('cat').hidden=v==='incomes';}
for(const r of document.querySelectorAll('[name=type]'))r.onchange=()=>setType(r.value);
const reset=()=>{const keep=editing?'expenses':type();editing=null;cancel.hidden=true;$('expense').reset();setType(keep);$('date').value=todayLocal(new Date());$('submit').textContent='Lưu';};
$('expense').onsubmit=ev=>{
  ev.preventDefault();
  if(!$('amount').value)return;
  const amount=parseAmount($('amount').value);
  if(!amount||!DATE.test($('date').value))return alert('Kiểm tra lại số tiền (ví dụ 35k, 1,5tr) và ngày.');
  const t=type(),note=$('note').value.trim(),date=$('date').value;
  save(t,editing,t==='expenses'?{amount,category:$('cat').value,note,date}:{amount,note,date});
  reset();
};
$('addCat').onclick=()=>{const name=ask('Tên mục mới');if(name)save('categories',null,{name});};
$('addGoal').onclick=()=>editGoal();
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
