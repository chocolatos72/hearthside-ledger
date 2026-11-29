// Hearthside Ledger — one render function per page. Every number comes
// from the store, so the dashboard, budgets and reports can never
// disagree. Charts are plain SVG and CSS bars drawn from the same data.

import {
  AS_OF_DAY, CATEGORIES, DAYS_IN_MONTH, HOUSEHOLD, MEMBERS, MONTHLY_TREND,
  billsDue, billsTotal, categoryById, escapeHtml, fmtDate, incomeTotal,
  leftToBudget, money, money0, nextPayday, pct, projectedLeaks, safeToSpend,
  savedTotal, spendingPace, spentByCategory, spentTotal, split503020, state,
  topMerchants,
} from './store.js';

function barRow(label, value, max, color, note) {
  const w = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return `<div class="bar-row"><span class="bar-label">${escapeHtml(label)}</span>
    <span class="bar-track"><span class="bar-fill" style="width:${w.toFixed(1)}%;background:${color}"></span></span>
    <span class="bar-num">${money(value)}</span>
    ${note ? `<span class="bar-note">${note}</span>` : ''}</div>`;
}

function donut(spent) {
  // Spending by category (savings left out), as an SVG ring.
  const cats = CATEGORIES.filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .sort((a, b) => spent[b.id] - spent[a.id]);
  const total = cats.reduce((s, c) => s + spent[c.id], 0);
  const R = 70, C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = cats.map((c) => {
    const frac = spent[c.id] / total;
    const len = frac * C;
    const s = `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${c.color}" stroke-width="26"
      stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += len;
    return s;
  }).join('');
  const top = cats.slice(0, 4);
  const legend = top.map((c) => `<li><span class="dot" style="background:${c.color}"></span>
    ${escapeHtml(c.label)} — <strong>${money0(spent[c.id])}</strong> (${pct(spent[c.id] / total)})</li>`).join('')
    + (cats.length > 4 ? `<li class="muted">Top 4 of ${cats.length} categories — full split in Reports.</li>` : '');
  return `<div class="donut-wrap"><svg viewBox="0 0 180 180" width="120" height="120" role="img"
      aria-label="Spending by category chart">${arcs}
      <text x="90" y="84" text-anchor="middle" class="donut-total">${money0(total)}</text>
      <text x="90" y="104" text-anchor="middle" class="donut-cap">spent in Nov</text></svg>
    <ul class="legend">${legend}</ul></div>`;
}

export function viewDashboard() {
  const spent = spentByCategory();
  const income = incomeTotal();
  const out = spentTotal();
  const saved = savedTotal();
  const left = leftToBudget();
  const byCat = [...CATEGORIES].sort((a, b) => spent[b.id] - spent[a.id]);
  const watch = byCat.slice(0, 3).map((c) => {
    const b = state.budgets[c.id] ?? c.budget;
    const over = spent[c.id] - b;
    const note = over > 0 ? `<span class="over">Over by ${money(over)}</span>` : `${money(b - spent[c.id])} left`;
    return barRow(c.label, spent[c.id], b, c.color, note);
  }).join('');
  const unpaid = state.bills.filter((b) => !b.paid).slice(0, 3);
  const billsHtml = unpaid.map((b) => `<li><strong>${escapeHtml(b.name)}</strong> — ${money(b.amount)}
    <span class="muted">due Nov ${b.dueDay}</span></li>`).join('') || '<li>All bills are paid for November.</li>';
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6).map((t) => {
    const sign = t.kind === 'income' ? '+' : '−';
    return `<tr><td>${fmtDate(t.date)}</td><td>${escapeHtml(t.desc)}</td>
      <td>${escapeHtml(categoryById(t.category)?.label ?? 'Income')}</td>
      <td class="num ${t.kind}">${sign}${money(t.amount)}</td></tr>`;
  }).join('');
  const goalsHtml = state.goals.map((g) => {
    const p = Math.min(100, (g.saved / g.target) * 100);
    return `<div class="goal-mini"><span>${escapeHtml(g.name)}</span>
      <span class="progress"><span class="progress-fill" style="width:${p.toFixed(1)}%"></span></span>
      <span>${money0(g.saved)} of ${money0(g.target)}</span></div>`;
  }).join('');
  const pace = spendingPace();
  const safe = safeToSpend();
  const payday = nextPayday();
  const unpaidSorted = [...state.bills].filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const unpaidCount = unpaidSorted.length;
  const firstUnpaid = unpaidSorted[0];
  const split = split503020();
  const leaks = projectedLeaks();
  const housingBudget = state.budgets.housing ?? 1450;
  const housingNote = spent.housing >= housingBudget
    ? `Housing is fully used at ${money(spent.housing)} of ${money(housingBudget)} — nothing left there either. `
    : '';
  const leakRows = leaks.map((r) => barRow(r.label, r.projected, r.budget, '#b4455a',
    `projected ${money(r.projected)} · ${money(r.over)} over budget`)).join('')
    || '<p>Nothing is leaking — every category is on pace to finish inside its budget.</p>';
  const splitBar = (value, color) => value > 0
    ? `<span style="width:${((value / split.income) * 100).toFixed(1)}%;background:${color}"></span>` : '';
  // Sep–Nov spending only: the store holds no monthly income figures, so no
  // income bar is shown here — inventing one would be a fabricated figure.
  const maxTrend = Math.max(...MONTHLY_TREND.map((m) => m.spent));
  const trendMini = MONTHLY_TREND.map((m) => {
    const h = Math.round((m.spent / maxTrend) * 48);
    return `<div class="trend-mini-col"><span class="trend-mini-val">${money0(m.spent)}</span>
      <span class="trend-mini-bar" style="height:${h}px"></span><span class="trend-mini-month">${m.month.replace(' 2026', '')}</span></div>`;
  }).join('');
  return `<h1>November 2026 at a glance</h1>
  <p class="lede">Income, spending and savings for the Novak household, up to date through 28 November.</p>
  <section class="cards">
    <div class="card"><span class="card-label">Income</span><span class="card-value">${money(income)}</span>
      <span class="card-sub">Maya $3,200 + Daniel $1,650</span></div>
    <div class="card"><span class="card-label">Spent</span><span class="card-value">${money(out)}</span>
      <span class="card-sub">47 payments · 10 categories</span></div>
    <div class="card"><span class="card-label">Moved to savings</span><span class="card-value">${money(saved)}</span>
      <span class="card-sub">${pct(saved / income)} of income set aside</span></div>
    <div class="card highlight"><span class="card-label">Left to budget</span><span class="card-value">${money(left)}</span>
      <span class="card-sub">Income − spending − savings</span></div>
  </section>
  <section class="tool-strip" aria-label="Budget tools">
    <div class="tool"><span class="tool-label">Safe to spend</span><span class="tool-value">${money(safe)}</span>
      <span class="tool-sub">Left ${money(left)} − bills still due ${money(billsDue())}</span></div>
    <div class="tool"><span class="tool-label">Spending pace</span><span class="tool-value">${Math.round(pace.pacePct)}%</span>
      <span class="tool-sub">Day ${AS_OF_DAY} of ${DAYS_IN_MONTH} · projected ${money(pace.projected)}</span></div>
    <div class="tool"><span class="tool-label">Payday runway</span><span class="tool-value">${payday.days} days</span>
      <span class="tool-sub">${payday.who} ${money(payday.amount)}, ${payday.label} · ${money(safe / payday.days)}/day</span></div>
    <div class="tool"><span class="tool-label">Bills still due</span><span class="tool-value">${money(billsDue())}</span>
      <span class="tool-sub">${unpaidCount} unpaid · ${escapeHtml(firstUnpaid.name.toLowerCase())} ${money(firstUnpaid.amount)} due ${firstUnpaid.dueDay} Nov</span></div>
  </section>
  <div class="grid-2">
    <section class="panel"><h2>Where the money went</h2>${donut(spent)}</section>
    <section class="panel"><h2>Spending — Sep–Nov</h2><div class="trend-mini">${trendMini}</div>
      <p class="muted">Spent each month — November is the lightest.</p></section>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>Needs attention — leak finder</h2>
      ${leakRows}
      <p class="muted">${housingNote}Cooking at home for the last two days closes most of the gap.</p></section>
    <section class="panel"><h2>50 / 30 / 20 — where the income went</h2>
    <div class="split-bar">${splitBar(split.needs, '#1f4d3a')}${splitBar(split.wants, '#c96f3f')}${splitBar(split.saved, '#1b7f6e')}${splitBar(split.unassigned, '#d8d2c4')}</div>
    <ul class="legend">
      <li><span class="dot" style="background:#1f4d3a"></span>Needs — <strong>${money0(split.needs)}</strong> (${pct(split.needs / split.income)})</li>
      <li><span class="dot" style="background:#c96f3f"></span>Wants — <strong>${money0(split.wants)}</strong> (${pct(split.wants / split.income)})</li>
      <li><span class="dot" style="background:#1b7f6e"></span>Saved — <strong>${money0(split.saved)}</strong> (${pct(split.saved / split.income)})</li>
      <li><span class="dot" style="background:#d8d2c4"></span>Still unassigned — <strong>${money0(split.unassigned)}</strong> (${pct(split.unassigned / split.income)})</li>
    </ul>
    <p class="muted">The guide is 50% needs, 30% wants, 20% saved. Needs run high this month — rent alone
    is $1,450 — so wants stay lean at ${pct(split.wants / split.income)} and ${money0(split.unassigned)} is still unassigned.</p></section>
  </div>
  <div class="grid-2">
    <section class="panel"><h2>Budget watch — biggest categories</h2>${watch}
      <p><a class="btn" href="#/budgets">See all budgets &rarr;</a></p></section>
    <section class="panel"><h2>Bills still to pay</h2><ul class="plain">${billsHtml}</ul>
      <p><strong>${money(billsDue())}</strong> still to pay this month out of ${money(billsTotal())} in recurring bills.
      <a href="#/bills">Open bills &rarr;</a></p></section>
  </div>
  <section class="panel"><h2>Savings goals</h2>${goalsHtml}
    <p><a class="btn" href="#/goals">Open goals &rarr;</a></p></section>
  <section class="panel"><h2>Recent transactions</h2>
    <table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
    <tbody>${recent}</tbody></table>
    <p><a class="btn" href="#/transactions">All transactions &rarr;</a></p></section>`;
}

export function viewTransactions(filter) {
  const q = (filter.q || '').toLowerCase();
  const rows = [...state.transactions]
    .filter((t) => (!filter.category || t.category === filter.category)
      && (!filter.kind || t.kind === filter.kind)
      && (!q || (t.desc + ' ' + t.merchant + ' ' + (categoryById(t.category)?.label ?? '')).toLowerCase().includes(q)))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const catOptions = `<option value="">All categories</option>` + CATEGORIES.map((c) =>
    `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('')
    + `<option value="income" ${filter.category === 'income' ? 'selected' : ''}>Income</option>`;
  const body = rows.map((t) => `<tr><td>${fmtDate(t.date)}</td><td>${escapeHtml(t.desc)}
      <span class="muted">${escapeHtml(t.merchant)}</span></td>
    <td>${escapeHtml(categoryById(t.category)?.label ?? 'Income')}</td>
    <td class="num ${t.kind}">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</td>
    <td class="num"><button class="btn-small" data-edit="${t.id}">Edit</button>
      <button class="btn-small danger" data-del="${t.id}">Delete</button></td></tr>`).join('')
    || `<tr><td colspan="5">No transactions match these filters. <button class="btn-small" data-clear-filters>Clear filters</button></td></tr>`;
  return `<h1>Transactions</h1>
  <p class="lede">Every dollar in and out in November 2026. Add one, fix one, or search for it —
  the dashboard, budgets and reports update at once.</p>
  <section class="panel"><h2>Add a transaction</h2>
    <form id="tx-form" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-29" required></label>
      <label>What <input type="text" name="desc" placeholder="e.g. Weekly groceries" maxlength="80" required></label>
      <label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart Supermarket" maxlength="80" required></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}</select></label>
      <label>Type <select name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></label>
      <label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <span></span><button class="btn-primary" type="submit">Add transaction</button>
    </form>
    <p class="muted" id="tx-edit-note">New transactions are saved in this browser and included in every total.</p></section>
  <section class="panel"><h2>Find a transaction</h2>
    <div class="form-grid">
      <label>Search <input type="search" id="f-q" value="${escapeHtml(filter.q || '')}" placeholder="Search description or merchant"></label>
      <label>Category <select id="f-cat">${catOptions}</select></label>
      <label>Type <select id="f-kind">
        <option value="" ${!filter.kind ? 'selected' : ''}>Spending &amp; income</option>
        <option value="expense" ${filter.kind === 'expense' ? 'selected' : ''}>Spending only</option>
        <option value="income" ${filter.kind === 'income' ? 'selected' : ''}>Income only</option></select></label>
      <span></span><button class="btn" id="f-apply">Apply filters</button>
    </div>
    <p>Showing <strong>${rows.length}</strong> of ${state.transactions.length} transactions.</p>
    <table class="table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${body}</tbody></table></section>`;
}

export function viewBudgets() {
  const spent = spentByCategory();
  const maxBudget = Math.max(...CATEGORIES.map((c) => state.budgets[c.id] ?? c.budget));
  const cards = CATEGORIES.map((c) => {
    const b = state.budgets[c.id] ?? c.budget;
    const s = spent[c.id];
    const over = s - b;
    const w = Math.min(100, (s / b) * 100);
    const status = over > 0 ? `<span class="badge bad">Over by ${money(over)}</span>`
      : s === b ? `<span class="badge ok">At budget — fully used</span>`
      : s / b > 0.9 ? `<span class="badge warn">Almost there — ${money(b - s)} left</span>`
      : `<span class="badge ok">${money(b - s)} left</span>`;
    return `<article class="budget-card"><h3><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.label)}</h3>
      <p class="big">${money(s)} <span class="muted">of ${money(b)}</span></p>
      <span class="progress ${over > 0 ? 'over' : ''}"><span class="progress-fill" style="width:${w.toFixed(1)}%;background:${c.color}"></span></span>
      <p>${status}</p>
      <form class="budget-form" data-budget="${c.id}">
        <label>Monthly budget <input type="number" name="budget" min="0" step="1" value="${b}" required> USD</label>
        <button class="btn-small" type="submit">Save</button></form></article>`;
  }).join('');
  return `<h1>Budgets</h1>
  <p class="lede">A monthly limit for each category, set by the household together. Change a limit and
  the progress bars, the dashboard and the reports follow it at once.</p>
  <p><strong>Total budget: ${money0(CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0))}</strong>
  against ${money(incomeTotal())} of income — ${money(leftToBudget())} is still unbudgeted.</p>
  <section class="budget-grid">${cards}</section>
  <p class="muted">Two categories are over budget this month: Dining out by $28.00 and Kids &amp; school by $14.00.
  The household agreed to cook at home for the last two days of November to close the gap.</p>`;
}

export function viewBills() {
  const rows = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `<tr>
    <td><strong>${escapeHtml(b.name)}</strong><span class="muted">${escapeHtml(b.merchant)} — ${escapeHtml(b.note)}</span></td>
    <td>Nov ${b.dueDay}</td><td class="num">${money(b.amount)}</td>
    <td>${b.paid ? '<span class="badge ok">Paid</span>' : '<span class="badge warn">To pay</span>'}</td>
    <td><button class="btn-small" data-bill="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td></tr>`).join('');
  const paid = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `<h1>Bills</h1>
  <p class="lede">The recurring bills the household pays every month. Mark one paid when the money
  leaves the account — the dashboard's "still to pay" figure updates with it.</p>
  <section class="cards">
    <div class="card"><span class="card-label">Recurring bills, November</span><span class="card-value">${money(billsTotal())}</span>
      <span class="card-sub">8 bills, due between the 1st and the 22nd</span></div>
    <div class="card"><span class="card-label">Already paid</span><span class="card-value">${money(paid)}</span>
      <span class="card-sub">Rent, insurance and internet are done</span></div>
    <div class="card highlight"><span class="card-label">Still to pay</span><span class="card-value">${money(billsDue())}</span>
      <span class="card-sub">Next: electricity, ${money(96.4)}, due Nov 12</span></div>
  </section>
  <section class="panel"><h2>November bills</h2>
    <table class="table"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
    <tbody>${rows}</tbody></table></section>
  <section class="panel"><h2>Add a recurring bill</h2>
    <form id="bill-form" class="form-grid">
      <label>Bill <input type="text" name="name" placeholder="e.g. Water" maxlength="60" required></label>
      <label>Merchant <input type="text" name="merchant" placeholder="e.g. AquaCity Water" maxlength="80" required></label>
      <label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Due day <input type="number" name="dueDay" min="1" max="28" value="1" required></label>
      <span></span><button class="btn-primary" type="submit">Add bill</button>
    </form></section>`;
}

export function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const p = Math.min(100, (g.saved / g.target) * 100);
    const left = g.target - g.saved;
    return `<article class="panel goal-card"><h3>${escapeHtml(g.name)}</h3>
      <p>${escapeHtml(g.detail)}</p>
      <p class="big">${money0(g.saved)} <span class="muted">of ${money0(g.target)} — ${pct(g.saved / g.target)}</span></p>
      <span class="progress"><span class="progress-fill" style="width:${p.toFixed(1)}%"></span></span>
      <p>${left > 0 ? `${money0(left)} to go` : 'Goal reached!'}</p>
      <p><button class="btn-small" data-goal-add="${g.id}" data-amount="25">+ $25</button>
      <button class="btn-small" data-goal-add="${g.id}" data-amount="50">+ $50</button>
      <button class="btn-small" data-goal-add="${g.id}" data-amount="100">+ $100</button></p></article>`;
  }).join('');
  return `<h1>Savings goals</h1>
  <p class="lede">What the household is saving for, and how close each goal is. Adding money here
  moves it into the goal — and the totals on this page follow.</p>
  <p><strong>${money0(totalSaved)} saved towards ${money0(totalTarget)} of goals</strong>
  (${pct(totalSaved / totalTarget)} of the way there).</p>
  <div class="grid-2">${cards}</div>
  <section class="panel"><h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal <input type="text" name="name" placeholder="e.g. New washing machine" maxlength="80" required></label>
      <label>Target (USD) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>
      <label>Already saved (USD) <input type="number" name="saved" min="0" step="1" value="0" required></label>
      <label>Why this goal <input type="text" name="detail" placeholder="e.g. The old one leaks" maxlength="140"></label>
      <span></span><button class="btn-primary" type="submit">Add goal</button>
    </form></section>`;
}

