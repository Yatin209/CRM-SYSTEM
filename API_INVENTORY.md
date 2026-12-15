# NexaCRM API Inventory

**Review basis:** Static route/controller/service inspection only. No endpoint was called for this inventory.  
**Base path:** /api  
**Endpoint count:** 68 registered method/path route patterns. This count includes GET-by-id, separate PUT/PATCH aliases, generic CRUD routes, specialized communications routes, and the health endpoint. It counts route registrations, not runtime-verified behavior.

## Common API contract

- Success responses are serialized by successResponse as success, message, data, and meta.
- Error responses use success: false, message, data, and meta. The error handler maps validator errors to 422, auth failures to 401, role failures to 403, and not-found handlers to 404. Other unhandled database errors may reach 500.
- Most protected requests require Authorization: Bearer <accessToken>. Refresh uses the refreshToken HttpOnly cookie, with credentials enabled.
- Generic list endpoints accept page (default 1), limit (default 20, capped at 100), sort (default -createdAt), search or q, plus resource filters where supported: status, category, priority, industry, type, owner, assignee, read, user. Search is regex-based in MongoDB and substring-based in memory.
- Generic create returns 201; get/list/update/delete usually return 200. A missing resource normally returns 404. Duplicate lead/customer email is explicitly rejected with 409 by services.
- Request-body field whitelisting is not consistently implemented. Mongoose schema validation is not equivalent to memory-store validation.

## Controller and service map

| Route group | Controller / route handler | Service / persistence layer |
| --- | --- | --- |
| Health | Inline handler in server/src/app.js | successResponse only |
| Auth | authController.js | authService.js; User and PasswordReset models or memoryStore |
| Dashboard | dashboardController.js | dashboardService.js; aggregate queries or memoryState |
| Leads | leadController.js and createCrudController | leadService.js, resourceServices.notificationService, activityService |
| Customers | createCrudController from customerRoutes.js | resourceServices.customerService and customerEmailService |
| Tasks | taskController object in taskRoutes.js | resourceServices.taskService; taskVisibility helpers |
| Campaigns | campaignController.js / createCrudController | services/campaignService.js and genericService.js |
| Communications CRUD | createCrudController created by createResourceRouter | resourceServices.communicationService and genericService.js |
| Send email, notes, history | Inline handlers in communicationRoutes.js | communicationActions.js, mail.js, and Communication/Lead/Customer/Activity/Notification/User models or memoryStore |
| Notifications | Inline handlers in notificationRoutes.js | resourceServices.notificationService and genericService.js |
| Follow-ups | createCrudController created by createResourceRouter | resourceServices.followUpService and genericService.js |
| Activity | createCrudController created by createResourceRouter | resourceServices.activityService and genericService.js |
| Users | createCrudController created by createResourceRouter | resourceServices.userService and genericService.js |

## Authentication and health — 7 registrations

| Method and URL | Purpose/controller/service | Inputs | Authentication and permission | Expected response / notes |
| --- | --- | --- | --- | --- |
| GET /api/health | Liveness response in app.js | None | Public | 200 health payload. Does not prove database readiness. |
| POST /api/auth/login | Login; authController → authService.loginUser | JSON: email, password | Public; IP limiter 10 attempts per 15 minutes; email validator; password minimum 6 | 200 {user, accessToken}; sets HttpOnly refreshToken cookie. Frontend requires password length 8. |
| POST /api/auth/refresh | Refresh access token; authController → authService.refreshSession | Refresh cookie | Public route; valid refresh cookie required | 200 {user, accessToken}; invalid/missing/expired token returns 401. |
| POST /api/auth/logout | Clear refresh cookie | None | Public route; no access token check | 200 logout message and cookie clear. No server-side token revocation is performed. |
| POST /api/auth/forgot-password | Create hashed reset token and send email | JSON: email | Public; email validator | Generic 200 message intended to avoid account enumeration. SMTP errors for an existing account may still escape as 500. |
| POST /api/auth/reset-password | Validate token, update bcrypt hash, mark reset used | JSON: token, password | Public; token min length 20; express-validator strong-password defaults | 200 success or 400 invalid/expired. Reset validity is 30 minutes. Frontend checks uppercase/number/symbol/length but does not require lowercase; backend defaults also require lowercase. |

## Dashboard — 1 registration

