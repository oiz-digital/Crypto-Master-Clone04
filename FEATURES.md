# Zebvix Exchange — Complete Feature Documentation

> **Stack:** React 19 + Vite + Wouter · Express 5 · Drizzle ORM · PostgreSQL · Framer Motion · Recharts · Tailwind CSS + shadcn/ui
> **Primary colour:** Emerald / Green (`#10b981`)
> **Auth:** JWT — access token 1 h, refresh token 30 d, stored in `localStorage`

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Frontend Pages — User](#2-frontend-pages--user)
3. [Frontend Pages — Admin Panel](#3-frontend-pages--admin-panel)
4. [REST API Endpoints](#4-rest-api-endpoints)
5. [Database Tables](#5-database-tables)
6. [UI Component System](#6-ui-component-system)
7. [Authentication & Security Flow](#7-authentication--security-flow)
8. [Market Data Pipeline](#8-market-data-pipeline)
9. [Matching Engine](#9-matching-engine)
10. [Credentials & Quick Start](#10-credentials--quick-start)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│  Browser (React + Vite)        path: /                              │
│  ├── User Exchange UI          Wouter routing, React Query, shadcn  │
│  └── Admin Panel UI            /admin/** routes, role-gated         │
└───────────────────┬─────────────────────────────────────────────────┘
                    │ HTTP / REST (proxied through Replit reverse proxy)
┌───────────────────▼─────────────────────────────────────────────────┐
│  Express 5 API Server          path: /api                           │
│  ├── Auth middleware           JWT verify, role check               │
│  ├── Route handlers            Zod-validated request bodies         │
│  ├── Matching Engine           In-memory order book (event-driven)  │
│  └── Binance proxy             30 s in-memory cache per endpoint    │
└───────────────────┬─────────────────────────────────────────────────┘
                    │ Drizzle ORM (pg driver)
┌───────────────────▼─────────────────────────────────────────────────┐
│  PostgreSQL Database                                                 │
│  20 tables — users, wallets, orders, trades, ledger, settings …    │
└─────────────────────────────────────────────────────────────────────┘
```

**Contract-first workflow:**
```
lib/api-spec/openapi.yaml  →  Orval codegen
  ├── lib/api-zod/          (Zod request/response schemas)
  └── lib/api-client-react/ (React Query hooks, auto-generated)
```

---

## 2. Frontend Pages — User

### 2.1 `/` — Landing Page (`landing.tsx`)

**Purpose:** Public marketing + live market showcase. Entry point for new visitors.

**Sections (top to bottom):**
| Section | What it shows |
|---|---|
| **Navbar** | Logo, Markets / Trade / Futures / Earn links, Sign in + Get started CTAs |
| **Live Ticker Strip** | Scrolling banner: symbol, price (`lastPrice`), 24 h % change — animates indefinitely with CSS `@keyframes ticker` |
| **Hero** | Full-width headline, subtext, Start trading / View markets buttons, trust badges (zero fake liquidity, real-time WebSocket feeds, enterprise matching engine) |
| **Stats Bar** | Total markets, 24 h volume (from `/api/v1/market/overview`), BTC dominance, market sentiment |
| **Market Snapshot** | Top Gainers, Top Losers, Trending — live data from API, with skeleton loaders |
| **Features Grid** | 6 cards: 0.1 % fees, 500 ms execution, 256-bit encryption, Binance-grade liquidity, 100+ countries, 24/7 support |
| **Why Zebvix** | 4 USP blocks with icons |
| **Security Section** | Cold storage, 2FA, SSL/TLS, audit, insurance fund highlights |
| **Roadmap** | 4-phase timeline (Q1–Q4) with status badges |
| **Partners** | 8 partner logos (placeholder text) |
| **Download App** | iOS + Android CTA with feature bullets |
| **FAQ Accordion** | 6 collapsible questions powered by shadcn Accordion |
| **Footer** | Links, social icons, copyright |

**Key implementation details:**
- `framer-motion` `useInView` + `motion.div` for all sections — fade-up on scroll with configurable delay
- `Variants` type used for animation definitions (bezier easing `[0.25, 0.1, 0.25, 1]`)
- All hooks from `@workspace/api-client-react` — `useGetMarketOverview`, `useGetMarketTickers`, `useGetTopGainers`, `useGetTopLosers`, `useGetTrendingCoins`, `useGetAnnouncements`
- Authenticated users redirected to `/dashboard` from CTA buttons (via `getAccessToken()`)

---

### 2.2 `/login` — Login Page (`login.tsx`)

**Features:**
- Email + password form, Zod-validated
- Calls `POST /api/v1/auth/login` → stores `zebvix_access_token` + `zebvix_refresh_token` in `localStorage`
- Error toast on bad credentials
- Link to `/forgot-password` and `/register`

---

### 2.3 `/register` — Register Page (`register.tsx`)

**Features:**
- Fields: email, password, confirm password
- `POST /api/v1/auth/register` → auto-login on success
- Password strength indicator
- Redirects to `/dashboard` after registration

---

### 2.4 `/forgot-password` & `/reset-password` — Password Recovery

**Flow:**
1. User enters email → `POST /api/v1/auth/forgot-password`
2. Server generates reset token (stored in `users.passwordResetToken`)
3. User clicks link → enters new password → `POST /api/v1/auth/reset-password` with token

---

### 2.5 `/dashboard` — User Dashboard (`dashboard.tsx`)

**What it shows:**
- Portfolio total value in USD
- Wallet breakdown (Spot / Funding / Earn)
- Quick action buttons: Deposit, Withdraw, Transfer, Trade
- Announcements banner (from `/api/v1/announcements`)
- Recent transactions list
- Shortcut links to all main features

---

### 2.6 `/market` — Market Overview (`market.tsx`)

**Features:**
- Full searchable/filterable table of all trading pairs
- Columns: Pair, Last Price, 24 h Change %, 24 h High, 24 h Low, Volume
- Filter by: All / Gainers / Losers / Trending
- Live data from `useGetMarketTickers` — auto-refreshes

---

### 2.7 `/market/:symbol` — Market Detail (`market-detail.tsx`)

**Features:**
- Pair header with 24 h stats (price, change, high, low, volume)
- Placeholder chart area (ready for TradingView / lightweight-charts)
- Order book preview
- Recent trades feed for the symbol

---

### 2.8 `/trade/:symbol` — Trade Page (`trade.tsx`)

**Features:**
- Live ticker for the selected pair
- Order form: Limit / Market / Stop-Limit tabs
- Buy (bid) and Sell (ask) side
- Calls `POST /api/v1/orders` with `{ symbol, side, type, quantity, price }`
- Open orders panel for the user
- Order cancellation via `DELETE /api/v1/orders/:id`

---

### 2.9 `/wallet` — Wallet Page (`wallet.tsx`)

**Features:**
- Spot / Funding / Earn wallet tabs
- Balance table: coin, available, locked, total, USD value
- Deposit flow: generates deposit address, QR code placeholder
- Withdraw flow: address + amount form → `POST /api/v1/wallets/withdraw`
- Transfer between wallets → `POST /api/v1/wallets/transfer`
- Portfolio overview: total USD value from `GET /api/v1/wallets/overview`

---

### 2.10 `/history` — Trade & Transaction History (`history.tsx`)

**Tabs:**
| Tab | Data source |
|---|---|
| **Orders** | User's historical orders with status, pair, type, qty, price |
| **Trades** | Executed fills — buy/sell side, matched price |
| **Transactions** | Deposits, withdrawals, transfers with status + timestamps |

**UI:** Filterable tables with download CSV hint, skeleton loaders, empty-state cards.

---

### 2.11 `/security` — Security Settings (`security.tsx`)

**Features:**
- Security score (0–100) calculated from enabled factors
- **Email OTP** toggle — shows verified status from `user.emailVerified`
- **SMS OTP** toggle — shows verified status from `user.phoneVerified`
- **2FA (TOTP)** toggle with QR code setup modal placeholder
- Active sessions table: device, browser, OS, IP, last active, revoke button
- Recent login history: IP, device, date, success/fail badge
- Password change form (current + new + confirm)
- All cards animated with Framer Motion

---

### 2.12 `/profile` — Profile Page (`profile.tsx`)

**Features:**
- Avatar upload placeholder
- Edit name, username, phone
- `PATCH /api/v1/users/me` to save changes
- KYC status indicator (unverified / pending / verified)

---

### 2.13 `/notifications` — Notifications (`notifications.tsx`)

**Features:**
- Notification list from `GET /api/v1/notifications`
- Mark individual or all as read
- Type icons: info, warning, success, error
- Badge count in navbar

---

### 2.14 `/settings` — User Settings (`settings.tsx`)

**Features:**
- Appearance: Light / Dark / System theme toggle
- Language selector (10 languages)
- Currency preference
- Email notification preferences (price alerts, deposits, security, marketing)
- Push notification toggles
- API Keys management placeholder

---

### 2.15 `/referral` — Referral Program (`referral.tsx`)

**Features:**
- Unique referral code + copy-to-clipboard button
- Share via WhatsApp / Telegram / Twitter / Email
- Referral stats: total referred, earnings, pending, paid
- Referred users table: email (masked), date, trade status, reward
- Commission tiers table (Bronze / Silver / Gold / Platinum)
- How-it-works 3-step visual

---

### 2.16 `/earn` — Earn / Staking (`earn.tsx`)

**Features:**
- Flexible & Fixed staking products (mock UI)
- APY badges, lock periods, minimum amounts
- Subscribe form
- Your active stakes table with maturity countdown

---

### 2.17 `/futures` — Futures Trading (`futures.tsx`)

**Features:**
- Futures pairs list with funding rate, open interest
- Placeholder leverage selector (1×–125×)
- Long / Short order form
- Position P&L display

---

### 2.18 `/support` — Support Tickets (`support.tsx`)

**Features:**
- Create new ticket: category, subject, message, file attachments
- Open tickets list with status badge (open / pending / resolved / closed)
- Ticket detail view with message thread
- `ticket_number` auto-generated on backend (e.g. `TKT-20240615-001`)

---

### 2.19 `/help-center` — Help Center (`help-center.tsx`)

**Features:**
- Search bar across articles
- Category cards: Getting Started, Trading, Wallet, Security, API
- Popular articles list with read-time estimates
- Contact support CTA

---

### 2.20 `/downloads` — Downloads Page (`downloads.tsx`)

**Features:**
- iOS App Store + Google Play badges (CTAs)
- Desktop app: Windows / macOS / Linux download cards
- Browser extension placeholder
- QR code for mobile download
- Platform feature comparison table

---

### 2.21 `/announcements` — Announcements (`announcements.tsx`)

**Features:**
- List of active platform announcements
- Type badges: Info / Warning / Maintenance / Promotion
- Full text expand/collapse
- Pinned announcements at top

---

## 3. Frontend Pages — Admin Panel

> All admin routes protected by JWT `role === 'admin'` check.
> Base path: `/admin` · Layout: `admin/layout.tsx`

### Admin Sidebar Navigation (4 groups, 18 items)

```
Overview
  ├── Dashboard          /admin
  ├── Analytics          /admin/analytics
  └── System Health      /admin/health

Exchange
  ├── Users              /admin/users
  ├── Orders             /admin/orders
  ├── Trades             /admin/trades
  ├── Markets            /admin/markets
  ├── Wallets            /admin/wallets
  └── Finance            /admin/finance

Content
  ├── CMS / Announcements  /admin/cms
  ├── Banners              (within CMS tabs)
  ├── Notifications        /admin/notifications
  └── Announcements log    /admin/announcements

System
  ├── Settings           /admin/settings
  ├── Feature Flags      /admin/feature-flags
  ├── Job Queues         /admin/queues
  └── Audit Logs         /admin/logs
```

---

### 3.1 `/admin` — Admin Dashboard (`admin/dashboard.tsx`)

**Metrics (from `GET /api/v1/admin/dashboard`):**
- Total users, new today, active sessions
- Total orders today, filled vs cancelled
- 24 h trading volume (USD)
- System health pulse

**UI:**
- Stat cards with trend arrows
- Recharts `AreaChart` for 7-day volume
- Recharts `BarChart` for daily new users
- Recent activity feed
- Quick action shortcuts

---

### 3.2 `/admin/analytics` — Analytics (`admin/analytics.tsx`)

**Charts:**
- Revenue over time (Recharts `AreaChart`)
- User growth (Recharts `LineChart`)
- Volume by pair (Recharts `BarChart`)
- Geographic distribution (Recharts `PieChart`)
- Date range selector: 7D / 30D / 90D / 1Y

---

### 3.3 `/admin/users` — User Management (`admin/users.tsx`)

**Features:**
- Paginated user table: avatar, name, email, role, status, KYC, join date
- Search by email/name, filter by status (active/banned/pending)
- Ban / Unban user with confirmation modal
- View user profile drawer (balance, orders, login history)
- Calls: `GET /api/v1/admin/users`, `POST /api/v1/admin/users/:id/ban`, `POST /api/v1/admin/users/:id/unban`

---

### 3.4 `/admin/orders` — Order Management (`admin/orders.tsx`)

**Features:**
- All platform orders table: ID, user, pair, side, type, qty, price, status, date
- Filter by: status (open/filled/cancelled), side (buy/sell), symbol
- Search by order ID
- CSV export button

---

### 3.5 `/admin/trades` — Trade History (`admin/trades.tsx`)

**Features:**
- Executed trades table: trade ID, symbol, buyer, seller, price, qty, fee, date
- Shows `buyUserId` + `sellUserId` with links to user profiles
- Filter by pair, date range

---

### 3.6 `/admin/markets` — Market Management (`admin/markets.tsx`)

**Features:**
- List of all 196 trading pairs with enable/disable toggle
- Edit price precision, quantity precision
- Add new trading pair form
- Coin list management (logo, rank, active status)

---

### 3.7 `/admin/wallets` — Wallet Management (`admin/wallets.tsx`)

**Features:**
- User wallet balances table (all coins, all users)
- Credit / Debit balance: `POST /api/v1/admin/wallets/credit` or `/debit`
- Transaction ledger view
- Filterable by coin, user, wallet type

---

### 3.8 `/admin/finance` — Finance (`admin/finance.tsx`)

**Features:**
- Revenue summary: trading fees, withdrawal fees, net total
- Recharts charts for fee revenue over time
- Pending withdrawals queue with approve/reject
- Ledger entries table with filtering

---

### 3.9 `/admin/cms` — CMS & Announcements (`admin/cms.tsx`)

**Tabs:**
| Tab | What it manages |
|---|---|
| **Announcements** | Create/edit/delete system announcements via `useAdminCreateAnnouncement` |
| **Pages** | Static CMS pages (Terms, Privacy, Risk Disclosure, About) |
| **Banners** | Hero & popup banners with date scheduling |

---

### 3.10 `/admin/notifications` — Notification Dispatch (`admin/notifications.tsx`)

**Features:**
- Compose panel: target (all users / specific user), title, message, type (info/warning/success/error)
- Sent notification history table
- Per-type send rate stats

---

### 3.11 `/admin/feature-flags` — Feature Flags (`admin/feature-flags.tsx`)

**Features:**
- Toggle list for all `feature_flags` DB rows
- Critical flags gated behind confirmation modal
- Metadata JSON editor per flag
- Updated-by tracking

---

### 3.12 `/admin/settings` — Platform Settings (`admin/settings.tsx`)

**Tabs:**
| Tab | Controls |
|---|---|
| **General** | Site name, support email, default currency/language, maintenance mode, registration toggle |
| **Security** | JWT expiry, max login attempts, lockout duration, 2FA enforcement, IP whitelist |
| **Email** | SMTP host/port/user, from name, test email button |
| **SMS** | Provider, API key, sender ID, test SMS button |
| **API** | Rate limiting, allowed origins |
| **Branding** | Logo URL, favicon, primary colour, theme |

---

### 3.13 `/admin/health` — System Health (`admin/health.tsx`)

**Data from `GET /api/v1/admin/system-health`:**
- Database connection status + query latency
- API server uptime + memory usage
- Binance API connectivity
- Job queue depths (orders, notifications, email)
- Redis connection status (if configured)
- Real-time refresh every 30 s

---

### 3.14 `/admin/queues` — Job Queues (`admin/queues.tsx`)

**Features:**
- List all queues: `GET /api/v1/admin/queues`
- Queue details: waiting, active, completed, failed job counts
- Retry failed job: `POST /api/v1/admin/queues/:name/retry/:jobId`
- Clean queue: `DELETE /api/v1/admin/queues/:name/clean`
- Test job dispatch: `POST /api/v1/admin/queues/test`

---

### 3.15 `/admin/logs` — Audit Logs (`admin/logs.tsx`)

**Features:**
- Audit log table from `GET /api/v1/admin/logs`
- Columns: user, action, resource, IP, timestamp, details
- Filter by action type, date range

---

## 4. REST API Endpoints

Base URL: `/api`  
Auth header: `Authorization: Bearer <access_token>`

### 4.1 Health

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/healthz` | None | Server health check — returns `{ ok: true }` |

### 4.2 Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/v1/auth/register` | None | Register new user. Body: `{ email, password }` |
| POST | `/v1/auth/login` | None | Login. Returns `{ accessToken, refreshToken, user }` |
| POST | `/v1/auth/logout` | None | Client-side token clear |
| POST | `/v1/auth/refresh` | None | Body: `{ refreshToken }` → new `accessToken` |
| POST | `/v1/auth/forgot-password` | None | Body: `{ email }` → sends reset token |
| POST | `/v1/auth/reset-password` | None | Body: `{ token, newPassword }` |
| POST | `/v1/auth/verify-otp` | None | Body: `{ email, code }` |
| POST | `/v1/auth/resend-otp` | None | Body: `{ email }` |

### 4.3 User / Profile

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/users/me` | User | Get own profile |
| PATCH | `/v1/users/me` | User | Update profile (name, username, phone, avatar) |
| POST | `/v1/users/me/change-password` | User | Body: `{ currentPassword, newPassword }` |

### 4.4 Market Data

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/market/tickers` | None | All pairs with price, change, volume. Query: `?limit=N` |
| GET | `/v1/market/ticker/:symbol` | None | Single pair ticker e.g. `/BTCUSDT` |
| GET | `/v1/market/gainers` | None | Top gainers. Query: `?limit=N` |
| GET | `/v1/market/losers` | None | Top losers. Query: `?limit=N` |
| GET | `/v1/market/trending` | None | Trending coins |
| GET | `/v1/market/overview` | None | Total markets, 24 h volume, BTC dominance, sentiment |
| GET | `/v1/coins` | None | All supported coins |
| GET | `/v1/trading-pairs` | None | All active trading pairs |
| GET | `/v1/exchange-rate/usdt-inr` | None | USDT → INR rate |

### 4.5 Orders & Trading

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/v1/orders` | User | Place order. Body: `{ symbol, side, type, quantity, price?, stopPrice?, timeInForce? }` |
| GET | `/v1/orders` | User | User's orders. Query: `?status=&symbol=&limit=` |
| GET | `/v1/orders/:id` | User | Single order detail |
| DELETE | `/v1/orders/:id` | User | Cancel open order |
| PATCH | `/v1/orders/:id` | User | Modify order (price/qty) |
| GET | `/v1/orders/:id/trades` | User | Fills for an order |
| GET | `/v1/orderbook/:symbol` | None | Live order book (bid/ask levels) |
| GET | `/v1/trades/:symbol` | None | Recent public trades for a symbol |

### 4.6 Wallets

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/wallets` | User | All wallet balances |
| GET | `/v1/wallets/overview` | User | Portfolio total USD value |
| GET | `/v1/wallets/transactions` | User | Transaction history. Query: `?limit=&type=` |
| POST | `/v1/wallets/deposit` | User | Body: `{ coin, amount, walletType }` |
| POST | `/v1/wallets/withdraw` | User | Body: `{ coin, amount, address, walletType }` |
| POST | `/v1/wallets/transfer` | User | Body: `{ coin, amount, fromWalletType, toWalletType }` |

### 4.7 Notifications

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/notifications` | User | User's notifications |
| PATCH | `/v1/notifications/:id/read` | User | Mark one as read |
| PATCH | `/v1/notifications/read-all` | User | Mark all as read |

### 4.8 Announcements

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/announcements` | None | Active public announcements |
| GET | `/v1/admin/announcements` | Admin | All announcements (including inactive) |
| POST | `/v1/admin/announcements` | Admin | Create. Body: `{ title, content, type, active?, pinned?, expiresAt? }` |
| PATCH | `/v1/admin/announcements/:id` | Admin | Update announcement |
| DELETE | `/v1/admin/announcements/:id` | Admin | Delete announcement |

### 4.9 Settings

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/settings/general` | None | Platform general settings (singleton) |
| PATCH | `/v1/settings/general` | Admin | Update general settings |
| GET | `/v1/settings/security` | Auth | Security settings |
| PATCH | `/v1/settings/security` | Admin | Update security settings |
| GET | `/v1/settings/email` | Auth | Email/SMTP settings |
| PATCH | `/v1/settings/email` | Admin | Update email settings |
| POST | `/v1/settings/email/test` | Admin | Send test email |
| GET | `/v1/settings/sms` | Auth | SMS provider settings |
| PATCH | `/v1/settings/sms` | Admin | Update SMS settings |
| POST | `/v1/settings/sms/test` | Admin | Send test SMS |
| GET | `/v1/settings/api` | Auth | API rate-limit settings |
| PATCH | `/v1/settings/api` | Admin | Update API settings |
| GET | `/v1/settings/branding` | None | Branding settings |
| PATCH | `/v1/settings/branding` | Admin | Update branding |

### 4.10 Admin — Users

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/admin/users` | Admin | All users. Query: `?search=&status=&limit=&offset=` |
| GET | `/v1/admin/users/:id` | Admin | Single user detail |
| PATCH | `/v1/admin/users/:id` | Admin | Update user fields |
| POST | `/v1/admin/users/:id/ban` | Admin | Ban user |
| POST | `/v1/admin/users/:id/unban` | Admin | Unban user |

### 4.11 Admin — Dashboard & Monitoring

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/admin/dashboard` | Admin | Platform-wide stats |
| GET | `/v1/admin/system-health` | Admin | DB, API, queue health |
| GET | `/v1/admin/logs` | Admin | Audit logs. Query: `?limit=&action=` |
| POST | `/v1/admin/notifications` | Admin | Broadcast notification |

### 4.12 Admin — Wallets

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/admin/wallets` | Admin | All user wallets |
| POST | `/v1/admin/wallets/credit` | Admin | Manual credit. Body: `{ userId, coin, amount, note }` |
| POST | `/v1/admin/wallets/debit` | Admin | Manual debit. Body: `{ userId, coin, amount, note }` |

### 4.13 Admin — Orders & Trades

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/admin/orders` | Admin | All platform orders |
| GET | `/v1/admin/trades` | Admin | All executed trades |

### 4.14 Admin — Job Queues

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/v1/admin/queues` | Admin | List all queues with job counts |
| GET | `/v1/admin/queues/:name` | Admin | Queue detail |
| POST | `/v1/admin/queues/:name/retry/:jobId` | Admin | Retry failed job |
| DELETE | `/v1/admin/queues/:name/clean` | Admin | Clean completed/failed jobs |
| POST | `/v1/admin/queues/test` | Admin | Enqueue a test job |

---

## 5. Database Tables

### 5.1 `users`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | Auto-generated |
| `email` | text UNIQUE NOT NULL | Login identifier |
| `phone` | text | Optional, for SMS OTP |
| `password_hash` | text NOT NULL | bcrypt hashed |
| `first_name` | text | |
| `last_name` | text | |
| `username` | text UNIQUE | Display name |
| `avatar_url` | text | Profile picture |
| `role` | text | `'user'` \| `'admin'` default `'user'` |
| `status` | text | `'active'` \| `'banned'` \| `'pending'` default `'active'` |
| `is_email_verified` | boolean | default `false` |
| `is_phone_verified` | boolean | default `false` |
| `two_factor_enabled` | boolean | default `false` |
| `two_factor_secret` | text | TOTP secret (encrypted) |
| `otp_code` | text | Current OTP (hashed) |
| `otp_expires_at` | timestamptz | OTP expiry |
| `password_reset_token` | text | UUID token |
| `password_reset_expires_at` | timestamptz | |
| `last_login_at` | timestamptz | |
| `created_at` | timestamptz NOT NULL | |

---

### 5.2 `wallets`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `is_active` | boolean | default `true` |
| `updated_at` | timestamp | |

### 5.3 `wallet_balances` (within wallets schema)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | |
| `wallet_id` | uuid FK → wallets | |
| `symbol` | text | e.g. `'BTC'`, `'USDT'` |
| `wallet_type` | text | `'spot'` \| `'funding'` \| `'earn'` |
| `tx_hash` | text | On-chain tx hash |
| `from_wallet_type` | text | For transfers |
| `to_wallet_type` | text | For transfers |
| `notes` | text | Admin credit/debit notes |
| `created_at` | timestamp | |

---

### 5.4 `orders`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `client_order_id` | text | Client-provided idempotency key |
| `user_id` | uuid FK → users | |
| `symbol` | text | e.g. `'BTCUSDT'` |
| `side` | text | `'buy'` \| `'sell'` |
| `type` | text | `'limit'` \| `'market'` \| `'stop_limit'` |
| `status` | text | `'pending'` \| `'open'` \| `'filled'` \| `'cancelled'` \| `'rejected'` |
| `quantity` | numeric(20,8) | |
| `price` | numeric(20,8) | Null for market orders |
| `stop_price` | numeric(20,8) | For stop-limit orders |
| `filled_quantity` | numeric(20,8) | Amount matched |
| `avg_fill_price` | numeric(20,8) | VWAP of fills |
| `time_in_force` | text | `'GTC'` \| `'IOC'` \| `'FOK'` |
| `reject_reason` | text | If rejected |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |
| `filled_at` | timestamptz | When fully filled |
| `cancelled_at` | timestamptz | |

---

### 5.5 `trades`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `symbol` | text | e.g. `'BTCUSDT'` |
| `buy_order_id` | uuid FK → orders | |
| `sell_order_id` | uuid FK → orders | |
| `buy_user_id` | uuid FK → users | |
| `sell_user_id` | uuid FK → users | |
| `price` | numeric(20,8) | Matched price |
| `quantity` | numeric(20,8) | Matched quantity |
| `fee` | numeric(20,8) | Total fee |
| `fee_coin` | text | Fee denomination |
| `created_at` | timestamptz | |

---

### 5.6 `coins`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `symbol` | text UNIQUE | e.g. `'BTC'` |
| `name` | text | e.g. `'Bitcoin'` |
| `logo_url` | text | Remote image URL |
| `rank` | integer | CMC rank |
| `is_active` | boolean | default `true` |
| `created_at` | timestamp | |

---

### 5.7 `trading_pairs`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `base_symbol` | text | e.g. `'BTC'` |
| `quote_symbol` | text | e.g. `'USDT'` |
| `display_name` | text | e.g. `'BTC/USDT'` |
| `is_active` | boolean | default `true` |
| `price_precision` | integer | Decimal places for price |
| `quantity_precision` | integer | Decimal places for qty |
| `created_at` | timestamp | |

---

### 5.8 `notifications`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `title` | text | Short title |
| `message` | text | Full message body |
| `type` | text | `'info'` \| `'warning'` \| `'success'` \| `'error'` |
| `is_read` | boolean | default `false` |
| `created_at` | timestamptz | |

---

### 5.9 `announcements`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `title` | text | |
| `content` | text | |
| `type` | enum | `'info'` \| `'warning'` \| `'maintenance'` \| `'promotion'` |
| `is_active` | boolean | default `true` |
| `pinned` | boolean | default `false` |
| `starts_at` | timestamp | Show from |
| `ends_at` | timestamp | Expire at |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

---

### 5.10 `audit_logs`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid (nullable) | Who performed the action |
| `action` | text | e.g. `'user.ban'`, `'order.cancel'` |
| `resource` | text | e.g. `'user'`, `'order'` |
| `resource_id` | text | ID of the affected entity |
| `ip_address` | text | |
| `user_agent` | text | |
| `details` | jsonb | Extra context (before/after values) |
| `created_at` | timestamptz | |

---

### 5.11 `otp_codes`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `code` | text | Hashed OTP |
| `used` | boolean | default `false` |
| `expires_at` | timestamptz | 10-minute TTL |
| `created_at` | timestamptz | |

---

### 5.12 `login_history`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `ip_address` | text | |
| `user_agent` | text | Raw UA string |
| `device` | text | Parsed device type |
| `browser` | text | Parsed browser |
| `os` | text | Parsed OS |
| `country` | text | From GeoIP |
| `city` | text | From GeoIP |
| `success` | boolean | Login success/fail |
| `failure_reason` | text | e.g. `'invalid_password'` |
| `created_at` | timestamptz | |

---

### 5.13 `device_sessions`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `session_token` | text UNIQUE | JWT JTI |
| `refresh_token` | text UNIQUE | |
| `device_name` | text | e.g. `'iPhone 15'` |
| `browser` | text | |
| `os` | text | |
| `ip_address` | text | |
| `country` | text | |
| `city` | text | |
| `is_active` | boolean | default `true` |
| `last_active_at` | timestamptz | Updated on each request |
| `expires_at` | timestamptz | |
| `created_at` | timestamptz | |

---

### 5.14 `feature_flags`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `key` | text UNIQUE | e.g. `'futures_trading'` |
| `label` | text | Human readable name |
| `description` | text | What this flag controls |
| `enabled` | boolean | default `false` |
| `is_critical` | boolean | Requires extra confirmation |
| `metadata` | jsonb | Extra config (rollout %, user segments) |
| `updated_by` | uuid | Admin user who last changed it |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

---

### 5.15 `banners`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `title` | text | |
| `subtitle` | text | |
| `image_url` | text | Banner image |
| `link_url` | text | CTA destination |
| `link_text` | text | CTA button label |
| `active` | boolean | default `false` |
| `starts_at` | timestamptz | Schedule start |
| `ends_at` | timestamptz | Schedule end |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

---

### 5.16 `referrals`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `referrer_id` | uuid FK → users | Who referred |
| `referred_id` | uuid FK → users | Who joined |
| `referral_code` | text | Code used at signup |
| `reward_amount` | numeric(20,8) | Commission earned |
| `reward_coin` | text | default `'USDT'` |
| `reward_paid` | boolean | default `false` |
| `reward_paid_at` | timestamptz | |
| `first_trade_at` | timestamptz | Trigger timestamp |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

---

### 5.17 `support_tickets`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `ticket_number` | text UNIQUE | e.g. `'TKT-20240615-001'` |
| `subject` | text | |
| `message` | text | Opening message |
| `category` | text | `'general'` \| `'trading'` \| `'wallet'` \| `'security'` \| `'kyc'` |
| `status` | text | `'open'` \| `'pending'` \| `'resolved'` \| `'closed'` |
| `assigned_to` | uuid | Admin agent UUID |
| `resolved_at` | timestamptz | |
| `closed_at` | timestamptz | |
| `attachments` | jsonb | Array of file metadata |
| `is_deleted` | boolean | Soft delete |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

### `ticket_replies` (within support_tickets schema)

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `ticket_id` | uuid FK → support_tickets | CASCADE delete |
| `user_id` | uuid FK → users | Author |
| `message` | text | Reply content |
| `is_admin` | boolean | Is this a staff reply? |
| `attachments` | jsonb | |
| `created_at` | timestamptz | |

---

### 5.18 `cms_pages`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `title` | text | Page title |
| `slug` | text UNIQUE | URL slug e.g. `'terms'` |
| `content` | text | HTML / Markdown body |
| `excerpt` | text | Short description |
| `meta_title` | text | SEO title |
| `meta_description` | text | SEO description |
| `meta_keywords` | text | SEO keywords |
| `featured_image` | text | OG image URL |
| `author_id` | uuid FK → users | SET NULL on delete |
| `tags` | jsonb | Array of strings |
| `published_at` | timestamptz | Null = draft |
| `is_deleted` | boolean | Soft delete |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

---

### 5.19 `ledger`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK → users | CASCADE delete |
| `coin` | text | e.g. `'USDT'` |
| `amount` | numeric(20,8) | Positive = credit, negative = debit |
| `balance_before` | numeric(20,8) | Snapshot before this entry |
| `balance_after` | numeric(20,8) | Snapshot after this entry |
| `type` | text | `'deposit'` \| `'withdraw'` \| `'transfer'` \| `'trade_fee'` \| `'admin_credit'` \| `'admin_debit'` |
| `ref_id` | uuid | Related order/trade ID |
| `note` | text | Human-readable description |
| `fee` | numeric(20,8) | Fee applied |
| `fee_coin` | text | |
| `created_at` | timestamptz | |

---

### 5.20 Settings Tables (singletons — one row each)

#### `general_settings`
`site_name`, `support_email`, `default_currency`, `default_language`, `maintenance_mode`, `maintenance_message`, `registration_enabled`, `kyc_required`

#### `security_settings`
`jwt_expiry_seconds` (3600), `refresh_token_expiry_days` (30), `max_login_attempts` (5), `lockout_duration_minutes` (15), `two_factor_required`, `ip_whitelist`, `allowed_origins`

#### `email_settings`
`smtp_host`, `smtp_port`, `smtp_user`, `smtp_pass`, `smtp_secure`, `from_name`, `from_email`

#### `sms_settings`
`provider`, `api_key`, `api_secret`, `from_number`, `sender_id`

#### `api_settings`
`rate_limit_window_ms`, `rate_limit_max`, `cors_origins`

#### `branding_settings`
`logo_url`, `favicon_url`, `primary_color`, `site_tagline`, `og_image_url`

---

## 6. UI Component System

**Base library:** `shadcn/ui` (Radix UI primitives + Tailwind CSS)

| Component | Used for |
|---|---|
| `Button` | All CTAs — variant: `default`, `outline`, `ghost`, `destructive` |
| `Card` / `CardHeader` / `CardContent` | All stat cards, feature cards, form containers |
| `Table` / `TableRow` / `TableCell` | Data tables (orders, users, transactions) |
| `Dialog` | Modals (ban confirm, create announcement, 2FA setup) |
| `Sheet` | Slide-over panels (user detail in admin) |
| `Tabs` / `TabsList` / `TabsContent` | Multi-section pages (wallet, settings, history) |
| `Badge` | Status labels, type indicators |
| `Input` / `Textarea` | All form fields |
| `Select` | Dropdowns (filter, type selector) |
| `Switch` | Toggle controls (feature flags, security settings) |
| `Skeleton` | Loading placeholders for all async data |
| `Accordion` | FAQ section, collapsible content |
| `Avatar` | User avatars in tables and profile |
| `Tooltip` | Icon button labels |
| `Toaster` / `useToast` | Success/error notifications |
| `Progress` | Security score bar |

**Animation:**
- `framer-motion` — `motion.div`, `useInView`, `AnimatePresence`
- All page sections use `fadeUp()` / `fadeIn()` Variants with bezier easing
- Staggered children with `delay` prop

**Charts** (`recharts`):
- `AreaChart` — portfolio value over time, revenue
- `LineChart` — user growth
- `BarChart` — daily volume, new users
- `PieChart` — geographic distribution

**Routing:** `wouter` (lightweight React Router alternative, 2 KB)

---

## 7. Authentication & Security Flow

```
Register → POST /auth/register
  └─ bcrypt hash password
  └─ insert user (status: active)
  └─ generate OTP → send email
  └─ return { accessToken, refreshToken, user }

Login → POST /auth/login
  ├─ find user by email
  ├─ bcrypt.compare(password, hash)
  ├─ if 2FA enabled → return { requiresTwoFactor: true }
  └─ sign JWT (1h) + refresh JWT (30d)
     └─ payload: { userId, role, email }

Protected route middleware (requireAuth):
  ├─ Extract Bearer token from Authorization header
  ├─ jwt.verify(token, SECRET)
  └─ attach { userId, role } to req.user

Admin middleware (requireAdmin):
  └─ requireAuth + check req.user.role === 'admin'

Token refresh:
  ├─ POST /auth/refresh with refreshToken
  └─ verify refresh JWT → issue new accessToken
```

**Frontend token management (`lib/auth.ts`):**
- `getAccessToken()` / `setTokens()` / `clearTokens()` — `localStorage` operations
- Axios interceptor auto-refreshes on 401 response

---

## 8. Market Data Pipeline

```
Binance Public API (ticker24hr, etc.)
  │  (HTTP fetch, no API key needed)
  ▼
Express route handler
  ├─ Check in-memory cache (Map<string, { data, ts }>)
  ├─ Cache hit (< 30 s) → return cached data
  └─ Cache miss → fetch Binance → update cache → return

Endpoints proxied:
  /v1/market/tickers    → api.binance.com/api/v3/ticker/24hr
  /v1/market/ticker/:s  → api.binance.com/api/v3/ticker/24hr?symbol=S
  /v1/market/overview   → computed from tickers (totalMarkets, totalVolume24h, btcDominance, marketSentiment)
  /v1/market/gainers    → sorted by priceChangePercent DESC
  /v1/market/losers     → sorted by priceChangePercent ASC
  /v1/market/trending   → sorted by volume DESC
```

---

## 9. Matching Engine

**Location:** `lib/matching-engine/` (in-memory, event-driven)

**Architecture:**
- Per-symbol order book maintained in memory
- Event emitter: emits `'trade'` events on each match
- Price-time priority matching (FIFO at same price)
- Supports: **Limit**, **Market**, **Stop-Limit** order types
- **GTC** (Good Till Cancelled), **IOC** (Immediate or Cancel), **FOK** (Fill or Kill) time-in-force

**Match cycle:**
```
New limit buy order placed
  ├─ Check ask side: best ask ≤ buy price?
  │   ├─ Yes → create trade, update filled quantities
  │   │         emit 'trade' event → write to DB, update ledger
  │   └─ No  → add to bid side of order book
  └─ Repeat until fully filled or no match
```

**Important:** Never import `zod/v4` directly in api-server routes — use the generated Zod schemas from `lib/api-zod`.

---

## 10. Credentials & Quick Start

### Default Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@zebvix.com` | `Admin123!` |
| User | Register at `/register` | — |

### Dev Commands

```bash
# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend (Vite)
pnpm --filter @workspace/zebvix run dev

# Regenerate API hooks + Zod schemas from openapi.yaml
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push

# Seed: admin user + 100 coins + 196 pairs + demo wallets
pnpm --filter @workspace/scripts run seed

# Full typecheck (libs first, then artifacts)
pnpm run typecheck
```

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | JWT signing secret (HMAC-SHA256) |
| `PORT` | API server port (set by Replit workflow) |

### Key File Locations

| Path | Purpose |
|---|---|
| `lib/api-spec/openapi.yaml` | OpenAPI spec (source of truth) |
| `lib/db/src/schema/` | All 20 Drizzle table definitions |
| `lib/api-zod/src/generated/api.ts` | Generated Zod schemas |
| `lib/api-client-react/src/generated/api.ts` | Generated React Query hooks |
| `artifacts/api-server/src/routes/` | All Express route handlers |
| `artifacts/zebvix/src/pages/` | All 21 user-facing React pages |
| `artifacts/zebvix/src/pages/admin/` | All 15 admin panel pages |
| `scripts/src/seeds/` | Seed files |
