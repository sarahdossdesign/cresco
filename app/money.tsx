'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { budgetFields, budgetTotals, cents, type Budget, type Profile, type Transaction } from '../lib/planner';
import { cad } from '../lib/format';
import { dateLabel } from './funding';
import { MoneyField, moneyInput, PlannerDialog } from './planner-dialog';

export function Money({profile,today,update,onWishlist}:{profile:Profile;today:string;update:(profile:Profile)=>void;onWishlist:()=>void}) {
  const [modal,setModal] = useState<{kind:'budget'|'expense'|'delete';row?:Transaction}|null>(null);
  const [error,setError] = useState('');
  const [month,setMonth] = useState(today.slice(0,7));
  const totals = budgetTotals(profile.budget);
  const actual = profile.transactions.filter(row => row.date.startsWith(month+'-')).sort((a,b) => b.date.localeCompare(a.date));
  const actualTotal = actual.reduce((sum,row) => sum+cents(row.amount),0)/100;
  const close = () => {setError('');setModal(null);};
  const open = (next:NonNullable<typeof modal>) => {setError('');setModal(next);};

  function saveBudget(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const budget = Object.fromEntries(Object.keys(budgetFields).map(key => [key,moneyInput(form,key)])) as Budget;
    update({...profile,budget});
    close();
  }
  function saveExpense(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    if (!name) {setError('Enter an expense name.');return;}
    const row = {...modal?.row,id:modal?.row?.id ?? crypto.randomUUID(),name,amount:moneyInput(form,'amount'),date:String(form.get('date'))};
    update({...profile,transactions:[...profile.transactions.filter(item => item.id !== row.id),row]});
    setMonth(row.date.slice(0,7));
    close();
  }

  return <main className="shell planner">
    <header className="planner-heading"><div><p className="eyebrow"><span className="signal"/> MAKE A PLAN THAT FITS</p><h1 tabIndex={-1}>My Money.</h1><p>One place for what you plan to spend and what you actually spend.</p></div><button className="primary" onClick={() => open({kind:'budget'})}>Edit budget <ArrowUpRight size={18}/></button></header>
    <div className="money-layout">
      <section className="money-plan">
        <p className="stat-label">MONTHLY PLAN · CAD</p>
        <h2>{cad.format(totals.available)}</h2>
        <p>{totals.available >= 0 ? 'Planned discretionary money' : 'Planned monthly shortfall'}</p>
        <dl>{Object.entries(budgetFields).map(([key,label]) => <div key={key}><dt>{label}</dt><dd>{cad.format(profile.budget[key as keyof Budget])}</dd></div>)}</dl>
        <button className="secondary" onClick={onWishlist}>Plan my wishes <ArrowUpRight size={16}/></button>
      </section>
      <section className="money-actual">
        <p className="eyebrow">ACTUAL SPENDING</p><h2>What you spent.</h2>
        <div className="actual-head"><label className="planner-field"><span>Month</span><input type="month" value={month} onChange={event => {if (event.target.value) setMonth(event.target.value);}}/></label><strong>{cad.format(actualTotal)}</strong></div>
        <p className="hint">Actual expenses are tracked separately from your plan. A linked wishlist purchase appears here once.</p>
        {actual.length === 0 ? <p className="expense-empty">No expenses recorded for this month.</p> : <ul className="expense-list">{actual.map(row => <li key={row.id}><div><strong>{row.name}</strong><p>{dateLabel(row.date)}{row.wishId ? ' · Wishlist purchase' : ''}</p></div><strong>{cad.format(row.amount)}</strong><button className="text-button" aria-label={`Edit expense ${row.name}`} onClick={() => open({kind:'expense',row})}>Edit</button></li>)}</ul>}
        <button className="secondary" onClick={() => open({kind:'expense'})}>Record expense <Plus size={17}/></button>
      </section>
    </div>
    {modal?.kind === 'budget' && <PlannerDialog title="Edit monthly budget" onClose={close}>
      <form className="planner-form" onSubmit={saveBudget}>
        <div className="form-grid">{Object.entries(budgetFields).map(([key,label]) => <MoneyField key={key} name={key} label={label} value={profile.budget[key as keyof Budget]}/>)}</div>
        <p className="hint">Use CAD amounts. Put each planned expense or commitment in one category.</p>
        <button className="primary">Save budget <Check size={18}/></button>
      </form>
    </PlannerDialog>}
    {modal?.kind === 'expense' && <PlannerDialog title={modal.row ? 'Edit expense' : 'Record expense'} onClose={close}>
      <form className="planner-form" onSubmit={saveExpense}>
        <label className="planner-field"><span>Expense name</span><input name="name" maxLength={85} defaultValue={modal.row?.name} required/></label>
        <div className="form-grid"><MoneyField label="Amount (CAD)" name="amount" value={modal.row?.amount} min={.01}/><label className="planner-field"><span>Expense date</span><input type="date" name="date" defaultValue={modal.row?.date ?? today} max={today} required/></label></div>
        {error && <p className="funding-warning" role="alert">{error}</p>}
        <div className="planner-actions"><button className="primary">Save expense <Check size={18}/></button>{modal.row && <button type="button" className="secondary" onClick={() => open({kind:'delete',row:modal.row})}>Delete expense</button>}</div>
      </form>
    </PlannerDialog>}
    {modal?.kind === 'delete' && <PlannerDialog title="Delete this expense?" onClose={close}>
      <p>{modal.row?.name} will come off your actual spending records.</p>
      <div className="planner-actions"><button className="secondary" onClick={() => open({kind:'expense',row:modal.row})}>Keep expense</button><button className="primary" onClick={() => {update({...profile,transactions:profile.transactions.filter(row => row.id !== modal.row?.id)});close();}}>Delete expense</button></div>
    </PlannerDialog>}
  </main>;
}
