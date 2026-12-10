import assert from 'node:assert/strict';
import { test } from 'node:test';
import { budgetTotals,buyEarlier,demoProfile,fundingTimeline,markPurchased,monthDate,type Transaction } from './planner.ts';

const today = '2026-01-31';
test('demo commitments and spending leave $1,000 for discretionary money',() => {
  assert.deepEqual(budgetTotals(demoProfile(today).budget),{expenses:3000,committed:500,available:1000});
});
test('funding rolls unused money forward in priority order and clamps calendar days',() => {
  const {wishes} = demoProfile(today);
  const timeline = fundingTimeline(wishes,1000,today);
  assert.deepEqual(timeline.rows.map(row => row.months),[1,4,5,7]);
  assert.equal(timeline.total,7);
  assert.equal(timeline.rows[0].date,'2026-02-28');
  assert.equal(monthDate('2028-01-31',1),'2028-02-29');
  const reordered = fundingTimeline([wishes[1],wishes[0],...wishes.slice(2)],1000,today);
  assert.deepEqual(reordered.rows.map(row => row.months),[3,4,5,7]);
});
test('negative and zero monthly money still allow a fully allocated wish',() => {
  const {wishes} = demoProfile(today);
  const items = [wishes[0],{...wishes[1],saved:wishes[1].price},{...wishes[2],purchased:true}];
  const result = fundingTimeline(items,-1,today);
  assert.deepEqual(result.rows.map(row => [row.months,row.late]),[[null,true],[0,false]]);
  assert.equal(result.total,null);
});
test('Before You Buy uses unallocated cash first and consumes the first envelope at most once',() => {
  const profile = {...demoProfile(today),monthly:900};
  const item = profile.wishes[0];
  const preview = buyEarlier(profile,item,today);
  assert.equal(preview.remaining,67100);
  assert.equal(preview.after?.rows[0].months,4);
  assert.equal(profile.wishes[0].purchased,false);
  assert.equal(buyEarlier(profile,profile.wishes[1],today).after,null);
});
test('purchase linking reuses a transaction and repeated purchase is idempotent',() => {
  const profile = demoProfile(today);
  const item = profile.wishes[0];
  const row:Transaction = {id:'tx',name:item.name,date:today,amount:item.price};
  const result = markPurchased({...profile,transactions:[row]},item,row);
  assert.equal(result.wishes[0].purchased,true);
  assert.deepEqual(result.transactions,[{...row,wishId:item.id}]);
  assert.equal(markPurchased(result,item,row),result);
  assert.equal(markPurchased(result,result.wishes[1],result.transactions[0]),result);
});
