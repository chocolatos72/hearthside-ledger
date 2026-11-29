// Hearthside Ledger — the Novak household's November 2026 budget.
// Every figure below is the seed data for the demo household. Category
// totals on the dashboard are computed from these transactions, so the
// numbers on every page always agree with each other.
//
// Household: Maya Novak (teacher) and Daniel Novak (nurse), with
// Sofia (12) and Leo (8). Month: November 2026. Currency: US dollars.

export const HOUSEHOLD = {
  name: 'The Novak Household',
  site: 'Hearthside Ledger',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
};

export const MEMBERS = [
  { name: 'Maya Novak', role: 'Teacher', income: 3200 },
  { name: 'Daniel Novak', role: 'Nurse', income: 1650 },
  { name: 'Sofia Novak', role: 'Age 12 — school', income: 0 },
  { name: 'Leo Novak', role: 'Age 8 — school', income: 0 },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 1450, color: '#1f4d3a' },
  { id: 'groceries', label: 'Groceries', budget: 620, color: '#2e7d52' },
  { id: 'transport', label: 'Transport', budget: 380, color: '#3a7ca5' },
  { id: 'utilities', label: 'Utilities', budget: 290, color: '#7a6aa8' },
  { id: 'dining', label: 'Dining out', budget: 220, color: '#c96f3f' },
  { id: 'entertainment', label: 'Entertainment', budget: 150, color: '#d9a441' },
  { id: 'health', label: 'Health', budget: 210, color: '#b4455a' },
  { id: 'kids', label: 'Kids & school', budget: 260, color: '#4a9b8e' },
  { id: 'clothing', label: 'Clothing', budget: 120, color: '#8a6d4b' },
  { id: 'savings', label: 'Savings', budget: 500, color: '#1b7f6e' },
  { id: 'misc', label: 'Household & misc', budget: 150, color: '#8d99a6' },
];

