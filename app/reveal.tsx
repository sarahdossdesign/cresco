'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Link2 } from 'lucide-react';
import { expense, maxMoney, maxReturn, minReturn, type Decisions } from '../lib/calculate';
import { cad } from '../lib/format';
import { archetypes, exploreFutures, moneyArchetype } from '../lib/multiverse';
import { paths } from '../lib/paths';
import { IdentityArt } from './art';
import { ArchetypeCard } from './archetype-card';
import { Counter, Effect, months, wholeCad } from './results';

const reveals = ['Meet yourself', 'Possible futures', 'The Cresco effect', 'Your next chapter'];
const takeaways = {
  freedom: 'Pick a monthly amount you’d feel comfortable putting aside even on a busy month. Try a few return assumptions to see how differently the same habit could play out.',
  home: 'Pick a realistic down payment target and divide the amount you still need by what you can save each month. Give closing costs their own place in the plan.',
  explorer: 'Name the trip you want to take and list what it might cost. Add a little room for surprises, then see what a comfortable monthly amount does to your travel date.',
};

type Futures = ReturnType<typeof exploreFutures>;

function UniverseChart({futures,plan}: {futures:Futures;plan:Decisions}) {
  const extent = Math.max(1,...futures.map(future => future.kind === 'portfolio' ? Math.max(...future.chosen.series) : future.chosen ?? 0));
  const portfolio = plan.path === 'freedom';
  return <figure className="universe-chart">
    <figcaption className="stat-label">{portfolio ? 'HYPOTHETICAL PORTFOLIO OVER TIME' : 'ESTIMATED MONTHS TO YOUR GOAL'}</figcaption>
    <svg viewBox="0 0 600 161" className="chart" role="img" aria-label="Compare outcomes for the three futures shown above">
      {portfolio ? <>
        {[15,48,81,114].map(y => <path key={y} d={`M12 ${y}H585`} stroke="#41413d"/>)}
        {[...futures].reverse().map(future => future.kind === 'portfolio' && !future.cannotPay && <path key={future.key} d={future.chosen.series.map((value,i,s) => `${i ? 'L' : 'M'}${12+573*i/(s.length-1)} ${114-99*value/extent}`).join(' ')} stroke={future.accent} strokeWidth="3" fill="none" pathLength="1" className="chart-line"/>)}
        <text x="585" y="145" textAnchor="end" fill="#aaa" fontSize="14">Year {plan.target}</text>
      </> : <>
        {futures.map((future,index) => {
          if (future.kind !== 'timeline') return null;
          const y = 22+index*40;
          const end = 12+573*(future.chosen ?? 0)/extent;
          return <g key={future.key}>
            <path d={`M12 ${y}H585`} stroke="#41413d"/>
            {future.chosen !== null && !future.cannotPay && <>
              <path d={`M12 ${y}H${end}`} stroke={future.accent} strokeWidth="4" pathLength="1" className="chart-line"/>
              <circle cx={end} cy={y} r="5" fill={future.accent}/>
            </>}
          </g>;
        })}
        <text x="585" y="145" textAnchor="end" fill="#aaa" fontSize="14">{extent} mo</text>
      </>}
      <text x="12" y="145" fill="#aaa" fontSize="14">Start</text>
    </svg>
    <div className="chart-legend">{futures.map(future => <span key={future.key}><i style={{background:future.accent}}/>{future.name}</span>)}</div>
  </figure>;
}

function AssumptionField({label,value,min,max,decimals = 2,onChange}: {
  label:string;value:number;min:number;max:number;decimals?:number;onChange:(n:number)=>void;
}) {
  const [draft,setDraft] = useState(String(value));
  const valid = /^-?\d+(\.\d{1,2})?$/.test(draft) && Number(draft) >= min && Number(draft) <= max &&
    (decimals > 0 || Number.isInteger(Number(draft)));
  return <label className="live-field">
    <span>{label}</span>
    <input type="text" inputMode={decimals ? 'decimal' : 'numeric'} maxLength={12} value={draft} aria-invalid={!valid}
      onChange={event => {
        const next = event.target.value;
        setDraft(next);
        const amount = Number(next);
        if (/^-?\d+(\.\d{1,2})?$/.test(next) && amount >= min && amount <= max && (decimals > 0 || Number.isInteger(amount))) onChange(amount);
      }}
      onBlur={() => setDraft(String(value))}
    />
    {!valid && <small>Enter {decimals === 0 ? 'a whole number' : 'an amount'} from {min} to {max}.</small>}
  </label>;
}

