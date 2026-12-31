export function parseAmount(text){
  const m=/^(\d+(?:[.,]\d+)*)(k|tr)?$/.exec(String(text).toLowerCase().replace(/\s|đ/g,''));
  if(!m)return null;
  const [,n,u]=m;
  const grouped=/^\d{1,3}([.,]\d{3})+$/.test(n);
  if(!u&&!grouped&&!/^\d+$/.test(n))return null;
  if(u==='tr'&&grouped)return null; // 1.500tr: không rõ là 1,5tr hay 1500tr
  const v=Math.round(u&&!grouped?Number(n.replace(',','.'))*(u==='k'?1e3:1e6):Number(n.replace(/[.,]/g,''))*(u?1e3:1));
  return v>0?v:null;
}
export const todayLocal=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
export function monthSummary(list,month){
  let total=0;const byCategory={};
  for(const e of list)if(e.date.startsWith(month)){total+=e.amount;byCategory[e.category]=(byCategory[e.category]||0)+e.amount;}
  return{total,byCategory};
}
export const budgetStatus=(spent,limit)=>({remaining:limit-spent,level:spent>limit?'over':spent>=limit*.8?'warn':'ok'});
export function monthlyNeeded(target,saved,deadline,today){
  const i=s=>Number(s.slice(0,4))*12+Number(s.slice(5,7));
  return Math.ceil(Math.max(0,target-saved)/Math.max(1,i(deadline)-i(today)+1));
}