// Amounts are dollars. Income is positive; spending is positive here too
// and the store treats it as money out by its `kind`.
export const TRANSACTIONS = [
  // ---- income ----
  { id: 't01', date: '2026-11-01', desc: 'Maya — teaching salary', merchant: 'Riverside School District', category: 'income', kind: 'income', amount: 3200.0 },
  { id: 't02', date: '2026-11-15', desc: 'Daniel — nursing shifts', merchant: 'St. Mary Hospital', category: 'income', kind: 'income', amount: 1650.0 },
  // ---- housing: 1,350 + 100 = 1,450 ----
  { id: 't03', date: '2026-11-01', desc: 'Monthly rent', merchant: 'Maple Court Rentals', category: 'housing', kind: 'expense', amount: 1350.0 },
  { id: 't04', date: '2026-11-03', desc: 'Home insurance premium', merchant: 'SafeHome Insurance', category: 'housing', kind: 'expense', amount: 100.0 },
  // ---- groceries: 584.00 ----
  { id: 't05', date: '2026-11-02', desc: 'Weekly groceries', merchant: 'GreenMart Supermarket', category: 'groceries', kind: 'expense', amount: 96.4 },
  { id: 't06', date: '2026-11-07', desc: 'Weekly groceries', merchant: 'GreenMart Supermarket', category: 'groceries', kind: 'expense', amount: 112.85 },
  { id: 't07', date: '2026-11-11', desc: 'Fruit, bread and dairy', merchant: 'Corner Market', category: 'groceries', kind: 'expense', amount: 78.2 },
  { id: 't08', date: '2026-11-15', desc: 'Weekly groceries', merchant: 'GreenMart Supermarket', category: 'groceries', kind: 'expense', amount: 104.6 },
  { id: 't09', date: '2026-11-21', desc: 'Weekly groceries', merchant: 'FreshCo Foods', category: 'groceries', kind: 'expense', amount: 88.15 },
  { id: 't10', date: '2026-11-26', desc: 'Thanksgiving groceries', merchant: 'GreenMart Supermarket', category: 'groceries', kind: 'expense', amount: 103.8 },
  // ---- transport: 342.00 ----
  { id: 't11', date: '2026-11-04', desc: 'Fuel', merchant: 'Shell Station', category: 'transport', kind: 'expense', amount: 45.2 },
  { id: 't12', date: '2026-11-06', desc: 'Metro pass — Maya', merchant: 'City Metro', category: 'transport', kind: 'expense', amount: 68.0 },
  { id: 't13', date: '2026-11-06', desc: 'Metro pass — Daniel', merchant: 'City Metro', category: 'transport', kind: 'expense', amount: 68.0 },
  { id: 't14', date: '2026-11-12', desc: 'Fuel', merchant: 'Shell Station', category: 'transport', kind: 'expense', amount: 48.75 },
  { id: 't15', date: '2026-11-18', desc: 'Parking — hospital', merchant: 'City Parking', category: 'transport', kind: 'expense', amount: 28.5 },
  { id: 't16', date: '2026-11-20', desc: 'Fuel', merchant: 'Shell Station', category: 'transport', kind: 'expense', amount: 42.1 },
  { id: 't17', date: '2026-11-24', desc: 'Ride share — late shift', merchant: 'CityCab', category: 'transport', kind: 'expense', amount: 29.45 },
  { id: 't18', date: '2026-11-27', desc: 'Car wash', merchant: 'Sparkle Wash', category: 'transport', kind: 'expense', amount: 12.0 },
  // ---- utilities: 267.00 ----
  { id: 't19', date: '2026-11-08', desc: 'Electricity bill', merchant: 'BrightPower Electric', category: 'utilities', kind: 'expense', amount: 96.4 },
  { id: 't20', date: '2026-11-10', desc: 'Water bill', merchant: 'AquaCity Water', category: 'utilities', kind: 'expense', amount: 48.2 },
  { id: 't21', date: '2026-11-12', desc: 'Internet', merchant: 'NetLink', category: 'utilities', kind: 'expense', amount: 79.0 },
  { id: 't22', date: '2026-11-14', desc: 'Mobile phones — family plan', merchant: 'MobilePlus', category: 'utilities', kind: 'expense', amount: 43.4 },
  // ---- dining out: 248.00 (over the $220 budget) ----
  { id: 't23', date: '2026-11-06', desc: 'Pizza night', merchant: 'Luigi’s Pizzeria', category: 'dining', kind: 'expense', amount: 42.3 },
  { id: 't24', date: '2026-11-13', desc: 'Family dinner out', merchant: 'The Olive Table', category: 'dining', kind: 'expense', amount: 58.4 },
  { id: 't25', date: '2026-11-17', desc: 'Lunch — Maya', merchant: 'Corner Café', category: 'dining', kind: 'expense', amount: 36.75 },
  { id: 't26', date: '2026-11-21', desc: 'Takeaway — Thai', merchant: 'Bangkok Kitchen', category: 'dining', kind: 'expense', amount: 64.2 },
  { id: 't27', date: '2026-11-25', desc: 'Coffee and pastries', merchant: 'Corner Café', category: 'dining', kind: 'expense', amount: 46.35 },
  // ---- entertainment: 132.00 ----
  { id: 't28', date: '2026-11-02', desc: 'Streaming — movies', merchant: 'StreamFlix', category: 'entertainment', kind: 'expense', amount: 15.99 },
  { id: 't29', date: '2026-11-05', desc: 'Streaming — music', merchant: 'TuneWave', category: 'entertainment', kind: 'expense', amount: 12.99 },
  { id: 't30', date: '2026-11-14', desc: 'Cinema — family film', merchant: 'Riverside Cinema', category: 'entertainment', kind: 'expense', amount: 38.0 },
  { id: 't31', date: '2026-11-19', desc: 'Books — Sofia', merchant: 'PageTurner Books', category: 'entertainment', kind: 'expense', amount: 24.95 },
  { id: 't32', date: '2026-11-22', desc: 'Board game — family night', merchant: 'ToyBox Store', category: 'entertainment', kind: 'expense', amount: 40.07 },
  // ---- health: 186.00 ----
  { id: 't33', date: '2026-11-09', desc: 'Pharmacy — cold medicine', merchant: 'HealthPlus Pharmacy', category: 'health', kind: 'expense', amount: 34.6 },
  { id: 't34', date: '2026-11-11', desc: 'Dentist check-up — Leo', merchant: 'BrightSmile Dental', category: 'health', kind: 'expense', amount: 85.0 },
  { id: 't35', date: '2026-11-16', desc: 'Gym membership', merchant: 'FitLife Gym', category: 'health', kind: 'expense', amount: 29.0 },
  { id: 't36', date: '2026-11-23', desc: 'Vitamins', merchant: 'HealthPlus Pharmacy', category: 'health', kind: 'expense', amount: 37.4 },
  // ---- kids & school: 274.00 (over the $260 budget) ----
  { id: 't37', date: '2026-11-03', desc: 'School lunches — November', merchant: 'Riverside School', category: 'kids', kind: 'expense', amount: 96.0 },
  { id: 't38', date: '2026-11-10', desc: 'Field trip — science museum', merchant: 'Riverside School', category: 'kids', kind: 'expense', amount: 45.0 },
  { id: 't39', date: '2026-11-13', desc: 'Art supplies — Sofia', merchant: 'Craft Corner', category: 'kids', kind: 'expense', amount: 28.5 },
  { id: 't40', date: '2026-11-17', desc: 'Tutoring — maths', merchant: 'Bright Minds Tutoring', category: 'kids', kind: 'expense', amount: 60.0 },
  { id: 't41', date: '2026-11-24', desc: 'School shoes — Leo', merchant: 'StepRight Shoes', category: 'kids', kind: 'expense', amount: 44.5 },
  // ---- clothing: 86.00 ----
  { id: 't42', date: '2026-11-15', desc: 'Winter jacket — Daniel', merchant: 'NorthLine Outfitters', category: 'clothing', kind: 'expense', amount: 52.0 },
  { id: 't43', date: '2026-11-19', desc: 'Socks and underwear', merchant: 'Everyday Wear', category: 'clothing', kind: 'expense', amount: 18.4 },
  { id: 't44', date: '2026-11-26', desc: 'Work shirt — Maya', merchant: 'Everyday Wear', category: 'clothing', kind: 'expense', amount: 15.6 },
  // ---- savings: 500.00 set aside ----
  { id: 't45', date: '2026-11-05', desc: 'Transfer to savings account', merchant: 'First Community Bank', category: 'savings', kind: 'expense', amount: 500.0 },
  // ---- household & misc: 121.00 ----
  { id: 't46', date: '2026-11-07', desc: 'Cleaning supplies', merchant: 'HomeCare Store', category: 'misc', kind: 'expense', amount: 54.2 },
  { id: 't47', date: '2026-11-16', desc: 'Birthday gift — grandma', merchant: 'Gift Gallery', category: 'misc', kind: 'expense', amount: 32.0 },
  { id: 't48', date: '2026-11-20', desc: 'Postage and parcels', merchant: 'Post Office', category: 'misc', kind: 'expense', amount: 8.8 },
  { id: 't49', date: '2026-11-28', desc: 'Batteries and tools', merchant: 'HomeCare Store', category: 'misc', kind: 'expense', amount: 26.0 },
];