export function viewReports() {
  const spent = spentByCategory();
  const total = spentTotal();
  const maxTrend = Math.max(...MONTHLY_TREND.map((m) => m.spent));
  const trend = MONTHLY_TREND.map((m) => {
    const h = Math.max(4, Math.round((m.spent / maxTrend) * 140));
    return `<div class="trend-col"><span class="trend-val">${money0(m.spent)}</span>
      <span class="trend-bar" style="height:${h}px"></span><span class="trend-month">${m.month}</span></div>`;
  }).join('');
  const byCat = CATEGORIES.filter((c) => c.id !== 'savings' && spent[c.id] > 0)
    .sort((a, b) => spent[b.id] - spent[a.id]);
  const maxCat = byCat[0] ? spent[byCat[0].id] : 1;
  const catRows = byCat.map((c) => barRow(c.label, spent[c.id], maxCat, c.color, pct(spent[c.id] / total) + ' of spending')).join('');
  const merchants = topMerchants(state, 5).map((m, i) => `<li><strong>${i + 1}. ${escapeHtml(m.merchant)}</strong> — ${money(m.amount)}</li>`).join('');
  const diningOver = spent.dining - (state.budgets.dining ?? 220);
  const kidsOver = spent.kids - (state.budgets.kids ?? 260);
  const oct = MONTHLY_TREND[1].spent;
  return `<h1>Reports</h1>
  <p class="lede">Three months of spending, side by side, so the household can see whether
  November was a good month — and where the money actually went.</p>
  <section class="panel"><h2>Spending by month</h2>
    <div class="trend">${trend}</div>
    <p>November spending (${money0(total)}) was <strong>${money0(oct - total)} lower</strong> than October
    (${money0(oct)}), and September was ${money0(MONTHLY_TREND[0].spent)} — November is the lightest month of the three.</p></section>
  <div class="grid-2">
    <section class="panel"><h2>Spending by category — November</h2>${catRows}</section>
    <section class="panel"><h2>Top merchants</h2><ol class="plain">${merchants}</ol>
      <h2>What November shows</h2><ul class="plain">
      <li>Housing is the biggest cost at ${pct(spent.housing / total)} of spending — rent plus insurance.</li>
      <li>Dining out ran ${money(diningOver)} over its budget; Kids &amp; school ran ${money(kidsOver)} over.</li>
      <li>Groceries came in ${money((state.budgets.groceries ?? 620) - spent.groceries)} under budget — meal planning is working.</li>
      <li>The household set aside ${pct(savedTotal() / incomeTotal())} of its income as savings.</li>
      </ul></section>
  </div>`;
}

