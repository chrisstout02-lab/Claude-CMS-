# 2027 Scorecard: logging rules

Rules for Claude when logging check-ins and expenses to the 2027 Scorecard
artifact (slug `61f9e184-c64e-4046-b5de-06454a79b6e4`, https://claude.ai/artifact/D6iNk2LqXK3MU1dZmc9duV).

## Expenses

- **Venmo, Zelle and cash have no category or budget of their own.** Every such
  payment belongs to a real category. When a Venmo transaction turns up (in an
  export, a statement, a bank feed or a check-in), do not guess and do not log it
  as uncategorized: ask what it was for, then log it under that category.
- **One-time items** (annual card fees, big one-off purchases) are logged with
  `oneTime: true`, which keeps them outside the monthly budget.
- **Work expenses Molex will pay back** are logged with `reimb: true`.
- Groceries budget is $500 a month, by choice. Do not suggest raising it. If a
  Costco run mixes food with household goods, ask whether to split it.

## Budget (monthly, set Dec 2026)

Housing 4,000 · Groceries 500 · Shopping 500 · Transportation 250 ·
Health & fitness 450 · Utilities 475 · Travel & entertainment 300 ·
Personal care, pets & gifts 150 · Dining & drinks 650 · Subscriptions 150 ·
Insurance 120 · Other cards & fees 150 · Total 7,695
