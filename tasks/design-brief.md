# PairSplit — Design Brief for Designers

**Product:** PairSplit — a couples budgeting web app  
**Target:** Web (desktop + mobile responsive)  
**Currency:** INR (₹), Indian number system (e.g. ₹1,23,456)  
**Users:** Two people (owner + partner) sharing one household workspace

---

## Screen List & Sequence

Screens are grouped by user journey. Design them in this order.

---

## FLOW 1 — Auth (2 screens)

### Screen 1: Sign In
**Route:** `/login`  
**Who sees it:** Anyone not logged in

**Elements:**
- App logo / name: "PairSplit"
- Email input
- Password input
- "Sign in" button (primary)
- "Continue with Google" button (secondary)
- Link: "No account? Sign up"
- Error state: inline error message below the form (e.g. "Invalid email or password")

---

### Screen 2: Sign Up
**Route:** `/signup`  
**Who sees it:** New users creating an account

**Elements:**
- App logo / name: "PairSplit"
- "Your name" input (e.g. Riya)
- Email input
- Password input (with hint: min 8 characters)
- "Create account" button (primary)
- Link: "Already have an account? Sign in"
- Error state: inline error message

---

## FLOW 2 — Onboarding (3 screens)

### Screen 3: Create Workspace
**Route:** `/onboarding`  
**Who sees it:** Logged-in user who has not yet created or joined a workspace

**Elements:**
- Heading: "Set up your household"
- Subtext: "Create a shared workspace for you and your partner."
- "Household name" input (e.g. "Riya & Arjun's Home")
- Note: Currency (INR ₹) and Timezone (IST) are set automatically — show as read-only info
- "Create workspace" button (primary)

---

### Screen 4: Accept Invite (Public)
**Route:** `/invite/[code]`  
**Who sees it:** Partner clicking the invite link — may or may not be logged in

**Variant A — Not logged in:**
- "You're invited!" heading
- Household name: "Join **Riya & Arjun's Home** on PairSplit"
- "Create account & join" button (primary)
- "Sign in & join" button (secondary)

**Variant B — Logged in:**
- "You're invited!" heading
- Household name: "Join **Riya & Arjun's Home** on PairSplit"
- "Accept & join" button (primary)
- "Decline" button (secondary/ghost)

**Variant C — Expired invite:**
- Error state: "Invite Expired"
- Message: "This invite has expired. Ask the workspace owner to send a new one."

**Variant D — Already accepted:**
- Info state: "This invite has already been used."

---

## FLOW 3 — Main App (5 screens + 1 modal)

All app screens share the same **navigation shell**:
- **Desktop:** Fixed left sidebar with nav links (Dashboard, Transactions, Budgets, Settings) + PairSplit logo at top
- **Mobile:** Fixed bottom navigation bar with icons + labels for the same 4 links
- Active nav item is visually highlighted

---

### Screen 5: Dashboard
**Route:** `/dashboard`  
**Who sees it:** Both partners, every time they open the app

**Elements:**

