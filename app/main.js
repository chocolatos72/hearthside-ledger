// Hearthside Ledger — the router and every control. Pages are hash routes,
// so every page has a link and the back button works:
//
//   #/                Dashboard
//   #/transactions    Transactions
//   #/budgets         Budgets
//   #/bills           Bills
//   #/goals           Savings goals
//   #/reports         Reports
//   #/settings        Settings
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { saveState, state, toCsv } from './store.js';
import {
  viewBills, viewBudgets, viewDashboard, viewGoals, viewMissing,
  viewReports, viewSettings, viewTransactions,
} from './views.js';

const app = document.getElementById('app');
const nav = document.querySelectorAll('nav a');

const ROUTES = {
  '/': { title: 'Dashboard', view: viewDashboard },
  '/transactions': { title: 'Transactions', view: viewTransactions },
  '/budgets': { title: 'Budgets', view: viewBudgets },
  '/bills': { title: 'Bills', view: viewBills },
  '/goals': { title: 'Savings goals', view: viewGoals },
  '/reports': { title: 'Reports', view: viewReports },
  '/settings': { title: 'Settings', view: viewSettings },
};

let filter = { q: '', category: '', kind: '' };
let editingTx = null;

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const path = hash.split('?')[0];
  const r = ROUTES[path] || { title: 'Not found', view: viewMissing };
  window.__shotReady = false;
  app.innerHTML = r.view(path === '/transactions' ? filter : undefined);
  document.title = `${r.title} | Hearthside Ledger`;
  for (const a of nav) {
    const href = a.getAttribute('href');
    a.classList.toggle('active', href === `#${path}`);
    if (href === `#${path}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  saveState(state);
  route();
}

function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);
  if (form.id === 'tx-form') {
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const tx = {
      id: editingTx || `t${Date.now()}`,
      date: String(data.get('date')),
      desc: String(data.get('desc')).trim(),
      merchant: String(data.get('merchant')).trim(),
      category: String(data.get('category')),
      kind: String(data.get('kind')),
      amount,
    };
    if (tx.kind === 'income') tx.category = 'income';
    if (editingTx) {
      const i = state.transactions.findIndex((t) => t.id === editingTx);
      if (i >= 0) state.transactions[i] = tx;
      editingTx = null;
    } else {
      state.transactions.push(tx);
    }
    rerender();
  } else if (form.id === 'bill-form') {
    state.bills.push({
      id: `b${Date.now()}`,
      name: String(data.get('name')).trim(),
      merchant: String(data.get('merchant')).trim(),
      amount: Number(data.get('amount')),
      dueDay: Number(data.get('dueDay')),
      paid: false,
      note: 'Added by the household',
    });
    rerender();
  } else if (form.id === 'goal-form') {
    state.goals.push({
      id: `g${Date.now()}`,
      name: String(data.get('name')).trim(),
      detail: String(data.get('detail')).trim() || 'A new goal for the household.',
      target: Number(data.get('target')),
      saved: Number(data.get('saved')) || 0,
    });
    rerender();
  } else if (form.dataset.budget) {
    const id = form.dataset.budget;
    const v = Number(data.get('budget'));
    if (Number.isFinite(v) && v >= 0) state.budgets[id] = v;
    rerender();
  }
});

app.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.del) {
    if (window.confirm('Delete this transaction?')) {
      state.transactions = state.transactions.filter((x) => x.id !== t.dataset.del);
      rerender();
    }
  } else if (t.dataset.edit) {
    const tx = state.transactions.find((x) => x.id === t.dataset.edit);
    if (!tx) return;
    editingTx = tx.id;
    const form = document.getElementById('tx-form');
    form.date.value = tx.date;
    form.desc.value = tx.desc;
    form.merchant.value = tx.merchant;
    form.category.value = tx.category === 'income' ? 'groceries' : tx.category;
    form.kind.value = tx.kind;
    form.amount.value = tx.amount.toFixed(2);
    const note = document.getElementById('tx-edit-note');
    if (note) note.textContent = `Editing “${tx.desc}” — saving replaces it.`;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.desc.focus();
  } else if (t.dataset.bill) {
    const b = state.bills.find((x) => x.id === t.dataset.bill);
    if (b) b.paid = !b.paid;
    rerender();
  } else if (t.dataset.goalAdd) {
    const g = state.goals.find((x) => x.id === t.dataset.goalAdd);
    if (g) g.saved = Math.min(g.target, g.saved + Number(t.dataset.amount));
    rerender();
  } else if (t.dataset.clearFilters) {
    filter = { q: '', category: '', kind: '' };
    rerender();
  } else if (t.id === 'f-apply') {
    filter = {
      q: document.getElementById('f-q').value.trim(),
      category: document.getElementById('f-cat').value,
      kind: document.getElementById('f-kind').value,
    };
    rerender();
  } else if (t.id === 'export-csv') {
    download('hearthside-ledger-november-2026.csv', toCsv(), 'text/csv');
  } else if (t.id === 'reset-data') {
    if (window.confirm('Reset everything to the November demo data? Your changes will be lost.')) {
      localStorage.removeItem('hearthside-ledger-v1');
      location.reload();
    }
  }
});

window.addEventListener('hashchange', route);
route();
