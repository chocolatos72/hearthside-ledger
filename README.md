# hearthside-ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/chocolatos72/hearthside-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/chocolatos72/hearthside-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearthside Ledger is the household budget site for the Novak family — Maya, Daniel, Sofia and Leo — for November 2026. One shared budget, in dollars: $4,850 of income, $3,690 spent, $500 moved to savings and $660 left to budget. It has a dashboard with a spending-by-category chart, a transactions page where you can add, edit, delete, search and filter every payment, budgets by category with progress bars and over-budget warnings, a bills page with due dates and paid toggles, savings goals you can add money to, reports with a three-month trend and top merchants, and settings with household members and a CSV export. The dashboard also answers the questions a household asks every week: how much is safe to spend, the spending pace against the month, the runway to the next payday, a leak finder that projects which categories end the month over budget, and a 50/30/20 split of the income — every figure computed live from the same transactions, so adding a payment or marking a bill paid updates them at once. Everything is stored in the browser's local storage; nothing is sent anywhere. The site is plain static files under `app/` — no build step, no network requests — and works on a desktop and on a phone.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts
```

Then open http://localhost:8080. `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
