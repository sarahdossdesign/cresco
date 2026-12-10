export const categories = ['Travel','Fashion','Technology','Home','Experiences','Necessities','Custom'] as const;
export type Category = typeof categories[number];
export const budgetFields = {
  income:'Monthly take-home income', housing:'Housing and bills', food:'Food',
  transport:'Transportation', debt:'Debt payments', lifestyle:'Lifestyle spending',
  other:'Other expenses', savings:'Savings commitments', investments:'Investment contributions',
} as const;
export type Budget = Record<keyof typeof budgetFields,number>;
export type Wish = {id:string; name:string; price:number; saved:number; category:Category; link:string; image:string; date:string; purchased:boolean};
export type Transaction = {id:string; name:string; amount:number; date:string; wishId?:string};
export type Profile = {budget:Budget; wishes:Wish[]; transactions:Transaction[]; monthly:number|null};

export const emptyProfile: Profile = {
  budget:{income:0,housing:0,food:0,transport:0,debt:0,lifestyle:0,other:0,savings:0,investments:0},
  wishes:[], transactions:[], monthly:null,
};

export function localDate(now = new Date()) {
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}

export function monthDate(start:string, months:number) {
  const [year,month,day] = start.split('-').map(Number);
  const index = year * 12 + month - 1 + months;
  const nextYear = Math.floor(index / 12);
  if (nextYear > 9999) return null;
  const nextMonth = index % 12;
  const end = new Date(Date.UTC(nextYear,nextMonth+1,0)).getUTCDate();
  return [nextYear, String(nextMonth+1).padStart(2,'0'), String(Math.min(end,day)).padStart(2,'0')].join('-');
}

export function demoProfile(today:string): Profile {
  return {
    ...emptyProfile,
    budget:{income:4500,housing:1650,food:500,transport:250,debt:150,lifestyle:300,other:150,savings:500,investments:0},
    wishes:[
      {id:'headphones',name:'New headphones',price:449,saved:120,category:'Technology'},
      {id:'italy',name:'Summer in Italy',price:3500,saved:600,category:'Travel'},
      {id:'handbag',name:'Dream handbag',price:1299,saved:150,category:'Fashion'},
      {id:'apartment',name:'Apartment upgrade',price:2500,saved:250,category:'Home'},
    ].map((item,index) => ({...item, category:item.category as Category, date:monthDate(today,[2,5,7,10][index]) ?? '', link:'',image:'',purchased:false})),
  };
}

export const cents = (amount:number) => Math.round(amount * 100);
export const fundingGap = (item:Wish) => Math.max(0,cents(item.price)-cents(item.saved));
export const safeUrl = (value:string) => {
  if (!value.trim()) return '';
  try {
    const url = new URL(value);
    return ['http:','https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch {return '';}
};

export function budgetTotals(budget:Budget) {
  const {income,savings,investments,...expenseFields} = budget;
  const expenses = Object.values(expenseFields).reduce((sum,n) => sum+cents(n),0);
  const committed = cents(savings)+cents(investments);
  return {expenses:expenses/100, committed:committed/100, available:(cents(income)-expenses-committed)/100};
}

export function wishlistTotals(items:Wish[]) {
  return items.filter(item => !item.purchased).reduce((total,item) => ({
    cost:total.cost+cents(item.price), saved:total.saved+Math.min(cents(item.price),cents(item.saved)), remaining:total.remaining+fundingGap(item),
  }),{cost:0,saved:0,remaining:0});
}

/** All amounts inside the timeline are integer cents. A purchase can draw down only the first envelope. */
export function fundingTimeline(items:Wish[], contribution:number, today:string, spentNow = 0) {
  const monthly = Math.max(0,cents(contribution));
  let needed = 0;
  const rows = items.filter(item => !item.purchased).map(item => {
    const gap = fundingGap(item);
    needed += gap;
    const months = gap === 0 ? 0 : monthly === 0 ? null : Math.ceil((needed + Math.min(monthly,spentNow)) / monthly);
    const date = months === null ? null : monthDate(today,months);
    return {item,months,date,late:Boolean(item.date && (date === null || date > item.date))};
  });
  const total = rows.some(row => row.months === null) ? null : Math.max(0,...rows.map(row => row.months ?? 0));
  return {rows,total};
}

export function monthlyFor(profile:Profile) {
  const available = Math.max(0,budgetTotals(profile.budget).available);
  return Math.min(available,Math.max(0,profile.monthly ?? available));
}

export function buyEarlier(profile:Profile,item:Wish,today:string) {
  const available = Math.max(0,cents(budgetTotals(profile.budget).available));
  const monthly = monthlyFor(profile);
  const gap = fundingGap(item);
  const spare = available - cents(monthly);
  const before = fundingTimeline(profile.wishes,monthly,today);
  const after = gap > available ? null : fundingTimeline(
    profile.wishes.filter(wish => wish.id !== item.id),monthly,today,Math.max(0,gap-spare),
  );
  return {gap,available,remaining:available-gap,before,after};
}

export function markPurchased(profile:Profile, item:Wish, transaction?:Transaction) {
  if (profile.wishes.find(wish => wish.id === item.id)?.purchased !== false) return profile;
  const existing = transaction && profile.transactions.find(row => row.id === transaction.id);
  if (existing?.wishId) return profile;
  return {
    ...profile,
    wishes:profile.wishes.map(wish => wish.id === item.id ? {...wish,purchased:true} : wish),
    transactions:!transaction ? profile.transactions : existing
      ? profile.transactions.map(row => row.id === existing.id ? {...row,wishId:item.id} : row)
      : [...profile.transactions,{...transaction,wishId:item.id}],
  };
}
