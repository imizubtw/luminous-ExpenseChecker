export function parseAmount(text){
  const m=/^(\d+(?:[.,]\d+)*)(k|tr)?$/.exec(String(text).toLowerCase().replace(/\s|đ/g,''));
  if(!m)return null;
  const [,n,u]=m;
  if(!u&&!/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(n))return null;
  const v=Math.round(u?Number(n.replace(',','.'))*(u==='k'?1e3:1e6):Number(n.replace(/[.,]/g,'')));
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
