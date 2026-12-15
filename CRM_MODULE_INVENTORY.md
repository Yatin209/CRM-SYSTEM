# NexaCRM CRM Module Inventory

**Review basis:** Static inspection of current source; no runtime/browser testing in this phase.  
**Route inventory:** 10 authenticated CRM views, 3 authentication views, and a not-found view. A legacy AnalyticsPage component is present but is not routed.

## User-facing modules and workflows

### 1. Dashboard — /dashboard

- **Purpose:** At-a-glance CRM workload, sales pipeline, customer value, and activity.
- **Content:** Customer/lead/follow-up/revenue stat cards; revenue trend, lead funnel, campaign status charts; upcoming tasks; pipeline stage summary; team cards; activity feed.
- **Actions:** Add Lead, Add Customer, Create Task, New Campaign; these open the same shared forms as the module pages.
- **Search/filter:** None on the dashboard.
- **CRUD/API:** Creates records through shared context actions; data and dashboard metrics are fetched from API.
- **Expected behavior:** A successful action should persist through the relevant API and refresh visible metrics. The quick-action row is rendered for every role. Backend rejects some actions for Sales and Customer Support, so these affordances can lead to 403 responses.
- **Static data caveat:** Dashboard fallback activity, chart data, and record lists may use seeded/browser demo data if API fetches fail.

### 2. Leads — /leads

- **Purpose:** Manage prospective customers and sales lifecycle.
- **Page actions:** Add Lead, Edit, Delete with confirmation, Export CSV.
- **Search/filter:** Debounced local search over name, company, email, and owner; local status filter over all eight lead statuses. Filtering applies to the loaded list (client requests limit 100); no page controls.
- **Form fields:** Name, company, email, mobile, source, value, status, category, priority, industry, owner, next follow-up date, expected close date, address, notes.
- **CRUD/API:** Create and update call leads API; delete calls DELETE /api/leads/:id. Lead form validates in Zod; backend validates core required values, status, and nonnegative value.
- **Expected behavior:** Create/update changes the row and dashboard; stage edits also trigger conversion/reversion behavior where applicable.
- **Role caveat:** Delete is displayed for every role that can access this view, including Sales Executive; API permits deletion only to Administrator and Manager. Lead GET/write access is not scoped to the current owner in server service queries.
- **Integration caveat:** Sales users cannot list users through GET /api/users, so CrmDataContext retains demo users with non-ObjectId IDs. The form sends one of those IDs as ownerId although Lead.ownerId is a Mongoose ObjectId reference; in Mongo mode, lead creation may fail casting. Its first fallback owner is the demo Administrator rather than the current Sales user.
- **Data caveat:** Empty/failed fetches can display seeded leads. CSV export uses loaded context leads rather than the filtered table.

### 3. Pipeline — /pipeline

- **Purpose:** Visual lead-stage board; each column maps to a Lead.status.
- **Actions:** Drag a lead card between stages to update status.
- **Search/filter:** Local search over lead name/company; expandable filter panel for stage, owner (All/Assigned/Me/Unassigned), source, min/max value, created date, last activity date, priority, industry; clear-filters action.
- **CRUD/API:** No create/edit/delete form on this page. Drag/drop sends PUT /api/leads/:id/stage with stage.
- **Expected behavior:** Moving into Converted creates or links a customer; moving out of Converted deletes the Customer found by sourceLeadId.
- **Risk/test focus:** Verify rollback behavior when a matching customer was manually created or shared by multiple leads, and verify UI state after request errors. Only the client-side filtering/drag event is evidenced statically.

### 4. Customers — /customers

- **Purpose:** Manage accounts and customer retention attributes.
- **Page actions:** Add Customer, Edit, Export CSV; Delete with confirmation is shown only to Administrator.
- **Search/filter:** Debounced local search over name, company, email, owner; category filter: All, Strategic, Enterprise, Mid Market, SMB. No pagination controls.
- **Form fields:** Name, company, email, phone, address, category, industry, status, owner, value, notes.
- **CRUD/API:** Create, update, and delete through context and customer API. Customer creation may send a welcome email when SMTP is configured.
- **Expected behavior:** Create/update/remove updates list and dashboard; duplicate email should return a conflict from the service.
- **Role caveat:** Add Customer is shown to Customer Support, but POST /api/customers allows only Administrator, Manager, and Sales Executive. The API permits Manager customer deletion, while the UI hides Delete from Managers and shows it only to Administrator. Customer Support can update any customer record at API level; whether edits should be owner-scoped is a policy question.
- **Data caveat:** Failed fetch may leave browser demo customers visible. Export includes the full loaded list, not the current filtered rows.

