import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculate, validateDecisions, type Decisions } from './calculate.ts';
import { exploreFutures, moneyArchetype } from './multiverse.ts';

const example: Decisions = {
  path:'freedom', target:1, initial:1000, monthly:200, extra:50,
  event:'pause', emergencyAvailable:false, annualReturn:0,
};

test('end-of-month deposits, initial balance and negative rates', () => {
  for (const annualReturn of [-5, 0, 5]) {
    const plan = {...example, annualReturn, event:'withdraw' as const};
    const result = calculate(plan);
    assert.equal(result.kind,'portfolio');
    const factor = Math.pow(1 + annualReturn / 100,1/12);
    const deposits = Array.from({length:12}, (_,i) => 250 * Math.pow(factor,i)).reduce((a,b) => a+b,0);
    assert.ok(Math.abs(result.chosen.balance - (400 * Math.pow(factor,12) + deposits)) < 0.00001);
    assert.equal(result.chosen.contributed,3400);
  }
});

test('pause uses only the remaining expense from the final payment month', () => {
  const result = calculate(example);
  assert.equal(result.kind,'portfolio');
  assert.deepEqual(result.chosen.series.slice(0,5),[1000,1000,1000,1150,1400]);
  assert.equal(result.chosen.balance,3400);
  assert.equal(result.chosen.expenseRemaining,0);
});

test('short-term goals ignore hypothetical returns and incorporate the expense', () => {
  const result = calculate({...example,path:'home',target:2000,annualReturn:-10});
  assert.equal(result.kind,'timeline');
  assert.equal(result.original,5);
  assert.equal(result.chosen,7);
  assert.equal(result.beforeEvent,4);
});

test('milestones already reached, no contributions, and withdrawing to reopen a goal', () => {
  const plan = {...example,path:'explorer' as const,monthly:0,extra:0,target:1000,event:'withdraw' as const};
  const result = calculate(plan);
  assert.equal(result.kind,'timeline');
  assert.equal(result.original,0);
  assert.equal(result.chosen,null);
  assert.equal(result.beforeEvent,0);
});

test('validation rejects invalid values and impossible decisions', () => {
  assert.ok(validateDecisions(example));
  for (const change of [{monthly:''}, {initial:-1}, {extra:0.001}, {target:1.5}, {event:'withdraw',initial:599.99},
    {event:'emergency'}, {monthly:0,extra:0}, {annualReturn:-100}]) {
    assert.equal(validateDecisions({...example,...change}),null);
  }
});

test('universe amounts stay within the confirmed monthly amount', () => {
  const futures = exploreFutures({...example,extra:51.01});
  assert.deepEqual(futures.map(item => item.chosenMonthly),[251.01,225.5,200]);
  assert.deepEqual(futures.map(item => item.payoffMonths),[3,3,3]);
  assert.deepEqual(exploreFutures({...example,extra:0}).map(item => item.chosenMonthly),[200,150,100]);
  const lower = exploreFutures({...example,monthly:0,extra:0.01});
  assert.deepEqual(lower.map(item => item.cannotPay),[false,true,true]);
});

test('each archetype is reachable through a valid plan', () => {
  const cases = [
    [{...example,path:'home',extra:150,target:2500,event:'withdraw'},'architect'],
    [{...example,path:'explorer',extra:0,target:1800,event:'withdraw'},'explorer'],
    [{...example,target:20,extra:0},'strategist'],
    [{...example,event:'emergency',emergencyAvailable:true},'guardian'],
    [{...example,extra:0,event:'withdraw'},'dreamer'],
    [example,'alchemist'],
  ] as const;
  for (const [input,identity] of cases) {
    const plan = validateDecisions(input);
    assert.ok(plan);
    assert.equal(moneyArchetype(plan),identity);
  }
});
