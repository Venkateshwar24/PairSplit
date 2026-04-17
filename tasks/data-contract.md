# PairSplit — API Data Contract

All API routes are under `/api/`. All requests/responses use `application/json`.  
All authenticated routes require an active Supabase session cookie (set automatically by the browser after sign-in).  
Error shape is always: `{ "error": "string message" }`

---

## Types Reference

```typescript
type UserRole       = "owner" | "partner"
type InviteStatus   = "pending" | "accepted" | "declined"
type TransactionType = "income" | "expense"
type SplitType      = "personal" | "equal" | "percentage" | "amount"
type Category       = "Food" | "Transport" | "Utilities" | "Rent" | "Entertainment" | "Health" | "Shopping" | "Other"
type PaymentMode    = "Cash" | "UPI" | "Credit Card" | "Debit Card" | "Net Banking" | "Other"
```

### SplitDetails (JSONB)

```typescript
// Personal — belongs only to the owner
{ type: "personal" }

// Equal — 50/50 split
{ type: "equal" }

// By percentage
{ type: "percentage", owner_share: 60, partner_share: 40 }   // must sum to 100

// By exact amount
{ type: "amount", owner_share: 1200.00, partner_share: 800.00 } // must sum to transaction.amount
```

`owner_share` always refers to the user whose `id` matches `transactions.owner_id`.

---

## Auth

### POST /api/auth/signup

**Request**
```json
{
  "email": "riya@example.com",
  "password": "mypassword123",
  "display_name": "Riya"
}
```

**Responses**

| Status | Body |
|--------|------|
| 201 | `{ "user": { "id": "uuid", "email": "riya@example.com" } }` |
| 400 | `{ "error": "Password must be at least 8 characters" }` |
| 409 | `{ "error": "Email already registered" }` |

---

### POST /api/auth/signin

**Request**
```json
{
  "email": "riya@example.com",
  "password": "mypassword123"
}
```

**Responses**

| Status | Body |
|--------|------|
| 200 | `{ "user": { "id": "uuid", "email": "riya@example.com" } }` |
| 401 | `{ "error": "Invalid email or password" }` |

---

### GET /auth/callback

Google OAuth redirect handler. No request body. Redirects to `/dashboard` on success, `/login?error=auth_callback_failed` on failure.

---

## Workspace

### GET /api/workspace

Returns the current user's workspace and partner info.

**Response 200**
```json
{
  "workspace": {
    "id": "uuid",
    "household_name": "Riya & Arjun's Home",
    "currency": "INR",
    "timezone": "Asia/Kolkata",
    "owner_id": "uuid",
    "created_at": "2026-04-05T10:00:00Z"
  },
  "partner": {
    "id": "uuid",
    "display_name": "Arjun",
    "avatar_url": null
  } | null,
  "role": "owner" | "partner"
}
```

| Status | Meaning |
|--------|---------|
| 200 | Workspace found |
| 401 | Not authenticated |
| 404 | User has no workspace |

---

### POST /api/workspace

Creates a new workspace. Sets the caller as owner.

**Request**
```json
{
  "household_name": "Riya & Arjun's Home",
  "currency": "INR",
  "timezone": "Asia/Kolkata"
}
```

**Response 201**
```json
{
  "workspace": {
    "id": "uuid",
    "household_name": "Riya & Arjun's Home",
    "currency": "INR",
    "timezone": "Asia/Kolkata",
    "owner_id": "uuid",
    "created_at": "2026-04-05T10:00:00Z"
  }
}
```

| Status | Meaning |
|--------|---------|
| 201 | Created |
| 409 | User already has a workspace |

---

### POST /api/workspace/invite

Generates an invite link. Owner only.

**Request**
```json
{
  "invited_email": "arjun@example.com"
}
```

**Response 201**
```json
{
  "invite": {
    "id": "uuid",
    "workspace_id": "uuid",
    "invited_email": "arjun@example.com",
    "code": "a1b2c3d4",
    "status": "pending",
    "expires_at": "2026-04-08T10:00:00Z",
    "created_at": "2026-04-05T10:00:00Z"
  },
  "invite_url": "https://pairsplit.app/invite/a1b2c3d4"
}
```

| Status | Meaning |
|--------|---------|
| 201 | Invite created |
| 403 | Caller is not the owner |
| 409 | Workspace already has a partner |

---

### POST /api/workspace/invite/accept

Accepts an invite by code. Caller joins workspace as partner.

**Request**
```json
{ "code": "a1b2c3d4" }
```

**Response 200**
```json
{
  "workspace": {
    "id": "uuid",
    "household_name": "Riya & Arjun's Home",
    "currency": "INR",
    "timezone": "Asia/Kolkata"
  }
}
```

| Status | Meaning |
|--------|---------|
| 200 | Joined workspace |
| 404 | Invalid code |
| 409 | Already accepted / caller already has workspace |
| 410 | Expired or declined |

---

### POST /api/workspace/invite/decline

**Request**
```json
{ "code": "a1b2c3d4" }
```

**Response 200**
```json
{ "message": "Invite declined" }
```

---

## Transactions

### GET /api/transactions

Returns transactions for the current user's workspace.

**Query params** (all optional)

| Param | Values | Default |
|-------|--------|---------|
| `owner` | `me` \| `partner` \| `all` | `all` |
| `type` | `income` \| `expense` \| `all` | `all` |
| `category` | Any valid Category | — |
| `month` | `YYYY-MM` | current month |
| `date_from` | `YYYY-MM-DD` | first day of month |
| `date_to` | `YYYY-MM-DD` | last day of month |

