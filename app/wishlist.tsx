'use client';

import { useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { buyEarlier, categories, cents, fundingGap, markPurchased, safeUrl, wishlistTotals, type Category, type Profile, type Wish } from '../lib/planner';
import { cad } from '../lib/format';
import { IdentityArt } from './art';
import { dateLabel, Funding, timeLabel } from './funding';
import { MoneyField, moneyInput, PlannerDialog } from './planner-dialog';

const colours = ['#FF7849','#F5A9DC','#B69CFF','#D5FF3F','#62E7ED','#F9D76D','#F5F5F0'];
const art = ['free','dreamer','strategist','builder','balancer','guardian','alchemist'] as const;

function WishArt({item}:{item:Wish}) {
  const [failed,setFailed] = useState(false);
  const index = Math.max(0,categories.indexOf(item.category));
  const image = safeUrl(item.image);
  return <div className="wish-art" style={{'--wish-colour':colours[index]} as CSSProperties}>
    <IdentityArt kind={art[index]}/>
    {image && !failed && <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)}/>}
    <span>{item.category}</span>
  </div>;
}

export function Wishlist({profile,today,update,onBudget,onDemo,demo}:{
  profile:Profile;today:string;update:(profile:Profile)=>void;onBudget:()=>void;onDemo:()=>void;demo:boolean;
}) {
  const [modal,setModal] = useState<{kind:'new'|'edit'|'buy'|'purchase'|'delete'; id?:string}|null>(null);
  const [error,setError] = useState('');
  const current = profile.wishes.find(wish => wish.id === modal?.id);
  const totals = wishlistTotals(profile.wishes);
  const active = profile.wishes.filter(item => !item.purchased);
  const display = [...active,...profile.wishes.filter(item => item.purchased)];
  const linked = current && profile.transactions.find(row => row.wishId === current.id);
  const duplicate = current && profile.transactions.find(row => !row.wishId && row.name.trim().toLowerCase() === current.name.toLowerCase() && cents(row.amount) === cents(current.price));
  const close = () => {setModal(null);setError('');};
  const open = (kind:NonNullable<typeof modal>['kind'],id?:string) => {setError('');setModal({kind,id});};

  function editWish(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    const price = moneyInput(form,'price');
    const saved = moneyInput(form,'saved');
    const link = String(form.get('link')).trim();
    const image = String(form.get('image')).trim();
    if (!name || (link && !safeUrl(link)) || (image && !safeUrl(image))) {
      setError('Enter a name and use full https:// or http:// links.'); return;
    }
    if (saved > price) {setError('Allocated savings can be up to the estimated price.');return;}
    const item:Wish = {id:current?.id ?? crypto.randomUUID(),name,price,saved,category:form.get('category') as Category,link,image,date:String(form.get('date')),purchased:current?.purchased ?? false};
    const remaining = profile.wishes.filter(wish => wish.id !== item.id);
    const openItems = remaining.filter(wish => !wish.purchased);
    const purchased = remaining.filter(wish => wish.purchased);
    if (item.purchased) purchased.push(item);
    else openItems.splice(Number(form.get('priority'))-1,0,item);
    update({...profile,wishes:[...openItems,...purchased]});
    close();
  }

  function move(item:Wish,delta:number) {
    const ordered = [...active];
    const index = ordered.findIndex(wish => wish.id === item.id);
    const next = index + delta;
    if (next < 0 || next >= ordered.length) return;
    [ordered[index],ordered[next]] = [ordered[next],ordered[index]];
    update({...profile,wishes:[...ordered,...profile.wishes.filter(wish => wish.purchased)]});
  }

  function purchase(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current) return;
    const form = new FormData(event.currentTarget);
    const mode = String(form.get('expense'));
    const existing = profile.transactions.find(row => row.id === mode && !row.wishId);
    if (mode === 'new' && (duplicate || linked)) {setError('Link the existing expense to keep it counted once.');return;}
    if (!existing && mode !== 'none' && mode !== 'new') {setError('Choose an available expense.');return;}
    const transaction = mode === 'new' ? {id:crypto.randomUUID(),name:current.name,amount:current.price,date:today} : existing;
    update(markPurchased(profile,current,transaction));
    close();
  }

  const preview = current && modal?.kind === 'buy' ? buyEarlier(profile,current,today) : null;
  return <main className="shell planner">
    <header className="planner-heading">
      <div><p className="eyebrow"><span className="signal"/> MAKE ROOM FOR WHAT MATTERS</p><h1 tabIndex={-1}>Wishlist.</h1><p>Big plans, small treats, and everything you want to make happen.</p></div>
      <button className="primary" onClick={() => open('new')}>Add a wish <Plus size={19}/></button>
    </header>
    <div className="planner-totals">
      <div><span>OPEN WISHES</span><strong>{cad.format(totals.cost/100)}</strong></div>
      <div><span>ALREADY ALLOCATED</span><strong>{cad.format(totals.saved/100)}</strong></div>
      <div><span>STILL TO FUND</span><strong>{cad.format(totals.remaining/100)}</strong></div>
    </div>
    {display.length === 0 ? <section className="planner-empty">
      <IdentityArt kind="dreamer"/>
      <div><h2>What’s on your list?</h2><p>Add the first thing you’d like to buy or experience.</p>{!demo && <button className="secondary" onClick={onDemo}>Try the fictional demo <ArrowUpRight size={17}/></button>}</div>
    </section> : <div className="wishlist-grid">
      {display.map(item => {
        const link = safeUrl(item.link);
        return <article className="wish-card" key={item.id}>
          <button className="wish-cover" onClick={() => open(item.purchased ? 'edit' : 'buy',item.id)} aria-label={item.purchased ? `Edit ${item.name}` : `Before you buy ${item.name}`}>
            <WishArt key={item.image} item={item}/>
          </button>
          <div className="wish-body">
            <div className="wish-title"><h2>{item.name}</h2><strong>{cad.format(item.price)}</strong></div>
            {item.purchased ? <p className="wish-status"><Check size={16}/> Purchased</p> : <>
              <progress max={Math.max(item.price,1)} value={item.price ? Math.min(item.saved,item.price) : 1} aria-label={`Funding progress for ${item.name}`}/>
              <p className="wish-status">{cad.format(fundingGap(item)/100)} to go{item.date && ` · Target ${dateLabel(item.date)}`}</p>
            </>}
            <div className="wish-actions">
              <button onClick={() => open('edit',item.id)}>Edit</button>
              {!item.purchased && <button onClick={() => open('buy',item.id)}>Before you buy <ArrowUpRight size={14}/></button>}
              {link && <a href={link} target="_blank" rel="noreferrer">Product link <ArrowUpRight size={14}/></a>}
            </div>
          </div>
        </article>;
      })}
    </div>}
    {active.length > 0 && <Funding profile={profile} today={today} onMonthly={monthly => update({...profile,monthly})} onMove={move}/>}
    <button className="text-button planner-budget-link" onClick={onBudget}>Edit my budget <ArrowUpRight size={16}/></button>

    {modal && (modal.kind === 'new' || modal.kind === 'edit') && <PlannerDialog title={current ? 'Edit wish' : 'Add a wish'} onClose={close}>
      <form className="planner-form" onSubmit={editWish}>
        <label className="planner-field"><span>Name</span><input name="name" maxLength={85} defaultValue={current?.name} required/></label>
        <div className="form-grid">
          <MoneyField name="price" label="Estimated price (CAD)" value={current?.price}/>
          <MoneyField name="saved" label="Already allocated (CAD)" value={current?.saved}/>
          <label className="planner-field"><span>Category</span><select name="category" defaultValue={current?.category ?? 'Custom'}>{categories.map(name => <option key={name}>{name}</option>)}</select></label>
          <label className="planner-field"><span>Desired purchase date</span><input type="date" name="date" defaultValue={current?.date}/></label>
          {!current?.purchased && <label className="planner-field"><span>Funding priority</span><select name="priority" defaultValue={current ? active.indexOf(current)+1 : active.length+1}>{Array.from({length:active.length+(current ? 0 : 1)},(_,index) => <option key={index} value={index+1}>{index+1}{index===0 ? ' · Fund first' : ''}</option>)}</select></label>}
        </div>
        <label className="planner-field"><span>Product link (optional)</span><input type="url" name="link" defaultValue={current?.link}/></label>
        <label className="planner-field"><span>Image URL (optional)</span><input type="url" name="image" defaultValue={current?.image}/></label>
        {error && <p className="funding-warning" role="alert">{error}</p>}
        <div className="planner-actions">
          <button className="primary" type="submit">Save wish <Check size={18}/></button>
          {current && <button type="button" className="secondary" onClick={() => open('delete',current.id)}>Delete wish</button>}
          {current?.purchased && <button type="button" className="secondary" onClick={() => {update({...profile,wishes:profile.wishes.map(wish => wish.id === current.id ? {...wish,purchased:false} : wish)});close();}}>Move back to wishlist</button>}
          {current && !current.purchased && <button type="button" className="secondary" onClick={() => open('purchase',current.id)}>Mark as purchased</button>}
        </div>
      </form>
    </PlannerDialog>}
    {modal?.kind === 'delete' && current && <PlannerDialog title="Delete this wish?" onClose={close}>
      <p>{current.name} will come off your Wishlist. Any recorded purchase stays in My Money.</p>
      <div className="planner-actions"><button className="secondary" onClick={() => open('edit',current.id)}>Keep wish</button><button className="primary" onClick={() => {update({...profile,wishes:profile.wishes.filter(item => item.id !== current.id),transactions:profile.transactions.map(row => row.wishId === current.id ? {...row,wishId:undefined} : row)});close();}}>Delete wish</button></div>
    </PlannerDialog>}
    {modal?.kind === 'buy' && current && preview && <PlannerDialog title="Before you buy." onClose={close}>
      <p className="buy-name">{current.name}</p>
      <dl className="buy-stats"><div><dt>Estimated price</dt><dd>{cad.format(current.price)}</dd></div><div><dt>Already allocated</dt><dd>{cad.format(current.saved)}</dd></div><div><dt>Discretionary money after purchase</dt><dd>{cad.format(preview.remaining/100)}</dd></div></dl>
      <p className="hint">This preview uses your allocated savings first, then this month’s planned discretionary money. It leaves your records as they are.</p>
      {preview.after ? <section className="buy-impact">
        <h3>If you buy it this month</h3>
        {preview.after.rows.length === 0 ? <p>There are no other wishes in your plan.</p> : <ul>{preview.after.rows.map(row => {
          const previous = preview.before.rows.find(entry => entry.item.id === row.item.id);
          const oldTime = previous?.date ? dateLabel(previous.date) : timeLabel(previous?.months ?? null);
          const newTime = row.date ? dateLabel(row.date) : timeLabel(row.months);
          return <li key={row.item.id}><strong>{row.item.name}</strong><span>{previous?.months === row.months ? `${newTime} · unchanged` : `${oldTime} → ${newTime}`}</span></li>;
        })}</ul>}
      </section> : <p className="funding-warning">You’d need {cad.format(-preview.remaining/100)} more to buy this within your current plan.</p>}
      <div className="planner-actions"><button className="primary" onClick={() => open('purchase',current.id)}>Mark as purchased <Check size={18}/></button><button className="secondary" onClick={() => open('edit',current.id)}>Edit wish</button></div>
    </PlannerDialog>}
    {modal?.kind === 'purchase' && current && <PlannerDialog title="Mark as purchased" onClose={close}>
      <form className="planner-form" onSubmit={purchase}>
        <p>{current.name} · {cad.format(current.price)}</p>
        <label className="planner-field"><span>Actual spending record</span><select name="expense" defaultValue={duplicate?.id ?? 'none'}>
          <option value="none">{linked ? 'Keep the linked expense' : 'Mark purchased only'}</option>
          {!linked && <>
            <option value="new" disabled={Boolean(duplicate)}>Record a new expense today</option>
            {profile.transactions.filter(row => !row.wishId).map(row => <option value={row.id} key={row.id}>Link {row.name} · {cad.format(row.amount)} · {row.date}</option>)}
          </>}
        </select></label>
        {duplicate && <p className="hint">A matching expense is already in My Money. Link it to count it once.</p>}
        {error && <p className="funding-warning" role="alert">{error}</p>}
        <button className="primary">Confirm purchase <Check size={18}/></button>
      </form>
    </PlannerDialog>}
  </main>;
}
