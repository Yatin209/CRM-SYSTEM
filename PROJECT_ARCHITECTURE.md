# NexaCRM Project Architecture

**Review phase:** Phase 1 — static codebase analysis  
**Review date:** 2026-12-01  
**Runtime status:** No application, automated tests, build, lint, or database operation was run for this review.

## Executive summary

NexaCRM is a JavaScript monorepo with a React single-page application in client and an Express REST API in server. The frontend uses React Context for authentication, theme, and CRM data. The API uses controllers and services, with Mongoose models for MongoDB and a process-local in-memory store for demo mode. The two data paths share service interfaces in many modules but do not enforce identical validation or persistence behavior.

The documented stack is MERN-style: React, Node.js, Express, and MongoDB/Mongoose. MongoDB is optional for local demo operation. Nodemailer is the only outbound service integration visible in the source. Campaign channel labels mention Email, WhatsApp, SMS, social media, referral, event, and calling, but no APIs for those delivery providers are implemented.

## System layout and request flow

Browser UI → React Router page → AuthContext / CrmDataContext → Axios client → Express middleware → route/controller → service → MongoDB model or memoryStore → JSON response → context state → rendered page.

Authentication requests use a short-lived JWT access token in localStorage or sessionStorage and an HttpOnly refresh cookie. The backend puts the access-token claims in req.user, then route middleware checks role names. Mongoose models are used when the connection is ready; otherwise the service functions read and write the process-local seeded arrays.

## Technology inventory

| Layer | Technologies identified in manifests and source |
| --- | --- |
| Frontend | React 18, React DOM, Vite 6, React Router DOM 7, Axios, React Hook Form, Zod, @hookform/resolvers, Recharts, Day.js, Framer Motion, Lucide React, React Toastify, Bootstrap 5, Tailwind CSS 3, PostCSS, Autoprefixer |
| Backend | Node.js ES modules, Express 4, Mongoose 8, MongoDB, bcryptjs, jsonwebtoken, cookie-parser, cors, express-rate-limit, express-validator, Helmet, dotenv, Morgan, Nodemailer, Winston, Multer |
| Repo tooling | npm workspaces by prefix scripts, concurrently, Nodemon, ESLint 9 and React/React Hooks plugins |
| Styling | Bootstrap CSS import, Tailwind directives/configuration, and a large hand-authored CSS stylesheet with CSS variables and a dark theme |
| Visualizations and exports | Recharts; browser-generated CSV and HTML report downloads |

Multer is declared but no upload route or Multer use was found. Morgan is imported in the server app but no request-logging middleware is mounted. A report schema exists but there is no report route/service. Framer Motion is used by StatCard. These dependencies or artifacts do not establish that every library-backed feature is implemented.

Neither package manifest defines a test script or declares a test runner, and no test files were found under client/src or server/src during the source inventory.

## Frontend architecture

- Entry: client/src/main.jsx mounts React StrictMode and nests ThemeProvider, AuthProvider, CrmDataProvider, App, and ToastContainer.
- Routing: client/src/App.jsx uses BrowserRouter, lazy-loads the ten authenticated CRM pages, wraps them in ProtectedRoute and AppLayout, and exposes login, forgot-password, reset-password, and not-found views.
- Authentication: AuthContext validates a few login fields, calls /auth/login, stores the access token and sanitized user in browser storage, and calls logout. The Axios instance attaches Bearer tokens and retries a 401 once after /auth/refresh using a shared refresh queue.
- CRM state: CrmDataContext fetches leads, customers, tasks, campaigns, users, dashboard metrics, and notifications after a user is present. It exposes create/update/delete helpers and derives dashboard/analytics data in the browser.
- Theme: ThemeContext stores the appearance choice in localStorage and applies it to the document root.
- Shared UI: common buttons, forms, modal, table, badges, confirmation popover, search, page headers, loaders, and customer/user detail components.
- Forms: React Hook Form plus Zod schemas for leads, customers, tasks, campaigns, users, login, and password reset.
- Data loading: CRM tables currently load at most 100 items and filter/sort in the browser; they do not expose pagination controls. Several fetch failures fall back to demo records. Sales users cannot list users through the API, so their lead form retains demo user IDs for the ObjectId-backed Lead.ownerId field.
- Static component evidence: AnalyticsPage.jsx is not routed or imported by App.jsx; AnalyticsHubPage.jsx is the routed analytics page. Communication history and internal-note service wrappers exist but are not called by a frontend view.

## Backend architecture

- Entry: server/src/server.js loads the app, attempts database connection, then listens on env.port.
- HTTP stack: Helmet, CORS with credentials, a global rate limit, JSON/urlencoded parsers, cookie-parser, health route, API router, 404 handler, and centralized error handler.
- Routes: server/src/routes/index.js mounts auth, dashboard, leads, customers, tasks, campaigns, notifications, communications, follow-ups, activity, and users routes. Communications is mounted twice: first as generic CRUD, then as specialized send/history actions.
- Controllers: auth, lead conversion/stage transitions, campaign CRUD, dashboard, and generic CRUD controllers.
- Services: AuthService, specialized LeadService, CampaignService, DashboardService, CommunicationActions, CustomerEmailService, and generic/resource services.
- Middleware: JWT authentication, role authorization, express-validator result handling, error serialization, and not-found handling.
- Support utilities: response wrapper, async handler, task visibility rules, mail transport, and Winston logger.
- Validation is route-specific. Mongoose schema validation is an additional layer only when MongoDB is active. Several generic endpoints have no request validators.

## Database architecture and fallback

Eleven Mongoose model definition files are present: User, Lead, Customer, Task, Campaign, Communication, FollowUp, Activity, Notification, PasswordReset, and Report. Ten are imported by active services; Report is an orphan definition. Mongoose timestamps are enabled for most models, and shared audit fields record createdBy and updatedBy user references. See DATABASE_STRUCTURE.md for each field and relationship.

