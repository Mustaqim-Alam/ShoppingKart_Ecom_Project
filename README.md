# ShoppingKart

A full-stack e-commerce store built with the MERN stack and TypeScript: product catalogue with search and filters, cart, Google and email sign-in, Stripe card payments or cash on delivery, order tracking, reviews and ratings, and an admin dashboard with sales analytics.

![ShoppingKart home page](docs/screenshots/home.png)

| | |
|---|---|
| ![Product page](docs/screenshots/product.png) | ![Reviews and ratings](docs/screenshots/reviews.png) |
| ![Checkout](docs/screenshots/checkout.png) | ![Order tracking](docs/screenshots/order.png) |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin trends, dark mode](docs/screenshots/admin-trends.png) |
| ![Home page, dark mode](docs/screenshots/home-dark.png) | <img src="docs/screenshots/home-mobile.png" alt="Home page on mobile" width="220"> |

## Features

### For shoppers

- **Catalogue**: search, filter by category and price, sort by newest, price or rating, with pagination. Filters live in the URL, so results can be shared.
- **Product pages**: photo gallery, description, live stock, quantity picker and "Buy now".
- **Reviews and ratings**: one review per customer per product, editable. Reviews from customers who received the product are marked "Verified purchase".
- **Cart**: saved across reloads and capped at available stock, with coupon codes.
- **Sign-in**: Google, or email and password with verification email and password reset.
- **Checkout**: pay by card with Stripe, or cash on delivery. Totals are always worked out on the server.
- **Orders**: order history, a status timeline (Processing, Shipped, Delivered), and cancellation while the order is still processing. Cancelling refunds card payments automatically.
- **Profile**: edit your details, resend the verification email and get a password-change link.
- **Light and dark mode**, responsive from phone to desktop.

### For admins

- **Dashboard**: revenue, orders, customers and products with month-over-month change, plus revenue and order charts, inventory by category and the latest transactions.
- **Analytics**: growth, 12-month trends and breakdowns (order status, stock, revenue split, customer age groups).
- **Products**: create and edit products with up to 5 photos, description, price and stock.
- **Orders**: move orders through fulfilment, cancel them (with refund) or delete them.
- **Customers and coupons**: list and remove customers, create and delete discount coupons.

### Under the hood

- **Server-side pricing**: the client sends only product IDs, quantities, a coupon code and the address. The server prices the cart from the database, so prices can't be tampered with.
- **Payment checks**: for card orders, the server confirms the Stripe PaymentIntent belongs to the user, has succeeded, matches the total and hasn't been used before. If saving the order fails, the payment is refunded.
- **Stock reservation**: stock is reserved with an atomic conditional update, so two buyers can't both get the last item. It's restored if an order fails or is cancelled.
- **Authentication**: every protected route verifies a Firebase ID token with `firebase-admin`. Roles come from the database, never from the request.
- **Caching**: in-memory cache (`node-cache`) for catalogue and dashboard queries, cleared precisely on every write.
- **Upload safety**: random file names, images only, 5 MB limit. Search input is escaped before it reaches a MongoDB regex.

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 18, TypeScript, Vite 5, Redux Toolkit and RTK Query, React Router 6, Tailwind CSS 4, Chart.js, React Table |
| Server | Node.js, Express 4, TypeScript (ES modules), Mongoose 8, node-cache, multer |
| Database | MongoDB |
| Auth | Firebase Authentication (Google, email and password), `firebase-admin` token verification |
| Payments | Stripe PaymentIntents and the Payment Element |

## How it works

```mermaid
flowchart LR
  subgraph Browser
    UI[React app<br/>RTK Query]
  end
  UI -- "Google / email sign-in" --> FB[Firebase Auth]
  UI -- "REST /api/v1<br/>Bearer ID token" --> API[Express API]
  UI -- "card details" --> ST[Stripe]
  API -- "verify token" --> FB
  API -- "PaymentIntents, refunds" --> ST
  API --> C[(node-cache)]
  API --> DB[(MongoDB)]
```

Card checkout:

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant S as Stripe
  B->>A: POST /payment/create (items, coupon, address)
  A->>A: price the cart from the database
  A->>S: create PaymentIntent for the server total
  A-->>B: client secret
  B->>S: confirm payment (Payment Element)
  B->>A: POST /order/new (items, address, PaymentIntent id)
  A->>S: retrieve PaymentIntent
  A->>A: check owner, status, amount and reuse
  A->>A: reserve stock, save order
  A-->>B: order id
