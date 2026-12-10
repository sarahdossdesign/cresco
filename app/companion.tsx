'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FlaskConical, Shield } from 'lucide-react';
import { budgetTotals,cents,demoProfile,emptyProfile,fundingTimeline,localDate,monthlyFor,wishlistTotals,type Profile } from '../lib/planner';
import { cad } from '../lib/format';
import { Adventure } from './adventure';
import { IdentityArt } from './art';
import { Landing } from './landing';
import { Money } from './money';
import { Wishlist } from './wishlist';
import { dateLabel } from './funding';
import { PlannerDialog } from './planner-dialog';

const nav = {today:'Today',money:'My Money',wishlist:'Wishlist',multiverse:'Multiverse'} as const;
type Section = keyof typeof nav | 'home';
const keys = {private:'cresco-planner-v1',demo:'cresco-fictional-demo-v1'} as const;
type Mode = keyof typeof keys;

function currentSection():Section {
  const name = window.location.hash.slice(1);
  return Object.hasOwn(nav,name) ? name as Section : 'home';
}

function readProfile(key:string):Profile|null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value?.budget && Array.isArray(value.wishes) && Array.isArray(value.transactions) ? value : null;
  } catch {return null;}
}

export function Companion() {
  const [section,setSection] = useState<Section>('home');
  const [mode,setMode] = useState<Mode>('private');
  const [profiles,setProfiles] = useState<Record<Mode,Profile>>({private:emptyProfile,demo:emptyProfile});
  const [today,setToday] = useState('');
  const [clear,setClear] = useState(false);
  const [storageError,setStorageError] = useState('');
  const content = useRef<HTMLDivElement>(null);
  const profile = profiles[mode];

  useEffect(() => {
    const date = localDate();
    setToday(date);
    const sync = () => setSection(currentSection());
    sync();
    try {setProfiles({private:readProfile(keys.private) ?? emptyProfile,demo:readProfile(keys.demo) ?? demoProfile(date)});}
    catch {setProfiles({private:emptyProfile,demo:demoProfile(date)});setStorageError('This browser is blocking local storage. Changes may disappear when you reload.');}
    window.addEventListener('hashchange',sync);
    return () => window.removeEventListener('hashchange',sync);
  },[]);

  useEffect(() => {
    if (!today || section === 'home') return;
    window.scrollTo(0,0);
    content.current?.querySelector<HTMLElement>('main h1')?.focus({preventScroll:true});
  },[section,today]);

  function navigate(next:Section) {
    window.location.hash = next === 'home' ? '' : next;
    setSection(next);
  }
  function update(next:Profile) {
    setProfiles(previous => ({...previous,[mode]:next}));
    try {localStorage.setItem(keys[mode],JSON.stringify(next));}
    catch {setStorageError('This browser could not save your changes. They may disappear when you reload.');}
  }
  function clearData() {
    try {
      localStorage.removeItem(keys.private);
      localStorage.removeItem(keys.demo);
    } catch {
      setStorageError('This browser could not remove stored data. Use its site-data settings to clear Cresco.');
    }
    setProfiles({private:emptyProfile,demo:demoProfile(today)});
    setMode('private');
    setClear(false);
  }
  function startDemo() {
    setMode('demo');
    navigate('wishlist');
  }

  return <>
    <header className="site-head companion-head"><div className="shell">
      <a className="wordmark" href="#" aria-label="Cresco home">cresco<span>.</span></a>
      <nav aria-label="Primary navigation">{Object.entries(nav).map(([key,label]) => <a href={'#'+key} aria-current={section === key ? 'page' : undefined} key={key}>{label}</a>)}</nav>
      <button className="demo-toggle" onClick={mode === 'demo' ? () => setMode('private') : startDemo}><FlaskConical size={16}/> {mode === 'demo' ? 'Exit demo' : 'Try demo'}</button>
    </div></header>
    {mode === 'demo' && <div className="shell mode-banner"><FlaskConical size={16}/> Fictional demo profile. Changes are saved separately on this browser.</div>}
    {storageError && <p className="shell storage-notice" role="status">{storageError}</p>}
    <div ref={content} key={section+mode}>
      {section === 'home' && <Landing onStart={() => navigate('wishlist')} onExplore={() => navigate('multiverse')}/>}
      {today && section === 'today' && <Today profile={profile} today={today} onMoney={() => navigate('money')} onWishlist={() => navigate('wishlist')}/>}
      {today && section === 'money' && <Money profile={profile} today={today} update={update} onWishlist={() => navigate('wishlist')}/>}
      {today && section === 'wishlist' && <Wishlist profile={profile} today={today} update={update} onBudget={() => navigate('money')} onDemo={startDemo} demo={mode==='demo'}/>}
      {section === 'multiverse' && <Adventure wish={profile.wishes.find(item => !item.purchased)?.name}/>}
    </div>
    <footer className="shell privacy-footer"><p><Shield size={16}/> Your budget, expenses and wishlist stay in this browser. Clearing browser data can erase them.</p><button className="text-button" disabled={!today} onClick={() => setClear(true)}>Clear planner data</button></footer>
    {clear && <PlannerDialog title="Clear planner data?" onClose={() => setClear(false)}>
      <p>This removes your local budget, expenses, wishlist and any changes you made to the fictional demo on this browser.</p>
      <div className="planner-actions"><button className="secondary" onClick={() => setClear(false)}>Keep data</button><button className="primary" onClick={clearData}>Clear local data</button></div>
    </PlannerDialog>}
  </>;
}

function Today({profile,today,onMoney,onWishlist}:{profile:Profile;today:string;onMoney:()=>void;onWishlist:()=>void}) {
  const available = budgetTotals(profile.budget).available;
  const wishlist = wishlistTotals(profile.wishes);
  const monthly = monthlyFor(profile);
  const funding = fundingTimeline(profile.wishes,monthly,today);
  const next = funding.rows[0];
  const actual = profile.transactions.filter(row => row.date.startsWith(today.slice(0,7)+'-')).reduce((sum,row) => sum+cents(row.amount),0);
  return <main className="shell planner">
    <header className="planner-heading"><div><p className="eyebrow"><span className="signal"/> {dateLabel(today).toUpperCase()}</p><h1 tabIndex={-1}>Today.</h1><p>A look at what you have room for and what you’re working towards.</p></div></header>
    <div className="today-grid">
      <section className="today-feature">
        <p className="stat-label">YOUR MONTHLY PLAN</p><h2>{cad.format(available)}</h2><p>{available < 0 ? 'Planned monthly shortfall' : 'Available after planned expenses and commitments'}</p>
        <IdentityArt kind="balancer"/><button className="secondary" onClick={onMoney}>Open My Money <ArrowUpRight size={17}/></button>
      </section>
      <div>
        <div className="today-line"><span>Spent this month</span><strong>{cad.format(actual/100)}</strong></div>
        <div className="today-line"><span>Planned for wishes each month</span><strong>{cad.format(monthly)}</strong></div>
        <div className="today-line"><span>Still to fund across your wishlist</span><strong>{cad.format(wishlist.remaining/100)}</strong></div>
        <div className="today-next"><p className="eyebrow">NEXT WISH</p><h2>{next?.item.name ?? 'Make a wish.'}</h2><p>{next ? (next.months === 0 ? 'Ready to fund today' : dateLabel(next.date)) : 'Add something you want to make happen.'}</p><button className="secondary" onClick={onWishlist}>Open Wishlist <ArrowUpRight size={17}/></button></div>
      </div>
    </div>
  </main>;
}
