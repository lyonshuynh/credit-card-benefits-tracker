# credit-card-benefits-tracker

A private web app for tracking the value of your credit card benefits. Log in, add the cards you hold, and the app shows:

- **Dashboard** for any year: annual fees, benefit value, what you've used, what's left, and net value vs. fees, broken down by card and category.
- **"Use before it resets"** list of credits with unused value in the current month/quarter/half.
- **Usage tracking** per benefit and per period (monthly, quarterly, semiannual, annual). Entry is manual; the app never connects to your bank.
- **Your own adjustments**: exclude benefits you won't use, change a value (e.g. what a companion certificate is worth to you), add custom benefits or cards not in the catalog.
- **Points advice**: enter balances per card. Balances are pooled by program (e.g. Freedom + Sapphire → Ultimate Rewards) and ranked redemption options are shown for your goal (premium flights, economy flights, hotels, or cash), with estimated dollar values, low-value options to avoid, and transfers that need a different card.

## Card catalog

`src/lib/catalog/cards.ts` ships with Amex Platinum, Amex Gold, Chase Sapphire Reserve, Sapphire Preferred, Freedom Unlimited, Capital One Venture X, Delta SkyMiles Reserve, Bilt Blue/Obsidian/Palladium, Marriott Bonvoy Brilliant/Bevy/Business/Boundless/Bountiful/Bold and the Frontier Airlines World Mastercard, checked against issuer pages and points blogs in December 2026. **Card terms change often.** Each card shows its check date; update the file or override values in the app. Benefits with known start/end dates (e.g. Lyft credit ending Sept 2027) are prorated automatically.

Points valuations in `src/lib/catalog/programs.ts` are rules of thumb from late-2026 published valuations, not quotes. Users can set their own cents-per-point.

## Architecture

- **Frontend:** Next.js 15 static export (`output: "export"`), hosted on GitHub Pages. All pages render in the browser.
- **Login and data:** [Supabase](https://supabase.com) (free tier). Email/password auth; Postgres tables with row-level security so each account only reads and writes its own rows. The anon/publishable key ships in the page by design; it can't bypass RLS.
- **Pure logic** (`src/lib/benefits.ts`, `advice.ts`, `resolve.ts`, `catalog/`) is backend-agnostic and unit tested. Storage sits behind a small `Repo` interface (`src/lib/repo/`).

## One-time setup

1. **Create a Supabase project** at supabase.com (free plan is plenty).
2. **Create the tables:** Supabase dashboard > SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. **Point auth at your site:** Authentication > URL Configuration > set *Site URL* to `https://lyonshuynh.github.io/credit-card-benefits-tracker/` and add the same URL under *Redirect URLs*. This is where email-confirmation links land.
4. **Add the keys to GitHub:** repo Settings > Secrets and variables > Actions > *Variables* tab > add
   - `SUPABASE_URL` = Project URL (Project Settings > API)
   - `SUPABASE_ANON_KEY` = anon / publishable key (never the `service_role` / secret key)
5. **Turn on Pages:** repo Settings > Pages > Source: **GitHub Actions**.
6. **Deploy:** merge to `main` (or run the workflow manually from the Actions tab). The site appears at `https://lyonshuynh.github.io/credit-card-benefits-tracker/`.
7. **Create your accounts**, then lock sign-ups: in Supabase's Authentication settings, disable new user sign-ups. The app's sign-up page will then return an error for anyone else.

## Google sign-in (optional)

1. Google Cloud Console: create an OAuth client (Web application). Authorized JavaScript origin `https://lyonshuynh.github.io`; authorized redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`. Keep the consent screen in Testing mode and add your Google accounts as test users.
2. Supabase > Authentication > Sign In / Providers > Google: enable and paste the client ID and secret. The secret lives only in Supabase, never in this repo.
3. Supabase > Authentication > URL Configuration: add `https://lyonshuynh.github.io/credit-card-benefits-tracker/**` to Redirect URLs.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase values
npm run dev                  # http://localhost:3000
npm test
```

Add `http://localhost:3000/login/` to Supabase's Redirect URLs if you sign up locally. `NEXT_PUBLIC_DEMO=1` runs without Supabase using browser storage, for testing only.

## Benefit years that don't follow the calendar

- Set each card's anniversary under **Profile & cards** (e.g. "expires Nov 4"). Credits that reset on the account anniversary use it automatically.
- Any benefit can be switched to a specific expiry date under **Adjust** on the card page.
- A benefit year that doesn't start Jan 1 is shown under the calendar year it mostly overlaps: a Nov 5 – Nov 4 year counts under the year it ends in, a Mar 1 – Feb 28 year under the year it starts in. "Use before it resets" always uses the period that's live today.

## Upgrading an existing database

If you created the Supabase tables before Dec 11, 2026, run `supabase/migrations/002_benefit_reset_dates.sql` once in the Supabase SQL Editor **before** deploying this version.

## Known limitations

- Every-4-years credits (Global Entry) are excluded from totals by default; tick "Count this benefit" in the year you'll use them.
- Supabase's free plan pauses projects after a period of inactivity (7 days at the time of writing). If the app can't load data, restore the project from the Supabase dashboard.
- Each account is separate. Two people sharing one login can tell duplicate cards apart with nicknames.
