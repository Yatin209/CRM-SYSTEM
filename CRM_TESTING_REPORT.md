# NexaCRM Phase 1 Project Analysis Report

**Review date:** 2026-12-01  
**Phase:** 1 — project understanding and static analysis  
**Status:** Complete for the current checked-out source. Phase 2 has not been started in this review.  
**Scope restriction honored:** No application source was changed; no app/server was started; no API, build, lint, automated test, or database operation was run.

## Executive summary

NexaCRM is a React 18/Vite single-page CRM backed by an Express 4 REST API. It supports leads, a lead pipeline, customers, campaigns, tasks, communications, dashboard analytics, user administration, settings, authentication, and backend-only activity/notification/follow-up resources. MongoDB/Mongoose is used when connected; otherwise the API uses process-local seeded memory data.

Static source inventory found:

- 10 authenticated CRM routes, 3 authentication routes/views, and one not-found route, plus an index redirect.
- 11 Mongoose model definition files; 10 are imported into active services, while Report is an orphan definition. Ten model-backed collection names are used by active resource/auth flows; the actual contents/existence of any database collection were not inspected.
- 68 registered API method/path route patterns, including aliases and generic CRUD routes.
- Four roles: Administrator, Manager, Sales Executive, Customer Support Executive.
- Two external service integrations visible in code: MongoDB and SMTP through Nodemailer.
- Multiple functional/security risks that need targeted API, database, RBAC, integration, and browser verification.

## Architecture and documented deliverables

The frontend is a React SPA using React Router, Axios, Context providers, React Hook Form/Zod, Recharts, Bootstrap/Tailwind/custom CSS, Day.js, and local CSV/HTML export helpers. The backend is organized into Express routes, controllers, services, Mongoose models, middleware, and utilities. The API uses Bearer JWTs, refresh cookies, role checks, common JSON responses, validators, rate limits, Helmet, and CORS.

MongoDB mode uses Mongoose schema/index validation; demo mode uses mutable in-memory arrays and does not reproduce all schema rules. Browser-side mock data is a third separate source. Full per-layer details and diagrams-by-flow are in PROJECT_ARCHITECTURE.md.

The six requested documents are present and updated:

1. PROJECT_ARCHITECTURE.md — stack, layers, auth, role summary, integrations, and data flow.
2. CRM_MODULE_INVENTORY.md — routed pages, forms, fields, controls, filtering, CRUD, backend-only modules, and expected behavior.
3. API_INVENTORY.md — 68 route-method patterns, body/query expectations, handlers, roles, and responses.
4. DATABASE_STRUCTURE.md — 11 models, fields, constraints, indexes, relationships, and fallback behavior.
5. CRM_TESTING_CHECKLIST.md — planned phase-based test coverage; runtime cases remain unchecked.
6. CRM_TESTING_REPORT.md — this static analysis report and issue register.

## Static findings

Severity is a triage recommendation from code inspection, not an observed runtime impact. “Confirmed” means the condition is directly visible in the current source. No issue below was reproduced by executing the app.

