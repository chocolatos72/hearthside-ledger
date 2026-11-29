// Hearthside Ledger — state: the seed data from data.js, plus every change
// the household makes, kept in localStorage so the site remembers it
// between visits. All totals are computed from the transactions, never
// typed in twice, so every page shows the same numbers.

import { BILLS, CATEGORIES, GOALS, HOUSEHOLD, MEMBERS, MONTHLY_TREND, TRANSACTIONS } from './data.js';

const KEY = 'hearthside-ledger-v1';

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function pct(n) {
  return Math.round(n * 100) + '%';
}

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

export function seedState() {
  return {
    transactions: clone(TRANSACTIONS),
    bills: clone(BILLS),
    goals: clone(GOALS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    month: HOUSEHOLD.monthKey,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedState();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.bills) || !Array.isArray(s.goals)) return seedState();
    return s;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing or a full store: the site still works for this visit.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return seedState();
}

export const state = loadState();

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

export function incomeTotal(s = state) {
  return s.transactions.filter((t) => t.kind === 'income').reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(s = state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of s.transactions) {
    if (t.kind === 'expense' && t.category in out) out[t.category] += t.amount;
  }
  return out;
}

export function spentTotal(s = state) {
  // Spending on things, not counting money moved into savings.
  return s.transactions
    .filter((t) => t.kind === 'expense' && t.category !== 'savings')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function savedTotal(s = state) {
  return s.transactions
    .filter((t) => t.kind === 'expense' && t.category === 'savings')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function leftToBudget(s = state) {
  return incomeTotal(s) - spentTotal(s) - savedTotal(s);
}

export function budgetTotal(s = state) {
  return CATEGORIES.reduce((sum, c) => sum + (s.budgets[c.id] ?? c.budget), 0);
}

export function billsDue(s = state) {
  return s.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
}

export function billsTotal(s = state) {
  return s.bills.reduce((sum, b) => sum + b.amount, 0);
}

// The demo month is a fixed November snapshot: figures are "up to date
// through 28 November", so the pace tools count from day 28 of 30, never
// from the live clock — the site renders the same on any day.
export const AS_OF_DAY = 28;
export const DAYS_IN_MONTH = 30;

// Money the household can still spend: what is left after spending and
// savings, minus the bills it still owes this month.
export function safeToSpend(s = state) {
  return leftToBudget(s) - billsDue(s);
}

// Spending pace: how far through the month's spending budget the household
// is, against the even pace for the days gone by, and what month-end
// spending the current daily rate projects.
export function spendingPace(s = state) {
  const spent = spentTotal(s);
  const budget = CATEGORIES.filter((c) => c.id !== 'savings')
    .reduce((sum, c) => sum + (s.budgets[c.id] ?? c.budget), 0);
  const expected = (budget * AS_OF_DAY) / DAYS_IN_MONTH;
  const projected = (spent * DAYS_IN_MONTH) / AS_OF_DAY;
  return {
    spent,
    budget,
    expected,
    projected,
    daily: spent / AS_OF_DAY,
    pacePct: expected > 0 ? (spent / expected) * 100 : 0,
    overPace: spent - expected,
    overBudget: projected - budget,
  };
}

// The next payday after the as-of day, from the household's own income
// transactions (Maya on the 1st, Daniel on the 15th).
export function nextPayday(s = state) {
  const paydays = s.transactions
    .filter((t) => t.kind === 'income')
    .map((t) => ({ day: Number(t.date.slice(8, 10)), amount: t.amount, who: t.desc.split(' — ')[0] }))
    .sort((a, b) => a.day - b.day);
  for (const p of paydays) {
    if (p.day > AS_OF_DAY) return { days: p.day - AS_OF_DAY, amount: p.amount, who: p.who, label: `Nov ${p.day}` };
  }
  const first = paydays[0];
  return { days: DAYS_IN_MONTH - AS_OF_DAY + first.day, amount: first.amount, who: first.who, label: `Dec ${first.day}` };
}

// 50 / 30 / 20 split of the month's income, from what was actually spent:
// needs are the fixed costs, wants the flexible ones, saved is the money
// moved aside; the rest is still unassigned.
const NEEDS_IDS = ['housing', 'groceries', 'transport', 'utilities', 'health', 'kids'];
const WANTS_IDS = ['dining', 'entertainment', 'clothing', 'misc'];

export function split503020(s = state) {
  const spent = spentByCategory(s);
  const sumIds = (ids) => ids.reduce((total, id) => total + (spent[id] || 0), 0);
  const needs = sumIds(NEEDS_IDS);
  const wants = sumIds(WANTS_IDS);
  const saved = savedTotal(s);
  const income = incomeTotal(s);
  return { needs, wants, saved, unassigned: income - needs - wants - saved, income };
}

// Categories that end the month over budget if spending keeps its current
// daily pace, with the projected overrun. Empty when nothing is leaking.
export function projectedLeaks(s = state) {
  const spent = spentByCategory(s);
  return CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c) => {
      const b = s.budgets[c.id] ?? c.budget;
      const projected = (spent[c.id] * DAYS_IN_MONTH) / AS_OF_DAY;
      return { id: c.id, label: c.label, spent: spent[c.id], budget: b, projected, over: projected - b };
    })
    .filter((r) => r.over > 0)
    .sort((a, b) => b.over - a.over);
}

export function topMerchants(s = state, n = 5) {
  const byMerchant = {};
  for (const t of s.transactions) {
    if (t.kind !== 'expense' || t.category === 'savings') continue;
    byMerchant[t.merchant] = (byMerchant[t.merchant] || 0) + t.amount;
  }
  return Object.entries(byMerchant)
    .map(([merchant, amount]) => ({ merchant, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, n);
}

export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function toCsv(s = state) {
  const rows = [['Date', 'Description', 'Merchant', 'Category', 'Type', 'Amount (USD)']];
  const sorted = [...s.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of sorted) {
    const cat = t.category === 'income' ? 'Income' : (categoryById(t.category)?.label ?? t.category);
    rows.push([t.date, t.desc, t.merchant, cat, t.kind, t.amount.toFixed(2)]);
  }
  return rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
}

export { CATEGORIES, GOALS, HOUSEHOLD, MEMBERS, MONTHLY_TREND };
