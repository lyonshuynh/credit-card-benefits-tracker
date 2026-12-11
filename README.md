# credit-card-benefits-tracker

A private web app for tracking the value of your credit card benefits. Log in, add the cards you hold, and the app shows:

- **Dashboard** for any year: annual fees, benefit value, what you've used, what's left, and net value vs. fees, broken down by card and category.
- **"Use before it resets"** list of credits with unused value in the current month/quarter/half.
- **Usage tracking** per benefit and per period (monthly, quarterly, semiannual, annual). Entry is manual; the app never connects to your bank.
- **Your own adjustments**: exclude benefits you won't use, change a value (e.g. what a companion certificate is worth to you), add custom benefits or cards not in the catalog.
- **Points advice**: enter balances per card. Balances are pooled by program (e.g. Freedom + Sapphire → Ultimate Rewards) and ranked redemption options are shown for your goal (premium flights, economy flights, hotels, or cash), with estimated dollar values, low-value options to avoid, and transfers that need a different card.

## Card catalog

`src/lib/catalog/cards.ts` ships with Amex Platinum, Amex Gold, Chase Sapphire Reserve, Chase Sapphire Preferred, Chase Freedom Unlimited, Capital One Venture X and Delta SkyMiles Reserve, checked against issuer pages and points blogs in December 2026. **Card terms change often.** Each card shows its check date; update the file or override values in the app. Benefits with known start/end dates (e.g. Lyft credit ending Sept 2027) are prorated automatically.

Points valuations in `src/lib/catalog/programs.ts` are rules of thumb from late-2026 published valuations, not quotes. Users can set their own cents-per-point.

## Stack

Next.js 15 (App Router, server actions), SQLite via better-sqlite3, email + password auth (bcrypt, signed JWT cookie). No external services.

## Run locally

```bash
npm install
cp .env.example .env.local   # set SESSION_SECRET
npm run dev                  # http://localhost:3000
npm test                     # unit tests for benefit math and advice
```

## Deploy

SQLite needs a persistent disk, so use a host with volumes (Fly.io, Railway, Render with a disk, or a home server). Not suited to Vercel/Netlify serverless.

```bash
docker build -t ccbt .
docker run -p 3000:3000 -v ccbt-data:/data -e SESSION_SECRET="$(openssl rand -base64 32)" ccbt
```

After creating your accounts, set `ALLOW_SIGNUP=false` so nobody else can register. Serve it over HTTPS (session cookies are `Secure` in production).

## Known limitations

- Credits that reset on the card anniversary (e.g. Sapphire Reserve travel credit) are tracked in the calendar year you use them.
- Every-4-years credits (Global Entry) are excluded from totals by default; tick "Count this benefit" in the year you'll use them.
- Each account is separate. Two people sharing one login can tell duplicate cards apart with nicknames.
