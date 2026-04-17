# PairSplit — Couples Budgeting App

Track shared and personal expenses together. Split costs by type (personal, equal, percentage, amount) and manage joint budgets with your partner.

## Features

- 🔐 **Secure Authentication** — Email + password signup, Google OAuth, Supabase Auth
- 💰 **Flexible Transactions** — CRUD with 4 split modes (personal, equal, %, amount)
- 📊 **Dashboard** — Real-time summary (expenses, income, balance) with Supabase Realtime
- 💳 **Budget Tracking** — Monthly limits per category with progress bars
- 👥 **Partner Invites** — 72-hour invite codes with acceptance flow
- 🎨 **Dark Theme** — Modern UI with orange accents, Fraunces serif + JetBrains Mono
- 🔒 **Row Level Security** — Database protected with RLS policies
- ♿ **Responsive** — Mobile-first design (desktop + tablet + mobile)

## Tech Stack

- **Frontend:** React 19 + Next.js 16 (App Router)
- **Backend:** Next.js API Routes (Node.js)
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth (email/password + Google OAuth)
- **Real-time:** Supabase Realtime subscriptions
- **Styling:** Tailwind CSS
- **Validation:** Zod (client & server)
- **Deployment:** Vercel (frontend) + Supabase (database)

## Getting Started

### Prerequisites
- Node.js 18+ (or use `nvm`)
- Supabase account (free tier works)

### Installation

1. **Clone the repo**
   ```bash
   git clone <repo-url>
   cd PairSplit
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Fill in your Supabase credentials:
   # NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   # NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   # SUPABASE_SERVICE_ROLE_KEY=...
   # NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Run migrations in Supabase**
   - Go to Supabase SQL Editor
   - Run files in `supabase/migrations/` in order (001→007)

4. **Enable RLS**
   - Run the script in `supabase/migrations/007_rls_policies.sql`

5. **Start dev server**
   ```bash
   npm run dev
   # Opens http://localhost:3000
   ```

## API Endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/signin` | Login |
| POST | `/api/auth/signout` | Logout |
| GET | `/api/workspace` | Fetch user's workspace |
| POST | `/api/workspace` | Create household |
| POST | `/api/workspace/invite` | Generate invite link |
| POST | `/api/workspace/invite/accept` | Accept invite |
| POST | `/api/workspace/invite/decline` | Decline invite |
| GET | `/api/transactions` | List transactions (with filters) |
| POST | `/api/transactions` | Create transaction |
| PATCH | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |
| GET | `/api/budgets` | List budgets for month |
| PUT | `/api/budgets/:category` | Set/update budget limit |
| GET | `/api/dashboard` | Monthly summary (expenses, income, categories, budgets) |

## Database Schema

6 tables with RLS policies:
- **profiles** — User info (auto-created on signup)
- **workspaces** — Household metadata (INR currency, IST timezone)
- **workspace_members** — User-workspace junction (owner/partner role)
- **invites** — 72-hour invite codes with expiry
- **transactions** — Expenses & income with JSONB split details
- **budgets** — Monthly limits per category

## Development

### Project Structure
```
src/
  app/
    (app)/          # Protected routes (auth required)
    (auth)/         # Public routes (login, signup)
    api/            # API endpoints
  components/       # React components
  hooks/           # Custom hooks (useTransactions, useBudgets, etc)
  lib/
    supabase/      # Supabase clients (server & browser)
    validations/   # Zod schemas
    utils/         # Helpers (currency, date, split math)
  types/           # TypeScript interfaces
supabase/
  migrations/      # SQL migration files
```

### Styling

Dark theme with design system:
- **Colors:** #0d0d0f (bg), #ff6b35 (accent), #ef4444 (error), #10b981 (success)
- **Fonts:** Fraunces (headers), JetBrains Mono (labels), system sans (body)
- **CSS:** Tailwind + custom globals.css

## Testing

### Manual Testing Checklist
- [ ] Sign up & create account
- [ ] Create household workspace
- [ ] Add expense transaction (test all split modes)
- [ ] Set monthly budget
- [ ] Generate & accept partner invite
- [ ] View dashboard (real-time updates)
- [ ] Filter transactions by owner/type/category
- [ ] Delete transaction (only if owner)
- [ ] Sign out

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: PairSplit"
   git branch -M main
   git remote add origin <github-url>
   git push -u origin main
   ```

2. **Create Vercel project**
   - Go to vercel.com → Import repo
   - Select PairSplit
   - Click Deploy

3. **Configure production env vars**
   - Vercel → Project Settings → Environment Variables
   - Add production Supabase credentials:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `NEXT_PUBLIC_APP_URL=https://pairsplit.vercel.app`

4. **Update Supabase Auth URLs**
   - Supabase → Authentication → URL Configuration
   - Add `https://your-domain.vercel.app/auth/callback`

## Known Limitations (MVP)

- No recurring transactions
- No charts/analytics
- No CSV export
- No account deletion
- No custom categories
- Partner invite emails not sent (link shown in UI instead)

## Future Enhancements

- [ ] Email invite notifications (Resend)
- [ ] Analytics & charts (Recharts)
- [ ] Mobile app (React Native)
- [ ] Expense splitting with multiple people
- [ ] Monthly reports & export
- [ ] Payment reminders
- [ ] Dark/light mode toggle

## License

MIT

## Support

Questions? Open an issue on GitHub.

---

**Built with ❤️ for couples who track finances together**
