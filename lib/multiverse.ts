import { calculate, expense, type Decisions } from './calculate.ts';

export const archetypes = {
  architect: {name:'The Architect', accent:'#D5FF3F', line:'You build with intention.', description:'You make room for the future by giving your plans a clear shape.'},
  explorer: {name:'The Explorer', accent:'#FF7849', line:'You collect experiences.', description:'Adventure, flexibility and discovery are part of what makes money meaningful to you.'},
  strategist: {name:'The Strategist', accent:'#B69CFF', line:'You play the long game.', description:'You give small decisions time to add up and keep an eye on where they could lead.'},
  guardian: {name:'The Guardian', accent:'#62E7ED', line:'You create stability.', description:'A little breathing room and a plan for surprises help you move forward with confidence.'},
  dreamer: {name:'The Dreamer', accent:'#F5A9DC', line:'You see possibilities.', description:'You start with a picture of what life could look like and give your money a meaningful destination.'},
  alchemist: {name:'The Alchemist', accent:'#F9D76D', line:'You turn little into more.', description:'You look for small, resourceful changes that can make a difference over time.'},
} as const;

export type Archetype = keyof typeof archetypes;

export function moneyArchetype(plan: Decisions): Archetype {
  const scores: Record<Archetype, number> = {
    architect: plan.path === 'home' ? 3 : 0,
    explorer: plan.path === 'explorer' ? 3 : 0,
    strategist: plan.path === 'freedom' ? 3 : 0,
    guardian: plan.event === 'emergency' ? 7 : 0,
    dreamer: plan.path === 'freedom' && plan.target <= 10 ? 5 : 0,
    alchemist: plan.event === 'pause' ? 3 : 0,
  };
  if (plan.extra >= 100) scores.architect += 3;
  if (plan.extra === 0) scores.explorer += 2;
  if (plan.extra > 0 && plan.extra < 100) scores.alchemist += 4;
  if (plan.path === 'freedom' && plan.target >= 15) scores.strategist += 3;
  if (plan.path !== 'freedom' && plan.target > plan.initial + 24 * (plan.monthly + plan.extra)) scores.dreamer += 5;
  if (plan.event === 'withdraw') scores.explorer += 1;
  return (Object.keys(scores) as Archetype[]).reduce((best, key) => scores[key] > scores[best] ? key : best);
}

export const universes = [
  {key:'builder', name:'The Builder', accent:'#D5FF3F', description:'You give a little more to the life you’re building.', trade:'More goes towards your goal each month, leaving less room for other spending today.'},
  {key:'balancer', name:'The Balancer', accent:'#B69CFF', description:'You make room for today and tomorrow.', trade:'You choose an amount in the middle, keeping some of that money free for today.'},
  {key:'free', name:'The Free Spirit', accent:'#FF7849', description:'You keep more room for whatever comes next.', trade:'You put a smaller amount towards your goal and keep more available for today.'},
] as const;

export type Universe = typeof universes[number]['key'];

export function exploreFutures(plan: Decisions) {
  const ceiling = Math.round((plan.monthly + plan.extra) * 100);
  const floor = plan.extra > 0 ? Math.round(plan.monthly * 100) : Math.floor(ceiling / 2);
  const contributions = [ceiling, Math.floor((ceiling + floor) / 2), floor];
  return universes.map((universe, index) => {
    const scenario = {...plan, monthly: contributions[index] / 100, extra: 0};
    const result = calculate(scenario);
    const cannotPay = plan.event === 'pause' && result.chosenMonthly === 0;
    return {
      ...universe, ...result, cannotPay,
      payoffMonths: plan.event === 'pause' && !cannotPay
        ? Math.ceil(expense * 100 / Math.round(result.chosenMonthly * 100))
        : null,
    };
  });
}
