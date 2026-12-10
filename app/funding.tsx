import { ArrowDown, ArrowUp, CornerDownRight } from 'lucide-react';
import { budgetTotals, fundingTimeline, monthlyFor, type Profile, type Wish } from '../lib/planner';
import { cad } from '../lib/format';

export function dateLabel(date:string|null) {
  return date ? new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')) : 'No funding date';
}
export const timeLabel = (months:number|null) => months === null ? 'No funding date' : months === 0 ? 'Ready now' : `${months.toLocaleString('en-CA')} ${months === 1 ? 'month' : 'months'}`;

export function Funding({profile,today,onMonthly,onMove}:{
  profile:Profile;today:string;onMonthly:(amount:number)=>void;onMove:(item:Wish,delta:number)=>void;
}) {
  const monthly = monthlyFor(profile);
  const available = budgetTotals(profile.budget).available;
  const schedule = fundingTimeline(profile.wishes,monthly,today);
  return <section className="funding" aria-labelledby="funding-title">
    <header className="funding-head">
      <div><p className="eyebrow"><CornerDownRight size={16}/> YOUR PLAN IN MOTION</p><h2 id="funding-title">Wishlist timeline.</h2></div>
      <div className="funding-outcome"><span>TIME TO FUND ALL OPEN WISHES</span><strong>{timeLabel(schedule.total)}</strong></div>
    </header>
    <div className="funding-grid">
      <div className="funding-control">
        <label htmlFor="wishlist-monthly">Monthly wishlist contribution</label>
        <output htmlFor="wishlist-monthly">{cad.format(monthly)}</output>
        <input id="wishlist-monthly" type="range" min="0" max={Math.max(0,available)} step=".01" value={monthly} disabled={available <= 0} onChange={e => onMonthly(Number(e.target.value))}/>
        <div className="range-labels"><span>$0</span><span>{cad.format(Math.max(0,available))} available</span></div>
        <p>Money goes to the first open wish, then flows to the next. The first contribution is one month from today.</p>
        {available <= 0 && <p className="funding-warning">{available < 0 ? 'Your planned budget is over by '+cad.format(-available)+'.' : 'Your plan has no discretionary money available.'} Allocated savings still count.</p>}
      </div>
      <ol className="funding-list">
        {schedule.rows.map(({item,date,months,late},index) => <li key={item.id}>
          <span className="funding-node" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
          <div><strong>{item.name}</strong><span>{months === 0 ? 'Ready now' : dateLabel(date)}</span>{late && <span className="funding-warning">Past your target of {dateLabel(item.date)}</span>}</div>
          <div className="priority-controls">
            <button className="icon-button" aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => onMove(item,-1)}><ArrowUp size={16}/></button>
            <button className="icon-button" aria-label={`Move ${item.name} down`} disabled={index === schedule.rows.length-1} onClick={() => onMove(item,1)}><ArrowDown size={16}/></button>
          </div>
        </li>)}
      </ol>
    </div>
  </section>;
}
