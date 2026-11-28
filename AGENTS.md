# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS, inventory, GST and Khata application. `server.js` configures Express and mounts API routes. Keep request handlers in `routes/` (`orders.js`, `products.js`, `customers.js`, `reports.js`) and reusable business logic in `lib/` (pricing, tax, coupons, inventory, ledger, orders, reports, dates, invoices and storage). The browser app and assets live in `public/`; `config.js` contains shop and application settings. `data/db.json` is the local JSON store. `docs/` contains project documentation and diagrams. There is currently no dedicated test directory.

## Build, Test, and Development Commands

- `npm start` runs `node server.js`; by default, the app listens on port 3000. Set `PORT` to override it.
- `npm test` currently exits with “no test specified”; it does not run a test suite.

Install dependencies with `npm install` when setting up a development environment. No build, lint, or formatting scripts are configured.

## Coding Style & Naming Conventions

Follow the existing CommonJS and ES5-style JavaScript patterns: `var`, `require()`, exported functions, and two-space indentation. Use lowercase filenames such as `pricing.js`; use descriptive camelCase for functions and variables. Keep route-specific HTTP handling in `routes/` and shared domain operations in `lib/`. Match nearby code when editing HTML, CSS, or browser JavaScript; no formatter is enforced.

## Testing Guidelines

No testing framework or coverage requirement is configured. For changes, add focused tests if introducing a test framework, and document how to run them. Until then, manually verify affected flows such as order placement, stock checks, coupon/GST totals, Khata settlements, cancellation, and invoice reconciliation. Do not treat `npm test` as passing validation.

## Commit & Pull Request Guidelines

Recent history uses short, descriptive, lowercase summaries (for example, “customer khata credit ledger and order cancellation”); no stricter commit format is evident. Use a concise imperative summary. PRs should explain behavior changes, list validation performed, link related issues when applicable, and include screenshots for user-visible UI changes.

## Data & Configuration Safety

`data/db.json` contains operational records and is rewritten as a whole by `lib/store.js`. Preserve valid JSON and avoid committing private or real customer data. Keep credentials and deployment-specific values out of source; review `config.js` before exposing admin or business settings.
