# ShoppingKart

MERN e-commerce store: product catalogue, search, cart, Google sign-in, orders, coupons and an admin dashboard with charts. This is the project on the owner's resume and portfolio. The goal is to fix what is broken and bring it up to market standard: see ROADMAP.md, and tick items there as they are done.

## Layout

- `Client/`: React 18 + Vite 5 + TypeScript, Redux Toolkit + RTK Query (`src/redux/api/*`), Firebase Auth (Google popup), React Table, Chart.js, SCSS (`src/Styles`).
- `Server/`: Express 4 + TypeScript (ES modules, imports end in `.js`), Mongoose 8, node-cache, multer (local `uploads/`), Stripe.
- One git repo at the root, remote `ShoppingKart_Ecom_Project`.

## Run

- Server: `cd Server && npm run watch` in one terminal, `npm run dev` in another (nodemon runs `dist/app.js`). Needs `PORT`, `MONGODB_URI`, `STRIPE_KEY` and `FIREBASE_PROJECT_ID` (same project as the client) in `Server/.env`. `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY` are optional.
- Client: `cd Client && npm run dev`. Needs `VITE_SERVER` (the API base URL, e.g. `http://localhost:<PORT>`) and the `VITE_FIREBASE_*` keys.
- Never print or commit `.env` values.

## Conventions

- API base `/api/v1`: `user`, `product`, `order`, `payment`, `dashboard`. Routes in `Server/src/Routes`, handlers in `Server/src/Controllers`.
- Errors: wrap handlers in `tryCatch`, return `next(new ErrorHandler(msg, status))`.
- Caching: node-cache keys (`latest-product`, `all-orders`, `my-orders-<uid>`…) are cleared with `invalidCache` in `Server/src/Utils/features.ts`. Any write must clear the keys it affects.
- The user `_id` is the Firebase UID (a string), not an ObjectId.
- Auth: the client sends `Authorization: Bearer <Firebase ID token>` (`authBaseQuery` in `Client/src/redux/api/baseQuery.ts`). Server routes use `isAuthenticated` or `adminOnly` from `Server/src/Middlewares/auth.ts`, which set `req.user` (`_id`, `role` from the database). Never take a user id or role from the body or query; use `isOwnerOrAdmin` for per-user data.
- Client API calls go through RTK Query slices; toast results with `resToast` in `Client/Utils/features.ts`.
