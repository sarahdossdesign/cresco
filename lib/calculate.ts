import type { Path } from './paths';

export const expense = 600;
export const maxMoney = 1_000_000;
export const minReturn = -20;
export const maxReturn = 20;
export type EventChoice = 'emergency' | 'pause' | 'withdraw';

export interface Decisions {
  path: Path;
  target: number;
  initial: number;
  monthly: number;
  extra: number;
  event: EventChoice;
  emergencyAvailable: boolean;
  annualReturn: number;
}

export function feasible(event: EventChoice, initial: number, monthly: number, emergencyAvailable: boolean) {
  if (event === 'emergency') return emergencyAvailable;
  if (event === 'withdraw') return initial >= expense;
  return monthly > 0;
}

function amount(value: unknown, min: number, max: number, integer = false): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max &&
    (integer ? Number.isInteger(value) : Math.abs(value * 100 - Math.round(value * 100)) < 0.000001);
}

export function validateDecisions(value: unknown): Decisions | null {
  if (!value || typeof value !== 'object') return null;
  const {path, target, initial, monthly, extra, event, emergencyAvailable, annualReturn} = value as Partial<Decisions>;
  if (
    (path !== 'freedom' && path !== 'home' && path !== 'explorer') ||
    !amount(target, 1, path === 'freedom' ? 50 : maxMoney, path === 'freedom') ||
    !amount(initial, 0, maxMoney) || !amount(monthly, 0, maxMoney) || !amount(extra, 0, maxMoney) ||
    !amount(annualReturn, minReturn, maxReturn) || typeof emergencyAvailable !== 'boolean' ||
    (event !== 'emergency' && event !== 'pause' && event !== 'withdraw') ||
    !feasible(event, initial, monthly + extra, emergencyAvailable)
  ) return null;
  return {path, target, initial, monthly, extra, event, emergencyAvailable, annualReturn};
}

function portfolio(initial: number, monthly: number, months: number, annualReturn: number, event?: EventChoice) {
  let balance = initial - (event === 'withdraw' ? expense : 0);
  let remaining = event === 'pause' ? expense : 0;
  let contributed = balance;
  const series = [balance];
  const rate = Math.pow(1 + annualReturn / 100, 1 / 12) - 1;
  for (let month = 1; month <= months; month++) {
    const payment = Math.min(remaining, monthly);
    remaining -= payment;
    const deposit = monthly - payment;
    contributed += deposit;
    balance = balance * (1 + rate) + deposit;
    series.push(balance);
  }
  return { balance, contributed, growth: balance - contributed, series, expenseRemaining: remaining };
}

function monthsToGoal(initial: number, monthly: number, target: number, event?: EventChoice) {
  // Integer cents prevent floating point rounding from adding an extra month.
  const gap = Math.round(target * 100) - Math.round(initial * 100) + (event === 'withdraw' ? expense * 100 : 0);
  if (gap <= 0) return 0;
  if (monthly === 0) return null;
  return Math.ceil((gap + (event === 'pause' ? expense * 100 : 0)) / Math.round(monthly * 100));
}

export function calculate(plan: Decisions) {
  const {path, target, initial, monthly, extra, event, annualReturn} = plan;
  const chosenMonthly = monthly + extra;
  if (path === 'freedom') {
    const months = target * 12;
    return {
      kind: 'portfolio' as const, chosenMonthly,
      original: portfolio(initial, monthly, months, annualReturn),
      chosen: portfolio(initial, chosenMonthly, months, annualReturn, event),
      beforeEvent: portfolio(initial, chosenMonthly, months, annualReturn),
    };
  }
  return {
    kind: 'timeline' as const, chosenMonthly,
    original: monthsToGoal(initial, monthly, target),
    chosen: monthsToGoal(initial, chosenMonthly, target, event),
    beforeEvent: monthsToGoal(initial, chosenMonthly, target),
  };
}
