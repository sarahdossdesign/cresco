import { useEffect, useState } from 'react';
import { calculate, type Decisions } from '../lib/calculate';
import { cad } from '../lib/format';
import { paths } from '../lib/paths';

export const wholeCad = new Intl.NumberFormat('en-CA', {style:'currency',currency:'CAD',maximumFractionDigits:0});
export const months = (value: number | null) => value === null ? 'No timeline yet' : value === 0 ? 'Already reached' : `${value.toLocaleString('en-CA')} ${value === 1 ? 'month' : 'months'}`;

export function Counter({value}: {value:number}) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    let frame = 0;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / 700);
      setDisplay(value * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <><span aria-hidden="true">{wholeCad.format(display)}</span><span className="sr-only">{wholeCad.format(value)}</span></>;
}

function PortfolioChart({original, chosen, years}: {original:number[]; chosen:number[]; years:number}) {
  const ceiling = Math.max(1, ...original, ...chosen);
  const floor = Math.min(0, ...original, ...chosen);
  const line = (series:number[]) => series.map((value,index) =>
    `${index ? 'L' : 'M'}${12+index*476/(series.length-1)} ${135-(value-floor)*116/(ceiling-floor)}`).join(' ');
  return <svg className="chart" viewBox="0 0 500 165" role="img" aria-label="Portfolio balances over time for your original and chosen plans">
    {[19,48,77,106,135].map(y => <path key={y} d={`M12 ${y}H488`} stroke="#363636"/>)}
    <path d={line(original)} fill="none" stroke="#aaa" strokeWidth="2" strokeDasharray="5 5"/>
    <path d={line(chosen)} fill="none" stroke="var(--accent)" strokeWidth="3" pathLength="1" className="chart-line"/>
    <text x="12" y="156" fill="#aaa" fontSize="12">Start</text>
    <text x="488" y="156" fill="#aaa" fontSize="12" textAnchor="end">{years} years</text>
  </svg>;
}

function Timeline({original, chosen}: {original:number|null; chosen:number|null}) {
  const scale = Math.max(1, original ?? 0, chosen ?? 0);
  return <svg className="chart" viewBox="0 0 500 118" role="img" aria-label="Timeline comparison for the original and chosen plans">
    {[original,chosen].map((value,index) => {
      const y = 29 + index * 44;
      const end = 15 + 470 * (value ?? 0) / scale;
      const colour = index ? 'var(--accent)' : '#aaa';
      return <g key={index}>
        <path d={`M15 ${y}H485`} stroke="#363636" strokeWidth="2"/>
        {value === null ? <text x="15" y={y-8} fill="#aaa" fontSize="12">No timeline yet</text> : <>
          <path d={`M15 ${y}H${end}`} stroke={colour} strokeWidth="4" pathLength="1" className="chart-line"/>
          <circle cx={end} cy={y} r="5" fill={colour}/>
        </>}
      </g>;
    })}
    <text x="15" y="110" fill="#aaa" fontSize="12">Start</text>
    <text x="485" y="110" fill="#aaa" fontSize="12" textAnchor="end">{scale.toLocaleString('en-CA')} {scale === 1 ? 'month' : 'months'}</text>
  </svg>;
}

export function Effect({plan}: {plan: Decisions}) {
  const result = calculate(plan);
  const path = paths[plan.path];
  const hasReturn = result.kind === 'portfolio';
  const eventText = plan.event === 'emergency' ? 'Your separate emergency fund paid the $600 bill. It has $600 less and your goal plan is unchanged by the expense.' :
    plan.event === 'withdraw' ? 'The $600 bill came out of your goal savings before the first month.' :
    'You redirected monthly contributions to the bill until it was paid. Any money left in the final payment month went to your goal.';
  const impact = result.kind === 'portfolio'
    ? `At year ${plan.target}, the chosen plan would end at ${wholeCad.format(result.beforeEvent.balance)} without the bill.`
    : result.beforeEvent === null ? "The chosen plan would still need a monthly contribution without the bill." : result.beforeEvent === 0 ? "Without the bill, your chosen plan would already have reached the goal." : `Without the bill, the chosen plan would take ${months(result.beforeEvent)}.`;
  const comparison = result.kind === 'portfolio'
    ? `Over ${plan.target} ${plan.target === 1 ? 'year' : 'years'}, with ${cad.format(result.chosenMonthly)} in planned monthly contributions and a hypothetical ${plan.annualReturn}% annual return.`
    : result.chosen === null ? 'This plan needs a monthly contribution to reach the target.' :
    result.chosen === 0 ? `Your goal savings already cover the ${cad.format(plan.target)} target.` :
    `To reach your ${cad.format(plan.target)} ${path.goalLabel.toLowerCase()} target after the turning point.`;

  return <section className="effect-reveal">
    <h1 tabIndex={-1}>The Cresco effect.</h1>
    <div className="result-grid">
      <section className="effect">
        <p className="stat-label">THE CRESCO EFFECT</p>
        <strong className="outcome">{result.kind === 'portfolio' ? <Counter value={result.chosen.balance}/> : months(result.chosen)}</strong>
        <p>{comparison}</p>
      </section>
      <section className="result-panel" aria-label="Compare your plans">
        <p className="eyebrow">TWO POSSIBLE FUTURES</p>
        <div className="stats">
          <div><span className="stat-label">ORIGINAL PLAN</span><strong>{result.kind === 'portfolio' ? wholeCad.format(result.original.balance) : months(result.original)}</strong><p className="hint">{cad.format(plan.monthly)} / month</p></div>
          <div><span className="stat-label">CHOSEN PLAN</span><strong>{result.kind === 'portfolio' ? wholeCad.format(result.chosen.balance) : months(result.chosen)}</strong><p className="hint">{cad.format(result.chosenMonthly)} / month</p></div>
        </div>
        {result.kind === 'portfolio' ? <PortfolioChart original={result.original.series} chosen={result.chosen.series} years={plan.target}/> : <Timeline original={result.original} chosen={result.chosen}/>}
        <div className="chart-legend"><span><i/> Original plan</span><span><i className="chosen"/> Chosen plan</span></div>
      </section>
    </div>
    <div className="result-detail">
      <section>
        <h2>How your story changed</h2>
        <p>{eventText} {impact}</p>
        {result.kind === 'portfolio' && <>
          {result.chosen.expenseRemaining > 0 && <p>At the end of this horizon, {cad.format(result.chosen.expenseRemaining)} of the bill would still be unpaid.</p>}
          <p>Money in the chosen portfolio from your savings and contributions: {wholeCad.format(result.chosen.contributed)}. Hypothetical investment {result.chosen.growth < 0 ? 'loss' : 'growth'}: {wholeCad.format(Math.abs(result.chosen.growth))}.</p>
        </>}
        <p>{hasReturn ? 'Compounding means each month’s change applies to the whole balance, including past gains or losses.' : plan.path === 'home' ? 'A down payment is one part of buying a home. Closing costs and ongoing expenses need their own room in the budget.' : 'A trip budget can include transport, accommodation and some extra room for surprises.'}</p>
      </section>
      <section>
        <h2>What went into it</h2>
        <p>Amounts are in Canadian dollars. The original plan uses your initial monthly amount. The chosen plan applies the bill at the start and adds money at the end of each month. {hasReturn ? 'Returns compound monthly at a constant hypothetical rate. Investments can lose value.' : 'Savings accumulate without investment growth.'} Projections are hypothetical and exclude taxes, fees and inflation.</p>
      </section>
    </div>
  </section>;
}