| Method and URL | Purpose | Inputs | Authentication and permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/dashboard | Aggregate metrics, pipeline stage totals, recent activities | Optional valid task filters are not used for other entities | Any authenticated role; no role-specific authorize rule | 200 with metrics, pipeline, activities. Task counts are role-scoped; leads/customers/campaigns/activities are not filtered by role in the service. |

## Leads — 9 registrations

Role shorthand: Sales roles = Administrator, Manager, Sales Executive.

| Method and URL | Purpose | Parameters/body | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/leads | Paged/searchable lead list | Query: generic list params and filters | Sales roles | 200 records plus meta. Service query is not owner-scoped. |
| GET /api/leads/:id | Fetch lead | Path id | Sales roles | 200 lead or 404. |
| POST /api/leads | Create lead; records activity and may notify assigned user | Required: name, company, valid email, phone, source, owner. Optional: status in lead statuses, value >= 0; other schema fields accepted | Sales roles | 201 lead; duplicate email 409; invalid route fields 422. |
| PATCH /api/leads/:id | Partial update; status changes invoke conversion/reversion rules | Path id; optional status in lead statuses and value >= 0; other fields not route-validated | Sales roles | 200 updated lead; if status supplied, response may also include customer or removedCustomerId. |
| PUT /api/leads/:id | Same handler/validation as PATCH | Same as PATCH | Sales roles | Same response as PATCH. |
| PATCH /api/leads/:id/stage | Move pipeline stage | JSON: stage; required and must be one of New, Contacted, Interested, Qualified, Proposal Sent, Negotiation, Converted, Lost | Sales roles | 200 updated lead; may create/link customer or return removedCustomerId. |
| PUT /api/leads/:id/stage | Same stage handler as PATCH | Same as PATCH | Sales roles | Same response as PATCH stage. |
| POST /api/leads/:id/convert | Convert lead and create/link customer | Path id; no body required | Sales roles | 200 {lead, customer}; missing lead 404. |
| DELETE /api/leads/:id | Delete lead | Path id | Administrator, Manager | 200 deleted lead; missing id 404. |

Lead statuses: New, Contacted, Interested, Qualified, Proposal Sent, Negotiation, Converted, Lost. Lead create/update validation does not comprehensively validate all Mongoose fields such as category, priority, date values, or ownerId.

## Customers — 6 registrations

| Method and URL | Purpose | Parameters/body | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/customers | Paged/searchable customer list | Generic list params and filters | Administrator, Manager, Sales Executive, Customer Support Executive | 200 records plus meta. No owner/region scoping. |
| GET /api/customers/:id | Fetch customer | Path id | All four CRM roles | 200 customer or 404. |
| POST /api/customers | Create customer; may send welcome email | Required: name, company, email, phone, owner. Optional route validation: address, industry | Administrator, Manager, Sales Executive | 201 customer; duplicate email 409; selected invalid fields 422. |
| PATCH /api/customers/:id | Update customer | Optional: name, company, email, phone, address, category, industry, status, owner, numeric value, notes | All four CRM roles | 200 updated customer, 404 missing, 409 duplicate email, 422 validator error. |
| PUT /api/customers/:id | Same handler/validation as PATCH | Same as PATCH | All four CRM roles | Same response as PATCH. |
| DELETE /api/customers/:id | Delete customer | Path id | Administrator, Manager | 200 deleted customer or 404. |

Route validators use broad strings for enum fields; Mongoose restricts values only in Mongo mode. Source lead/campaign references are not cascade-deleted by this route.

## Tasks — 6 registrations

| Method and URL | Purpose | Parameters/body | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/tasks | List tasks | Generic list params; non-admin query is forcibly filtered to authenticated user name/email as assignee | All four CRM roles; Administrator sees all | 200 records plus meta. |
| GET /api/tasks/:id | Fetch task | Path id | All four roles, then task visibility check | 200 task or 404 when missing/not visible. |
| POST /api/tasks | Create task | Required: title, relatedTo, assignee, ISO dueDate; optional status enum Pending/In Progress/Completed; service defaults status Pending | Administrator only | 201 task. Type/priority validation relies on Mongoose schema and is not equivalent in memory mode. |
| PATCH /api/tasks/:id | Update task | JSON partial task; handler validates status if supplied | All four roles; Administrator may edit; visible assignee may send exactly status field | 200 updated task; 403 if a non-admin sends other fields; 404 if not visible. |
| PUT /api/tasks/:id | Same update handler as PATCH | Same as PATCH | Same as PATCH | Same response. |
| DELETE /api/tasks/:id | Delete task | Path id | Administrator only | 200 deleted task or 404. |

