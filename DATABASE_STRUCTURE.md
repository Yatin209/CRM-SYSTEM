# NexaCRM Database Structure

**Review basis:** Mongoose schema, generic/resource services, seed, and memory-store inspection. No database connection or query was made.  
**Persistence modes:** MongoDB through Mongoose when connected; process-local memoryStore otherwise.

## Collection and model inventory

There are 11 Mongoose model definition files; 10 are imported by active services. Report is an orphan schema definition, so the running app does not appear to register or use a reports model. Mongoose uses default lowercase plural collection names because no explicit collection name is configured. Actual database collections cannot be confirmed without a database connection.

| Model | Default MongoDB collection if registered | Memory key | Runtime use |
| --- | --- | --- | --- |
| User | users | users | Active |
| Lead | leads | leads | Active |
| Customer | customers | customers | Active |
| Task | tasks | tasks | Active |
| Campaign | campaigns | campaigns | Active |
| Communication | communications | communications | Active |
| FollowUp | followups | followUps | Active |
| Activity | activities | activities | Active |
| Notification | notifications | notifications | Active |
| PasswordReset | passwordresets | passwordResets | Active |
| Report | reports | reports | Orphan schema and seed data only |

## Shared schema conventions

- Most schemas use timestamps, disable the version key, and include optional createdBy/updatedBy ObjectId references to User. PasswordReset has timestamps but no audit fields.
- Shared toJSON transformation emits id as a string, removes _id, and removes passwordHash. User.passwordHash is select:false.
- No schema uses embedded subdocuments. Relations use ObjectId references where present; several owner/assignee values are denormalized strings.
- Mongoose strict mode is enabled by default and discards undeclared fields in model create/update operations.
- Unless listed otherwise, fields not marked required are optional.

## Schemas and fields

### User

| Field | Type and constraints |
| --- | --- |
| name | String, required, trimmed |
| email | String, required, unique, lowercase, trimmed, indexed |
| passwordHash | String, required, select:false |
| role | String, required, indexed; Administrator, Manager, Sales Executive, Customer Support Executive |
| region | String, default Global |
| status | String, default Active, indexed; Active or Inactive |
| avatar | Optional String |
| refreshTokenVersion | Number, default 0 |
| createdBy, updatedBy | Optional ObjectId ref User |
| createdAt, updatedAt | Automatic timestamps |

Virtual password setter hashes with bcryptjs cost 12; comparePassword checks the stored hash.

### Lead

| Field | Type and constraints |
| --- | --- |
| name | String, required, trimmed |
| company | String, required, trimmed, indexed |
| email | String, required, lowercase, trimmed, indexed; no unique schema index |
| phone | String, required, trimmed |
| source | String, required, indexed |
| status | String, default New, indexed; New, Contacted, Interested, Qualified, Proposal Sent, Negotiation, Converted, Lost |
| category | String, default Mid Market, indexed; Strategic, Enterprise, Mid Market, SMB |
| priority | String, default Medium, indexed; High, Medium, Low |
| industry | String, default Other, indexed |
| address | String, default empty |
| value | Number, default 0, minimum 0 |
| ownerId | Optional ObjectId ref User |
| owner | String, required, indexed; denormalized display name |
| nextFollowUp, expectedClose | Optional Date |
| notes | Optional String |
| convertedCustomer | Optional ObjectId ref Customer |
| audit fields and timestamps | As above |

Text index: company, name, email, owner.

### Customer

| Field | Type and constraints |
| --- | --- |
| name | String, required, trimmed |
| company | String, required, trimmed, indexed |
| email | String, required, lowercase, trimmed, unique |
| phone | String, required, trimmed |
| address | String, default empty |
| category | String, default Mid Market, indexed; Strategic, Enterprise, Mid Market, SMB |
| industry | String, default Other, indexed |
| owner | String, required, indexed |
| salesExecutive | Optional ObjectId ref User |
| status | String, default Active, indexed; Active, Renewal, At Risk, Inactive |
| value | Number, default 0, minimum 0 |
| lastContact | Optional Date |
| notes | Optional String |
| sourceLeadId | Optional ObjectId ref Lead, default null, indexed |
| audit fields and timestamps | As above |

