# ShoppingKart roadmap

Analysis from 2 Dec 2026. Tick items off as they are done.

## 1. Security holes (fix first)

- [x] Admin access trusts `?id=<userId>` in the URL (`Server/src/Middlewares/auth.ts`). Anyone who knows an admin's ID gets admin rights. Verify a Firebase ID token on the server instead (`firebase-admin`, `Authorization: Bearer <idToken>`), put the user on `req.user`, and check the role from the database.
- [x] `POST /user/new` takes `role` from the request body, so anyone can sign up as admin. Always create users as `user`.
- [x] `GET /user/:id` and `GET /order/:id` are public. `/order/my?id=` returns anyone's orders. Every user and order route needs the token check plus an owner-or-admin check.
- [x] Coupon routes (`/payment/coupon/new`, `/coupon/all`, `/coupon/delete/:id`) have no admin check.
- [x] `POST /order/new` trusts `subTotal`, `tax`, `discount` and `total` from the client. Compute them on the server from product prices in the database and the coupon.
- [x] `/payment/create` takes `amount` from the client. Create the payment from the server-computed order total.
- [ ] `cors()` allows every origin. Limit it to the client URL. Add `helmet` and rate limiting.
- [x] Multer saves files under their original name (overwrites, path tricks) with no type or size limit. Use the uuid name, allow images only, cap the size.
- [x] `getAllProducts` passes `search` straight into `$regex`. Escape it.

## 2. Bugs

- [x] Checkout is not connected: `Shipping.tsx` never creates a payment or an order, and the `/pay` route is commented out in `App.tsx`. Build the Stripe payment step and create the order after payment succeeds. Done: `/checkout` page; stock is reserved atomically; cancelling restores stock and refunds card payments.
- [x] `/product/:id` renders the admin `Product` page. There is no product detail page for shoppers.
- [x] `App.tsx` imports `./components/ProtectedRoute` but the file is `protectedRoute.tsx`. This fails on Linux and Vercel builds. Rename the file.
- [x] `productAPI.searchProducts`: `&category${category}` is missing `=`, so the category filter never works.
- [x] First Google sign-in left the header showing "Sign in" until a reload (`getUser` 404 was unhandled), and a failed sign-up left a half-signed-in Firebase session.
- [x] Client build failed type-checking (`orderItem` vs `orderItems`, `categories` typed as products, store middleware, unused admin imports). `AddNewProducts` submitted even when fields were missing.
- [x] `reduceStock` subtracts 2 instead of `order.quantity`, isn't awaited in `newOrder`, and has no check for stock going below 0.
- [x] `newOrder` rejects a valid order when `discount` or `tax` is 0 (`!discount` is true for 0).
- [x] `getLatestProduct` sorts by `createdat` (lowercase), so "latest" is not actually sorted.
- [x] Cache key mismatch: `getSingleProduct` uses `product - ${id}` but `invalidCache` deletes `productId-${id}` / `product-${id}`. Product pages show stale data after edits.
- [x] `invalidCache` loads every product and order ID on each write (`orderKeys.push()` pushes nothing). Delete only the keys needed.
- [x] `getSingleOrder` continues after "not found" (no `return`) and clears the cache on every read.
- [x] `deleteOrder` and `deleteCoupon` don't `return` or `await` properly.
- [x] `getAllProducts` loads every matching product just to count them. Use `countDocuments`.
- [x] Order status has no `Cancelled`. `proccessOrders` can only move forward.
- [x] `User` model: the `unique` message is ignored by Mongoose, `validate` says "Email already exists" for an invalid email, and gender only allows male/female. DOB and gender are required for a Google sign-in.
- [x] Admin Dashboard and Pie chart use `src/assets/data.json`; `Customer.tsx` uses a hard-coded array. Connect them to `/dashboard/*` and `/user/all`.
- [x] Dashboard stats: `cretedAt` typo (monthly figures were always empty), change % was the ratio not the change, latest orders unsorted, pie and bar charts shared a cache key, line charts parsed cached JSON twice. Creating or deleting a user didn't clear the admin stats; an admin could delete their own account.
- [x] `VITE_SERVER` is not in `Client/.env`.
- [x] Client: removed `Firebase.js` (duplicate of `Firebase.ts`), `Types.ts`, `assets/data.json` and unused deps (`chartjs`, `faker`, `scss`, `sass`, `natural-orderby`, `react-spinners`, `react-loading-skeleton`).
- [x] Server: the `faker` import and dependency, the commented-out seed code in the product controller and the `console.log` calls in the order and product controllers.

## 3. Missing features

- [x] Product detail page with several photos, description and stock status
- [x] `description` and multiple `photos` on the product model (multer already accepts 5, but only the first is saved)
- [ ] Image hosting on Cloudinary (the code is there but commented out). Local `uploads/` disappears on most hosts.
- [x] Reviews and ratings
- [x] Cart saved to the account or localStorage, quantity limited by stock
- [x] User profile page, order cancel by the user
- [x] Email and password sign-in next to Google: sign up, forgot password, email verification, complete-profile step
- [x] Payment choice at checkout: Stripe card (PaymentIntent from the server total, checked before the order is saved, refunded if the order fails) or cash on delivery
- [ ] Order confirmation and status emails
- [ ] Coupon expiry, minimum order value, usage limits

## UI redesign (Tailwind v4 + own components, clean retail look, teal brand, light/dark)

- [x] Foundation: Tailwind tokens in `Client/src/Styles/index.css`, UI kit in `Client/src/components/ui` (Button, Input/Select/Field, Badge, Skeleton, EmptyState, ProductImage), `cn` with tailwind-merge, Inter font, favicon, no-flash theme script
- [x] Storefront: header (search, cart count, user menu, theme toggle, mobile menu), footer, Home, Search (filters in the URL, real pagination), product detail, Cart, Shipping, Login, My orders, Order details, 404, page titles
- [x] Admin panel: move the sidebar, dashboard, tables, charts and management forms from SCSS to Tailwind and the UI kit, then delete `Styles/app.scss` and `react-spinners`. Shared layout (sidebar, mobile drawer, top bar), `DataTable` (search, sort, pagination), Growth / Trends / Breakdown pages on real data, real customer list with delete, order fulfilment page, coupon manager. Admin code is lazy-loaded; Firebase is its own chunk.
- [x] Homepage v2: teal hero with search, popular categories, store stats and a featured product; perks strip; category cards with photos and counts (`/product/categories/summary`); top rated; promo tiles; latest arrivals; recent reviews (`/product/reviews/recent`)
- [ ] Screenshots of the new UI for the README and portfolio

## 4. Market standard

- [ ] README with screenshots, architecture, setup steps and a demo admin login
- [ ] Shared validation (Zod) for request bodies
- [ ] Tests: Vitest or Jest + Supertest for the API, Playwright for login → cart → checkout
- [ ] Logging with `pino`, one error response format, `strict` TypeScript in both packages
- [ ] Server dev script with `tsx watch` instead of two terminals
- [ ] Deploy: client on Vercel, API on Render or Railway, MongoDB Atlas, GitHub Actions for lint, type-check and tests
- [x] Remove the toy admin apps (stopwatch, coin toss) or keep them out of the main navigation
- [ ] Page titles and meta per product, image optimisation, Lighthouse check, mobile layout check

## Order of work

1. Section 1: server-side Firebase token check, then lock down every route.
2. Checkout: server-computed totals, Stripe payment, order creation, stock updates.
3. The rest of section 2.
4. Product detail page, Cloudinary, reviews.
5. README, tests, deploy. Then update the resume and portfolio card.
