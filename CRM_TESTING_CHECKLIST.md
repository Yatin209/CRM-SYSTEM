# NexaCRM Comprehensive Testing Checklist

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Purpose:** Complete testing checklist for QA validation covering all modules, features, API endpoints, database operations, security, and edge cases.

---

## Table of Contents

1. [Testing Overview](#testing-overview)
2. [Pre-Testing Setup](#pre-testing-setup)
3. [Authentication & Authorization Testing](#authentication--authorization-testing)
4. [Dashboard Module Testing](#dashboard-module-testing)
5. [Leads Module Testing](#leads-module-testing)
6. [Pipeline Module Testing](#pipeline-module-testing)
7. [Customers Module Testing](#customers-module-testing)
8. [Tasks Module Testing](#tasks-module-testing)
9. [Campaigns Module Testing](#campaigns-module-testing)
10. [Communications Module Testing](#communications-module-testing)
11. [Notifications Module Testing](#notifications-module-testing)
12. [Users Module Testing](#users-module-testing)
13. [Analytics Module Testing](#analytics-module-testing)
14. [Settings Module Testing](#settings-module-testing)
15. [Follow-ups Module Testing](#follow-ups-module-testing)
16. [Activity Log Testing](#activity-log-testing)
17. [API Endpoint Testing](#api-endpoint-testing)
18. [Database Operations Testing](#database-operations-testing)
19. [Role-Based Access Control Testing](#role-based-access-control-testing)
20. [Security Testing](#security-testing)
21. [Performance Testing](#performance-testing)
22. [Integration Testing](#integration-testing)
23. [Edge Cases & Error Scenarios](#edge-cases--error-scenarios)
24. [Known Issues to Verify](#known-issues-to-verify)

---

## Testing Overview

### Test Environment Requirements
- Backend server running (Node.js/Express)
- MongoDB connection (or in-memory mode)
- Frontend application running (React/Vite)
- Test user accounts for each role
- Sample data loaded (via seed script)
- Email service configured (optional for email tests)

### User Roles for Testing
- **Administrator** - Full access
- **Manager** - Limited admin access
- **Sales Executive** - Sales-focused access
- **Customer Support Executive** - Support-focused access

### Test Data Requirements
- Minimum 10 users (2-3 per role)
- Minimum 20 leads across all pipeline stages
- Minimum 10 customers
- Minimum 15 tasks (assigned to different users)
- Minimum 5 campaigns
- Minimum 10 communications
- Minimum 5 follow-ups

### Testing Methodology
- ✅ **Pass** - Feature works as expected
- ❌ **Fail** - Feature does not work as expected
- ⚠️ **Issue** - Feature works but has known issues
- 🔄 **Retest** - Needs retesting after fix
- ⏭️ **Skip** - Not implemented/applicable

---

## Pre-Testing Setup

### Environment Verification
- [ ] Backend server starts without errors
- [ ] Frontend application loads successfully
- [ ] Database connection established
- [ ] Environment variables properly configured
- [ ] CORS configuration allows frontend requests
- [ ] Port configurations match (backend 5000, frontend 5173 by default)

### Test User Accounts
Create test accounts for each role:

| Email | Password | Role | Purpose |
|-------|----------|------|---------|
| admin@test.com | Admin@123 | Administrator | Full access testing |
| manager@test.com | Manager@123 | Manager | Manager role testing |
| sales@test.com | Sales@123 | Sales Executive | Sales role testing |
| support@test.com | Support@123 | Customer Support Executive | Support role testing |

### Sample Data Loading
- [ ] Run seed script: `npm run seed`
- [ ] Verify leads created across all stages
- [ ] Verify customers created
- [ ] Verify tasks assigned to different users
- [ ] Verify campaigns with various statuses
- [ ] Verify communications logged

---

## Authentication & Authorization Testing

### Login Functionality

#### Test Cases
- [ ] **TC-AUTH-001:** Login with valid credentials (all roles)
  - Expected: Successful login, redirect to dashboard, JWT token stored
  
- [ ] **TC-AUTH-002:** Login with invalid email
  - Expected: Error message "Invalid credentials"
  
- [ ] **TC-AUTH-003:** Login with invalid password
  - Expected: Error message "Invalid credentials"
  
- [ ] **TC-AUTH-004:** Login with empty fields
  - Expected: Validation errors displayed
  
- [ ] **TC-AUTH-005:** Login with malformed email
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-AUTH-006:** Login with password < 6 characters
  - Expected: Validation error (backend requires min 6)
  
- [ ] **TC-AUTH-007:** Rate limiting - 11 failed login attempts
  - Expected: "Too many login attempts" error after 10 attempts
  
- [ ] **TC-AUTH-008:** Rate limiting - Wait 15 minutes and retry
  - Expected: Can login again after rate limit window
  
- [ ] **TC-AUTH-009:** Login with inactive user account
  - Expected: Login succeeds (no status check in auth)
  
- [ ] **TC-AUTH-010:** Inspect Network tab for JWT token
  - Expected: Access token in response body, refresh token in httpOnly cookie

### Logout Functionality

#### Test Cases
- [ ] **TC-AUTH-011:** Logout while logged in
  - Expected: Redirect to login, tokens cleared, cannot access protected routes
  
- [ ] **TC-AUTH-012:** Logout without login
  - Expected: No error, already on login page
  
- [ ] **TC-AUTH-013:** Access protected route after logout
  - Expected: Redirect to login with "Authentication required" error

### Password Reset

#### Test Cases
- [ ] **TC-AUTH-014:** Request password reset with valid email
  - Expected: Success message (generic to avoid enumeration), email sent if email service configured
  
- [ ] **TC-AUTH-015:** Request password reset with non-existent email
  - Expected: Same success message (security: avoid account enumeration)
  
- [ ] **TC-AUTH-016:** Request password reset with invalid email format
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-AUTH-017:** Reset password with valid token and strong password
  - Expected: Password updated, success message, can login with new password
  
- [ ] **TC-AUTH-018:** Reset password with expired token (>30 minutes old)
  - Expected: Error "Invalid or expired token"
  
- [ ] **TC-AUTH-019:** Reset password with already-used token
  - Expected: Error "Invalid or expired token"
  
- [ ] **TC-AUTH-020:** Reset password with weak password (no symbol)
  - Expected: Validation error (backend requires strong password)
  
- [ ] **TC-AUTH-021:** Reset password with token < 20 characters
  - Expected: Validation error "Invalid token format"

### Session Management

#### Test Cases
- [ ] **TC-AUTH-022:** Access token expiration
  - Expected: After expiration, automatic refresh or redirect to login
  
- [ ] **TC-AUTH-023:** Refresh token rotation
  - Expected: New access token obtained without re-login
  
- [ ] **TC-AUTH-024:** Concurrent sessions in multiple tabs
  - Expected: Both tabs remain authenticated
  
- [ ] **TC-AUTH-025:** Logout from one tab affects other tabs
  - Expected: Other tabs should detect logout on next API call

### Authorization Testing

#### Test Cases
- [ ] **TC-AUTH-026:** Access admin-only route as Manager
  - Expected: 403 Forbidden "You do not have permission"
  
- [ ] **TC-AUTH-027:** Access sales route as Customer Support Executive
  - Expected: 403 Forbidden
  
- [ ] **TC-AUTH-028:** Access API endpoint without authentication token
  - Expected: 401 Unauthorized "Authentication required"
  
- [ ] **TC-AUTH-029:** Access API endpoint with malformed token
  - Expected: 401 Unauthorized "Session expired"
  
- [ ] **TC-AUTH-030:** Access API endpoint with expired token
  - Expected: 401 Unauthorized "Session expired"

---

## Dashboard Module Testing

### Page Load

#### Test Cases
- [ ] **TC-DASH-001:** Load dashboard as Administrator
  - Expected: All widgets visible, data loads, no errors
  
- [ ] **TC-DASH-002:** Load dashboard as Manager
  - Expected: All widgets visible, data loads
  
- [ ] **TC-DASH-003:** Load dashboard as Sales Executive
  - Expected: Sales-relevant widgets visible, own data shown
  
- [ ] **TC-DASH-004:** Load dashboard as Customer Support Executive
  - Expected: Support-relevant widgets visible, own data shown

### Stat Cards

#### Test Cases
- [ ] **TC-DASH-005:** Total Leads count accuracy
  - Expected: Count matches actual lead count in database
  
- [ ] **TC-DASH-006:** Converted Customers count accuracy
  - Expected: Count matches customers with status="Converted" leads
  
- [ ] **TC-DASH-007:** Active Campaigns count accuracy
  - Expected: Count matches campaigns with status="Active"
  
- [ ] **TC-DASH-008:** Total Revenue calculation
  - Expected: Sum of customer values displayed correctly
  
- [ ] **TC-DASH-009:** Tasks Pending count
  - Expected: Count matches tasks with status="Pending"
  
- [ ] **TC-DASH-010:** Follow-ups Due count
  - Expected: Count matches tasks due today/upcoming

### Charts

#### Test Cases
- [ ] **TC-DASH-011:** Lead Pipeline Bar Chart renders
  - Expected: Chart displays with 8 bars (one per stage), counts match data
  
- [ ] **TC-DASH-012:** Revenue Trend Chart renders
  - Expected: Line chart displays monthly/quarterly revenue
  
- [ ] **TC-DASH-013:** Campaign Status Pie Chart renders
  - Expected: Pie slices for each status, percentages sum to 100%
  
- [ ] **TC-DASH-014:** Empty state when no data
  - Expected: "No data available" message instead of empty chart
  
- [ ] **TC-DASH-015:** Chart tooltips on hover
  - Expected: Detailed information displayed on hover

### Recent Activity Feed

#### Test Cases
- [ ] **TC-DASH-016:** Recent activities display
  - Expected: Last 10-20 activities shown, sorted newest first
  
- [ ] **TC-DASH-017:** Activity types shown correctly
  - Expected: Icons and colors match activity type/tone
  
- [ ] **TC-DASH-018:** Activity timestamp format
  - Expected: Relative time (e.g., "2 hours ago") or absolute date
  
- [ ] **TC-DASH-019:** Empty state when no activities
  - Expected: "No recent activity" message displayed

### Upcoming Follow-ups Widget

#### Test Cases
- [ ] **TC-DASH-020:** Next 5 follow-ups displayed
  - Expected: Sorted by due date (ascending), limited to 5
  
- [ ] **TC-DASH-021:** Overdue follow-ups highlighted
  - Expected: Red styling for tasks past due date
  
- [ ] **TC-DASH-022:** Today's follow-ups labeled "Today"
  - Expected: "Today" label instead of date
  
- [ ] **TC-DASH-023:** Tomorrow's follow-ups labeled "Tomorrow"
  - Expected: "Tomorrow" label instead of date
  
- [ ] **TC-DASH-024:** Priority badges display correctly
  - Expected: Color-coded badges (High=red, Medium=orange, Low=green)
  
- [ ] **TC-DASH-025:** Empty state when no follow-ups
  - Expected: "No upcoming follow-ups" or "All caught up" message

### Quick Actions

#### Test Cases
- [ ] **TC-DASH-026:** "Add Lead" button opens modal
  - Expected: Lead form modal opens without page navigation
  
- [ ] **TC-DASH-027:** "Add Customer" button opens modal
  - Expected: Customer form modal opens
  
- [ ] **TC-DASH-028:** "Create Task" button opens modal
  - Expected: Task form modal opens
  
- [ ] **TC-DASH-029:** "Launch Campaign" button opens modal
  - Expected: Campaign form modal opens
  
- [ ] **TC-DASH-030:** Create lead from dashboard quick action
  - Expected: Lead created, dashboard refreshes, new lead appears in counts
  
- [ ] **TC-DASH-031:** Cancel modal without saving
  - Expected: Modal closes, no data created, dashboard unchanged

### Data Refresh

#### Test Cases
- [ ] **TC-DASH-032:** Manual refresh button
  - Expected: All data reloads, spinner shown during load
  
- [ ] **TC-DASH-033:** Auto-refresh on window focus
  - Expected: Data refreshes when switching back to tab
  
- [ ] **TC-DASH-034:** Dashboard updates after creating entity
  - Expected: Stat cards and charts update immediately

---

## Leads Module Testing

### List View

#### Test Cases
- [ ] **TC-LEAD-001:** Load leads page as Sales Executive
  - Expected: Leads table displays with all columns, pagination works
  
- [ ] **TC-LEAD-002:** Load leads page as Customer Support Executive
  - Expected: 403 Forbidden or no access (leads not accessible to support role)
  
- [ ] **TC-LEAD-003:** Empty state when no leads
  - Expected: "No leads found" message with "Add Lead" button
  
- [ ] **TC-LEAD-004:** Pagination with >20 leads
  - Expected: Pagination controls appear, 20 leads per page default

### Create Lead

#### Test Cases
- [ ] **TC-LEAD-005:** Open "Add Lead" modal
  - Expected: Modal opens with empty form, all fields visible
  
- [ ] **TC-LEAD-006:** Create lead with all required fields
  - Expected: Lead created, success notification, modal closes, lead appears in table
  
- [ ] **TC-LEAD-007:** Create lead with missing name
  - Expected: Validation error "Customer name is required"
  
- [ ] **TC-LEAD-008:** Create lead with missing company
  - Expected: Validation error "Company is required"
  
- [ ] **TC-LEAD-009:** Create lead with invalid email
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-LEAD-010:** Create lead with phone < 8 characters
  - Expected: Validation error "Mobile number is required"
  
- [ ] **TC-LEAD-011:** Create lead with missing source
  - Expected: Validation error "Source is required"
  
- [ ] **TC-LEAD-012:** Create lead with value < 1
  - Expected: Validation error "Value is required" (min 1)
  
- [ ] **TC-LEAD-013:** Create lead with negative value
  - Expected: Validation error or value rejected
  
- [ ] **TC-LEAD-014:** Create lead with invalid status
  - Expected: Validation error (must be one of 8 valid statuses)
  
- [ ] **TC-LEAD-015:** Create lead with all optional fields
  - Expected: Lead created with all data saved correctly
  
- [ ] **TC-LEAD-016:** Create duplicate lead (same email)
  - Expected: Lead created (no unique constraint on lead email)

### Edit Lead

#### Test Cases
- [ ] **TC-LEAD-017:** Click "Edit" button on lead row
  - Expected: Modal opens pre-filled with existing lead data
  
- [ ] **TC-LEAD-018:** Update lead name and save
  - Expected: Lead updated, success notification, table refreshes with new name
  
- [ ] **TC-LEAD-019:** Update lead status to "Contacted"
  - Expected: Status updated, no customer created
  
- [ ] **TC-LEAD-020:** Update lead status to "Converted"
  - Expected: Lead status updated, customer created and linked, response includes customer
  
- [ ] **TC-LEAD-021:** Update lead status from "Converted" back to "Interested"
  - Expected: Lead reverted, linked customer deleted, response includes removedCustomerId
  
- [ ] **TC-LEAD-022:** Update lead value to negative number
  - Expected: Validation error "Lead value must be zero or a positive number"
  
- [ ] **TC-LEAD-023:** Update lead email to invalid format
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-LEAD-024:** Cancel edit without saving
  - Expected: Modal closes, no changes saved, table unchanged

### Delete Lead

#### Test Cases
- [ ] **TC-LEAD-025:** Click "Delete" button as Sales Executive
  - Expected: No delete button (delete requires Admin/Manager)
  
- [ ] **TC-LEAD-026:** Click "Delete" button as Administrator
  - Expected: Confirmation popover appears with lead name
  
- [ ] **TC-LEAD-027:** Confirm lead deletion
  - Expected: Lead deleted, success notification, removed from table
  
- [ ] **TC-LEAD-028:** Cancel lead deletion
  - Expected: Popover closes, lead not deleted, remains in table
  
- [ ] **TC-LEAD-029:** Delete lead with linked customer
  - Expected: Lead deleted, customer remains (no cascade delete)
  
- [ ] **TC-LEAD-030:** Delete non-existent lead (direct API call)
  - Expected: 404 Not Found error

### Search and Filter

#### Test Cases
- [ ] **TC-LEAD-031:** Search leads by name
  - Expected: Results filtered in real-time (500ms debounce), matching leads shown
  
- [ ] **TC-LEAD-032:** Search leads by company
  - Expected: Leads with matching company name displayed
  
- [ ] **TC-LEAD-033:** Search leads by email
  - Expected: Leads with matching email displayed
  
- [ ] **TC-LEAD-034:** Search leads by owner
  - Expected: Leads owned by matching user displayed
  
- [ ] **TC-LEAD-035:** Search with no matches
  - Expected: Empty state "No leads found" displayed
  
- [ ] **TC-LEAD-036:** Clear search field
  - Expected: All leads displayed again
  
- [ ] **TC-LEAD-037:** Filter by status "New"
  - Expected: Only leads with status "New" displayed
  
- [ ] **TC-LEAD-038:** Filter by status "All"
  - Expected: All leads displayed regardless of status
  
- [ ] **TC-LEAD-039:** Combine search and status filter
  - Expected: Leads matching both search AND status filter displayed
  
- [ ] **TC-LEAD-040:** Search with special characters
  - Expected: Search works without errors (no regex injection)

### Export

#### Test Cases
- [ ] **TC-LEAD-041:** Click "Export CSV" button
  - Expected: CSV file downloads with filename "nexacrm-leads-YYYY-MM-DD.csv"
  
- [ ] **TC-LEAD-042:** Verify CSV contents
  - Expected: All visible leads included with all columns
  
- [ ] **TC-LEAD-043:** Export with active filters
  - Expected: Only filtered leads included in CSV
  
- [ ] **TC-LEAD-044:** Export with no leads
  - Expected: CSV with headers only or empty file

### Lead Conversion

#### Test Cases
- [ ] **TC-LEAD-045:** Convert lead via status change to "Converted"
  - Expected: Customer created with lead data, Lead.convertedCustomer linked, Customer.sourceLeadId linked
  
- [ ] **TC-LEAD-046:** Convert lead via API endpoint POST /api/leads/:id/convert
  - Expected: Response includes both lead and customer objects
  
- [ ] **TC-LEAD-047:** Convert already converted lead
  - Expected: Error or no-op (lead already has convertedCustomer)
  
- [ ] **TC-LEAD-048:** Verify customer data after conversion
  - Expected: Customer has same name, company, email, phone, value, owner as lead
  
- [ ] **TC-LEAD-049:** Revert converted lead (status change from Converted to other)
  - Expected: Linked customer deleted, Lead.convertedCustomer cleared

---

## Pipeline Module Testing

### Kanban Board Display

#### Test Cases
- [ ] **TC-PIPE-001:** Load pipeline page
  - Expected: 8 columns displayed (one per stage), leads distributed correctly
  
- [ ] **TC-PIPE-002:** Verify stage order
  - Expected: New → Contacted → Interested → Qualified → Proposal Sent → Negotiation → Converted → Lost
  
- [ ] **TC-PIPE-003:** Verify stage icons and colors
  - Expected: Each stage has distinct icon and color class
  
- [ ] **TC-PIPE-004:** Empty column display
  - Expected: "No leads" message in columns with zero leads
  
- [ ] **TC-PIPE-005:** Column header shows lead count
  - Expected: Count of leads in each column displayed
  
- [ ] **TC-PIPE-006:** Column header shows total value
  - Expected: Sum of lead values in each column displayed

### Lead Cards

#### Test Cases
- [ ] **TC-PIPE-007:** Lead card displays lead name
  - Expected: Lead name shown in bold
  
- [ ] **TC-PIPE-008:** Lead card displays company
  - Expected: Company name shown below lead name
  
- [ ] **TC-PIPE-009:** Lead card displays value
  - Expected: Value formatted as currency (e.g., "$10,000")
  
- [ ] **TC-PIPE-010:** Lead card displays priority badge
  - Expected: Priority badge with correct color
  
- [ ] **TC-PIPE-011:** Lead card displays owner
  - Expected: Owner name shown
  
- [ ] **TC-PIPE-012:** Lead card displays last activity timestamp
  - Expected: Relative time or date shown
  
- [ ] **TC-PIPE-013:** Drag handle visible on lead card
  - Expected: GripVertical icon shown for dragging

### Drag and Drop

#### Test Cases
- [ ] **TC-PIPE-014:** Drag lead from "New" to "Contacted"
  - Expected: Card moves visually, API call made, lead status updated to "Contacted"
  
- [ ] **TC-PIPE-015:** Drag lead forward multiple stages (New → Qualified)
  - Expected: Card moves, status updated, no intermediate stages skipped
  
- [ ] **TC-PIPE-016:** Drag lead backward (Interested → Contacted)
  - Expected: Card moves, status downgraded, no customer created
  
- [ ] **TC-PIPE-017:** Drag lead to "Converted" stage
  - Expected: Lead converted, customer created, card remains in Converted column
  
- [ ] **TC-PIPE-018:** Drag lead from "Converted" back to "Interested"
  - Expected: Lead reverted, customer deleted, card moves back
  
- [ ] **TC-PIPE-019:** Drag lead to "Lost" stage
  - Expected: Lead marked as lost, card moves to Lost column
  
- [ ] **TC-PIPE-020:** Failed drag (API error)
  - Expected: Card reverts to original position, error notification shown
  
- [ ] **TC-PIPE-021:** Drag lead within same column
  - Expected: No API call, visual position may change
  
- [ ] **TC-PIPE-022:** Concurrent drag operations
  - Expected: Both operations process correctly, pipeline updates

### Filtering

#### Test Cases
- [ ] **TC-PIPE-023:** Click "Show Filters" button
  - Expected: Filter panel expands with all filter options
  
- [ ] **TC-PIPE-024:** Filter by stage "Contacted"
  - Expected: Only "Contacted" column shows leads, others empty
  
- [ ] **TC-PIPE-025:** Filter by owner "Me"
  - Expected: Only leads assigned to current user shown across all stages
  
- [ ] **TC-PIPE-026:** Filter by owner "Unassigned"
  - Expected: Only leads without ownerId shown
  
- [ ] **TC-PIPE-027:** Filter by source
  - Expected: Only leads from selected source shown
  
- [ ] **TC-PIPE-028:** Filter by priority "High"
  - Expected: Only high priority leads shown
  
- [ ] **TC-PIPE-029:** Filter by industry
  - Expected: Only leads from selected industry shown
  
- [ ] **TC-PIPE-030:** Filter by value range (min/max)
  - Expected: Only leads within value range shown
  
- [ ] **TC-PIPE-031:** Filter by "Created Within" last 7 days
  - Expected: Only recently created leads shown
  
- [ ] **TC-PIPE-032:** Filter by "Activity Within" last 30 days
  - Expected: Only leads with recent activity shown
  
- [ ] **TC-PIPE-033:** Combine multiple filters
  - Expected: Leads matching ALL filter criteria shown
  
- [ ] **TC-PIPE-034:** Active filter count badge
  - Expected: Badge shows number of active filters (e.g., "3")
  
- [ ] **TC-PIPE-035:** Click "Clear Filters" button
  - Expected: All filters reset to defaults, all leads displayed again

### Search

#### Test Cases
- [ ] **TC-PIPE-036:** Search leads in pipeline by name
  - Expected: Matching leads shown across all stages, non-matching hidden
  
- [ ] **TC-PIPE-037:** Search with no matches
  - Expected: All columns empty with "No leads" message
  
- [ ] **TC-PIPE-038:** Clear search
  - Expected: All leads displayed again

---

## Customers Module Testing

### List View

#### Test Cases
- [ ] **TC-CUST-001:** Load customers page as Administrator
  - Expected: Customers table displays with all columns, all actions visible
  
- [ ] **TC-CUST-002:** Load customers page as Customer Support Executive
  - Expected: Customers table displays, edit visible, delete hidden
  
- [ ] **TC-CUST-003:** Empty state when no customers
  - Expected: "No customers found" message displayed
  
- [ ] **TC-CUST-004:** Pagination with >20 customers
  - Expected: Pagination controls work correctly

### Create Customer

#### Test Cases
- [ ] **TC-CUST-005:** Open "Add Customer" modal as Sales Executive
  - Expected: Modal opens with empty form
  
- [ ] **TC-CUST-006:** Open "Add Customer" modal as Customer Support Executive
  - Expected: Button visible, modal opens (create allowed for support)
  
- [ ] **TC-CUST-007:** Create customer with all required fields
  - Expected: Customer created, success notification, appears in table
  
- [ ] **TC-CUST-008:** Create customer with missing name
  - Expected: Validation error "Customer name is required"
  
- [ ] **TC-CUST-009:** Create customer with missing company
  - Expected: Validation error "Company is required"
  
- [ ] **TC-CUST-010:** Create customer with invalid email
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-CUST-011:** Create customer with phone < 10 characters
  - Expected: Validation error "Phone number is required"
  
- [ ] **TC-CUST-012:** Create customer with duplicate email
  - Expected: 409 Conflict error "Email already exists"
  
- [ ] **TC-CUST-013:** Create customer with value < 1
  - Expected: Validation error "Value is required"
  
- [ ] **TC-CUST-014:** Create customer with all optional fields
  - Expected: Customer created with all data saved

### Edit Customer

#### Test Cases
- [ ] **TC-CUST-015:** Click "Edit" button on customer row
  - Expected: Modal opens pre-filled with customer data
  
- [ ] **TC-CUST-016:** Update customer company and save
  - Expected: Customer updated, table refreshes with new company name
  
- [ ] **TC-CUST-017:** Update customer status to "At Risk"
  - Expected: Status updated, badge color changes to warning
  
- [ ] **TC-CUST-018:** Update customer email to already-used email
  - Expected: 409 Conflict error "Email already exists"
  
- [ ] **TC-CUST-019:** Update customer value
  - Expected: Value updated, displays correctly in table
  
- [ ] **TC-CUST-020:** Update customer as Customer Support Executive
  - Expected: Update succeeds (all CRM roles can edit customers)

### Delete Customer

#### Test Cases
- [ ] **TC-CUST-021:** Delete button visible to Administrator
  - Expected: Delete button shown in actions column
  
- [ ] **TC-CUST-022:** Delete button visible to Manager
  - Expected: Delete button shown
  
- [ ] **TC-CUST-023:** Delete button hidden from Sales Executive
  - Expected: No delete button in actions column
  
- [ ] **TC-CUST-024:** Delete button hidden from Customer Support Executive
  - Expected: No delete button in actions column
  
- [ ] **TC-CUST-025:** Confirm customer deletion as Admin
  - Expected: Customer deleted, removed from table
  
- [ ] **TC-CUST-026:** Delete customer with linked campaigns
  - Expected: Customer deleted, campaign.customer reference becomes null/orphaned

### Search and Filter

#### Test Cases
- [ ] **TC-CUST-027:** Search customers by company name
  - Expected: Matching customers displayed
  
- [ ] **TC-CUST-028:** Search customers by contact name
  - Expected: Matching customers displayed
  
- [ ] **TC-CUST-029:** Search customers by email
  - Expected: Matching customers displayed
  
- [ ] **TC-CUST-030:** Search customers by owner
  - Expected: Matching customers displayed
  
- [ ] **TC-CUST-031:** Filter by category "Enterprise"
  - Expected: Only Enterprise customers shown
  
- [ ] **TC-CUST-032:** Filter by category "All"
  - Expected: All customers shown
  
- [ ] **TC-CUST-033:** Combine search and category filter
  - Expected: Customers matching both criteria shown

### Export

#### Test Cases
- [ ] **TC-CUST-034:** Export customers to CSV
  - Expected: CSV file downloads with all customers
  
- [ ] **TC-CUST-035:** Verify CSV column headers
  - Expected: Headers match table columns

### Customer Detail Modal

#### Test Cases
- [ ] **TC-CUST-036:** Click customer link in campaigns page
  - Expected: Customer detail modal opens with full customer info
  
- [ ] **TC-CUST-037:** Customer detail modal shows all fields
  - Expected: Company, name, email, phone, address, category, industry, status, value, owner displayed
  
- [ ] **TC-CUST-038:** Close customer detail modal
  - Expected: Modal closes, returns to previous view

---

## Tasks Module Testing

### List View

#### Test Cases
- [ ] **TC-TASK-001:** Load tasks page as Administrator
  - Expected: All tasks visible, all columns shown including Actions
  
- [ ] **TC-TASK-002:** Load tasks page as Sales Executive
  - Expected: Only tasks assigned to current user visible, no Actions column
  
- [ ] **TC-TASK-003:** Load tasks page as Customer Support Executive
  - Expected: Only assigned tasks visible
  
- [ ] **TC-TASK-004:** Empty state when no tasks assigned
  - Expected: "No tasks found" message displayed
  
- [ ] **TC-TASK-005:** Verify status dropdown visible for assigned tasks
  - Expected: Status shown as dropdown for assignee, as badge for others

### Create Task

#### Test Cases
- [ ] **TC-TASK-006:** Open "Add Task" button as Administrator
  - Expected: Modal opens with empty form
  
- [ ] **TC-TASK-007:** "Add Task" button hidden from non-Admin
  - Expected: Button not visible for Manager, Sales Executive, Customer Support Executive
  
- [ ] **TC-TASK-008:** Create task with all required fields as Admin
  - Expected: Task created, success notification, appears in table
  
- [ ] **TC-TASK-009:** Create task with missing title
  - Expected: Validation error "Task title is required"
  
- [ ] **TC-TASK-010:** Create task with missing relatedTo
  - Expected: Validation error "Related record is required"
  
- [ ] **TC-TASK-011:** Create task with missing assignee
  - Expected: Validation error "Assignee is required"
  
- [ ] **TC-TASK-012:** Create task with invalid due date
  - Expected: Validation error or date picker prevents invalid input
  
- [ ] **TC-TASK-013:** Create task with status not in enum
  - Expected: Validation error "Status must be Pending, In Progress, or Completed"
  
- [ ] **TC-TASK-014:** Verify task activity recorded
  - Expected: Activity log shows task creation

### Update Task Status (As Assignee)

#### Test Cases
- [ ] **TC-TASK-015:** Change task status from "Pending" to "In Progress" as assignee
  - Expected: Status updated immediately, success notification
  
- [ ] **TC-TASK-016:** Change task status to "Completed" as assignee
  - Expected: Status updated, task marked complete
  
- [ ] **TC-TASK-017:** Attempt to change status of non-assigned task as Sales Executive
  - Expected: Status dropdown not visible (read-only badge shown)
  
- [ ] **TC-TASK-018:** Verify status update API call
  - Expected: PATCH /api/tasks/:id with only { status: "..." } sent

### Edit Task (As Administrator)

#### Test Cases
- [ ] **TC-TASK-019:** Click "Edit" button as Administrator
  - Expected: Modal opens pre-filled with task data
  
- [ ] **TC-TASK-020:** Update task title and save
  - Expected: Task updated, table refreshes with new title
  
- [ ] **TC-TASK-021:** Update task assignee
  - Expected: Assignee changed, task visible to new assignee
  
- [ ] **TC-TASK-022:** Update task due date
  - Expected: Due date updated, overdue status recalculated
  
- [ ] **TC-TASK-023:** Update multiple fields at once
  - Expected: All fields updated successfully
  
- [ ] **TC-TASK-024:** Attempt to edit task as non-Admin assignee
  - Expected: Edit button not visible (assignee can only change status via dropdown)

### Delete Task

#### Test Cases
- [ ] **TC-TASK-025:** Delete button visible only to Administrator
  - Expected: Delete button shown in Actions column for Admin only
  
- [ ] **TC-TASK-026:** Delete button hidden from other roles
  - Expected: No delete button for Manager, Sales Executive, Support Executive
  
- [ ] **TC-TASK-027:** Confirm task deletion as Admin
  - Expected: Task deleted, removed from table
  
- [ ] **TC-TASK-028:** Delete task API call as non-Admin
  - Expected: 403 Forbidden "Only administrators can delete tasks"

### Search and Filter

#### Test Cases
- [ ] **TC-TASK-029:** Search tasks by title
  - Expected: Matching tasks displayed
  
- [ ] **TC-TASK-030:** Search tasks by related to
  - Expected: Tasks related to search term displayed
  
- [ ] **TC-TASK-031:** Search tasks by assignee
  - Expected: Tasks assigned to matching user displayed
  
- [ ] **TC-TASK-032:** Filter by status "Pending"
  - Expected: Only pending tasks shown
  
- [ ] **TC-TASK-033:** Filter by status "Completed"
  - Expected: Only completed tasks shown
  
- [ ] **TC-TASK-034:** Filter by status "All"
  - Expected: All tasks shown regardless of status

### Export

#### Test Cases
- [ ] **TC-TASK-035:** Export tasks to CSV
  - Expected: CSV downloads with visible tasks (role-filtered)
  
- [ ] **TC-TASK-036:** Admin export includes all tasks
  - Expected: CSV contains all tasks in system
  
- [ ] **TC-TASK-037:** Non-admin export includes only assigned tasks
  - Expected: CSV contains only tasks assigned to current user

---

## Campaigns Module Testing

### List View

#### Test Cases
- [ ] **TC-CAMP-001:** Load campaigns page as Sales Executive
  - Expected: Campaigns table displays, read-only view (no create/edit/delete buttons)
  
- [ ] **TC-CAMP-002:** Load campaigns page as Manager
  - Expected: Campaigns table displays with Add and Edit buttons, no Delete
  
- [ ] **TC-CAMP-003:** Load campaigns page as Administrator
  - Expected: Campaigns table displays with all action buttons (Add, Edit, Delete)
  
- [ ] **TC-CAMP-004:** Empty state when no campaigns
  - Expected: "No campaigns found" message displayed

### Create Campaign

#### Test Cases
- [ ] **TC-CAMP-005:** Open "Add Campaign" button as Manager
  - Expected: Modal opens with empty form
  
- [ ] **TC-CAMP-006:** "Add Campaign" button hidden from Sales Executive
  - Expected: Button not visible
  
- [ ] **TC-CAMP-007:** Create campaign with all required fields
  - Expected: Campaign created, success notification, appears in table
  
- [ ] **TC-CAMP-008:** Create campaign with missing name
  - Expected: Validation error "Name is required"
  
- [ ] **TC-CAMP-009:** Create campaign with missing type
  - Expected: Validation error "Type is required"
  
- [ ] **TC-CAMP-010:** Create campaign with invalid dates (end before start)
  - Expected: Validation error or date picker prevents selection
  
- [ ] **TC-CAMP-011:** Create campaign with linked customer
  - Expected: Campaign created, customer link stored, customer name displayed in table
  
- [ ] **TC-CAMP-012:** Create campaign without linked customer
  - Expected: Campaign created, "—" displayed in Linked Customers column

### Edit Campaign

#### Test Cases
- [ ] **TC-CAMP-013:** Click "Edit" button as Manager
  - Expected: Modal opens pre-filled with campaign data
  
- [ ] **TC-CAMP-014:** Update campaign name and save
  - Expected: Campaign updated, table refreshes
  
- [ ] **TC-CAMP-015:** Update campaign status to "Active"
  - Expected: Status updated, badge color changes to green
  
- [ ] **TC-CAMP-016:** Update campaign status to "Completed"
  - Expected: Status updated, badge color changes to blue
  
- [ ] **TC-CAMP-017:** Link customer to campaign
  - Expected: Customer linked, customer card appears in table
  
- [ ] **TC-CAMP-018:** Unlink customer from campaign
  - Expected: Customer reference cleared, "—" shown in table
  
- [ ] **TC-CAMP-019:** Edit button hidden from Sales Executive
  - Expected: No edit button visible in Actions column

### Delete Campaign

#### Test Cases
- [ ] **TC-CAMP-020:** Delete button visible only to Administrator
  - Expected: Delete button shown for Admin only
  
- [ ] **TC-CAMP-021:** Delete button hidden from Manager and Sales Executive
  - Expected: No delete button visible
  
- [ ] **TC-CAMP-022:** Confirm campaign deletion as Admin
  - Expected: Campaign deleted, removed from table
  
- [ ] **TC-CAMP-023:** Delete campaign API call as Manager
  - Expected: 403 Forbidden (delete requires Admin)

### Search and Filter

#### Test Cases
- [ ] **TC-CAMP-024:** Search campaigns by name
  - Expected: Matching campaigns displayed
  
- [ ] **TC-CAMP-025:** Search campaigns by type
  - Expected: Campaigns of matching type displayed
  
- [ ] **TC-CAMP-026:** Search campaigns by owner
  - Expected: Campaigns owned by matching user displayed
  
- [ ] **TC-CAMP-027:** Filter by status "Active"
  - Expected: Only active campaigns shown
  
- [ ] **TC-CAMP-028:** Filter by type "Email"
  - Expected: Only email campaigns shown
  
- [ ] **TC-CAMP-029:** Combine status and type filters
  - Expected: Campaigns matching both filters shown
  
- [ ] **TC-CAMP-030:** Filter and search together
  - Expected: Campaigns matching all criteria shown

### Linked Customer Interaction

#### Test Cases
- [ ] **TC-CAMP-031:** Click customer card in campaigns table
  - Expected: Customer detail modal opens with full customer information
  
- [ ] **TC-CAMP-032:** Customer card shows Building2 icon and customer name
  - Expected: Visual card with icon and name displayed
  
- [ ] **TC-CAMP-033:** Campaign with deleted customer
  - Expected: "—" shown instead of card (graceful null handling)

### Campaign Statistics

#### Test Cases
- [ ] **TC-CAMP-034:** Total campaigns stat card accuracy
  - Expected: Count matches total campaigns in database
  
- [ ] **TC-CAMP-035:** Active campaigns stat card accuracy
  - Expected: Count matches campaigns with status="Active"
  
- [ ] **TC-CAMP-036:** Status distribution pie chart
  - Expected: Chart displays with correct percentages for each status
  
- [ ] **TC-CAMP-037:** Empty pie chart when no campaigns
  - Expected: Empty state or "No data" message

### Export

#### Test Cases
- [ ] **TC-CAMP-038:** Export campaigns to CSV
  - Expected: CSV downloads with all visible campaigns
  
- [ ] **TC-CAMP-039:** Verify CSV includes customer names
  - Expected: Linked customer names included in export

---

## Communications Module Testing

### List View

#### Test Cases
- [ ] **TC-COMM-001:** Load communications page
  - Expected: Communications table displays with all columns, loading state shown
  
- [ ] **TC-COMM-002:** Communications sorted by date (newest first)
  - Expected: Most recent communications at top of list
  
- [ ] **TC-COMM-003:** Empty state when no communications
  - Expected: "No communications found" message displayed

### Compose Email

#### Test Cases
- [ ] **TC-COMM-004:** Click "Compose Email" button as Sales Executive
  - Expected: Email composition modal opens
  
- [ ] **TC-COMM-005:** Click "Compose Email" button as Customer Support Executive
  - Expected: Button visible, modal opens
  
- [ ] **TC-COMM-006:** Send email with all required fields
  - Expected: Email sent, communication logged, success notification, table refreshes
  
- [ ] **TC-COMM-007:** Send email with missing "To" field
  - Expected: Validation error "Recipient email required"
  
- [ ] **TC-COMM-008:** Send email with invalid "To" email
  - Expected: Validation error "Valid email address required"
  
- [ ] **TC-COMM-009:** Send email with missing subject
  - Expected: Validation error "Subject is required"
  
- [ ] **TC-COMM-010:** Send email with missing body
  - Expected: Validation error "Message body is required"
  
- [ ] **TC-COMM-011:** Send email with linked lead
  - Expected: Email sent, communication linked to lead
  
- [ ] **TC-COMM-012:** Send email with linked customer
  - Expected: Email sent, communication linked to customer
  
- [ ] **TC-COMM-013:** Verify email service called
  - Expected: Backend sends email via nodemailer (if configured)
  
- [ ] **TC-COMM-014:** Email send failure (SMTP error)
  - Expected: Communication still logged with failed status, user notified
  
- [ ] **TC-COMM-015:** Cancel email composition
  - Expected: Modal closes, no email sent, no communication logged

### Communication History

#### Test Cases
- [ ] **TC-COMM-016:** View lead communication history
  - Expected: GET /api/communications/lead/:leadId/history returns all communications for lead
  
- [ ] **TC-COMM-017:** View customer communication history
  - Expected: GET /api/communications/customer/:customerId/history returns all communications
  
- [ ] **TC-COMM-018:** Communications sorted chronologically
  - Expected: Oldest to newest or newest to oldest based on UI design
  
- [ ] **TC-COMM-019:** Empty history for new lead/customer
  - Expected: Empty array or "No communications" message

### Internal Notes

#### Test Cases
- [ ] **TC-COMM-020:** Add internal note to lead
  - Expected: Note created, not sent as email, logged in communications
  
- [ ] **TC-COMM-021:** Add internal note to customer
  - Expected: Note created and logged
  
- [ ] **TC-COMM-022:** Internal notes visible in communications list
  - Expected: Internal notes appear with appropriate type/icon
  
- [ ] **TC-COMM-023:** Internal notes not emailed
  - Expected: No SMTP call made for internal notes

### Communication Types and Icons

#### Test Cases
- [ ] **TC-COMM-024:** Call type displays Phone icon
  - Expected: Phone icon shown in Channel column
  
- [ ] **TC-COMM-025:** Email type displays Mail icon
  - Expected: Mail icon shown
  
- [ ] **TC-COMM-026:** WhatsApp type displays MessageCircle icon
  - Expected: MessageCircle icon shown
  
- [ ] **TC-COMM-027:** Ticket type displays TicketCheck icon
  - Expected: TicketCheck icon shown
  
- [ ] **TC-COMM-028:** Meeting type displays Video icon
  - Expected: Video icon shown

### CRUD Operations

#### Test Cases
- [ ] **TC-COMM-029:** Create communication via generic POST /api/communications
  - Expected: Communication created, returned in list
  
- [ ] **TC-COMM-030:** Update communication via PATCH /api/communications/:id
  - Expected: Communication updated
  
- [ ] **TC-COMM-031:** Delete communication as Manager
  - Expected: Communication deleted successfully
  
- [ ] **TC-COMM-032:** Delete communication as Sales Executive
  - Expected: 403 Forbidden (delete requires Manager/Admin)

---

## Notifications Module Testing

### Notification Bell

#### Test Cases
- [ ] **TC-NOTIF-001:** Notification bell visible in header
  - Expected: Bell icon displayed in app header for all authenticated users
  
- [ ] **TC-NOTIF-002:** Unread notification count badge
  - Expected: Badge shows count of unread notifications
  
- [ ] **TC-NOTIF-003:** Badge hidden when no unread notifications
  - Expected: No badge or "0" not shown
  
- [ ] **TC-NOTIF-004:** Click notification bell
  - Expected: Dropdown opens showing recent notifications

### Notification List

#### Test Cases
- [ ] **TC-NOTIF-005:** User sees only their own notifications
  - Expected: Notifications filtered to current user (user field matches JWT sub)
  
- [ ] **TC-NOTIF-006:** Notifications sorted by newest first
  - Expected: Most recent notifications at top
  
- [ ] **TC-NOTIF-007:** Empty state when no notifications
  - Expected: "No notifications" message displayed
  
- [ ] **TC-NOTIF-008:** Unread notifications visually distinct
  - Expected: Unread notifications styled differently (bold, background color, etc.)

### Mark as Read

#### Test Cases
- [ ] **TC-NOTIF-009:** Click notification to mark as read
  - Expected: Notification marked read, badge count decrements, visual styling changes
  
- [ ] **TC-NOTIF-010:** Mark all notifications as read
  - Expected: All user notifications marked read, badge disappears
  
- [ ] **TC-NOTIF-011:** Mark already-read notification
  - Expected: No change, no error
  
- [ ] **TC-NOTIF-012:** Verify API call PUT /api/notifications/:id with { read: true }
  - Expected: Request sent with correct body

### Create Notification (Manager/Admin)

#### Test Cases
- [ ] **TC-NOTIF-013:** Create notification as Manager
  - Expected: Notification created, target user receives it
  
- [ ] **TC-NOTIF-014:** Create notification as Administrator
  - Expected: Notification created successfully
  
- [ ] **TC-NOTIF-015:** Create notification as Sales Executive
  - Expected: 403 Forbidden (create requires Manager/Admin)
  
- [ ] **TC-NOTIF-016:** Create notification with missing title
  - Expected: Validation error "Title is required"
  
- [ ] **TC-NOTIF-017:** Create notification with missing message
  - Expected: Validation error "Message is required"

### Delete Notification (Manager/Admin)

#### Test Cases
- [ ] **TC-NOTIF-018:** Delete notification as Manager
  - Expected: Notification deleted
  
- [ ] **TC-NOTIF-019:** Delete notification as Sales Executive
  - Expected: 403 Forbidden
  
- [ ] **TC-NOTIF-020:** Delete non-existent notification
  - Expected: 404 Not Found

### Known Security Issue Testing

#### Test Cases
- [ ] **TC-NOTIF-021:** ⚠️ Access another user's notification by ID as Sales Executive
  - Expected: **ISSUE:** Can access (should return 403)
  - Verification: GET /api/notifications/:id with another user's notification ID
  
- [ ] **TC-NOTIF-022:** ⚠️ Update another user's notification
  - Expected: **ISSUE:** Can update (should return 403)
  - Verification: PUT /api/notifications/:id with read=true for another user's notification
  
- [ ] **TC-NOTIF-023:** ⚠️ Delete another user's notification as Manager
  - Expected: **ISSUE:** Can delete any notification (should check ownership)
  - Verification: DELETE /api/notifications/:id for notification belonging to different user

---

## Users Module Testing

### List View (Admin/Manager)

#### Test Cases
- [ ] **TC-USER-001:** Load users page as Administrator
  - Expected: Users table displays with all columns, all action buttons visible
  
- [ ] **TC-USER-002:** Load users page as Manager
  - Expected: Users table displays, read-only (no Add or Edit buttons)
  
- [ ] **TC-USER-003:** Access users page as Sales Executive
  - Expected: 403 Forbidden or navigation item hidden
  
- [ ] **TC-USER-004:** Access users page as Customer Support Executive
  - Expected: 403 Forbidden or navigation item hidden

### Create User (Admin Only)

#### Test Cases
- [ ] **TC-USER-005:** Click "Add User" button as Administrator
  - Expected: User creation modal opens
  
- [ ] **TC-USER-006:** "Add User" button hidden from Manager
  - Expected: Button not visible
  
- [ ] **TC-USER-007:** Create user with all required fields
  - Expected: User created, password hashed, success notification, appears in table
  
- [ ] **TC-USER-008:** Create user with missing name
  - Expected: Validation error "Name is required"
  
- [ ] **TC-USER-009:** Create user with missing email
  - Expected: Validation error "Email is required"
  
- [ ] **TC-USER-010:** Create user with invalid email format
  - Expected: Validation error "Valid email required"
  
- [ ] **TC-USER-011:** Create user with duplicate email
  - Expected: 409 Conflict or unique constraint error
  
- [ ] **TC-USER-012:** Create user with missing password
  - Expected: Default password assigned or validation error
  
- [ ] **TC-USER-013:** Create user with password < 6 characters
  - Expected: Validation error "Password must be at least 6 characters"
  
- [ ] **TC-USER-014:** Create user with missing role
  - Expected: Validation error "Role is required"
  
- [ ] **TC-USER-015:** Create user with invalid role
  - Expected: Validation error "Role must be one of: Administrator, Manager, Sales Executive, Customer Support Executive"
  
- [ ] **TC-USER-016:** Verify password is bcrypt hashed in database
  - Expected: passwordHash field contains bcrypt hash, not plain text

### Edit User (Admin Only)

#### Test Cases
- [ ] **TC-USER-017:** Click "Edit" button as Administrator
  - Expected: Edit modal opens pre-filled with user data (only role, region, status editable)
  
- [ ] **TC-USER-018:** Edit button hidden from Manager
  - Expected: No edit button visible
  
- [ ] **TC-USER-019:** Update user role
  - Expected: Role updated, user permissions change accordingly
  
- [ ] **TC-USER-020:** Update user region
  - Expected: Region updated successfully
  
- [ ] **TC-USER-021:** Update user status to "Inactive"
  - Expected: Status updated, user marked inactive (note: can still login)
  
- [ ] **TC-USER-022:** Update user status to "Active"
  - Expected: Status updated back to active
  
- [ ] **TC-USER-023:** Verify name propagation to denormalized fields
  - Expected: If user name changed, owner/assignee fields update in related leads/tasks/etc.

### Delete User (Admin Only)

#### Test Cases
- [ ] **TC-USER-024:** Delete user as Administrator
  - Expected: User deleted, removed from table
  
- [ ] **TC-USER-025:** Delete user API call as Manager
  - Expected: 403 Forbidden
  
- [ ] **TC-USER-026:** Delete user with associated leads
  - Expected: User deleted, leads remain with orphaned ownerId (no cascade delete)
  
- [ ] **TC-USER-027:** Delete user with assigned tasks
  - Expected: User deleted, tasks remain with assignee name string

### User Display

#### Test Cases
- [ ] **TC-USER-028:** User avatar displays
  - Expected: Avatar shown if URL provided, placeholder otherwise
  
- [ ] **TC-USER-029:** Role badge colored correctly
  - Expected: Each role has distinct color (from ROLE_COLORS config)
  
- [ ] **TC-USER-030:** Status badge colored correctly
  - Expected: Active=success/green, Inactive=danger/red
  
- [ ] **TC-USER-031:** Module access icons displayed
  - Expected: Icons show which modules user can access based on role

### User Permissions Display

#### Test Cases
- [ ] **TC-USER-032:** Administrator permissions display
  - Expected: Shows access to all modules
  
- [ ] **TC-USER-033:** Manager permissions display
  - Expected: Shows access to most modules except user management actions
  
- [ ] **TC-USER-034:** Sales Executive permissions display
  - Expected: Shows access to Leads, Customers, Pipeline, Campaigns (view), Tasks (assigned)
  
- [ ] **TC-USER-035:** Customer Support Executive permissions display
  - Expected: Shows access to Customers, Tasks (assigned), Communications

---

## Analytics Module Testing

### Page Access

#### Test Cases
- [ ] **TC-ANALY-001:** Access analytics page as Administrator
  - Expected: Analytics page loads with all charts and metrics
  
- [ ] **TC-ANALY-002:** Access analytics page as Manager
  - Expected: Analytics page loads successfully
  
- [ ] **TC-ANALY-003:** Access analytics page as Sales Executive
  - Expected: 403 Forbidden or navigation hidden
  
- [ ] **TC-ANALY-004:** Access analytics page as Customer Support Executive
  - Expected: 403 Forbidden or navigation hidden

### Charts Rendering

#### Test Cases
- [ ] **TC-ANALY-005:** Lead funnel chart displays
  - Expected: Chart shows conversion through pipeline stages
  
- [ ] **TC-ANALY-006:** Revenue trend chart displays
  - Expected: Line/bar chart shows revenue over time
  
- [ ] **TC-ANALY-007:** Campaign performance chart displays
  - Expected: Chart shows campaign metrics
  
- [ ] **TC-ANALY-008:** Task completion rates chart displays
  - Expected: Chart shows percentage of completed tasks
  
- [ ] **TC-ANALY-009:** Customer acquisition chart displays
  - Expected: Chart shows new customers over time
  
- [ ] **TC-ANALY-010:** Industry distribution chart displays
  - Expected: Pie/bar chart shows customers by industry

### Date Range Selection

#### Test Cases
- [ ] **TC-ANALY-011:** Select "Last 7 days" date range
  - Expected: All charts update to show data from last 7 days
  
- [ ] **TC-ANALY-012:** Select "Last 30 days" date range
  - Expected: Charts update to 30-day data
  
- [ ] **TC-ANALY-013:** Select "Last 90 days" date range
  - Expected: Charts update to 90-day data
  
- [ ] **TC-ANALY-014:** Select "Last Year" date range
  - Expected: Charts update to 1-year data
  
- [ ] **TC-ANALY-015:** Custom date range selection
  - Expected: Charts update to selected custom range

### Export Functionality

#### Test Cases
- [ ] **TC-ANALY-016:** Export analytics report
  - Expected: Report file (PDF/CSV) downloads with current data
  
- [ ] **TC-ANALY-017:** Verify export contains all visible charts
  - Expected: Exported report includes all chart data

---

## Settings Module Testing

### Profile Settings

#### Test Cases
- [ ] **TC-SET-001:** Load settings page
  - Expected: Settings page displays with current user data
  
- [ ] **TC-SET-002:** Update display name
  - Expected: Name updated, reflected in header/profile
  
- [ ] **TC-SET-003:** Attempt to change email
  - Expected: Email field disabled or update rejected (email cannot be changed)

### Password Change

#### Test Cases
- [ ] **TC-SET-004:** Change password with valid current password
  - Expected: Password updated, can login with new password
  
- [ ] **TC-SET-005:** Change password with incorrect current password
  - Expected: Error "Current password is incorrect"
  
- [ ] **TC-SET-006:** Change password with weak new password
  - Expected: Validation error (must meet strength requirements)
  
- [ ] **TC-SET-007:** New password and confirm password don't match
  - Expected: Validation error "Passwords must match"
  
- [ ] **TC-SET-008:** Change password to same as current
  - Expected: Allowed, password updated

### Theme Settings

#### Test Cases
- [ ] **TC-SET-009:** Change theme to "Dark"
  - Expected: UI immediately switches to dark mode, preference saved
  
- [ ] **TC-SET-010:** Change theme to "Light"
  - Expected: UI switches to light mode, preference saved
  
- [ ] **TC-SET-011:** Change theme to "System"
  - Expected: Theme follows system preference
  
- [ ] **TC-SET-012:** Reload page after theme change
  - Expected: Selected theme persists across sessions

### Notification Preferences

#### Test Cases
- [ ] **TC-SET-013:** Disable notifications
  - Expected: Notification toggle set to off, preference saved
  
- [ ] **TC-SET-014:** Enable email notifications
  - Expected: Email notification toggle on, preference saved
  
- [ ] **TC-SET-015:** Verify notification preferences affect behavior
  - Expected: Notifications respected based on settings

---

## Follow-ups Module Testing

### Create Follow-up

#### Test Cases
- [ ] **TC-FOLL-001:** Create follow-up for lead
  - Expected: Follow-up created, linked to lead
  
- [ ] **TC-FOLL-002:** Create follow-up for customer
  - Expected: Follow-up created, linked to customer
  
- [ ] **TC-FOLL-003:** Create follow-up with missing related type
  - Expected: Validation error
  
- [ ] **TC-FOLL-004:** Create follow-up with missing reminder date
  - Expected: Validation error
  
- [ ] **TC-FOLL-005:** Create follow-up with missing notes
  - Expected: Validation error

### View Follow-ups

#### Test Cases
- [ ] **TC-FOLL-006:** View all follow-ups
  - Expected: List of follow-ups displayed
  
- [ ] **TC-FOLL-007:** View follow-ups on dashboard
  - Expected: Upcoming follow-ups widget shows next 5
  
- [ ] **TC-FOLL-008:** Follow-ups sorted by reminder date
  - Expected: Soonest follow-ups first

### Update Follow-up

#### Test Cases
- [ ] **TC-FOLL-009:** Update follow-up outcome
  - Expected: Outcome updated successfully
  
- [ ] **TC-FOLL-010:** Schedule next follow-up
  - Expected: Next follow-up date set
  
- [ ] **TC-FOLL-011:** Update reminder date
  - Expected: Reminder date updated, dashboard widget reflects change

### Delete Follow-up

#### Test Cases
- [ ] **TC-FOLL-012:** Delete follow-up as Manager
  - Expected: Follow-up deleted successfully
  
- [ ] **TC-FOLL-013:** Delete follow-up as Sales Executive
  - Expected: 403 Forbidden (delete requires Manager/Admin)

---

## Activity Log Testing

### Activity Recording

#### Test Cases
- [ ] **TC-ACT-001:** Create lead triggers activity
  - Expected: Activity log entry created with "Lead created" action
  
- [ ] **TC-ACT-002:** Update customer triggers activity
  - Expected: Activity log entry created with "Customer updated" action
  
- [ ] **TC-ACT-003:** Delete task triggers activity
  - Expected: Activity log entry created with "Task deleted" action
  
- [ ] **TC-ACT-004:** Convert lead triggers activity
  - Expected: Activity log entry created with "Lead converted" action
  
- [ ] **TC-ACT-005:** Send email triggers activity
  - Expected: Activity log entry created with "Email sent" action

### Activity Display

#### Test Cases
- [ ] **TC-ACT-006:** View activity feed on dashboard
  - Expected: Recent activities shown with correct icons, colors, and timestamps
  
- [ ] **TC-ACT-007:** Activity tone colors correct
  - Expected: success=green, warning=orange, danger=red, primary=blue, info=cyan
  
- [ ] **TC-ACT-008:** Activity actor name displayed
  - Expected: Name of user who performed action shown
  
- [ ] **TC-ACT-009:** Activity detail shown
  - Expected: Descriptive detail text displayed

### Activity API

#### Test Cases
- [ ] **TC-ACT-010:** GET /api/activity returns activities
  - Expected: Array of activity objects returned
  
- [ ] **TC-ACT-011:** Activities sorted by newest first
  - Expected: createdAt descending order
  
- [ ] **TC-ACT-012:** Activity pagination
  - Expected: Default 20 per page, pagination controls work

---

## API Endpoint Testing

### Health Endpoint

#### Test Cases
- [ ] **TC-API-001:** GET /api/health
  - Expected: 200 OK, { success: true, message: "API is running" }

### Authentication Endpoints

#### Test Cases
- [ ] **TC-API-002:** POST /api/auth/login with valid credentials
  - Expected: 200 OK, returns { user, accessToken }, sets refreshToken cookie
  
- [ ] **TC-API-003:** POST /api/auth/login with invalid credentials
  - Expected: 401 Unauthorized, error message
  
- [ ] **TC-API-004:** POST /api/auth/refresh with valid refresh token
  - Expected: 200 OK, returns new accessToken
  
- [ ] **TC-API-005:** POST /api/auth/refresh with invalid/expired token
  - Expected: 401 Unauthorized
  
- [ ] **TC-API-006:** POST /api/auth/logout
  - Expected: 200 OK, refreshToken cookie cleared
  
- [ ] **TC-API-007:** POST /api/auth/forgot-password with valid email
  - Expected: 200 OK, generic success message
  
- [ ] **TC-API-008:** POST /api/auth/reset-password with valid token
  - Expected: 200 OK, password updated

### Dashboard Endpoint

#### Test Cases
- [ ] **TC-API-009:** GET /api/dashboard without auth
  - Expected: 401 Unauthorized
  
- [ ] **TC-API-010:** GET /api/dashboard with auth
  - Expected: 200 OK, returns { metrics, pipeline, activities }

### Leads Endpoints

#### Test Cases
- [ ] **TC-API-011:** GET /api/leads
  - Expected: 200 OK, returns { success: true, data: [...], meta: {...} }
  
- [ ] **TC-API-012:** GET /api/leads with pagination (?page=2&limit=10)
  - Expected: 200 OK, returns page 2 with 10 leads
  
- [ ] **TC-API-013:** GET /api/leads with search (?search=company)
  - Expected: 200 OK, returns filtered leads
  
- [ ] **TC-API-014:** GET /api/leads/:id
  - Expected: 200 OK, returns single lead object
  
- [ ] **TC-API-015:** GET /api/leads/:id with invalid ID
  - Expected: 404 Not Found
  
- [ ] **TC-API-016:** POST /api/leads with valid data
  - Expected: 201 Created, returns created lead
  
- [ ] **TC-API-017:** POST /api/leads with duplicate email
  - Expected: 409 Conflict (service-level check)
  
- [ ] **TC-API-018:** POST /api/leads with invalid status
  - Expected: 422 Unprocessable Entity, validation error
  
- [ ] **TC-API-019:** PATCH /api/leads/:id with status="Converted"
  - Expected: 200 OK, returns lead + customer object
  
- [ ] **TC-API-020:** PUT /api/leads/:id/stage with valid stage
  - Expected: 200 OK, lead status updated
  
- [ ] **TC-API-021:** POST /api/leads/:id/convert
  - Expected: 200 OK, returns { lead, customer }
  
- [ ] **TC-API-022:** DELETE /api/leads/:id as Admin
  - Expected: 200 OK, lead deleted
  
- [ ] **TC-API-023:** DELETE /api/leads/:id as Sales Executive
  - Expected: 403 Forbidden

### Customers Endpoints

#### Test Cases
- [ ] **TC-API-024:** GET /api/customers
  - Expected: 200 OK, returns customers array
  
- [ ] **TC-API-025:** GET /api/customers/:id
  - Expected: 200 OK, returns customer object
  
- [ ] **TC-API-026:** POST /api/customers with valid data
  - Expected: 201 Created, returns created customer
  
- [ ] **TC-API-027:** POST /api/customers with duplicate email
  - Expected: 409 Conflict
  
- [ ] **TC-API-028:** PATCH /api/customers/:id
  - Expected: 200 OK, customer updated
  
- [ ] **TC-API-029:** DELETE /api/customers/:id as Admin
  - Expected: 200 OK, customer deleted
  
- [ ] **TC-API-030:** DELETE /api/customers/:id as Sales Executive
  - Expected: 403 Forbidden

### Tasks Endpoints

#### Test Cases
- [ ] **TC-API-031:** GET /api/tasks as Admin
  - Expected: 200 OK, returns all tasks
  
- [ ] **TC-API-032:** GET /api/tasks as Sales Executive
  - Expected: 200 OK, returns only assigned tasks
  
- [ ] **TC-API-033:** GET /api/tasks/:id as assignee
  - Expected: 200 OK, returns task
  
- [ ] **TC-API-034:** GET /api/tasks/:id as non-assignee non-admin
  - Expected: 404 Not Found (task visibility check)
  
- [ ] **TC-API-035:** POST /api/tasks as Admin
  - Expected: 201 Created, task created
  
- [ ] **TC-API-036:** POST /api/tasks as Sales Executive
  - Expected: 403 Forbidden
  
- [ ] **TC-API-037:** PATCH /api/tasks/:id with { status } as assignee
  - Expected: 200 OK, status updated
  
- [ ] **TC-API-038:** PATCH /api/tasks/:id with other fields as assignee
  - Expected: 403 Forbidden "Only administrators can edit task details"
  
- [ ] **TC-API-039:** PATCH /api/tasks/:id as Admin
  - Expected: 200 OK, all fields updated
  
- [ ] **TC-API-040:** DELETE /api/tasks/:id as Admin
  - Expected: 200 OK, task deleted
  
- [ ] **TC-API-041:** DELETE /api/tasks/:id as Manager
  - Expected: 403 Forbidden

### Campaigns Endpoints

#### Test Cases
- [ ] **TC-API-042:** GET /api/campaigns as Sales Executive
  - Expected: 200 OK, returns campaigns (read-only)
  
- [ ] **TC-API-043:** POST /api/campaigns as Manager
  - Expected: 201 Created, campaign created
  
- [ ] **TC-API-044:** POST /api/campaigns as Sales Executive
  - Expected: 403 Forbidden
  
- [ ] **TC-API-045:** PATCH /api/campaigns/:id as Manager
  - Expected: 200 OK, campaign updated
  
- [ ] **TC-API-046:** DELETE /api/campaigns/:id as Admin
  - Expected: 200 OK, campaign deleted
  
- [ ] **TC-API-047:** DELETE /api/campaigns/:id as Manager
  - Expected: 403 Forbidden

### Communications Endpoints

#### Test Cases
- [ ] **TC-API-048:** POST /api/communications/send-email
  - Expected: 200 OK (even if SMTP fails), communication logged
  
- [ ] **TC-API-049:** POST /api/communications/internal-note
  - Expected: 201 Created, note logged
  
- [ ] **TC-API-050:** GET /api/communications/lead/:leadId/history
  - Expected: 200 OK, returns communications array
  
- [ ] **TC-API-051:** GET /api/communications/customer/:customerId/history
  - Expected: 200 OK, returns communications array
  
- [ ] **TC-API-052:** GET /api/communications
  - Expected: 200 OK, returns all communications
  
- [ ] **TC-API-053:** DELETE /api/communications/:id as Manager
  - Expected: 200 OK, communication deleted

### Notifications Endpoints

#### Test Cases
- [ ] **TC-API-054:** GET /api/notifications
  - Expected: 200 OK, returns only current user's notifications
  
- [ ] **TC-API-055:** GET /api/notifications/:id
  - Expected: 200 OK (⚠️ Issue: doesn't check ownership)
  
- [ ] **TC-API-056:** PUT /api/notifications/:id with { read: true }
  - Expected: 200 OK, notification marked read
  
- [ ] **TC-API-057:** POST /api/notifications as Manager
  - Expected: 201 Created, notification created
  
- [ ] **TC-API-058:** DELETE /api/notifications/:id as Manager
  - Expected: 200 OK, notification deleted

### Users Endpoints

#### Test Cases
- [ ] **TC-API-059:** GET /api/users as Manager
  - Expected: 200 OK, returns users list
  
- [ ] **TC-API-060:** GET /api/users as Sales Executive
  - Expected: 403 Forbidden
  
- [ ] **TC-API-061:** POST /api/users as Admin
  - Expected: 201 Created, user created
  
- [ ] **TC-API-062:** POST /api/users with duplicate email
  - Expected: 409 Conflict or unique constraint error
  
- [ ] **TC-API-063:** PATCH /api/users/:id as Admin
  - Expected: 200 OK, user updated
  
- [ ] **TC-API-064:** DELETE /api/users/:id as Admin
  - Expected: 200 OK, user deleted

### Follow-ups Endpoints

#### Test Cases
- [ ] **TC-API-065:** GET /api/follow-ups
  - Expected: 200 OK, returns follow-ups array
  
- [ ] **TC-API-066:** POST /api/follow-ups
  - Expected: 201 Created, follow-up created
  
- [ ] **TC-API-067:** DELETE /api/follow-ups/:id as Manager
  - Expected: 200 OK, follow-up deleted

### Activity Endpoints

#### Test Cases
- [ ] **TC-API-068:** GET /api/activity
  - Expected: 200 OK, returns activities array
  
- [ ] **TC-API-069:** POST /api/activity
  - Expected: 201 Created, activity created
  
- [ ] **TC-API-070:** DELETE /api/activity/:id as Admin
  - Expected: 200 OK, activity deleted

---

## Database Operations Testing

### Create Operations

#### Test Cases
- [ ] **TC-DB-001:** Create user with password hashing
  - Expected: passwordHash stored as bcrypt hash, not plain text
  
- [ ] **TC-DB-002:** Create lead with timestamps
  - Expected: createdAt and updatedAt auto-generated
  
- [ ] **TC-DB-003:** Create with createdBy audit field
  - Expected: createdBy set to current user ObjectId
  
- [ ] **TC-DB-004:** Create with default values
  - Expected: Default values applied (e.g., status="Active" for User)

### Read Operations

#### Test Cases
- [ ] **TC-DB-005:** Query with pagination
  - Expected: Correct page and limit applied, meta includes total count
  
- [ ] **TC-DB-006:** Query with sorting
  - Expected: Results sorted by specified field and direction
  
- [ ] **TC-DB-007:** Query with text search
  - Expected: Text index used, matching documents returned
  
- [ ] **TC-DB-008:** Query with filters (status, category, etc.)
  - Expected: Only matching documents returned
  
- [ ] **TC-DB-009:** Query with populate (reference resolution)
  - Expected: Referenced documents populated correctly

### Update Operations

#### Test Cases
- [ ] **TC-DB-010:** Update with updatedBy audit field
  - Expected: updatedBy set to current user ObjectId
  
- [ ] **TC-DB-011:** Update timestamp automatic update
  - Expected: updatedAt timestamp updated automatically
  
- [ ] **TC-DB-012:** Partial update (PATCH semantics)
  - Expected: Only specified fields updated, others unchanged
  
- [ ] **TC-DB-013:** Full update (PUT semantics)
  - Expected: All fields updated or replaced

### Delete Operations

#### Test Cases
- [ ] **TC-DB-014:** Delete document
  - Expected: Document removed from collection
  
- [ ] **TC-DB-015:** Delete with orphaned references
  - Expected: Referenced documents NOT deleted (no cascade)
  
- [ ] **TC-DB-016:** Delete non-existent document
  - Expected: Returns null or 404, no error thrown

### Relationships

#### Test Cases
- [ ] **TC-DB-017:** Lead conversion creates customer with sourceLeadId
  - Expected: Customer.sourceLeadId references Lead._id
  
- [ ] **TC-DB-018:** Lead conversion sets Lead.convertedCustomer
  - Expected: Lead.convertedCustomer references Customer._id
  
- [ ] **TC-DB-019:** Campaign customer link
  - Expected: Campaign.customer references valid Customer._id or null
  
- [ ] **TC-DB-020:** Delete customer with campaign link
  - Expected: Campaign.customer becomes orphaned reference (no cascade)

### Indexes

#### Test Cases
- [ ] **TC-DB-021:** Unique index on User.email
  - Expected: Duplicate email insertion fails
  
- [ ] **TC-DB-022:** Unique index on Customer.email
  - Expected: Duplicate email insertion fails
  
- [ ] **TC-DB-023:** Text search index performance
  - Expected: Text search queries execute quickly
  
- [ ] **TC-DB-024:** Regular index usage
  - Expected: Queries on indexed fields use index (verify with explain())

### Validation

#### Test Cases
- [ ] **TC-DB-025:** Required field validation
  - Expected: Missing required field causes validation error
  
- [ ] **TC-DB-026:** Enum validation
  - Expected: Invalid enum value causes validation error
  
- [ ] **TC-DB-027:** Min/max validation
  - Expected: Values outside range cause validation error
  
- [ ] **TC-DB-028:** Email format validation
  - Expected: Invalid email format causes validation error

### Transactions

#### Test Cases
- [ ] **TC-DB-029:** ⚠️ Lead conversion without transaction
  - Expected: **ISSUE:** Customer created but Lead not updated (or vice versa) on partial failure
  - Recommendation: Implement transactions for multi-document operations

---

## Role-Based Access Control Testing

### Administrator Role

#### Test Cases
- [ ] **TC-RBAC-001:** Admin can access all pages
  - Expected: Dashboard, Leads, Pipeline, Customers, Tasks, Campaigns, Communications, Notifications, Users, Analytics, Settings all accessible
  
- [ ] **TC-RBAC-002:** Admin can create all entities
  - Expected: Can create Leads, Customers, Tasks, Campaigns, Users
  
- [ ] **TC-RBAC-003:** Admin can edit all entities
  - Expected: Can edit any Lead, Customer, Task, Campaign, User
  
- [ ] **TC-RBAC-004:** Admin can delete all entities
  - Expected: Can delete Leads, Customers, Tasks, Campaigns, Communications, Notifications, Follow-ups, Activities, Users
  
- [ ] **TC-RBAC-005:** Admin sees all data (no filtering)
  - Expected: Sees all Leads, Customers, Tasks, Campaigns, etc.

### Manager Role

#### Test Cases
- [ ] **TC-RBAC-006:** Manager can access most pages
  - Expected: Dashboard, Leads, Pipeline, Customers, Tasks, Campaigns, Communications, Notifications, Analytics, Settings accessible; Users read-only
  
- [ ] **TC-RBAC-007:** Manager can create most entities
  - Expected: Can create Leads, Customers, Campaigns; cannot create Users or Tasks
  
- [ ] **TC-RBAC-008:** Manager can edit entities
  - Expected: Can edit Leads, Customers, Campaigns; can update Task status but not details
  
- [ ] **TC-RBAC-009:** Manager can delete limited entities
  - Expected: Can delete Leads, Customers, Communications, Notifications, Follow-ups; cannot delete Campaigns, Tasks, Users
  
- [ ] **TC-RBAC-010:** Manager sees all data
  - Expected: Sees all Leads, Customers, Campaigns (not filtered by owner)

### Sales Executive Role

#### Test Cases
- [ ] **TC-RBAC-011:** Sales Executive can access sales pages
  - Expected: Dashboard, Leads, Pipeline, Customers, Tasks (assigned), Campaigns (read-only), Communications, Notifications, Settings accessible
  
- [ ] **TC-RBAC-012:** Sales Executive cannot access admin pages
  - Expected: Users, Analytics not accessible (403 or hidden)
  
- [ ] **TC-RBAC-013:** Sales Executive can create sales entities
  - Expected: Can create Leads, Customers; cannot create Tasks, Campaigns, Users
  
- [ ] **TC-RBAC-014:** Sales Executive can edit owned/related entities
  - Expected: Can edit Leads, Customers; can update status of assigned Tasks only
  
- [ ] **TC-RBAC-015:** Sales Executive cannot delete entities
  - Expected: No delete permissions for any entity
  
- [ ] **TC-RBAC-016:** Sales Executive sees filtered tasks
  - Expected: Only sees Tasks assigned to them

### Customer Support Executive Role

#### Test Cases
- [ ] **TC-RBAC-017:** Support Executive can access support pages
  - Expected: Dashboard, Customers, Tasks (assigned), Communications, Notifications, Settings accessible
  
- [ ] **TC-RBAC-018:** Support Executive cannot access sales pages
  - Expected: Leads, Pipeline, Campaigns, Users, Analytics not accessible
  
- [ ] **TC-RBAC-019:** Support Executive can create customers
  - Expected: Can create and edit Customers
  
- [ ] **TC-RBAC-020:** Support Executive can update assigned task status
  - Expected: Can change status of Tasks assigned to them
  
- [ ] **TC-RBAC-021:** Support Executive cannot delete entities
  - Expected: No delete permissions
  
- [ ] **TC-RBAC-022:** Support Executive sees filtered tasks
  - Expected: Only sees Tasks assigned to them

### Cross-Role Testing

#### Test Cases
- [ ] **TC-RBAC-023:** Role change takes effect immediately
  - Expected: User role updated, permissions change without re-login (or requires re-login)
  
- [ ] **TC-RBAC-024:** Invalid role assignment rejected
  - Expected: Cannot assign role not in enum list
  
- [ ] **TC-RBAC-025:** API enforces role permissions
  - Expected: Unauthorized actions return 403 Forbidden with message

---

## Security Testing

### Authentication Security

#### Test Cases
- [ ] **TC-SEC-001:** Password stored as bcrypt hash
  - Expected: Database contains hash, not plain text
  
- [ ] **TC-SEC-002:** JWT token contains no sensitive data
  - Expected: Token payload contains only user ID, email, name, role
  
- [ ] **TC-SEC-003:** Refresh token is httpOnly cookie
  - Expected: Cannot access refresh token from JavaScript
  
- [ ] **TC-SEC-004:** Access token expiration enforced
  - Expected: Expired token rejected with 401
  
- [ ] **TC-SEC-005:** Rate limiting on login endpoint
  - Expected: 10 attempts per 15 minutes limit enforced
  
- [ ] **TC-SEC-006:** Password reset token one-time use
  - Expected: Token cannot be reused after successful reset
  
- [ ] **TC-SEC-007:** Password reset token expiration (30 minutes)
  - Expected: Expired token rejected
  
- [ ] **TC-SEC-008:** Strong password requirements enforced
  - Expected: Weak passwords rejected (min 8 chars, 1 symbol, 1 number, 1 uppercase)

### Authorization Security

#### Test Cases
- [ ] **TC-SEC-009:** API endpoints require authentication
  - Expected: Requests without token return 401
  
- [ ] **TC-SEC-010:** Role-based authorization enforced
  - Expected: Unauthorized role actions return 403
  
- [ ] **TC-SEC-011:** Task visibility enforced
  - Expected: Non-assignees cannot view/edit tasks
  
- [ ] **TC-SEC-012:** Notification ownership not enforced (Known Issue)
  - Expected: ⚠️ **ISSUE:** Any user can access any notification by ID

### Input Validation

#### Test Cases
- [ ] **TC-SEC-013:** SQL injection attempts rejected
  - Expected: SQL syntax in input does not cause errors (MongoDB not vulnerable to SQL injection)
  
- [ ] **TC-SEC-014:** NoSQL injection attempts rejected
  - Expected: MongoDB operators in JSON ($where, $ne, etc.) properly sanitized
  
- [ ] **TC-SEC-015:** XSS attempts escaped
  - Expected: Script tags in input rendered as text, not executed
  
- [ ] **TC-SEC-016:** Email validation prevents invalid formats
  - Expected: Malformed emails rejected
  
- [ ] **TC-SEC-017:** File upload validation (if applicable)
  - Expected: Only allowed file types accepted, file size limits enforced

### CORS Security

#### Test Cases
- [ ] **TC-SEC-018:** CORS allows only configured origins
  - Expected: Requests from unauthorized origins blocked
  
- [ ] **TC-SEC-019:** CORS credentials enabled for refresh token
  - Expected: Cookies sent with cross-origin requests
  
- [ ] **TC-SEC-020:** ⚠️ CORS callback references undefined allowedOrigins
  - Expected: **ISSUE:** Verify CORS configuration works correctly

### Session Security

#### Test Cases
- [ ] **TC-SEC-021:** Logout invalidates session
  - Expected: Logged-out user cannot access protected routes
  
- [ ] **TC-SEC-022:** ⚠️ Refresh token version never incremented
  - Expected: **ISSUE:** Cannot invalidate all user sessions (token revocation incomplete)
  
- [ ] **TC-SEC-023:** Concurrent sessions allowed
  - Expected: User can login from multiple devices simultaneously
  
- [ ] **TC-SEC-024:** Session hijacking protection
  - Expected: Stolen token expires after configured time

### Data Protection

#### Test Cases
- [ ] **TC-SEC-025:** Sensitive data not exposed in API responses
  - Expected: passwordHash excluded from JSON output
  
- [ ] **TC-SEC-026:** Error messages don't leak sensitive info
  - Expected: Generic error messages for authentication failures
  
- [ ] **TC-SEC-027:** Account enumeration prevention
  - Expected: Password reset returns same message for existing/non-existing email
  
- [ ] **TC-SEC-028:** Database credentials not exposed
  - Expected: .env file not committed, environment variables used

---

## Performance Testing

### Page Load Performance

#### Test Cases
- [ ] **TC-PERF-001:** Dashboard loads in < 3 seconds
  - Expected: Initial page load under 3 seconds with sample data
  
- [ ] **TC-PERF-002:** Leads page loads in < 2 seconds
  - Expected: Table renders quickly with 20 leads
  
- [ ] **TC-PERF-003:** Pipeline page loads in < 3 seconds
  - Expected: Kanban board renders with all stages
  
- [ ] **TC-PERF-004:** Large dataset handling (1000+ leads)
  - Expected: Pagination prevents performance issues

### API Response Time

#### Test Cases
- [ ] **TC-PERF-005:** GET /api/leads response < 500ms
  - Expected: List endpoint responds quickly
  
- [ ] **TC-PERF-006:** GET /api/dashboard response < 1s
  - Expected: Dashboard data aggregation completes quickly
  
- [ ] **TC-PERF-007:** POST /api/leads response < 500ms
  - Expected: Create operation completes quickly
  
- [ ] **TC-PERF-008:** Search queries response < 500ms
  - Expected: Text search completes quickly (verify index usage)

### Concurrent Users

#### Test Cases
- [ ] **TC-PERF-009:** 10 concurrent users
  - Expected: System remains responsive
  
- [ ] **TC-PERF-010:** 50 concurrent users
  - Expected: System remains stable
  
- [ ] **TC-PERF-011:** 100 concurrent users
  - Expected: Response times acceptable (< 2s)

### Real-time Updates

#### Test Cases
- [ ] **TC-PERF-012:** Dashboard auto-refresh performance
  - Expected: Refresh completes without blocking UI
  
- [ ] **TC-PERF-013:** Pipeline drag-and-drop responsiveness
  - Expected: Visual feedback immediate, API update < 500ms

---

## Integration Testing

### Lead to Customer Conversion

#### Test Cases
- [ ] **TC-INT-001:** End-to-end lead conversion workflow
  - Expected: Create lead → Move through pipeline → Convert → Customer created → Links maintained
  
- [ ] **TC-INT-002:** Conversion creates activity log entry
  - Expected: Activity recorded with correct details
  
- [ ] **TC-INT-003:** Conversion sends notification
  - Expected: Notification created for relevant users
  
- [ ] **TC-INT-004:** Revert conversion removes customer
  - Expected: Lead status changed back → Customer deleted → Links cleared

### Campaign and Customer Linking

#### Test Cases
- [ ] **TC-INT-005:** Link customer to campaign
  - Expected: Campaign.customer reference set, customer name shown in campaign list
  
- [ ] **TC-INT-006:** Unlink customer from campaign
  - Expected: Campaign.customer cleared, "—" shown in campaign list
  
- [ ] **TC-INT-007:** Delete customer with campaign link
  - Expected: Campaign.customer becomes null, campaign remains

### Communication History

#### Test Cases
- [ ] **TC-INT-008:** Send email creates communication record
  - Expected: Communication saved with correct type, subject, date
  
- [ ] **TC-INT-009:** Communication linked to lead/customer
  - Expected: Communication.lead or Communication.customer reference set
  
- [ ] **TC-INT-010:** View lead history shows all communications
  - Expected: GET /api/communications/lead/:id/history returns all lead communications
  
- [ ] **TC-INT-011:** Send email creates activity log entry
  - Expected: Activity recorded in activity log

### Task Assignment and Visibility

#### Test Cases
- [ ] **TC-INT-012:** Create task assigned to user
  - Expected: Task visible to assignee and admin only
  
- [ ] **TC-INT-013:** Task appears in assignee's dashboard
  - Expected: Upcoming tasks widget shows assigned task
  
- [ ] **TC-INT-014:** Assignee updates task status
  - Expected: Status change reflected across all views
  
- [ ] **TC-INT-015:** Task completion recorded in activity
  - Expected: Activity log shows task completion

### User Management Integration

#### Test Cases
- [ ] **TC-INT-016:** Create user propagates to owner dropdowns
  - Expected: New user appears in lead/customer/task owner/assignee dropdowns
  
- [ ] **TC-INT-017:** Update user name propagates to denormalized fields
  - Expected: User name change updates owner/assignee strings in leads/tasks/etc.
  
- [ ] **TC-INT-018:** Delete user leaves references
  - Expected: Leads/tasks remain with orphaned ownerId/assignee

---

## Edge Cases & Error Scenarios

### Boundary Conditions

#### Test Cases
- [ ] **TC-EDGE-001:** Empty database (no data)
  - Expected: Empty states displayed correctly, no errors
  
- [ ] **TC-EDGE-002:** Single record in collection
  - Expected: Displays correctly without pagination
  
- [ ] **TC-EDGE-003:** Maximum pagination (page > total pages)
  - Expected: Empty page or redirect to last valid page
  
- [ ] **TC-EDGE-004:** Limit = 0 or negative
  - Expected: Default limit used or error returned
  
- [ ] **TC-EDGE-005:** Very long string inputs (>1000 chars)
  - Expected: Truncated or validation error
  
- [ ] **TC-EDGE-006:** Special characters in search ($, ^, ., etc.)
  - Expected: Search works without regex errors
  
- [ ] **TC-EDGE-007:** Unicode characters in input
  - Expected: Stored and displayed correctly

### Concurrent Operations

#### Test Cases
- [ ] **TC-EDGE-008:** Two users edit same lead simultaneously
  - Expected: Last write wins, or optimistic locking error
  
- [ ] **TC-EDGE-009:** Two users convert same lead simultaneously
  - Expected: One succeeds, other gets error or duplicate customer
  
- [ ] **TC-EDGE-010:** Delete lead while another user is editing
  - Expected: Edit fails with 404 Not Found

### Network Failures

#### Test Cases
- [ ] **TC-EDGE-011:** API request timeout
  - Expected: Error message displayed, user can retry
  
- [ ] **TC-EDGE-012:** Lost connection during form submission
  - Expected: Error message, data not saved, form state preserved
  
- [ ] **TC-EDGE-013:** Server restart during session
  - Expected: Session expires, user redirected to login

### Invalid References

#### Test Cases
- [ ] **TC-EDGE-014:** Lead with invalid ownerId
  - Expected: Owner shown as "Unknown" or ID, no crash
  
- [ ] **TC-EDGE-015:** Campaign with deleted customer reference
  - Expected: "—" or "Deleted Customer" shown, no crash
  
- [ ] **TC-EDGE-016:** Task with invalid assignee
  - Expected: Displays assignee string even if user deleted

### Date/Time Edge Cases

#### Test Cases
- [ ] **TC-EDGE-017:** Task due date in past
  - Expected: Marked as overdue, highlighted in red
  
- [ ] **TC-EDGE-018:** Campaign end date before start date
  - Expected: Validation error prevents creation
  
- [ ] **TC-EDGE-019:** Future date in past field (last contact)
  - Expected: Allowed or validation prevents
  
- [ ] **TC-EDGE-020:** Timezone handling
  - Expected: Dates displayed in user's local timezone

### Email Service Failures

#### Test Cases
- [ ] **TC-EDGE-021:** SMTP server unavailable
  - Expected: Email send fails, communication logged with error status, user notified
  
- [ ] **TC-EDGE-022:** Invalid recipient email address
  - Expected: Send fails, error message shown, communication logged
  
- [ ] **TC-EDGE-023:** Email service not configured
  - Expected: Email not sent, communication still logged

### Browser Compatibility

#### Test Cases
- [ ] **TC-EDGE-024:** Test in Chrome
  - Expected: All features work correctly
  
- [ ] **TC-EDGE-025:** Test in Firefox
  - Expected: All features work correctly
  
- [ ] **TC-EDGE-026:** Test in Safari
  - Expected: All features work correctly
  
- [ ] **TC-EDGE-027:** Test in Edge
  - Expected: All features work correctly
  
- [ ] **TC-EDGE-028:** Test on mobile browser
  - Expected: Responsive layout works, all features accessible

---

## Known Issues to Verify

### Critical Issues

#### Test Cases
- [ ] **TC-ISSUE-001:** ⚠️ CORS callback references undefined allowedOrigins
  - Verification: Check CORS middleware for undefined variable reference
  - Impact: May cause CORS errors
  
- [ ] **TC-ISSUE-002:** ⚠️ Notifications API doesn't enforce user ownership
  - Verification: Access another user's notification by ID
  - Impact: Security vulnerability - any user can access any notification
  
- [ ] **TC-ISSUE-003:** ⚠️ Refresh token version never incremented
  - Verification: Check if refreshTokenVersion changes on password reset/logout
  - Impact: Cannot invalidate all user sessions

### Data Integrity Issues

#### Test Cases
- [ ] **TC-ISSUE-004:** ⚠️ Communication model missing fields
  - Verification: Check if body, status, messageId, isInternal fields persist in MongoDB
  - Impact: Mongoose strict mode strips these fields
  
- [ ] **TC-ISSUE-005:** ⚠️ No cascade delete on references
  - Verification: Delete user and check if their leads/tasks remain
  - Impact: Orphaned references accumulate
  
- [ ] **TC-ISSUE-006:** ⚠️ Lead conversion not transactional
  - Verification: Simulate failure between customer creation and lead update
  - Impact: Inconsistent state - customer created but lead not marked converted

### Configuration Issues

#### Test Cases
- [ ] **TC-ISSUE-007:** ⚠️ Port configuration inconsistencies
  - Verification: Check if default ports match between frontend/backend config
  - Impact: Connection errors if ports mismatch
  
- [ ] **TC-ISSUE-008:** ⚠️ Communications mounted twice in routes
  - Verification: Check server/src/routes/index.js for duplicate route registration
  - Impact: Routes may be registered twice

### Validation Issues

#### Test Cases
- [ ] **TC-ISSUE-009:** ⚠️ Generic CRUD endpoints lacking validation
  - Verification: Send invalid data to follow-ups, activity, notifications endpoints
  - Impact: Invalid data may be stored
  
- [ ] **TC-ISSUE-010:** ⚠️ Some buttons shown to roles without backend permission
  - Verification: Check if UI buttons match backend authorization rules
  - Impact: User clicks button but gets 403 error

---

## Testing Summary Template

After completing all test cases, fill in this summary:

### Test Execution Summary

**Test Date:** _______________  
**Tester:** _______________  
**Environment:** _______________  

### Overall Statistics

- **Total Test Cases:** 500+
- **Passed:** _____
- **Failed:** _____
- **Blocked:** _____
- **Not Executed:** _____
- **Pass Rate:** _____%

### Critical Issues Found

1. Issue description
2. Issue description
3. ...

### Recommendations

1. Priority fixes needed
2. Enhancements suggested
3. ...

### Sign-off

**QA Lead:** _______________ **Date:** _______________  
**Project Manager:** _______________ **Date:** _______________

---

**End of Comprehensive Testing Checklist**

**Total Test Cases:** 500+  
**Coverage:** All 14 modules, 50+ API endpoints, database operations, security, performance, integration, and edge cases.