connectDatabase returns demo mode when MONGODB_URI is absent. In non-production it also falls back to demo mode after a failed connection; in production it throws and prevents startup. Services select MongoDB or memory operations by checking mongoose.connection.readyState at request time. The in-memory state is seeded in server/src/data/seed.js and is process-local, non-persistent, and separate from browser-side client/src/data/mockData.js.

Source-level default-port configuration is inconsistent: server env defaults to 5000; server/.env.example sets 5001; Vite proxy and the Axios default target 5001. Axios uses an absolute localhost URL by default, so browser requests bypass the Vite proxy unless VITE_API_URL is explicitly set to a relative path. README.md advertises a Vite port of 5174, while client/vite.config.js sets 5173 with strictPort false. The actual ignored env files were not read; only their key names were inspected.

## Authentication and authorization

### Session flow

1. POST /api/auth/login checks email and password against an Active user, verifies bcrypt, sets an HttpOnly refreshToken cookie, and returns a user plus accessToken.
2. The browser stores the access token in localStorage when Remember me is selected, otherwise sessionStorage. The refresh cookie is not readable by browser JavaScript.
3. Axios attaches Bearer access tokens. A 401 outside an auth route triggers one refresh request and retries the original request.
4. POST /api/auth/logout clears the browser cookie; no server-side refresh-token revocation is performed.
5. Password reset creates a random token, stores only its SHA-256 hash, expires after 30 minutes, emails a reset link, and marks a valid reset record used after changing the bcrypt password.

User passwords are hashed with bcryptjs cost 12. The reset page and user-add form validate password strength in the browser; backend login/reset have separate validators, and generic user creation has no matching express-validator policy. Access and refresh secrets have development fallback strings in env.js; production secret configuration is not enforced at configuration load.

### Role policy declared in route code

| Role | Client pages | API highlights |
| --- | --- | --- |
| Administrator | All ten CRM pages | Broad access; can create/delete users, delete campaigns, create/delete tasks, and delete leads/customers |
| Manager | Dashboard, Leads, Customers, Campaigns, Pipeline, Tasks, Communications, Analytics Hub, Users, Settings | Read/write most CRM resources; can read users, delete leads/customers; cannot create users, delete campaigns, or create/delete tasks |
| Sales Executive | Dashboard, Leads, Customers, Campaigns, Pipeline, Tasks, Communications, Analytics Hub, Settings | Read/write leads and customers; campaign read only; task visibility limited to own assignee name/email and can update own task status only |
| Customer Support Executive | Dashboard, Customers, Tasks, Communications, Settings | Read/update customers; own-task visibility and status update; customer communication history allowed |

The frontend route guard checks the local permission map. API routes also enforce roles, so the server remains the effective authorization boundary. However, some buttons/actions are shown to roles that the corresponding API route rejects. Role-specific record scoping outside tasks is not implemented in the service queries. Whether that is a defect depends on the intended policy.

## Main workflows visible in source

- Lead capture/edit is shared between the Leads page and dashboard quick action. Lead stage changes call the pipeline API. Converting a lead creates or links a Customer; moving an already-converted lead to a different stage removes the Customer found by sourceLeadId.
- Customer create sends a welcome email when SMTP is configured, then records a communication for a successfully sent email.
- Tasks are assigned using a name string. Administrators manage task details; non-admin users see tasks assigned to their name or email and may update only status.
- Campaigns may link to a Customer. The campaign service enriches results with customerName/customerCompany.
- Communications supports email delivery, internal-note creation, and lead/customer history endpoints. The Communications page itself lists records and composes email; it has no note/history UI.
- Dashboard metrics, pipeline aggregates, and activity feed come from /api/dashboard; some analytics are derived from browser-loaded records and some fallback/mock arrays.
- Analytics exports multiple client-generated CSV files or a locally downloaded HTML report; there is no server-side report generation/storage endpoint.

## Configuration and external integration notes

The environment loader recognizes NODE_ENV, PORT, CLIENT_ORIGIN, MONGODB_URI, JWT access/refresh secrets and expirations, COOKIE_DOMAIN, and SMTP settings. Vite recognizes VITE_API_URL; client/.env also declares VITE_APP_NAME and VITE_APP_VERSION. The actual environment values were intentionally not inspected.

MongoDB is the persistent store integration. Nodemailer sends reset, customer welcome, and user-composed emails. The SMTP adapter returns a skipped result when SMTP is not configured. No provider API, delivery integration, or credential setup is present for WhatsApp, SMS, or social channels despite campaign type choices.

## Static findings index

The following are code findings for the current working tree, not runtime reproductions:

- CORS callback refers to allowedOrigins, which is not declared or imported.
- Generic notification read/update/delete-by-id handlers do not enforce that the notification belongs to the authenticated user.
- Refresh token version is embedded but never compared or incremented; logout only clears the client cookie.
- CRM context keeps communications as immutable mock data while the communications screen fetches the API separately.
- Several role-gated buttons are not hidden by role, and Dashboard quick actions are offered to every role.
- Communication model omits fields that communication services pass, including body, to/from, status, messageId, and isInternal; strict Mongoose mode will discard undeclared fields.
- API validation, uniqueness, and enum behavior differ between MongoDB and memory mode.
- Project port defaults and the README's advertised frontend port disagree.
- The comprehensive HTML report interpolates record values without HTML escaping.
- .gitignore contains merge-conflict markers; a local untracked rotation memo also contains plaintext secrets. Its statement about prior committed exposure is not independently verified here.

See CRM_TESTING_REPORT.md for severity, file locations, assumptions, and the phase boundary.
