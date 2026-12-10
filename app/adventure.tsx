'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark } from 'lucide-react';
import { paths, type Path } from '../lib/paths';
import { expense, feasible, maxMoney, validateDecisions, type Decisions, type EventChoice } from '../lib/calculate';
import { SelectPath } from './landing';
import { PathArt } from './art';
import { Reveal } from './reveal';

import { cad } from "../lib/format";
const chapterNames = ['Your starting point', 'Make your move', 'The turning point'];
const moves = [
  {id:'0', title:'Keep my current lifestyle', description:'Stick with the amount you already feel comfortable putting aside.'},
  {id:'50', title:'Cut back a little', description:'Make room for a small change, like planning a few more meals at home.'},
  {id:'150', title:'Make a bigger change', description:'Set aside more by changing one or two larger recurring expenses.'},
  {id:'custom', title:'Choose my own amount', description:'Pick a number that fits the life you want to live now.'},
];
const events: {id: EventChoice; title: string}[] = [
  {id:'emergency', title:'Use separate emergency savings'},
  {id:'pause', title:'Pause goal contributions'},
  {id:'withdraw', title:'Use savings from my goal'},
];

function numeric(value: string, min: number, max: number, integer = false) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return false;
  const number = Number(value);
  return number >= min && number <= max && (!integer || Number.isInteger(number));
}

function NumberControl({label, value, onChange, min, max, sliderMax, unit = '$', slider = true}: {
  label: string; value: string; onChange: (v: string) => void; min: number; max: number;
  sliderMax: number; unit?: string; slider?: boolean;
}) {
  const sliderHigh = Math.min(max, Math.max(sliderMax, Math.ceil(Number(value) || min)));
  return <div className="controls">
    <label className="field-label" htmlFor="amount">{label}</label>
    <div className="number-field">{unit === '$' && <span aria-hidden="true">$</span>}<input id="amount" type="text" inputMode={unit === 'years' ? 'numeric' : 'decimal'} value={value} onChange={event => onChange(event.target.value)} autoComplete="off" maxLength={12}/>{unit === 'years' && <span aria-hidden="true">yr</span>}</div>
    {slider && <>
      <input aria-label={label + ' slider'} type="range" min={min} max={sliderHigh} value={Math.max(min, Math.min(sliderHigh, Number(value) || min))} onChange={event => onChange(event.target.value)}/>
      <div className="range-labels"><span>{unit === '$' ? cad.format(min) : min + ' yr'}</span><span>{unit === '$' ? cad.format(sliderHigh) : sliderHigh + ' yr'}</span></div>
    </>}
  </div>;
}

