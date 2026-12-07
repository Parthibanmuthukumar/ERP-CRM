# Northwind ERP-CRM

**Zero-database-setup ERP & CRM web application** — manage clients, sales pipeline deals, projects, Kanban tasks, product inventory, and invoices in one clean workspace.

Runs completely in the browser with **no MongoDB, PostgreSQL, MySQL, Docker, or `.env` configuration required**. Realistic demo data loads automatically on first launch and persists locally in `localStorage`.

---

## Features

### CRM
- **Clients & Leads** — Searchable account directory (`All` / `Active` / `Leads` / `Archived`), client detail pages with contact details, notes, linked projects, and billing summaries.
- **Deals Pipeline** — Drag-and-drop sales pipeline across `Lead → Qualified → Proposal → Negotiation → Won / Lost`, weighted revenue forecast, win rate, and deal creation.

### ERP
- **Dashboard** — KPI summary cards, 8-month SVG revenue area chart, task status donut chart, project progress, upcoming deadlines, unpaid invoices, and team workload.
- **Projects** — Budget vs. spent tracking, progress bars, due dates, tags, and team member assignments.
- **Tasks Kanban** — Drag-and-drop task board (`To do → In progress → Review → Done`) with priorities and assignee filters.
- **Inventory** — Product/SKU catalog with stock levels, low-stock & out-of-stock alerts, quick `+ / -` stock adjustments, and supplier tracking.
- **Invoices** — Billing summary (`Paid` / `Outstanding` / `Overdue`), one-click **Mark paid**, invoice creation, and **CSV export**.
- **Settings** — Workspace profile, currency selector (`USD`, `EUR`, `GBP`, `INR`, `PKR`), Light/Dark theme toggle, and one-click **Reset demo data**.

---

## Tech Stack

- **React 19** + **React Router 7**
- **Vite 8** + **Tailwind CSS v4**
- **lucide-react** icons + custom SVG charts
- **Persistence:** Browser `localStorage` (`northwind.db.v1`) — zero external database required

---

## Getting Started (No Database Setup Needed)

### Prerequisites
- **Node.js 18+** (recommended Node 20+) and **npm**

### Run Locally

```bash
git clone https://github.com/Parthibanmuthukumar/ERP-CRM.git
cd ERP-CRM
npm install
npm start
```

Open **[http://127.0.0.1:1450](http://127.0.0.1:1450)** in your browser — demo data loads automatically.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm start` / `npm run dev` | Start local Vite dev server on `http://127.0.0.1:1450` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` checks |

---

## Attribution & License

- Built from the open-source MIT project **[Faizan-khan144/northwind](https://github.com/Faizan-khan144/northwind)** (`Copyright (c) 2026 Faizan Khan`), extended with CRM Deals Pipeline, ERP Inventory management, CSV invoice export, and multi-currency support (`INR`).
- Licensed under the **MIT License** — see [LICENSE](./LICENSE).