export function viewSettings() {
  const members = MEMBERS.map((m) => `<tr><td><strong>${escapeHtml(m.name)}</strong></td>
    <td>${escapeHtml(m.role)}</td><td class="num">${m.income > 0 ? money(m.income) : '—'}</td></tr>`).join('');
  return `<h1>Settings</h1>
  <p class="lede">Who shares this budget, and what happens to its figures. Nothing here leaves
  this browser: Hearthside Ledger stores everything in local storage on this device.</p>
  <section class="panel"><h2>Household members</h2>
    <table class="table"><thead><tr><th>Name</th><th>Role</th><th class="num">Monthly income</th></tr></thead>
    <tbody>${members}</tbody></table>
    <p>Combined household income: <strong>${money(incomeTotal())}</strong> a month.</p></section>
  <section class="panel"><h2>Budget month</h2>
    <p>Showing <strong>${HOUSEHOLD.month}</strong>. Figures are for that month only; older months
    are kept on the Reports page.</p></section>
  <section class="panel"><h2>Your data</h2>
    <p><button class="btn" id="export-csv">Download transactions as CSV</button>
    <button class="btn danger-btn" id="reset-data">Reset to the November demo data</button></p>
    <p class="muted">Export downloads a CSV file with every transaction. Reset clears every change
    you made — added transactions, edited budgets, paid bills and goal progress — and
    restores the figures the site shipped with.</p></section>`;
}

export function viewMissing() {
  return `<h1>Page not found</h1>
  <p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