“Task administrator” means only the Administrator role; Manager is treated as a non-admin for task visibility and updates.

## Campaigns — 6 registrations

| Method and URL | Purpose | Parameters/body | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/campaigns | List and enrich linked customer names | Generic list params and filters | Administrator, Manager, Sales Executive | 200 campaign array plus meta; service adds customerName/customerCompany when resolvable. |
| GET /api/campaigns/:id | Fetch campaign with linked customer details | Path id | Administrator, Manager, Sales Executive | 200 campaign or 404. |
| POST /api/campaigns | Create campaign | Required: name, type, owner, ISO startDate, ISO endDate; optional customer string. No end-after-start check in route | Administrator, Manager | 201 campaign. Model enum/required validation applies in Mongo mode. |
| PATCH /api/campaigns/:id | Update campaign | Path id and arbitrary partial campaign body; no route validator | Administrator, Manager | 200 campaign or 404. |
| PUT /api/campaigns/:id | Same update handler | Same as PATCH | Administrator, Manager | Same response. |
| DELETE /api/campaigns/:id | Delete campaign | Path id | Administrator only | 200 deleted campaign or 404. |

## Communications — 10 registrations

Generic CRUD is mounted at /api/communications and uses createResourceRouter. Specialized routes are mounted afterward for email, notes, and histories.

| Method and URL | Purpose | Parameters/body | Permission | Expected response / notes |
| --- | --- | --- | --- | --- |
| GET /api/communications | Generic paged/searchable list | Generic list params/filters | All four CRM roles | 200 communications plus meta. |
| GET /api/communications/:id | Generic get by id | Path id | All four CRM roles | 200 communication or 404. |
| POST /api/communications | Generic create | Communication model fields | All four CRM roles | 201 communication; no route-level body validation. |
| PATCH /api/communications/:id | Generic update | Path id and partial body | All four CRM roles | 200 communication or 404. |
| PUT /api/communications/:id | Generic update alias | Same as PATCH | All four CRM roles | Same response. |
| DELETE /api/communications/:id | Generic delete | Path id | Administrator, Manager | 200 communication or 404. |
| POST /api/communications/send-email | Send to lead/customer and log email/activity/notification | JSON: leadId or customerId, subject, message | Administrator, Manager, Sales Executive | 200 response regardless of SMTP skip/failure if logging succeeds; body is not validated. |
| POST /api/communications/internal-note | Log internal note | JSON: leadId or customerId, note | Administrator, Manager, Sales Executive | 201 communication; no route validation. |
| GET /api/communications/lead/:leadId/history | Fetch lead communications | Path leadId | Administrator, Manager, Sales Executive | 200 array; no explicit id validator. |
| GET /api/communications/customer/:customerId/history | Fetch customer communications | Path customerId | Any authenticated user; no explicit role middleware | 200 array; no explicit id validator. |

The Communication schema does not declare body, from, to, status, messageId, or isInternal. Mongoose strict mode strips these fields from specialized email/note and welcome-email writes, while memory records preserve them.

## Notifications — 6 registrations

| Method and URL | Purpose | Parameters/body | Permission | Expected response / notes |
| --- | --- | --- | --- | --- |
| GET /api/notifications | List notifications | Generic list params; server overrides user query to JWT subject | All four CRM roles | 200 user-filtered records plus meta. |
| GET /api/notifications/:id | Fetch one notification | Path id | All four roles | 200 or 404. Handler does not verify record.user matches caller. |
| PUT /api/notifications/:id | Update notification, typically mark read | Path id, body | All four roles | 200 or 404. No per-user ownership check or body validation. |
| PATCH /api/notifications/:id | Same update handler as PUT | Same as PUT | All four roles | Same response and missing ownership check. |
| POST /api/notifications | Create notification | Notification model fields | Administrator, Manager | 201 notification; no body validator. |
| DELETE /api/notifications/:id | Delete notification | Path id | Administrator, Manager | 200 or 404; no ownership check (role is manager/admin). |

## Follow-ups — 6 generic registrations

All paths are under /api/follow-ups. Routes are generated by createResourceRouter.