**Response 200**
```json
{
  "transactions": [
    {
      "id": "uuid",
      "workspace_id": "uuid",
      "owner_id": "uuid",
      "title": "Swiggy order",
      "amount": 450.00,
      "type": "expense",
      "category": "Food",
      "payment_mode": "UPI",
      "date": "2026-04-05",
      "split_type": "equal",
      "split_details": { "type": "equal" },
      "notes": null,
      "created_at": "2026-04-05T12:30:00Z"
    }
  ]
}
```

Sorted: `date DESC`, then `created_at DESC`.

---

### POST /api/transactions

Creates a transaction. `owner_id` is always set server-side to the calling user's ID.

**Request**
```json
{
  "title": "Swiggy order",
  "amount": 450.00,
  "type": "expense",
  "category": "Food",
  "payment_mode": "UPI",
  "date": "2026-04-05",
  "split_type": "equal",
  "split_details": { "type": "equal" },
  "notes": "Biryani night"
}
```

**Validation rules**
- `date`: `YYYY-MM-DD` format — required, defaults to today on the client
- `amount`: positive number
- `split_type` and `split_details.type` must match
- If `split_type = "percentage"`: `owner_share + partner_share` must = 100
- If `split_type = "amount"`: `owner_share + partner_share` must = `amount`

**Response 201**
```json
{ "transaction": { ...full transaction object... } }
```

---

### PATCH /api/transactions/:id

Updates a transaction. All fields are optional. Only the transaction owner can update.

**Request** (any subset of POST fields)
```json
{
  "title": "Swiggy order (updated)",
  "amount": 500.00
}
```

**Response 200**
```json
{ "transaction": { ...updated transaction object... } }
```

| Status | Meaning |
|--------|---------|
| 200 | Updated |
| 403 | Not the owner |
| 404 | Not found |

---

### DELETE /api/transactions/:id

Deletes a transaction. Only the transaction owner can delete.

**Response 204** — no body

| Status | Meaning |
|--------|---------|
| 204 | Deleted |
| 403 | Not the owner |
| 404 | Not found |

---

## Budgets

### GET /api/budgets

Returns all 8 categories with budget limits and current month spend.

**Query params**

| Param | Default |
|-------|---------|
| `month` | current month (`YYYY-MM`) |

**Response 200**
```json
{
  "budgets": [
    {
      "category": "Food",
      "monthly_limit": 5000.00,
      "budget_id": "uuid",
      "month": "2026-04",
      "amount_spent": 2350.00
    },
    {
      "category": "Transport",
      "monthly_limit": null,
      "budget_id": null,
      "month": "2026-04",
      "amount_spent": 800.00
    }
  ]
}
```

Always returns all 8 categories. `monthly_limit: null` means no budget set yet.

---

### PUT /api/budgets/:category

Sets or updates the monthly budget for a category (upsert). Either partner can call this.

`:category` must be one of the 8 valid categories (case-sensitive).

**Request**
```json
{ "monthly_limit": 5000.00 }
```

**Response 200**
```json
{
  "budget": {
    "id": "uuid",
    "workspace_id": "uuid",
    "category": "Food",
    "monthly_limit": 5000.00,
    "month": "2026-04",
    "created_at": "2026-04-05T10:00:00Z"
  }
}
```

---

## Dashboard

### GET /api/dashboard

Returns aggregated summary for the requested month (defaults to current month).

**Query params**

| Param | Description |
|-------|-------------|
| `workspace_id` | Optional — inferred from session if not provided |
| `month` | `YYYY-MM` — which month to summarise. Defaults to current month. |

**Response 200**
```json
{
  "total_expenses": 12500.00,
  "total_income": 50000.00,
  "net_balance": 37500.00,
  "top_categories": [
    { "category": "Rent", "amount": 15000.00 },
    { "category": "Food", "amount": 4200.00 },
    { "category": "Transport", "amount": 1800.00 }
  ],
  "recent_transactions": [
    {
      "id": "uuid",
      "title": "Swiggy order",
      "amount": 450.00,
      "type": "expense",
      "category": "Food",
      "date": "2026-04-05",
      "owner_id": "uuid",
      "split_type": "equal",
      "split_details": { "type": "equal" },
      "payment_mode": "UPI",
      "notes": null,
      "workspace_id": "uuid",
      "created_at": "2026-04-05T12:30:00Z"
    }
  ],
  "budget_progress": [
    {
      "category": "Food",
      "monthly_limit": 5000.00,
      "amount_spent": 4200.00
    }
  ]
}
```

Notes:
- `top_categories` — max 3, expenses only, sorted by amount desc
- `recent_transactions` — max 5, both income and expense
- `budget_progress` — only categories that have a budget set (not all 8)

---

## Public Pages (no auth required)

### GET /invite/:code

Server-rendered page. Renders invite acceptance UI. No API call needed — handled server-side.

---

## Realtime (Supabase)

The client subscribes to the `transactions` table using Supabase Realtime for live dashboard updates.

**Channel:** `dashboard-{workspaceId}`  
**Table:** `transactions`  
**Events:** `INSERT`, `UPDATE`, `DELETE`  
**Filter:** `workspace_id=eq.{workspaceId}`

When an event fires, the client refetches `/api/dashboard` and `/api/transactions`.

---

## Pages & Routes Summary

| Route | Auth | Description |
|-------|------|-------------|
| `/` | No | Redirect → `/dashboard` or `/login` |
| `/login` | No | Sign in page |
| `/signup` | No | Create account page |
| `/onboarding` | Yes | Create workspace |
| `/dashboard` | Yes | Monthly summary |
| `/transactions` | Yes | Transaction list + add/edit |
| `/budgets` | Yes | Category budgets |
| `/settings` | Yes | Workspace info + invite partner |
| `/invite/[code]` | No | Accept partner invite |
| `/auth/callback` | No | Google OAuth redirect |