### 5. Campaigns — /campaigns

- **Purpose:** Track campaign metadata, status, dates, owner, and optional linked customer.
- **Page actions:** New Campaign, Edit, Delete confirmation, Export CSV; a linked customer opens CustomerDetailModal.
- **Search/filter:** Immediate local search over name, type, owner, status, customerName; separate status and type filters.
- **Form fields:** Name, type, status, owner, optional linked customer, start date, end date, description. Types: Email, WhatsApp, SMS, Social Media, Referral, Event, Cold Calling, Other. Status: Draft, Active, Paused, Completed, Cancelled.
- **Visualization:** Status totals and pie chart.
- **CRUD/API:** Campaigns API; service enriches list/detail with customerName and customerCompany.
- **Expected behavior:** Campaigns persist, linked customer appears by name, filters and counts recalculate.
- **Role caveat:** Sales Executive can open the form and edit/delete controls are shown, but API campaign create/update is Administrator/Manager only and delete is Administrator only. No budget field exists in the form/schema although the HTML export has a Budget column.
- **Integration caveat:** Channel values are campaign metadata; no WhatsApp, SMS, social, referral, event, or telephony send integration is present.

### 6. Tasks — /tasks

- **Purpose:** Assigned follow-ups, meetings, support work, proposals, and calls.
- **Page actions:** Administrator can add, edit, delete, export; a task assignee or administrator can change task status inline.
- **Search/filter:** Debounced local search over title, related record, assignee, type; status filter: All, Pending, In Progress, Completed.
- **Form fields:** Title, related record (free-text), type, priority, assignee, due date, status.
- **CRUD/API:** Create only by Administrator; administrator can edit all fields and delete; non-admin task assignee can update status only. Server list/get/update scope checks assignee against authenticated user's name/email.
- **Expected behavior:** Non-admin users see only their tasks; status changes persist; admins manage task details.
- **Data caveat:** If task fetch fails, seeded tasks are used and filtered against user name/email. User/assignee matching is string-based, not a User reference.

### 7. Communications — /communications

- **Purpose:** View logged customer interactions and compose an email to a lead or customer.
- **Page actions:** Compose Email; Cancel or Send Email.
- **Form fields:** Recipient kind (Customer or Lead), recipient, subject, message.
- **Search/filter:** None.
- **CRUD/API:** Page fetches GET /api/communications. Compose posts to /api/communications/send-email. Backend also implements internal note and lead/customer history APIs, but no page calls these endpoints or presents a history/note form.
- **Expected behavior:** A sent message should be delivered or clearly report failure, persisted with recipient and audit details, then appear in the communications list.
- **Static concern:** API always returns a success message after sendEmail even when SMTP is skipped or fails. The UI always shows “Email sent successfully” for any HTTP success. Several email/note fields are not declared in Communication schema and are stripped in strict Mongoose mode.
- **Role caveat:** UI shows Compose Email for every role with access to communications. Send-email/internal-note APIs allow Administrator, Manager, Sales Executive only; Customer Support sees a 403 if attempting these actions.

### 8. Analytics Hub — /analytics

- **Purpose:** Interactive reporting and export.
- **Tabs:** Overview, Sales Analytics, Performance.
- **Charts/cards:** Revenue versus target, activity distribution, lead funnel, campaign status, customer categories, team activity, campaign performance, category distribution.
- **Actions:** Export Data downloads separate CSVs; Export Report downloads a client-generated HTML report.
- **Search/filter/CRUD:** None; this is a derived-data view with no server-side report CRUD.
- **Expected behavior:** Metrics and charts should reflect the authorized, current dataset; report exports should safely encode user-provided data.
- **Static caveats:** communications in CrmDataContext is initialized from browser mock data and never fetched/updated, so communication counts/exports do not follow server records. Some revenue values and targets are synthetic estimates; one chart is titled “Revenue Breakdown by Source” but renders revenue and target series. The HTML report interpolates record text without escaping.

### 9. Users — /users

