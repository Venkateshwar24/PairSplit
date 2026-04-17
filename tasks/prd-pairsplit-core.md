# PRD: PairSplit — Core v1

## Introduction

PairSplit is a couples budgeting app that helps two people manage a mix of shared household expenses and individual spending in one shared workspace. Most tools are either single-user budget apps or pure expense splitters — PairSplit combines both with partner visibility and flexible splitting.

**v1 scope:** Authentication, couple workspace setup, manual transaction logging with flexible splitting, partner transaction visibility, and basic per-category budgets.

**Tech Stack:**
- Frontend: React, Next.js (App Router), Tailwind CSS
- Backend: Next.js API Routes (Node.js)
- Database: Supabase (PostgreSQL + Auth + Realtime)
- Deployment: Vercel

---

## Goals

- Allow couples to create a shared workspace and invite each other
- Enable either partner to log transactions with full metadata
- Support flexible expense ownership: personal, shared (equal), shared by percentage, or shared by exact amounts
- Let both partners view all transactions in the shared workspace
- Allow setting a monthly budget per spending category
- Keep the product free during the initial launch (free trial / no paywall)

---

## User Stories

### US-001: Sign up and sign in
**Description:** As a new user, I want to create an account so I can access PairSplit.

**Acceptance Criteria:**
- [ ] User can sign up with email + password
- [ ] User can sign in with Google OAuth
- [ ] Supabase Auth handles session management and JWT
- [ ] Unauthenticated users are redirected to `/login`
- [ ] Authenticated users are redirected to `/dashboard`
- [ ] Typecheck/lint passes

---

### US-002: Create a couple workspace
**Description:** As a signed-in user, I want to create a couple workspace so my partner and I have a shared space.

**Acceptance Criteria:**
- [ ] User can set a household display name (e.g., "Riya & Arjun's Home")
- [ ] User can set currency (default: INR ₹) and timezone (default: Asia/Kolkata)
- [ ] Workspace is created and user is assigned the role of "owner"
- [ ] User is redirected to the workspace dashboard after creation
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-003: Invite a partner
**Description:** As a workspace owner, I want to invite my partner so we can manage finances together.

**Acceptance Criteria:**
- [ ] Owner can invite partner via email (sends Supabase invite email)
- [ ] Owner can generate a shareable invite code/link as an alternative
- [ ] Invite is stored in the database with a pending status and expiry (72 hours)
- [ ] Only one partner slot exists per workspace
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-004: Accept or decline a partner invite
**Description:** As an invited user, I want to accept or decline a couple workspace invite.

**Acceptance Criteria:**
- [ ] Invited user sees a screen to accept or decline on clicking the invite link
- [ ] Accepting joins the user to the workspace with the role "partner"
- [ ] Declining marks the invite as declined; owner can re-invite
- [ ] Expired invites show an error with option to request a new one
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-005: Add a manual transaction
**Description:** As a user, I want to manually log a transaction so it's tracked in our shared workspace.

**Acceptance Criteria:**
- [ ] Transaction form includes: title, amount, type (income/expense), category, payment mode, date, owner (self or partner), notes (optional)
- [ ] Categories: Food, Transport, Utilities, Rent, Entertainment, Health, Shopping, Other
- [ ] Payment modes: Cash, UPI, Credit Card, Debit Card, Net Banking, Other
- [ ] Owner field defaults to the logged-in user
- [ ] Date field defaults to today
- [ ] Amount must be a positive number; all required fields validated before submission
- [ ] Transaction saved to the database and appears immediately in the transaction list
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-006: Set transaction as personal or shared
**Description:** As a user, I want to mark a transaction as personal or shared so it's correctly attributed.

**Acceptance Criteria:**
- [ ] Transaction form includes a "Split" field with options: Personal, Shared Equal (50/50), Shared by Percentage, Shared by Amount
- [ ] "Personal" — transaction belongs only to the owner, no split
- [ ] "Shared Equal" — amount split 50/50 between partners
- [ ] "Shared by Percentage" — user enters a percentage (e.g., 60%) and the remainder goes to the other partner; must total 100%
- [ ] "Shared by Amount" — user enters an exact amount for each partner; must total the transaction amount
- [ ] Split breakdown is displayed on the transaction detail view
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-007: View all transactions
**Description:** As a user, I want to see all transactions in our workspace so I know what has been spent.

**Acceptance Criteria:**
- [ ] Transaction list shows: title, amount, category, date, owner, split type, and payment mode
- [ ] Transactions are sorted by date descending (newest first) by default
- [ ] List can be filtered by: owner (me / partner / all), type (income / expense / all), category, and date range (this month by default)
- [ ] Each transaction is clickable to view full details
- [ ] Both partners see the same transaction list (shared visibility)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-008: Edit and delete a transaction
**Description:** As the transaction owner, I want to edit or delete a transaction I added.

**Acceptance Criteria:**
- [ ] Owner of a transaction can edit any field
- [ ] Partner cannot edit transactions they did not add (read-only for their view)
- [ ] Deleting a transaction shows a confirmation dialog before removal
- [ ] Deleted transactions are removed from the list immediately
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-009: Set a monthly budget per category
**Description:** As a user, I want to set a spending budget per category so we know our limits.