| ID | Severity | Finding and evidence | Confidence / follow-up |
| --- | --- | --- | --- |
| F-01 | Critical | server/src/app.js references allowedOrigins in the CORS callback, but no declaration/import exists. Development accepts matching localhost/private-IP patterns before reaching the reference, but nonmatching origins and production enter code that evaluates the undeclared name. | Confirmed static defect. Verify response behavior per NODE_ENV/origin after safe CORS configuration. |
| F-02 | Critical | server/SECURITY_ROTATION_REQUIRED.md contains plaintext secret material. It is untracked in the observed working tree; the memo says credentials were previously committed, which was not independently verified from Git history. server/.env exists and is ignored; its values were deliberately not read. | Confirmed local artifact exposure; prior history exposure is a memo claim. Rotate any active credentials and inspect history through a secret-safe process. |
| F-03 | Critical | server/src/config/env.js falls back to known literal JWT access and refresh secrets and does not reject those defaults in production. | Confirmed static security risk. Verify production deployment configuration without printing secret values. |
| F-04 | High | Refresh tokens contain a version claim, but refreshSession never compares it to User.refreshTokenVersion. Logout only clears the browser cookie and does not revoke a copied token; password reset does not invalidate refresh sessions. | Confirmed static behavior. Test revocation expectations and token replay in an isolated environment. |
| F-05 | High | Notification list overrides user filter to the authenticated user, but GET/PUT/PATCH by id do not verify notification.user; manager/admin delete is also not owner-checked. Any authenticated CRM role can read/update an ID they can guess. | Confirmed IDOR path in code. Test with two isolated user accounts. |
| F-06 | High | Several UI actions conflict with API roles: dashboard offers all four quick actions to all roles; Customer Support sees Add Customer; Sales sees campaign create/edit/delete; Manager/Sales see campaign delete; Sales sees lead delete; Manager sees Add User; Customer Support sees Compose Email. Conversely, Manager may delete customers by API but the UI hides that action. Server role guards reject some visible actions. | Confirmed UI/API mismatch. Verify exact intended product policy and direct request enforcement. |
| F-07 | High | Communication model omits body, from, to, status, messageId, sentiment, and isInternal while services pass these fields. Mongoose strict mode strips them; memory mode preserves them. Email route/controller and UI report success even when SMTP is skipped or send fails. | Confirmed static integration/schema mismatch. Exercise configured/unconfigured/failed SMTP in isolated environment. |
| F-08 | High | Client/server configuration defaults disagree: server env defaults to port 5000; Vite proxy and Axios fallback target 5001; README advertises Vite 5174 while Vite config uses 5173 (and allows auto-increment). CLIENT_ORIGIN default is also 5174. | Confirmed configuration mismatch. Verify with actual intended env files; values were not inspected. |
| F-09 | High | Generic endpoints for users, communications, follow-ups, activity, notifications, plus campaign updates lack route-level body validators. Memory mode does not apply Mongoose required/enum/min/strict/index constraints. | Confirmed inconsistent validation boundary. API contract and both storage modes need testing. |
| F-10 | High | Comprehensive HTML report interpolates customer/lead/task/campaign text directly into downloaded HTML without escaping. User-controlled stored fields can become markup/script when report is opened. | Confirmed unsafe output encoding. Verify payload handling and remediation before trusting report files. |
| F-11 | Medium | LoginPage checks if (login(values)) without awaiting async login. A Promise is truthy, navigation starts before result, and local loading resets before the request completes. | Confirmed static async-flow defect. Verify success/failure/loading/redirect in browser. |
| F-12 | Medium | CrmDataContext initializes communications from initialCommunications and never fetches or updates it. CommunicationsPage separately loads API records, while Analytics Hub and its exports read the mock-only context property. | Confirmed stale data integration. Verify dashboard/export counts with nonempty server data. |
| F-13 | Medium | Client lists fetch at most 100 records and filter locally without page controls. Leads/customers/tasks can fall back to demo arrays on request failure; users retain demo users after failed list; analytics has additional hardcoded fallbacks. | Confirmed behavior. Test >100 rows and offline/403 modes to make fallback state visible and safe. |
| F-14 | Medium | Dashboard metrics differ by database path: Mongo activeLeads is total minus Converted and includes Lost; memory excludes Lost too. Mongo pendingFollowUps counts unfinished tasks; memory adds every FollowUp. Browser fallback includes tasks and leads due within three days. Revenue labels say monthly while backend sums all customer value. | Confirmed cross-path/semantic inconsistency. Agree metric definitions and compare modes. |
| F-15 | Medium | Lead email duplicate checks are separate service queries and Lead.email has no unique index, permitting a concurrency race. User memory-mode create has no duplicate-email check; Customer has a Mongo unique index and manual check. | Confirmed integrity gap. Test concurrent requests and duplicate behavior in both modes. |
| F-16 | Medium | Lead conversion/reversion performs separate customer and lead writes without a transaction. Reversion deletes a customer by sourceLeadId; exception or shared/manual link conditions may leave inconsistent relationships or delete an unexpected customer. | Confirmed multi-write workflow. Test failure/retry and manually linked records with isolated fixtures. |
| F-17 | Medium | Missing SMTP configuration returns a skipped result. Forgot-password controller still returns generic success, while UI says a reset link was sent; no usable delivery exists. Existing-account SMTP errors may also differ from unknown-account handling. | Confirmed static flow. Test SMTP skip/failure and anti-enumeration behavior. |
| F-18 | Medium | Dashboard endpoint is available to every authenticated role and returns aggregate lead/customer/campaign values, full pipeline totals, and recent team activity. Only tasks are filtered by task assignee. Whether support should see these aggregates is not specified in source. | Behavior confirmed; policy assumption unresolved. Clarify intended data scope. |
| F-19 | Medium | Search input is interpolated into Mongo regular expressions without escaping, sort field is not allowlisted, and malformed ObjectIds can reach Mongoose. These inputs may produce expensive queries or generic 500s. | Confirmed input path; impact depends on query/driver. Test bounded inputs in isolated environment. |
| F-20 | Low | .gitignore contains unresolved merge-conflict markers near its final patterns. | Confirmed text artifact. Review/resolve during a later source-maintenance phase. |
| F-21 | Low | AnalyticsPage.jsx and Report.js are not wired to active route/API workflows; follow-ups and activity lack standalone client pages, and internal-note/history wrappers are unused. | Confirmed unused or backend-only artifacts. Confirm whether these are intended scope or unfinished features. |
| F-22 | Low | server/src/seed.js resets password and status for matching demo users. It is not run at startup, but is potentially destructive when intentionally invoked against a shared DB. | Confirmed script behavior. Do not use against live/shared data. |
| F-23 | Low | CSV export JSON-quotes cell values but does not neutralize formula-leading content. Spreadsheet applications may evaluate exported user-controlled cells as formulas. | Potential spreadsheet-injection risk; verify relevant spreadsheet behavior and export policy before use with untrusted data. |
| F-24 | Low | Morgan is imported but not mounted as request logging middleware; Multer is declared but no upload implementation is present. | Confirmed unused integration/tooling. Determine whether request logs or uploads are intended functionality. |
| F-25 | Medium | Neither package manifest defines a test script or includes a test runner, and no test files were found in client/src or server/src during the file inventory. | Confirmed source/repo coverage gap; may be tests outside those source trees. |
| F-26 | Low | Login frontend accepts only passwords of at least 8 characters while API login validator accepts 6; reset-password frontend does not require lowercase but express-validator strong-password defaults do. | Confirmed client/API validation mismatch. Verify intended password policy and user-facing errors. |
| F-27 | High | Sales users may create leads but cannot list users. Their context retains demo user IDs, and LeadFormModal sends one as ownerId even though Mongoose expects an ObjectId ref; the first fallback selection is the demo Administrator. | Confirmed static integration path. Verify Sales lead creation in both memory and isolated Mongo modes and define the intended default owner. |