Text index: company, name, email.

### Task

| Field | Type and constraints |
| --- | --- |
| title | String, required, trimmed |
| relatedTo | String, required, indexed; free-text relation |
| assignee | String, required, indexed; display name/email, not a User ref |
| type | String, default Follow-up, indexed; Follow-up, Meeting, Proposal, Support, Call |
| dueDate | Date, required, indexed |
| priority | String, default Medium, indexed; High, Medium, Low |
| status | String, default Pending, indexed; Pending, In Progress, Completed |
| audit fields and timestamps | As above |

Text index: title, relatedTo, assignee.

### Campaign

| Field | Type and constraints |
| --- | --- |
| name | String, required, trimmed, indexed |
| type | String, required, indexed; Email, WhatsApp, SMS, Social Media, Referral, Event, Cold Calling, Other |
| status | String, default Draft, indexed; Draft, Active, Paused, Completed, Cancelled |
| owner | String, required, indexed |
| customer | Optional ObjectId ref Customer, default null, indexed |
| startDate, endDate | Date, both required; no start-before-end rule |
| description | String, default empty |
| leadsGenerated, convertedCustomers | Number, default 0, minimum 0 |
| audit fields and timestamps | As above |

Text index: name, owner, type.

### Communication

| Field | Type and constraints |
| --- | --- |
| type | String, required, indexed; Call, Email, WhatsApp, Ticket, Meeting |
| subject | String, required, trimmed |
| receiverName | String, default empty |
| linkedTo | String, required, indexed |
| customer | Optional ObjectId ref Customer |
| lead | Optional ObjectId ref Lead |
| owner | String, required, indexed |
| date | Date, required, indexed |
| outcome | Optional String |
| audit fields and timestamps | As above |

Text index: subject, linkedTo, owner.

**Schema mismatch:** Services also pass body, from, to, status, messageId, sentiment, and isInternal. MongoDB strict mode strips these fields; memoryStore keeps them. Stored email/note history can therefore differ by persistence mode.

### FollowUp

| Field | Type and constraints |
| --- | --- |
| relatedType | String, required, indexed; Lead or Customer |
| relatedName | String, required, indexed |
| customer, lead | Optional ObjectId refs to Customer and Lead |
| reminderAt | Date, required, indexed |
| notes | String, required |
| outcome | String, default Scheduled |
| nextFollowUp | Optional Date |
| owner | String, required, indexed |
| audit fields and timestamps | As above |

### Activity

| Field | Type and constraints |
| --- | --- |
| label | String, required |
| detail | String, required |
| actor | String, required |
| tone | String, default primary; success, primary, warning, danger, info |
| relatedType | Optional String |
| relatedId | Optional ObjectId; no ref specified |
| audit fields and timestamps | As above |

Text index: label, detail, actor.

### Notification

| Field | Type and constraints |
| --- | --- |
| title, message | String, both required |
| type | String, default System, indexed; Follow-up, Assignment, Deal, Ticket, System |
| read | Boolean, default false, indexed |
| user | Optional ObjectId ref User |
| audit fields and timestamps | As above |

### PasswordReset

| Field | Type and constraints |
| --- | --- |
| user | Optional ObjectId ref User, indexed |
| email | String, required, lowercase, indexed |
| tokenHash | String, required |
| expiresAt | Date, required, TTL index with expireAfterSeconds 0 |
| usedAt | Optional Date |
| createdAt, updatedAt | Automatic timestamps |

Application code generates a random reset token and stores its SHA-256 hash; it checks usedAt/expiry and then records usedAt. Memory mode does not TTL-delete expired records, but reset lookup filters out expired entries.

### Report

| Field | Type and constraints |
| --- | --- |
| name | String, required |
| type | String, required, indexed; Customer, Lead, Sales, Follow-up, Revenue, Activity |
| period | String, default Monthly; Daily, Weekly, Monthly, Quarterly, Yearly |
| generatedBy | String, required |
| fileUrl | Optional String |
| summary | Optional Mixed |
| audit fields and timestamps | As above |