export const BILLS = [
  { id: 'b1', name: 'Rent', merchant: 'Maple Court Rentals', amount: 1350.0, dueDay: 1, paid: true, note: 'Due on the 1st of every month' },
  { id: 'b2', name: 'Home insurance', merchant: 'SafeHome Insurance', amount: 100.0, dueDay: 3, paid: true, note: 'Annual premium split monthly' },
  { id: 'b3', name: 'Internet', merchant: 'NetLink', amount: 79.0, dueDay: 8, paid: true, note: 'Fibre 200 Mbps' },
  { id: 'b4', name: 'Electricity', merchant: 'BrightPower Electric', amount: 96.4, dueDay: 12, paid: false, note: 'Auto-pay is off — pay by the 12th' },
  { id: 'b5', name: 'Water', merchant: 'AquaCity Water', amount: 48.2, dueDay: 15, paid: false, note: 'Quarterly meter reading' },
  { id: 'b6', name: 'Mobile phones', merchant: 'MobilePlus', amount: 43.4, dueDay: 18, paid: false, note: 'Family plan, 2 lines' },
  { id: 'b7', name: 'Gym membership', merchant: 'FitLife Gym', amount: 29.0, dueDay: 20, paid: false, note: 'Maya and Daniel' },
  { id: 'b8', name: 'Streaming', merchant: 'StreamFlix + TuneWave', amount: 28.98, dueDay: 22, paid: false, note: 'Movies and music together' },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Three months of essential costs, kept in a separate savings account.', target: 6000, saved: 3850 },
  { id: 'g2', name: 'Family holiday — seaside trip', detail: 'A week by the coast in July 2027: travel, stay and meals for four.', target: 1200, saved: 640 },
  { id: 'g3', name: 'New laptop for Maya', detail: 'A reliable laptop for lesson planning and school admin.', target: 900, saved: 410 },
];

// Spending excluding savings, by month — the trend the Reports page draws.
export const MONTHLY_TREND = [
  { month: 'Sep 2026', spent: 3940 },
  { month: 'Oct 2026', spent: 4120 },
  { month: 'Nov 2026', spent: 3690 },
];