## Pre-existing test report reconciliation

Before this static review, CRM_TESTING_REPORT.md contained claims of Phase 2 API/scripted tests (43/43 pass), frontend build/lint success, and blocked browser UI testing. Those claims are from the pre-existing document, not tests run during this Phase 1 work. No raw test transcript or independent evidence was evaluated here. They should be treated as historical assertions pending review; they do not change the current phase status. The present review stops at Phase 1 and Phase 2 awaits approval.

The pre-existing report also listed bugs that it marked fixed or pending. Current code was inspected independently. In particular, the current source still contains the asynchronous login issue, stale communication state, undefined CORS allowlist, and role/UI mismatches described above. No claim in the old test report was used to certify these paths.

## Working-tree baseline and scope

The repository had pre-existing tracked edits in frontend configuration/context/layout/pages/export and backend environment example/controllers/data/middleware/routes/services; the original working tree also contained the six untracked documentation files and a local security-rotation memo. Those application changes were treated as the review baseline and were not modified. Only the six requested Markdown documents were updated. No file was deleted from the workspace as a result of this task; replaced document contents were rewritten as current Phase 1 references.

## Areas requiring further investigation

1. Actual deployment environment values, whether the intended API port is 5000 or 5001, production CORS origins, and SMTP/Atlas configuration. Secret values were not inspected.
2. Whether sensitive credentials were ever committed to Git history; the local memo says they were, but that history was not audited.
3. Intended role/region ownership policy for leads, customers, campaigns, dashboard summaries, communications, and exports.
4. Whether support users should create customers, sales users should mutate campaigns, managers should create users/delete campaigns, or support should compose email.
5. Whether the memory fallback is intended outside demos and how the product should behave during Mongo disconnects.
6. Whether campaign channels beyond email are planned integrations or merely classifications.
7. Whether FollowUp, Report, standalone Activity, internal note, and communication history are planned UI modules.
8. Expected definitions for revenue, active leads, follow-ups, campaign performance, and analytics target values.
9. Production index provisioning because Mongo autoIndex is disabled in production.
10. Retention/cascade policy for deleted users, leads, customers, notifications, reset tokens, and orphaned references.
11. Whether generated reports are expected to be safe to open in spreadsheet/browser tools and whether exports should honor the visible filter.
12. Confirm any prior Phase 2 test artifacts, environment, database mode, and exact code revision before relying on recorded pass totals.

## Phase completion

Phase 1 codebase understanding and documentation are complete. No runtime testing or bug fixing has begun in this review. Phase 2 has not been started; this report stops at the user's requested approval boundary.