| Method and URL | Purpose | Inputs | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/follow-ups | List follow-ups | Generic list params/filters | All four CRM roles | 200 records plus meta. |
| GET /api/follow-ups/:id | Fetch follow-up | Path id | All four CRM roles | 200 or 404. |
| POST /api/follow-ups | Create follow-up | Model fields: relatedType, relatedName, reminderAt, notes, owner; optional record references/outcome/nextFollowUp | Administrator, Manager, Sales Executive | 201; no route-level validator. |
| PATCH /api/follow-ups/:id | Update follow-up | Path id and partial body | Administrator, Manager, Sales Executive | 200 or 404. |
| PUT /api/follow-ups/:id | Update alias | Same as PATCH | Administrator, Manager, Sales Executive | Same response. |
| DELETE /api/follow-ups/:id | Delete follow-up | Path id | Administrator, Manager | 200 or 404. |

No frontend page or client API call for this resource was found.

## Activity — 6 generic registrations

All paths are under /api/activity. CRUD controller writes activity records best-effort after other generic CRUD operations; dashboard reads recent activities separately.

| Method and URL | Purpose | Inputs | Permission | Expected response |
| --- | --- | --- | --- | --- |
| GET /api/activity | List activities | Generic list params/filters | All four CRM roles | 200 records plus meta. |
| GET /api/activity/:id | Fetch activity | Path id | All four CRM roles | 200 or 404. |
| POST /api/activity | Create activity | Model fields: label, detail, actor; optional tone/relatedType/relatedId | Administrator, Manager, Sales Executive | 201; no route-level validator. |
| PATCH /api/activity/:id | Update activity | Path id and partial body | Administrator, Manager, Sales Executive | 200 or 404. |
| PUT /api/activity/:id | Update alias | Same as PATCH | Administrator, Manager, Sales Executive | Same response. |
| DELETE /api/activity/:id | Delete activity | Path id | Administrator only | 200 or 404. |

## Users — 6 generic registrations

All paths are under /api/users. UserService handles creation, password hashing, and name propagation to denormalized owner fields.

| Method and URL | Purpose | Inputs | Permission | Expected response / notes |
| --- | --- | --- | --- | --- |
| GET /api/users | List users | Generic list params | Administrator, Manager | 200 sanitized user records plus meta. |
| GET /api/users/:id | Fetch user | Path id | Administrator, Manager | 200 or 404. |
| POST /api/users | Create user | User fields; client sends name, email, password, role, region, status. No route-level validator | Administrator only | 201 sanitized user. Service defaults password when omitted. Duplicate/malformed handling may differ between Mongo and memory. |
| PATCH /api/users/:id | Update user | Path id and partial user body; can update name/role/region/status and service propagates name to denormalized records | Administrator only | 200 or 404. No route-level validator. |
| PUT /api/users/:id | Update alias | Same as PATCH | Administrator only | Same response. |
| DELETE /api/users/:id | Delete user | Path id | Administrator only | 200 or 404. No cascade/reference cleanup in route. |

## Endpoint count reconciliation

| Route group | Registered patterns |
| --- | ---: |
| Health | 1 |
| Auth | 5 |
| Dashboard | 1 |
| Leads | 9 |
| Customers | 6 |
| Tasks | 6 |
| Campaigns | 6 |
| Notifications | 6 |
| Communications (generic + specialized) | 10 |
| Follow-ups | 6 |
| Activity | 6 |
| Users | 6 |
| **Total** | **68** |

This is a source-level count. It does not mean all 68 endpoints were invoked, that every path has a complete request validator, or that both persistence modes behave identically.

## Static API concerns and follow-up test targets

1. CORS refers to undeclared allowedOrigins; the affected origins depend on request/deployment environment.
2. Notification get/update/delete by id does not consistently enforce ownership.
3. Logout does not revoke refresh tokens; refreshTokenVersion is signed but not checked or incremented.
4. User, campaign-update, communication, notification, follow-up, and activity bodies have incomplete or absent route validation.
5. MongoDB/Mongoose casts/enum/index validation differ from memory mode, which stores arbitrary payloads.
6. Mongo ID casting errors and malformed pagination/search/sort values need boundary testing; search regex is not escaped.
7. Conversion modifies lead and customer in separate writes without a transaction.
8. SMTP absent/failure outcomes are recorded as failed but returned as HTTP success and UI success.
9. Generic CRM lists are not owner/region scoped except task and notification list overrides.
10. Verify duplicate handling for user email, concurrency, deleted references, and reset-password user deletion.

## Phase boundary

All endpoint behavior above is inferred from source. No API call, server startup, database access, destructive command, build, or test was performed during Phase 1.
