# Admin interface: plan (draft)

**Goal:** the heads of the business see and manage all data across all interfaces, manage users, roles and branch access, and get the CXO dashboard.
**Users:** Head / CXO (`admin.users`, `admin.data`, `dashboard.view`), branch heads (`dashboard.view` only, own branch). Subdomain: `admin.<domain>` (name OPEN).
**Brief refs:** §3 users/branches/access, §4, §11. Access model: backend `docs/rbac.md`.

## Screens

### 1. Users (`admin.users`): build first, safe to start
List: name, username, branch (or All), roles, active, last login. Create/edit: name, username, initial password, branch (Udupi / Mangalore / Shimoga / All), roles (multi-select). Actions: deactivate/reactivate, reset password. No self-deactivation.

### 2. Roles (`admin.users`): safe to start
List of roles with user counts. Edit: name + permission checkboxes **grouped by interface** (from `GET /api/admin/permissions`), each with its plain-English description from `docs/rbac.md`. Shows "This role can open: Operations, Enquiry" derived from the ticks.

### 3. Data browser (`admin.data`)
One generic screen per entity (leads, patients, rentals, sales, sleep studies, payments, commissions, refunds, documents, doctors, hospitals, visits, equipment, job cards, tasks): search, filters, sortable table, view/edit record, delete (with confirm), **Export to Excel**. Branch filter. Bank details stay masked here too.

### 4. Message templates (`admin.data`)
Edit the WhatsApp texts (follow-up, report sent, rental end, service due, payment receipt, refund update). Shows the available `{variables}` and a live preview.

### 5. Reminder rules (`admin.data`)
List of rules with an on/off toggle and the schedule in plain words ("Days 1, 2, 3 then every 15 days after rental start"). Editing the schedule details: Sarthak only, for now.

### 6. Audit log (`admin.data`)
Who did what, when: filters by user, entity, action, date. Includes bank-detail views.

### 7. CXO dashboard (`dashboard.view`)
Branch selector (All for heads; fixed for branch heads). Cards and simple charts, all from read-only aggregate endpoints (no heavy client-side joins):
- Leads by line, source and branch; conversion rate
- Active rentals; rentals ending in 7 days
- Payments recorded by mode and month
- Doctor commission due vs paid
- Refunds pending vs completed
- Service due and overdue
- Marketing visits and the doctor status funnel

Final metric list: POC input by 5 Dec.

## API calls (planned)
`/api/admin/users…`, `/api/admin/roles…`, `/api/admin/permissions`, `/api/admin/message-templates`, `/api/admin/reminder-rules`, `/api/admin/audit-log`, `/api/admin/export/:entity.xlsx`, `/api/dashboard/*` (aggregates), plus the module list endpoints for the data browser. See backend `PLAN.md`.

## Business input needed (from POC, by 5 Dec)
- Q3: roles and who gets what
- Dashboard metrics that matter most
- Who may delete data (proposal: only Head / CXO)

## Status
- [x] Skeleton: login, layout, typed API client, access check
- [x] Draft plan
- [ ] Users + roles (backend step 2)
- [ ] Data browser + export
- [ ] Templates, rules, audit log
- [ ] Dashboard

## Changelog
| Date | Change | By |
|---|---|---|
| 28 Nov 2026 | Repo created with skeleton and draft plan | Sarthak + Claude Code |