export function Reveal({plan,onEdit,onAssumption,children}: {
  plan:Decisions;onEdit:(step:number)=>void;
  onAssumption:(key:'target'|'initial'|'annualReturn',value:number)=>void;children:ReactNode;
}) {
  const [screen,setScreen] = useState(0);
  const [sharing,setSharing] = useState(false);
  const [shareUrl,setShareUrl] = useState('');
  const [message,setMessage] = useState('');
  const reveal = useRef<HTMLDivElement>(null);
  const identity = moneyArchetype(plan);
  const archetype = archetypes[identity];
  const futures = exploreFutures(plan);
  const last = screen === reveals.length - 1;
  const currentShareUrl = shareUrl.startsWith(identity + '|') ? shareUrl.split('|')[1] : '';
  const freedom = plan.path === 'freedom';

  useEffect(() => {
    window.scrollTo(0,0);
    reveal.current?.querySelector<HTMLElement>('h1')?.focus({preventScroll:true});
  },[screen]);

  async function share() {
    if (sharing) return;
    setSharing(true);
    setMessage('');
    try {
      let url = currentShareUrl;
      if (!url) {
        const response = await fetch('/api/adventures',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'share',plan})});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        url = new URL(data.shareUrl,window.location.origin).href;
        setShareUrl(identity + '|' + url);
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setMessage('Link copied. It shares your archetype and growth path.');
      } else setMessage('Copy the link below to share your card.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Couldn’t create the share link.');
    } finally {
      setSharing(false);
    }
  }

  return <main className="shell results reveal" ref={reveal} style={{'--identity':archetype.accent} as CSSProperties}>
    <nav className="reveal-nav" aria-label="Your reveal">
      {screen > 0 ? <button className="back" onClick={() => setScreen(screen-1)}><ArrowLeft size={17}/> Back</button>
        : <button className="back" onClick={() => onEdit(4)}><ArrowLeft size={17}/> Choices</button>}
      <ol>{reveals.map((name,i) => <li key={name} aria-current={i === screen ? 'step' : undefined}><span>{String(i+1).padStart(2,'0')}</span> {name}</li>)}</ol>
    </nav>
    <div key={screen} className="reveal-screen">
      {screen === 0 && <section className="identity-reveal">
        <div>
          <p className="eyebrow"><span className="signal"/> YOUR MONEY ARCHETYPE</p>
          <h1 tabIndex={-1}>{archetype.name}.</h1>
          <h2>{archetype.line}</h2>
          <p>{archetype.description}</p>
          <p className="identity-note">A playful reflection of the choices you made in this story.</p>
        </div>
        <IdentityArt kind={identity}/>
      </section>}
      {screen === 1 && <section>
        <p className="eyebrow"><span className="signal"/> {paths[plan.path].name.toUpperCase()} / YOUR FINANCIAL MULTIVERSE</p>
        <h1 tabIndex={-1}>Three futures. One you.</h1>
        <div className="universe-grid">
          {futures.map((future,index) => <article className="universe" key={future.key} style={{'--universe':future.accent} as CSSProperties}>
            <p className="stat-label">UNIVERSE 0{index+1}</p>
            <IdentityArt kind={future.key}/>
            <h2>{future.name}</h2>
            <p>{future.description}</p>
            <div className="universe-money">
              <span>{cad.format(future.chosenMonthly)} / month</span>
              <strong>{future.cannotPay ? 'Bill uncovered' : future.kind === 'portfolio' ? <Counter key={future.chosen.balance} value={future.chosen.balance}/> : months(future.chosen)}</strong>
            </div>
            <p>{plan.monthly + plan.extra === 0 ? 'With $0 available each month, all three futures start with the same amount.' : future.trade}</p>
            {future.cannotPay && <p className="universe-note">With $0 per month, there’s no money to redirect to the $600 bill.</p>}
            {future.payoffMonths !== null && <p className="universe-note">Bill paid in {months(future.payoffMonths).toLowerCase()}.</p>}
          </article>)}
        </div>
        <p className="universe-caption">Each future starts with the same savings and uses your turning-point decision. The Builder uses your full chosen amount. The Balancer and Free Spirit explore putting less towards your goal.</p>
        <UniverseChart futures={futures} plan={plan}/>
        <details className="assumptions live-assumptions">
          <summary>Edit assumptions</summary>
          <div className="live-fields">
            <AssumptionField label={freedom ? 'Years to explore' : 'Savings target (CAD)'} value={plan.target} min={1} max={freedom ? 50 : maxMoney} decimals={freedom ? 0 : 2} onChange={value => onAssumption('target',value)}/>
            <AssumptionField label="Starting savings (CAD)" value={plan.initial} min={plan.event === 'withdraw' ? expense : 0} max={maxMoney} onChange={value => onAssumption('initial',value)}/>
            {freedom && <AssumptionField label="Hypothetical annual return (%)" value={plan.annualReturn} min={minReturn} max={maxReturn} onChange={value => onAssumption('annualReturn',value)}/>}
          </div>
          <p className="hint">{freedom ? 'Try a negative return, 0%, or 5%. Investments can lose value. ' : 'Savings accumulate without investment growth. '}Projections are hypothetical and exclude taxes, fees and inflation. <button className="text-button" onClick={() => onEdit(2)}>Change monthly savings <ArrowRight size={14}/></button></p>
        </details>
      </section>}
      {screen === 2 && <Effect plan={plan}/>}
      {last && <section className="next-chapter">
        <div>
          <p className="eyebrow"><span className="signal"/> YOUR NEXT CHAPTER</p>
          <h1 tabIndex={-1}>Grow your way.</h1>
          <p className="lede">{takeaways[plan.path]}</p>
          <p className="next-message">It’s about choosing what matters more to you.</p>
          {children}
          <button className="secondary" onClick={() => onEdit(0)}>Change my choices</button>
          <button className="secondary share-action" disabled={sharing} onClick={share}><Link2 size={17}/> {sharing ? 'Creating link…' : 'Share my archetype'}</button>
          {currentShareUrl && <input className="share-url" aria-label="Your share link" value={currentShareUrl} readOnly onFocus={event => event.target.select()}/>}
          {message && <p className="hint" role="status">{message}</p>}
        </div>
        <ArchetypeCard identity={identity} path={plan.path} download/>
      </section>}
    </div>
    {!last && <button className="primary reveal-next" onClick={() => setScreen(screen+1)}>{screen === 0 ? 'Meet your possible futures' : screen === 1 ? 'See what changed' : 'Turn the page'} <ArrowRight size={19}/></button>}
  </main>;
}