```

## Getting started

### Prerequisites

- Node.js 22 or newer
- MongoDB, local or [Atlas](https://www.mongodb.com/atlas)
- A [Firebase](https://console.firebase.google.com) project with **Google** and **Email/Password** sign-in turned on (Authentication, then Sign-in method)
- A [Stripe](https://dashboard.stripe.com) account (test mode is fine). Optional: without it, checkout offers cash on delivery only.

### 1. Clone and install

```bash
git clone https://github.com/Mustaqim-Alam/ShoppingKart_Ecom_Project.git
cd ShoppingKart_Ecom_Project
cd Server && npm install
cd ../Client && npm install
```

### 2. Environment variables

Copy the examples and fill them in:

```bash
cp Server/.env.example Server/.env
cp Client/.env.example Client/.env
```

**`Server/.env`**

| Variable | Required | What it is |
|---|---|---|
| `PORT` | yes | Port for the API, e.g. `4000` |
| `MONGODB_URI` | yes | MongoDB connection string (the database is `ECommerce_MERN`) |
| `FIREBASE_PROJECT_ID` | yes | Your Firebase project ID, the same project as the client |
| `STRIPE_KEY` | for card payments | Stripe secret key (`sk_test_…`) |
| `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | no | Service account credentials. ID tokens can be verified with the project ID alone. |
| `PRODUCT_PER_PAGE` | no | Search page size, default `8` |

**`Client/.env`**

| Variable | Required | What it is |
|---|---|---|
| `VITE_SERVER` | yes | API base URL, e.g. `http://localhost:4000` |
| `VITE_FIREBASE_KEY`, `VITE_AUTHDOMAIN_KEY`, `VITE_PROJECT_ID_KEY`, `VITE_STORAGE_BUCKET_KEY`, `VITE_MESSAGING_SENDER_ID_KEY`, `VITE_APP_ID_KEY`, `VITE_MEASUREMENT_ID_KEY` | yes | Your Firebase web app config (Project settings, then Your apps) |
| `VITE_STRIPE_KEY` | for card payments | Stripe publishable key (`pk_test_…`) from the same account as `STRIPE_KEY` |

### 3. Run

```bash
# Server: compile on save in one terminal, run in another
cd Server
npm run watch
npm run dev

# Client
cd Client
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

### 4. Demo data and an admin account

```bash
cd Server
npm run seed                          # demo products, customers, orders and reviews
npm run make-admin -- you@example.com # sign in once first, then promote your account
npm run make-admin -- --list          # see current admins
```

The seed only touches demo records. To pay by card in test mode, use `4242 4242 4242 4242` with any future expiry date and any CVC.

## Scripts

| Where | Command | Does |
|---|---|---|
| Client | `npm run dev` | Start the Vite dev server |
| Client | `npm run build` | Type-check and build for production |
| Client | `npm run lint` | Run ESLint |
| Server | `npm run watch` | Compile TypeScript on save |
| Server | `npm run dev` | Run the compiled API with nodemon |
| Server | `npm run build` / `npm start` | Compile, then run in production |
| Server | `npm run seed` | Load demo data |
| Server | `npm run make-admin` | Promote, demote (`--remove`) or list (`--list`) admins |

## API

Base URL `/api/v1`. "Signed in" routes need `Authorization: Bearer <Firebase ID token>`; "admin" routes also need the admin role.

| Area | Endpoints |
|---|---|
| Users | `POST /user/new` · `GET/PUT /user/me` · `GET /user/:id` · admin: `GET /user/all`, `DELETE /user/:id` |
| Products | `GET /product/latest` · `/categories` · `/categories/summary` · `/all-products?search=&category=&price=&sort=&page=` · `/:id` · admin: `GET /admin-products`, `POST /new`, `PUT/DELETE /:id` |
| Reviews | `GET /product/:id/reviews` · `GET /product/reviews/recent` · signed in: `POST /product/:id/review`, `DELETE /product/review/:reviewId` |
| Orders | signed in: `POST /order/quote`, `POST /order/new`, `GET /order/my`, `GET /order/:id`, `PUT /order/:id/cancel` · admin: `GET /order/allOrders`, `PUT/DELETE /order/:id` |
| Payments | signed in: `POST /payment/create` · `GET /payment/discount?coupon=` · admin: coupon create, list, delete |
| Dashboard | admin: `GET /dashboard/stats`, `/bar`, `/line`, `/pie` |

## Project structure

```
Client/
  src/
    components/      header, footer, product card, reviews, admin layout and tables
      ui/            buttons, form fields, badges, stars, skeletons
    pages/           store pages and AdminPages/
    redux/           store, reducers and RTK Query API slices
    hooks/  lib/  types/  Styles/
Server/
  src/
    Routes/          one router per area, mounted under /api/v1
    Controllers/     request handlers
    Models/          Mongoose schemas: user, product, order, review, coupon
    Middlewares/     auth (token check, admin, owner-or-admin), errors, uploads
    Utils/           checkout pricing and stock, caching, Firebase admin
    Scripts/         seed and make-admin
```

## Roadmap

Planned next: Cloudinary image hosting, order emails, coupon expiry and limits, request validation with Zod, automated tests, CORS and rate limiting, and deployment. See [ROADMAP.md](ROADMAP.md) for the full list.

## Author

Built by [Md Mustaqim Alam](https://github.com/Mustaqim-Alam).