export function Adventure({wish}:{wish?:string}) {
  const [screen, setScreen] = useState<'paths'|'story'|'results'>('paths');
  const [path, setPath] = useState<Path>('freedom');
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState('20');
  const [initial, setInitial] = useState('1000');
  const [monthly, setMonthly] = useState('200');
  const [move, setMove] = useState('0');
  const [custom, setCustom] = useState('50');
  const [affordable, setAffordable] = useState(false);
  const [emergencyAvailable, setEmergencyAvailable] = useState(false);
  const [event, setEvent] = useState<EventChoice | null>(null);
  const [annualReturn, setAnnualReturn] = useState(5);
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const selected = paths[path];
  const freedom = path === 'freedom';
  const extra = move === 'custom' ? custom : move;
  const totalMonthly = Number(monthly) + Number(extra);
  const chapter = step < 3 ? 0 : step === 3 ? 1 : 2;

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    root.current?.querySelector<HTMLElement>('h1')?.focus({preventScroll:true});
  }, [screen, step]);

  function select(next: Path) {
    setPath(next);
    setTarget(String(paths[next].target));
    setInitial(String(paths[next].initial));
    setMonthly(String(paths[next].monthly));
    setMove('0');
    setCustom('50');
    setAffordable(false);
    setEmergencyAvailable(false);
    setEvent(null);
    setAnnualReturn(5);
    setSaved('');
    setSaveError('');
    setStep(0);
    setScreen('story');
  }

  function edit(index: number) {
    setSaved('');
    setSaveError('');
    setStep(index);
    setScreen('story');
  }

  const plan = validateDecisions({
    path, target:Number(target), initial:Number(initial), monthly:Number(monthly), extra:Number(extra),
    event, emergencyAvailable, annualReturn,
  });
  const valid = [
    numeric(target, 1, freedom ? 50 : maxMoney, freedom),
    numeric(initial, 0, maxMoney),
    numeric(monthly, 0, maxMoney),
    numeric(extra, 0, maxMoney) && (Number(extra) === 0 || affordable),
    Boolean(plan),
  ][step];

  function advance(form: FormEvent) {
    form.preventDefault();
    if (!valid) return;
    if (step === 4) setScreen('results');
    else setStep(step + 1);
  }

  async function save() {
    if (!plan || saving || saved) return;
    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch('/api/adventures', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'save', plan})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSaved(data.id);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save your future. Try again.');
    } finally {
      setSaving(false);
    }
  }

  const headings = ['How far into the future?', 'What are you saving towards?', 'What have you already put aside?', 'What can you set aside each month?', 'What small change could you comfortably make?', 'The $600 plot twist.'];
  const descriptions = ['Choose how many years you’d like to explore.', path === 'home' ? 'Pick a down payment target for a place of your own.' : 'Imagine the trip you want to take. How much would you need?', 'Start with any money you’ve already earmarked for this goal. Zero is a fine starting point.', 'Think about what feels comfortable after essentials like rent, groceries and bills.', 'A little extra can change the story. Choose an amount that fits your life.', 'Your phone takes a dive into the sink. Repair and replacement will cost $600, right as your plan begins. How would you cover it?'];
  const heading = step === 0 ? headings[freedom ? 0 : 1] : headings[step + 1];
  const description = step === 0 ? descriptions[freedom ? 0 : 1] : descriptions[step + 1];

  function eventDescription(choice: EventChoice) {
    if (choice === 'emergency') return emergencyAvailable ? 'Cover the $600 bill from a separate fund. Your goal savings stay on track.' : 'Confirm you have at least $600 in a separate emergency fund to choose this.';
    if (choice === 'withdraw') return Number(initial) >= expense ? 'Take $600 from your goal balance before the first month.' : 'You need at least $600 already saved towards this goal.';
    return totalMonthly > 0 ? `Redirect up to ${cad.format(totalMonthly)} each month until the bill is paid. Any money left that month goes to your goal.` : 'You need a monthly contribution to redirect.';
  }

  return <div ref={root} style={{'--accent':screen === 'story' || screen === 'results' ? selected.accent : '#D5FF3F'} as CSSProperties}>
    {screen === 'paths' && <><p className="shell simulation-banner">Fictional simulation · Your real planner stays separate.</p><SelectPath onSelect={select}/></>}
    {screen === 'story' && <main className="shell story">
      <aside className="story-aside">
        <button className="back" onClick={() => step === 0 ? setScreen('paths') : setStep(step - 1)}><ArrowLeft size={17}/> {step === 0 ? 'All paths' : 'Back'}</button>
        <p className="eyebrow"><span className="signal"/> PATH {selected.number} / {selected.name.toUpperCase()}</p>
        <h2>{selected.title}</h2>
        <PathArt path={path}/>
        <p className="chapter-count">CHAPTER {chapter + 1} OF 3 · {chapterNames[chapter].toUpperCase()}</p>
        <div className="chapter-progress" aria-hidden="true">{chapterNames.map((name,index) => <span key={name} className={index <= chapter ? 'active' : ''}/>)}</div>
      </aside>
      <form className="step" key={step} onSubmit={advance}>
        <p className="eyebrow">STEP {String(step + 1).padStart(2,'0')} / 05</p>
        <h1 tabIndex={-1}>{heading}</h1>
        <p className="lede">{description}</p>
        {step === 0 && wish && <p className="story-note">Picture a future with room for something on your wishlist, like “{wish}”. This story uses the numbers you enter here.</p>}
        {step === 0 && <NumberControl label={freedom ? 'Time horizon in years' : selected.goalLabel + ' target in CAD'} unit={freedom ? 'years' : '$'} value={target} onChange={setTarget} min={1} max={freedom ? 50 : maxMoney} sliderMax={freedom ? 50 : path === 'home' ? 100000 : 15000}/>}
        {step === 1 && <NumberControl label="Already saved in CAD" value={initial} onChange={setInitial} min={0} max={maxMoney} sliderMax={10000}/>}
        {step === 2 && <NumberControl label="Monthly contribution in CAD" value={monthly} onChange={value => {setMonthly(value);setAffordable(false);}} min={0} max={maxMoney} sliderMax={2000}/>}
        {step === 3 && <>
          <fieldset className="options" aria-label="Choose extra monthly savings">
            {moves.map(item => <label className="option" key={item.id}><input type="radio" name="move" value={item.id} checked={move === item.id} onChange={() => {setMove(item.id);setAffordable(false);}}/><span><strong>{item.title}</strong><small>{item.description}</small></span><span className="option-cost">{item.id === 'custom' ? 'Custom' : '+' + cad.format(Number(item.id))}</span></label>)}
          </fieldset>
          {move === 'custom' && <NumberControl label="Extra per month in CAD" value={custom} onChange={value => {setCustom(value);setAffordable(false);}} min={0} max={maxMoney} sliderMax={500} slider={false}/>}
          {numeric(extra,0,maxMoney) && <p className="story-note">In this version of the story, {cad.format(totalMonthly)} goes towards your goal each month.</p>}
          {Number(extra) > 0 && <label className="check"><input type="checkbox" checked={affordable} onChange={e => setAffordable(e.target.checked)}/> I’m comfortable setting aside {cad.format(totalMonthly)} per month.</label>}
        </>}
        {step === 4 && <>
          <label className="check"><input type="checkbox" checked={emergencyAvailable} onChange={e => {setEmergencyAvailable(e.target.checked);if (!e.target.checked && event === 'emergency') setEvent(null);}}/> I have at least $600 in separate emergency savings for this scenario.</label>
          <fieldset className="options" aria-label="Choose how to pay the bill">
            {events.map(item => {
              const enabled = feasible(item.id, Number(initial), totalMonthly, emergencyAvailable);
              return <label className="option" key={item.id}><input type="radio" name="event" value={item.id} disabled={!enabled} checked={enabled && event === item.id} onChange={() => setEvent(item.id)}/><span><strong>{item.title}</strong><small>{eventDescription(item.id)}</small></span></label>;
            })}
          </fieldset>
          {event && feasible(event,Number(initial),totalMonthly,emergencyAvailable) && <p className="story-note">{event === 'emergency' ? 'Your goal stays on course. Your backup fund is $600 lighter.' : event === 'withdraw' ? `Your goal balance starts at ${cad.format(Number(initial)-expense)} after the repair.` : `Your goal contributions help cover the repair for ${Math.ceil(expense / totalMonthly)} month(s).`}</p>}
          {!events.some(item => feasible(item.id, Number(initial), totalMonthly, emergencyAvailable)) && <p className="hint">There’s no way to cover the bill with these answers. You can go back and explore a different monthly contribution.</p>}
        </>}
        {step < 3 && !valid && <p className="hint" role="status">{freedom && step === 0 ? 'Enter a whole number from 1 to 50.' : `Enter an amount between ${step === 0 ? '$1' : '$0'} and $1,000,000 with at most two decimal places.`}</p>}
        {step === 3 && move === 'custom' && !numeric(extra, 0, maxMoney) && <p className="hint" role="status">Enter an amount between $0 and $1,000,000 with at most two decimal places.</p>}
        <button className="primary" disabled={!valid} type="submit">{step === 4 ? 'Meet future you' : 'Continue'} <ArrowRight size={19}/></button>
      </form>
    </main>}
    {screen === 'results' && plan && <Reveal plan={plan} onAssumption={(key,value) => {
      if (key === 'annualReturn') setAnnualReturn(value);
      if (key === 'target') setTarget(String(value));
      if (key === 'initial') setInitial(String(value));
      setSaved('');
      setSaveError('');
    }} onEdit={edit}>
      <div className="result-actions">
        <button className="primary" onClick={save} disabled={saving || Boolean(saved)}>{saving ? 'Saving…' : saved ? 'Future saved' : 'Save my future'} <Bookmark size={17}/></button>
        <button className="secondary" disabled={saving} onClick={() => setScreen('paths')}>Explore another path <ArrowUpRight size={17}/></button>
      </div>
      <p className="status" role="status">{saved ? `Saved. Your adventure ID is ${saved}.` : saveError}</p>
    </Reveal>}
  </div>;
}