**Acceptance Criteria:**
- [ ] Budget settings page allows setting a monthly limit (in INR) for each spending category
- [ ] Budgets are shared — either partner can view and update them
- [ ] Budget page shows: category name, budget amount, amount spent this month, and remaining amount
- [ ] If no budget is set for a category, it shows "No budget set" with an "Add" button
- [ ] Budgets reset at the start of each calendar month
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

### US-010: Dashboard overview
**Description:** As a user, I want a dashboard summary so I can quickly see where we stand financially this month.

**Acceptance Criteria:**
- [ ] Dashboard shows: total expenses this month, total income this month, and net balance
- [ ] Shows a breakdown of top 3 spending categories this month
- [ ] Shows recent 5 transactions with owner and amount
- [ ] Shows budget progress bars for categories that have a budget set
- [ ] Data updates in real-time when partner adds a transaction (Supabase Realtime)
- [ ] Typecheck/lint passes
- [ ] Verify in browser using dev-browser skill

---

## Functional Requirements

- FR-1: Auth is handled by Supabase Auth; support email/password and Google OAuth
- FR-2: Each workspace has exactly two members: an owner and a partner
- FR-3: Partner invite expires after 72 hours if not accepted
- FR-4: Transactions belong to a workspace and are visible to both members
- FR-5: Each transaction must have: title, amount, type, category, payment mode, date, owner, split type
- FR-6: Split types supported: Personal, Shared Equal (50/50), Shared by Percentage, Shared by Amount
- FR-7: Split validations: percentage splits must total 100%; amount splits must total the transaction amount
- FR-8: Only the transaction creator can edit or delete their transaction
- FR-9: Monthly budgets are per category, shared between both partners, and reset each calendar month
- FR-10: The dashboard displays this month's financial summary and real-time transaction feed via Supabase Realtime
- FR-11: Default currency is INR (₹); default timezone is Asia/Kolkata (IST)
- FR-12: All API routes are protected — unauthenticated requests return 401

---

## Non-Goals (Out of Scope for v1)

- No push/email notifications (e.g., "partner added a transaction")
- No reactions, comments, or acknowledgements on transactions
- No recurring/scheduled transactions or bill reminders
- No budget overspend alerts or notifications
- No charts, graphs, or detailed analytics
- No export to CSV/PDF
- No multi-currency support
- No more than 2 users per workspace (no family/group plans)
- No mobile app (web only via Next.js)
- No payment integrations or bank account linking

---

## Design Considerations

- Designs will be provided separately; build with Tailwind utility classes for easy restyling
- Use a clean, card-based layout — each transaction as a card or list row
- Default to a light theme; dark mode can be added post-v1
- Use INR (₹) currency formatting throughout (e.g., ₹1,23,456.00 — Indian number system)
- Keep forms minimal: avoid multi-step flows; single-page modals or drawers preferred

---

## Technical Considerations

### Database: Supabase (PostgreSQL)

**Proposed schema (tables):**

```
profiles          — extends Supabase auth.users (display name, avatar)
workspaces        — household name, currency, timezone, owner_id
workspace_members — workspace_id, user_id, role (owner | partner)
invites           — workspace_id, invited_email, code, status, expires_at
transactions      — workspace_id, owner_id, title, amount, type, category,
                    payment_mode, date, split_type, split_details (jsonb), notes
budgets           — workspace_id, category, monthly_limit, month (YYYY-MM)
```

- Use Row Level Security (RLS) on all tables — users can only access data within their workspace
- `split_details` stored as JSONB: `{ "type": "percentage", "owner_share": 60, "partner_share": 40 }`
- Supabase Realtime enabled on the `transactions` table for live dashboard updates

### API Design (Next.js API Routes)

```
POST   /api/auth/signup
POST   /api/auth/signin
GET    /api/workspace            — get current user's workspace
POST   /api/workspace            — create workspace
POST   /api/workspace/invite     — send invite
POST   /api/workspace/invite/accept
GET    /api/transactions          — list (with filters)
POST   /api/transactions          — create
PATCH  /api/transactions/:id      — update
DELETE /api/transactions/:id      — delete
GET    /api/budgets               — list budgets for current month
PUT    /api/budgets/:category     — set/update budget for a category
GET    /api/dashboard             — summary stats for current month
```

- All routes validate the session via Supabase server-side client
- Input validation using Zod on all POST/PATCH bodies

---

## Success Metrics

- A couple can complete full setup (sign up → create workspace → invite partner → partner accepts) in under 3 minutes
- A transaction can be added in under 30 seconds
- Both partners see a new transaction within 2 seconds of it being added (Realtime)
- Zero data leakage: users in different workspaces cannot access each other's data (enforced by RLS)

---

## Open Questions

- Should the invite flow support mobile number (SMS OTP) in addition to email, as mentioned in the spec? Deferred for now — email + share code covers v1.
- Should transaction categories be fixed (predefined list) or user-customizable? v1 uses a fixed list; custom categories deferred to v2.
- Should budgets be set at the individual level (per partner) or shared household level only? v1 is household-level only.
- What happens to the workspace if the owner deletes their account? Needs an account deletion policy before launch.