- **Purpose:** Display team roles/regions and a client-side permission matrix.
- **Page actions:** Add User; Administrator can edit role, region, status. There is no delete action in this page.
- **Add-user fields:** Name, email, password, confirm password, role, region, status. Client validates password strength and match.
- **Edit-user fields:** Role, region, status.
- **Search/filter/CRUD:** No search/filter. Create/update call user API. DELETE /api/users/:id exists for administrators, but there is no delete control on this page.
- **Expected behavior:** Only administrators can create and edit users; manager may view user list and permission matrix.
- **Role caveat:** Add User is shown to Managers but POST /api/users is Administrator-only. Backend create has no route-level express-validator for role/name/email/password. A default password is set if password is omitted from an API request.
- **Data caveat:** Non-admin/sales requests to list users fail and the context retains browser demo users, which may populate owners in other forms.

### 10. Settings — /settings

- **Purpose:** Profile summary and appearance preference.
- **Fields/actions:** Read-only name, email, role, region; theme toggle between light and dark.
- **Search/CRUD:** No profile editor, password change, user-preference API, or server-side settings persistence. Theme is localStorage-only.
- **Expected behavior:** Theme applies to the UI and remains in the same browser; profile fields reflect logged-in user context.

### 11. Authentication views

- **Login — /login:** Email, password, Remember me, password visibility toggle, forgot-password link, and development-only demo credential shortcuts. Calls /api/auth/login.
- **Forgot password — /forgot-password:** Email field; posts /api/auth/forgot-password; success state tells the user to check email. Backend is designed to return a generic response for unknown emails.
- **Reset password — /reset-password:** Reads token query parameter; new password and confirm password; password visibility toggles; posts /api/auth/reset-password. Invalid/missing token gets an error/request-new-link state.
- **Logout:** Topbar action calls /api/auth/logout and clears browser token/user state.
- **Static concern:** LoginPage calls async login without awaiting the Promise, so it navigates based on Promise truthiness and clears its local loading flag before the request settles.

### 12. Not found — wildcard route

Shows a “Page not found” message and a link back to dashboard. No API or data operations.

## Backend modules without a dedicated page

| Module | Purpose/evidence | UI/API coverage |
| --- | --- | --- |
| Follow-ups | FollowUp Mongoose model and generic API CRUD at /api/follow-ups | No client page or client service call found. Dashboard follow-up metric is not a direct FollowUp module screen. |
| Activity | Activity model, generic API, and best-effort writes from CRUD actions | Dashboard activity feed reads activity through /api/dashboard; no standalone activity page. |
| Notifications | Notification model, user-filtered list, read/update actions, manager create/delete | AppLayout displays notifications and pending tasks; no manager notification authoring UI. Per-ID server actions are not user-scoped. |
| Reports | Report Mongoose model and memory seed key | No Report service/route/page. Analytics report is generated locally as HTML and is not stored as Report. |

## Shared components and expected cross-cutting behavior

- DataTable renders current rows; it has no built-in sorting or pagination.
- SearchInput is reused by lists; useDebouncedValue is used on Leads, Customers, and Tasks, but not Campaigns or global search.
- ConfirmPopover asks before destructive UI actions; server authorization still governs.
- Modal provides close button, backdrop close, and child form; form validation is frontend-only unless a corresponding API validator/schema exists.
- CSV helpers quote values and omit a small set of ID fields; spreadsheet formula safety and data export role scope need verification.
- AppLayout provides responsive sidebar, global local-data search, notification panel, theme toggle, logout, and role-filtered navigation.
- Theme is browser-local; UI is expected to respond immediately to the saved preference.

## Static cross-module issues to carry into testing

1. Match every visible button to role policy: dashboard quick actions, lead delete, customer add/delete, campaign create/edit/delete, user add, and communication send.
2. Check whether non-task CRM data should be scoped by user or region; backend lists currently query all matching records.
3. Exercise demo fallback paths and distinguish demo data from server data; initial lead/customer/task/user and communication sources are inconsistent.
4. Verify lead conversion transactionality and rollback; lead/customer writes are separate operations and are not wrapped in a transaction.
5. Verify email delivered/skipped/failed states and what fields persist in Mongo versus memory mode.
6. Verify analytics labels/values against authoritative backend values and ensure exports include the intended filtered/scope-limited records.
7. Test blank/invalid dates, numeric zero, duplicate email, and enum handling across both storage modes.

## Scope boundary

This inventory describes code structure and expected behavior inferred from implementation. It does not claim any page, workflow, API call, permission, or UI control was executed in Phase 1.
