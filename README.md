# Finsight — Finance Dashboard

![Finsight Preview](./assets/dashboard.png)

A personal finance dashboard built as part of a frontend internship assignment. Tracks income, expenses, and spending patterns with a clean dark UI.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple) ![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)

---

## Features

- **Dashboard Overview** — Summary cards for balance, income, and expenses. Line chart showing monthly trends, pie chart for spending breakdown, recent transactions list.
- **Transactions Page** — Full table with search, type/category filters, sort by date or amount. Admin can add, edit, delete transactions.
- **Role-Based UI** — Switch between Viewer (read-only) and Admin (full access) using a dropdown. No backend needed — simulated on frontend.
- **Insights Page** — Top spending category, monthly comparison bar chart, savings rate, and a few observations derived from the data.
- **Data Persistence** — Transactions and role saved to localStorage so state survives page refresh.
- **Responsive** — Works on mobile and desktop. Sidebar on desktop, hamburger menu on mobile.

---

## Screenshots

### Dashboard
![Dashboard](./assets/dashboard.png)

### Transactions (Admin)
![Transactions Admin](./assets/transactions-admin.png)

### Transactions (Viewer)
![Transactions Viewer](./assets/transactions-viewer.png)

### Insights
![Insights](./assets/insights.png)

---

## Tech Stack

| Tool | Why |
|---|---|
| React 18 + Vite | Fast dev setup, modern React features |
| Tailwind CSS | Utility classes, easy to stay consistent |
| Recharts | Simple charting library, works well with React |
| React Router v6 | Client-side routing |
| Lucide React | Clean icon set |

---

## Setup

```bash
# clone / download the project
cd finance-dashboard

# install dependencies
npm install

# start dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

```bash
# build for production
npm run build
```

---

## Project Structure

```
src/
├── components/
│   ├── Sidebar.jsx          # desktop sidebar nav
│   ├── TopBar.jsx           # mobile top nav
│   ├── SummaryCard.jsx      # balance/income/expense cards
│   └── TransactionModal.jsx # add/edit modal
├── context/
│   └── AppContext.jsx       # global state (transactions, role, filters)
├── data/
│   └── transactions.js      # mock data + category colors
├── pages/
│   ├── Dashboard.jsx        # main overview
│   ├── Transactions.jsx     # full transactions table
│   └── Insights.jsx         # charts and observations
├── utils/
│   └── formatters.js        # INR formatting, date helpers
├── App.jsx                  # routing + layout
└── main.jsx
```

---

## Thought Process

I started by figuring out what data the dashboard would need and worked backwards from there. The mock data came first — once I had realistic transactions, the summary cards, charts, and filters all had something real to work with.

For state, I used React Context. The app isn't complex enough to justify Redux, and Context + hooks kept things straightforward. I put transactions, filters, and role all in one context since they're tightly related.

The role-based UI was intentionally kept simple. A dropdown that switches between "viewer" and "admin" is enough to demonstrate the concept. Viewer gets read-only access, admin sees the add/edit/delete controls. No backend auth needed for this.

Design-wise I went with a dark theme since finance dashboards tend to have dense information and dark backgrounds make numbers easier to read. The green/red convention for income/expense is standard enough that it felt right to keep it.

A few tradeoffs I made:
- Monthly trend data is hardcoded rather than computed from transactions. This was a deliberate choice — the mock data only spans Jan-Feb 2024, so computing a 7-month trend from it wouldn't make sense. In a real app this would come from the backend.
- No pagination on the transactions table. With 15-20 records it wasn't needed, but I'd add it before production.
- The insights page observations are static text. In a real app you'd generate these dynamically based on thresholds and user history.

Overall I tried to keep things practical rather than over-engineered. The code structure is simple enough that someone new to the project could navigate it without a map.

---

## Notes

- Currency is in Indian Rupees (₹)
- Data is stored in `localStorage` — clear site data to reset to defaults
- Role preference is also persisted across sessions