**Month selector (top of page):**
- Displayed prominently below the page heading
- Shows the current month + year (e.g. "April 2026")
- Left arrow (←) to go to previous month, right arrow (→) to go to next month
- Right arrow is disabled when viewing the current month (can't navigate into the future)
- All sections on the dashboard (cards, categories, recent transactions, budgets) update when the month changes

**Summary cards (top row — 3 cards):**
- Total Expenses — amount in red (e.g. ₹12,500)
- Total Income — amount in green (e.g. ₹50,000)
- Net Balance — amount (income minus expenses) in blue/neutral (e.g. ₹37,500)
- Each card's label includes the selected month (e.g. "Expenses · April 2026")

**Top spending categories (section):**
- Heading: "Top Categories"
- Up to 3 rows, each showing: category emoji + name, and amount spent
- Example: 🏠 Rent — ₹15,000

**Recent transactions (section):**
- Heading: "Recent"
- Up to 5 transactions, each showing: category emoji, title, owner indicator (You / Partner), amount, date
- Date is shown per row (e.g. "5 Apr")
- "View all" link → Transactions page

**Budget progress (section):**
- Heading: "Budget Progress"
- Only shows categories where a budget has been set
- Each row: category name, progress bar, "₹4,200 of ₹5,000"
- Progress bar turns red/warning color when >90% spent
- If no budgets set: prompt "Set your first budget →"

**Live badge:**
- Small green dot or "Live" label near the page heading indicating real-time updates are active

---

### Screen 6: Transactions
**Route:** `/transactions`  
**Who sees it:** Both partners

**Elements:**

**Month selector (top of page — primary filter):**
- Displayed at the very top, below the page heading — most prominent control
- Shows the current month + year (e.g. "April 2026")
- Left (←) and right (→) arrows to navigate months
- Right arrow disabled on the current month
- Changing the month reloads the transaction list for that period

**Filter bar (below month selector — secondary filters):**
- "All members / Mine / Partner" dropdown
- "All types / Expenses / Income" dropdown
- "All categories / [Category]" dropdown
- All filters apply immediately and work together with the month selector

**Date grouping in the list:**
- Transactions are grouped by date within the selected month
- Each group has a date header (e.g. "5 Apr", "4 Apr", "3 Apr") above its transactions
- Groups are sorted newest first

**Transaction list:**
- Each row/card shows:
  - Category emoji (icon)
  - Title
  - "Partner" badge if the transaction was added by the partner (not shown for own)
  - Category · Payment mode · Split type (subtle secondary text)
  - Amount: red with minus for expense (e.g. -₹450.00), green with plus for income
  - Date shown in the group header (not repeated on each card)
- Clicking own transaction opens the Edit Transaction modal
- Clicking partner's transaction opens a read-only detail view
- On hover (desktop): Delete button appears for own transactions

**Empty state (no transactions):**
- "No transactions found."
- "Add your first transaction" link/button

**Add button:**
- Prominent "+ Add" button (top right or floating bottom right on mobile)
- Opens the Add/Edit Transaction modal

---

### Screen 7 (Modal): Add / Edit Transaction
**Triggered from:** Transactions page (Add button or clicking own transaction)  
**Type:** Modal or bottom sheet drawer

**Form fields:**

| Field | Type | Notes |
|-------|------|-------|
| Date | Date picker | **First field — defaults to today (DD MMM YYYY).** Tapping opens a calendar or native date picker. Most important field — placed at the top. |
| Title | Text input | e.g. "Swiggy order" |
| Amount (₹) | Number input | Positive only |
| Type | Toggle (Expense / Income) | Default: Expense |
| Category | Dropdown | 8 options + emoji |
| Payment mode | Dropdown | 6 options |
| Notes | Textarea (optional) | — |
| Split | See below | — |

**Split selector (sub-section in the form):**

4 options shown as selectable chips/tabs:

- **Personal** — no extra fields. Label: "Personal"
- **Shared Equal** — shows calculated preview: "Each pays ₹225.00". Label: "Shared Equal (50/50)"
- **Shared by %** — shows two number inputs: "Your %" and "Partner %". Live validation: must sum to 100. Label: "Shared by Percentage"
- **Shared by Amount** — shows two number inputs: "Your amount (₹)" and "Partner amount (₹)". Auto-fills the second field as `total - first`. Must sum to transaction amount. Label: "Shared by Amount"

**Actions:**
- "Cancel" button
- "Add transaction" / "Save changes" button (primary)
- Error message inline if validation fails

**Read-only detail view** (for partner's transactions):
- Same layout but all fields are non-editable
- No save/cancel — just a close button
- Shows split breakdown (e.g. "Riya: ₹270 / Arjun: ₹180")

---

### Screen 8: Budgets
**Route:** `/budgets`  
**Who sees it:** Both partners. Either can edit budgets.

**Elements:**

**Month selector (top of page):**
- Same pattern as Dashboard and Transactions
- Shows the current month + year (e.g. "April 2026") with ← → arrows
- Changing the month shows historical budget limits and spend for that month
- Right arrow disabled on the current month

**Page heading:** "Budgets"

**Budget table/list:**
One row per category (always all 8):

| Column | Description |
|--------|-------------|
| Category | Emoji + name (e.g. 🍽️ Food) |
| Spent | Amount spent this month (e.g. ₹2,350) |
| Budget | Editable amount (e.g. ₹5,000) — click to edit inline |
| Remaining | Budget minus spent (e.g. ₹2,650 remaining) |
| Progress bar | Visual fill, red when >90% |

**States per row:**
- Budget set: shows progress bar + remaining amount
- No budget set: shows "—" for budget column + "Set budget" link
- Over budget: remaining shows negative in red (e.g. -₹350), progress bar fully red

**Inline edit:**
- Clicking the budget amount makes it an editable input + save button
- Save immediately calls the API

---

### Screen 9: Settings
**Route:** `/settings`  
**Who sees it:** Both partners

**Elements:**

**Household section:**
- "Household" heading
- Household name (read-only display for now)
- Currency: INR
- Timezone: Asia/Kolkata (IST)

**Partner section:**
- "Partner" heading

**If no partner joined yet (owner view):**
- "Invite your partner" subtext
- Email input field
- "Generate invite link" button
- After generating: displays the invite link in a code/monospace box + "Copy" button
- Note: "Link expires in 72 hours"

**If no partner joined yet (partner view):**
- "Only the workspace owner can send invites."

**If partner has joined:**
- Partner's display name shown
- "Partner connected" status

**Sign out:**
- "Sign out" button (bottom of page or in a profile section)

---

## States to Design for Each Screen

For each screen above, provide designs for:

1. **Default / loaded state** — normal view with real data
2. **Loading state** — skeleton loaders (grey animated placeholder blocks) in place of content
3. **Empty state** — when there's no data yet (e.g. no transactions, no budgets set)
4. **Error state** — when something fails (inline error message near the relevant section)

---

## Component Inventory

These components appear across multiple screens — design them once:

| Component | Used on |
|-----------|---------|
| Navigation Sidebar (desktop) | All app screens |
| Bottom Navigation Bar (mobile) | All app screens |
| **Month selector (← April 2026 →)** | **Dashboard, Transactions, Budgets** |
| Transaction card/row | Transactions, Dashboard (recent) |
| Date group header (e.g. "5 Apr") | Transactions list |
| Budget row with progress bar | Budgets, Dashboard (budget progress) |
| Category emoji badge | Transaction card, budget row |
| Split type chip/badge | Transaction card |
| Summary card (stat card) | Dashboard |
| Modal shell (title + content + actions) | Add/Edit transaction |
| Date picker field | Add/Edit transaction form (first field) |
| Inline text input (editable field) | Budget amount edit |
| Form fields (text, number, select, toggle) | Add/Edit transaction form |
| Error message (inline) | All forms |
| Skeleton loader block | All loading states |
| Empty state block | Transactions, Budgets, Dashboard sections |

---

## Mobile Considerations

- All screens must work on mobile (375px–430px width)
- The Add Transaction modal becomes a **bottom sheet drawer** on mobile
- The sidebar is hidden on mobile; the bottom nav bar takes over
- Budget table collapses to a card layout on mobile (no horizontal table)
- Filter bar on Transactions wraps to two rows on small screens

---

## Screens Not Needed for v1

These are explicitly out of scope — do not design:
- Charts or analytics
- Notifications
- CSV export
- Account deletion
- Custom category creation
- Recurring transactions

---

## Summary Table

| # | Screen | Route | Auth |
|---|--------|-------|------|
| 1 | Sign In | `/login` | Public |
| 2 | Sign Up | `/signup` | Public |
| 3 | Create Workspace | `/onboarding` | Required |
| 4 | Accept Invite (4 variants) | `/invite/[code]` | Public |
| 5 | Dashboard | `/dashboard` | Required |
| 6 | Transactions | `/transactions` | Required |
| 7 | Add/Edit Transaction (modal) | — | Required |
| 8 | Budgets | `/budgets` | Required |
| 9 | Settings | `/settings` | Required |

**Total: 9 screens (Screen 4 has 4 variants, Screen 7 has 2 variants = ~15 frames)**