No active service, import, route, or frontend persistence integration was found. The schema file alone does not establish that a reports collection is registered or exists.

## Relationships and ownership

- Lead.ownerId → User; Lead.owner is a separate denormalized name.
- Lead.convertedCustomer → Customer and Customer.sourceLeadId → Lead link conversion records.
- Customer.salesExecutive → User; Customer.owner is denormalized.
- Campaign.customer → Customer.
- Communication.lead → Lead and Communication.customer → Customer; Communication.owner is denormalized.
- FollowUp.lead → Lead and FollowUp.customer → Customer; FollowUp.owner is denormalized.
- Task.assignee is a string matched against authenticated user's name or email.
- Notification.user → User.
- Activity.relatedId is an ObjectId without a declared ref; audit actor references are optional User ObjectIds.
- User deletion has no general cascade cleanup for related records in the route/service implementation.

## Validation, indexes, and integrity

- User.email and Customer.email have unique indexes. Lead.email has no unique schema index; service code checks duplicates separately, so concurrent creates may race.
- Customer service checks duplicate email on create/update. Lead service checks duplicates within leads only. There is no cross-collection uniqueness.
- Mongoose enforces declared required fields, enums, minimums, casts, unique indexes, and strict schema behavior. Memory mode has no equivalent schema validation.
- Express validators cover selected auth, lead, customer, campaign-create, and task-create fields. Generic activity/follow-up/communication/notification/user routes and campaign updates have no route-level body validation.
- Generic Mongo updates use runValidators, but update payload fields are not consistently allowlisted.
- Mongo list search builds a regex from raw user input. Memory list search is lowercase substring matching.
- Lead conversion and reversion write lead/customer separately without a database transaction.
- Entity deletes do not generally clean all related references; campaign enrichment degrades a missing customer reference to null/fallback.

## Memory mode and data seeding

- server/src/data/memoryStore.js holds mutable arrays in process memory, generates short UUID-based IDs, and implements basic substring search, filters, sort, and pagination.
- Data starts from server/src/data/seed.js and is lost on process restart.
- client/src/data/mockData.js is a separate browser dataset; its sample IDs/content do not match server memory seed records.
- Some services manually duplicate a few checks, but memory mode does not apply schema enums, required values, minimums, unique indexes, or strict field filtering.
- Generic output normalization removes password/passwordHash, but this is not input validation.
- Services check isMongoReady at request time. If Mongo drops after startup, later requests may switch to a separate in-memory state and mix disconnected persistence with demo records.
- server/src/seed.js is a separate Mongo seed command. It upserts four demo accounts and resets password/status for existing matches; it was not run and must not target a shared/live database.

## Connection configuration

- server/src/config/env.js reads MONGODB_URI through dotenv.
- If MONGODB_URI is missing, server starts in memory mode.
- If Mongo connection fails outside production, server logs and starts memory mode; in production it rethrows and startup exits.
- Connection options: maxPoolSize 10, minPoolSize 2, connectTimeoutMS 5000, socketTimeoutMS 45000; autoIndex is disabled in production.
- PasswordReset declares a TTL index. Other indexes include user email/role/status, entity status/type/category/owner/assignee/date fields, and the text indexes listed above. Production index provisioning needs separate verification because autoIndex is disabled.
- No collection name or live index state was verified against an actual database.

## Database test targets for a later approved phase

1. Use a disposable MongoDB database and verify collection/index names without altering a live/shared database.
2. Compare Mongo and memory behavior for required/enum/duplicate/cast/empty/unknown fields.
3. Verify reset-token TTL, one-time use, and behavior after the associated user is deleted.
4. Verify lead conversion/reversion consistency, shared/manual customer links, and concurrent conversion.
5. Verify user rename propagation and references after deletes.
6. Verify production index provisioning.
7. Confirm whether per-user/region scoping is required for leads, customers, campaigns, communications, activities, and reports.

No database operation was performed while writing this document.
