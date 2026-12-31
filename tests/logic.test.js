import test from 'node:test'; import assert from 'node:assert/strict';
import {parseAmount,todayLocal,monthSummary,budgetStatus,monthlyNeeded} from '../js/logic.js';
test('parseAmount',()=>{for(const [s,n] of [['35000',35000],['35.000',35000],['35k',35000],['1,5tr',1500000],['3tr',3000000]])assert.equal(parseAmount(s),n);for(const s of ['','abc','0','-5'])assert.equal(parseAmount(s),null);});
test('todayLocal',()=>assert.equal(todayLocal(new Date(2027,0,1,0,30)),'2027-01-01'));
test('monthSummary',()=>assert.deepEqual(monthSummary([{amount:10,category:'a',date:'2027-01-31'},{amount:5,category:'a',date:'2027-02-01'}],'2027-01'),{total:10,byCategory:{a:10}}));
test('budgetStatus',()=>{for(const [s,l] of [[799999,'ok'],[800000,'warn'],[1000000,'warn'],[1000001,'over']])assert.equal(budgetStatus(s,1000000).level,l);});
test('monthlyNeeded',()=>{assert.equal(monthlyNeeded(12000000,0,'2027-12','2027-01-15'),1000000);assert.equal(monthlyNeeded(100,0,'2027-03','2027-01-01'),34);assert.equal(monthlyNeeded(100,150,'2027-12','2027-01-01'),0);assert.equal(monthlyNeeded(100,40,'2026-01','2027-01-01'),60);});
