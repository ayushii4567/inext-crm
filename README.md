# TECHSOLVENT OS --- CRM, Team & Agency Operations Platform

> Internal CRM + Team Management + Project Management + Finance platform
> for TECHSOLVENT.
>
> **README Version:** Expanded architecture including authentication,
> Super Admin/Employee access, Opportunity/Deal management, Service Catalog,
> approvals, documents, expenses, recurring services, SLA, workload,
> calendar, backup/restore, client portal, import/export and data-integrity controls.

## 1. Project Overview

TECHSOLVENT OS is a centralized internal business platform for managing
the complete agency lifecycle:

**People → Leads → Sales → Clients → Money → Projects → Tasks → Delivery
→ Reporting**

The platform is intended to reduce dependency on multiple disconnected
tools and provide management with a single place to monitor employees,
attendance, sales, proposals, clients, payments, projects, tasks, and
team activity.

The requirements include employee/team management, attendance and leave,
sales CRM, lead activity timelines, proposals, finance/invoices, client
onboarding, project/task management, dashboards, reports, notifications,
global search, audit logs, role-based permissions, and future
integrations. fileciteturn0file0L1-L5

------------------------------------------------------------------------

## 2. Technology Stack

### Frontend

-   **React.js** --- component-based frontend application
-   **Vite** --- development server and production build tooling
-   **Tailwind CSS** --- responsive UI and utility-first styling
-   **React Router** --- client-side routing
-   **Axios / Fetch API** --- backend communication
-   **React Hook Form** --- form management and validation
-   **Recharts** --- dashboard and reporting charts
-   **Lucide React** --- consistent icon system

### Backend

-   **Node.js** --- JavaScript runtime
-   **Express.js** --- REST API server
-   **JSON files** --- initial data persistence
-   **JWT** --- authentication/session mechanism
-   **bcrypt** --- password hashing
-   **Multer** --- file upload handling
-   **Node-Cron** --- scheduled jobs/reminders

### Data Storage

For V1, the backend will use separate JSON files for each major data
type.

Example:

``` text
backend/
└── data/
    ├── users.json
    ├── roles.json
    ├── permissions.json
    ├── employees.json
    ├── departments.json
    ├── attendance.json
    ├── leaves.json
    ├── leads.json
    ├── deals.json
    ├── activities.json
    ├── services.json
    ├── documents.json
    ├── proposals.json
    ├── clients.json
    ├── invoices.json
    ├── payments.json
    ├── expenses.json
    ├── recurringServices.json
    ├── projects.json
    ├── projectTemplates.json
    ├── tasks.json
    ├── notifications.json
    ├── approvals.json
    ├── backups.json
    ├── auditLogs.json
    └── settings.json
```

> **Important:** JSON storage is suitable for an initial/internal
> prototype or low-concurrency deployment. Before production scale, the
> persistence layer should be replaceable with PostgreSQL or another
> proper database without changing the frontend API contract.

------------------------------------------------------------------------

# 3. Recommended Architecture

``` text
TECHSOLVENT OS
│
├── Frontend
│   ├── React
│   ├── Vite
│   ├── Tailwind CSS
│   ├── Pages
│   ├── Components
│   ├── Hooks
│   ├── Services
│   └── State Management
│
├── Backend
│   ├── Node.js
│   ├── Express.js
│   ├── Routes
│   ├── Controllers
│   ├── Services
│   ├── Middleware
│   ├── Validators
│   └── JSON Data Layer
│
└── Data
    ├── Users
    ├── Employees
    ├── Leads
    ├── Clients
    ├── Sales
    ├── Finance
    ├── Projects
    ├── Tasks
    ├── Notifications
    └── Audit Logs
```

The backend should expose REST APIs rather than allowing the React
frontend to access JSON files directly.

------------------------------------------------------------------------

# 4. Proposed Folder Structure

``` text
techsolvent-os/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── crm/
│   │   │   ├── employees/
│   │   │   ├── finance/
│   │   │   ├── projects/
│   │   │   └── tasks/
│   │   │
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── validations/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── jobs/
│   │   ├── uploads/
│   │   └── app.js
│   │
│   ├── data/
│   │   ├── users.json
│   │   ├── employees.json
│   │   ├── departments.json
│   │   ├── attendance.json
│   │   ├── leaves.json
│   │   ├── leads.json
│   │   ├── activities.json
│   │   ├── proposals.json
│   │   ├── clients.json
│   │   ├── invoices.json
│   │   ├── payments.json
│   │   ├── projects.json
│   │   ├── projectTemplates.json
│   │   ├── tasks.json
│   │   ├── notifications.json
│   │   ├── auditLogs.json
│   │   └── settings.json
│   │
│   ├── package.json
│   └── server.js
│
├── docs/
│   ├── api.md
│   ├── architecture.md
│   ├── workflows.md
│   └── permissions.md
│
├── .env.example
├── .gitignore
└── README.md
```

------------------------------------------------------------------------

# 5. Core Modules

## 5.1 Authentication & Authorization

### Features

-   Login/logout
-   JWT-based authentication
-   Password hashing
-   Role-based access control
-   Permission-based access control
-   Session/token expiration
-   Protected routes
-   User profile
-   Password change/reset
-   Login activity
-   Account activation/deactivation

### Roles

Initial roles:

-   Super Admin
-   Admin
-   HR
-   Finance
-   BD Manager
-   BD Executive
-   Project Manager
-   Team Member
-   Client

The requirements explicitly call for a permission engine rather than
hard-coded permissions, allowing additional roles to be created later.
fileciteturn0file0L562-L575

------------------------------------------------------------------------

# 6. Employee & Team Management

### Employee fields

``` text
Employee ID
Name
Email
Phone
Profile Photo
Designation
Department
Reporting Manager
Joining Date
Employment Type
Skills
Status
Workload
Assigned Projects
Performance Data
Documents
```

### Departments

-   Business Development
-   Sales
-   SEO
-   Social Media
-   Performance Marketing
-   Graphic Design
-   Video
-   Web Development
-   Shopify
-   Custom Development
-   Operations
-   Finance
-   Management

These departments are based on the provided requirements.
fileciteturn0file0L20-L34

------------------------------------------------------------------------

# 7. Attendance & Timesheet

### Features

-   Daily login
-   Daily logout
-   Automatic working-hour calculation
-   Break tracking
-   Timesheet
-   Project/task-based time tracking
-   Late login detection
-   Early logout detection
-   Overtime calculation
-   Attendance history
-   Admin correction with reason

### Recommended additional fields

``` text
Attendance ID
Employee ID
Date
Login Time
Logout Time
Break Duration
Working Hours
Overtime
Attendance Status
IP / Device metadata (optional)
Correction History
```

The original requirements already identify login, logout, timesheet,
breaks, late/early flags, overtime, history and admin corrections.
fileciteturn0file0L38-L50

------------------------------------------------------------------------

# 8. Leave Management

### Features

-   Apply for leave
-   Full-day leave
-   Half-day leave
-   Leave approval
-   Manager → Admin approval
-   Leave balance
-   Leave calendar
-   Leave history
-   Approval/rejection notifications

### Recommended addition

Create configurable leave policies:

``` text
Leave Type
Annual Leave
Sick Leave
Casual Leave
Unpaid Leave
Optional/Holiday Leave
```

Allow admins to define annual allocation and carry-forward rules.

------------------------------------------------------------------------

# 9. Sales CRM

The Sales CRM should be one of the primary modules.

### Lead sources

Examples:

-   Website
-   LinkedIn
-   Upwork
-   Referral
-   Google Ads
-   Social Media
-   Cold Outreach
-   Direct Inquiry
-   Other

### Lead fields

``` text
Lead ID
Company Name
Contact Person
Email
Phone
Website
Industry
Location
Lead Source
Lead Owner
Estimated Value
Priority
Status
Expected Close Date
Last Contacted
Next Follow-up
Lost Reason
Notes
Created Date
Updated Date
```

### Pipeline

``` text
New Lead
   ↓
Contacted
   ↓
Requirement Discussed
   ↓
Meeting
   ↓
Proposal
   ↓
Negotiation
   ↓
Payment Pending
   ↓
Won
```

Alternative terminal state:

``` text
Lost
```

This follows the supplied lead pipeline. fileciteturn0file0L88-L105

------------------------------------------------------------------------

# 10. Lead Activity Timeline

Every important interaction should be recorded chronologically.

### Activity types

-   Call
-   WhatsApp
-   Email
-   Meeting
-   Proposal
-   Follow-up
-   Note
-   Status Change
-   Assignment Change
-   Payment Event

Example:

``` text
23 Sept — 10:30 AM
Call
Discussed SEO requirement

23 Sept — 12:15 PM
WhatsApp
Shared company profile

24 Sept — 11:00 AM
Meeting
Discussed monthly package

24 Sept — 4:30 PM
Proposal
Proposal sent
```

A complete activity timeline is specifically identified as a
high-priority requirement. fileciteturn0file0L110-L135

------------------------------------------------------------------------

# 11. Proposal Management

### Features

-   Proposal templates
-   Service-specific templates
-   Proposal editor
-   Pricing
-   Scope of work
-   Proposal PDF generation
-   Email sending
-   Proposal version history
-   Proposal status
-   Expected revenue
-   E-signature as future enhancement

### Status

``` text
Draft
Sent
Viewed
Accepted
Rejected
Expired
```

### Service categories

-   SEO
-   Social Media Marketing
-   Performance Marketing
-   Website Development
-   Shopify
-   Custom Development
-   Branding
-   AI Automation
-   CRM Development
-   Full Digital Marketing

------------------------------------------------------------------------

# 12. Client Management

A client should become a central business entity connecting sales,
finance and operations.

### Client profile

``` text
Client ID
Company Name
Contact Persons
Email
Phone
Website
Industry
Address
GST Information
Services Purchased
Projects
Invoices
Payments
Documents
Communication Timeline
Account Manager
Client Status
```

### Client lifecycle

``` text
Lead
 ↓
Deal Won
 ↓
Client Created
 ↓
Finance Confirmation
 ↓
Invoice / Payment
 ↓
Project Created
 ↓
Delivery
```

------------------------------------------------------------------------

# 13. Client Onboarding

Recommended automated workflow:

``` text
Deal Won
   ↓
Client Automatically Created
   ↓
Finance Confirmation
   ↓
Invoice / Payment
   ↓
Operations Notification
   ↓
Project Created
   ↓
Project Manager Assigned
   ↓
Team Assigned
   ↓
Kickoff
   ↓
Project Started
```

The requirements identify this as a highly automated P0 workflow.
fileciteturn0file0L220-L250

------------------------------------------------------------------------

# 14. Finance & Invoice Management

### Features

-   Invoice creation
-   Auto-generation from won deals
-   Invoice PDF
-   Invoice sending
-   Due dates
-   Configurable reminders
-   Payment status
-   Payment history
-   GST calculation
-   Recurring invoices
-   Outstanding balance
-   Overdue tracking

### Payment statuses

``` text
Pending
Partial
Paid
Overdue
Cancelled
Refunded
```

### Invoice lifecycle

``` text
Deal Won
 ↓
Invoice Created
 ↓
Invoice Sent
 ↓
Reminder
 ↓
Due Date
 ↓
Payment
 ↓
Paid
```

If unpaid:

``` text
Due Date
 ↓
Overdue
 ↓
Automatic Reminder
```

The supplied specification defines this invoice flow and the associated
P0/P1 capabilities. fileciteturn0file0L167-L201

### Recommended additions

-   Credit notes
-   Refunds
-   Payment methods
-   Transaction/reference number
-   Tax breakup
-   Invoice numbering rules
-   Financial year support
-   Payment reconciliation
-   Export to CSV/Excel
-   GSTIN validation field
-   Multiple currencies if international clients are expected

------------------------------------------------------------------------

# 15. Project Management

### Project fields

``` text
Project ID
Project Name
Client
Service Type
Project Manager
Team Members
Start Date
End Date
Status
Priority
Health
Budget
Revenue
Cost
Milestones
Tasks
Client Approval
Documents
```

### Project statuses

``` text
Not Started
In Progress
On Hold
Completed
Cancelled
```

### Project health

``` text
Green
Yellow
Red
```

Project health, milestones, deadlines, PM assignment, team assignment
and client approval are part of the supplied operations requirements.
fileciteturn0file0L255-L268

------------------------------------------------------------------------

# 16. Task Management

### Task fields

``` text
Task ID
Task Name
Project
Client
Assigned To
Created By
Priority
Start Date
Due Date
Status
Dependency
Description
Attachments
Comments
Delay Reason
Completion Date
Estimated Hours
Actual Hours
```

The supplied requirement already defines the core task fields and the
design-task example. fileciteturn0file0L270-L322

### Task status

``` text
To Do
 ↓
In Progress
 ↓
Waiting / Blocked
 ↓
Internal Review
 ↓
Client Approval
 ↓
Changes Requested
 ↓
Completed
```

Workflows should be configurable by project type.
fileciteturn0file0L327-L343

------------------------------------------------------------------------

# 17. Task Dependencies

Dependencies should be first-class entities.

Example:

``` text
Content Writing
      ↓
Graphic Design
      ↓
Internal Approval
      ↓
Client Approval
      ↓
Publishing
```

If an upstream task is delayed, dependent tasks should automatically
show **Blocked**.

### Recommended dependency types

``` text
Finish-to-Start
Start-to-Start
Finish-to-Finish
Start-to-Finish
```

For V1, Finish-to-Start is sufficient if a simpler implementation is
preferred.

------------------------------------------------------------------------

# 18. Project Templates

Project templates should automatically create predefined tasks and
workflows.

### SEO

-   Keyword Research
-   Technical SEO
-   On-page SEO
-   Off-page SEO
-   Monthly Report
-   Content Planning

### Social Media

-   Content Calendar
-   Copywriting
-   Design
-   Internal Approval
-   Client Approval
-   Scheduling
-   Publishing
-   Monthly Report

### Website

-   Requirement Gathering
-   UI/UX
-   Design
-   Development
-   QA
-   Client Review
-   Changes
-   Final Approval
-   Deployment

The requirements specifically recommend project templates to reduce
repetitive manual setup. fileciteturn0file0L367-L404

------------------------------------------------------------------------

# 19. Management Dashboard

The dashboard should provide an executive overview.

## Team

-   Present
-   Absent
-   On Leave
-   Late
-   Currently Working

## Sales

-   New Leads
-   Hot Leads
-   Follow-ups Today
-   Proposals Sent
-   Deals Won
-   Expected Revenue

## Finance

-   Today's Collections
-   Monthly Revenue
-   Pending Payments
-   Overdue Payments
-   Upcoming Due Payments

## Operations

-   Active Projects
-   Projects Near Deadline
-   Delayed Projects
-   Tasks Due Today
-   Overdue Tasks
-   Blocked Tasks

## Activity Feed

Show important events in real time or near-real time.

The supplied requirements define these dashboard categories and metrics.
fileciteturn0file0L410-L459

------------------------------------------------------------------------

# 20. Reports & Analytics

## Sales

-   Leads generated
-   Leads by source
-   Lead conversion
-   Salesperson performance
-   Proposal conversion
-   Lost leads
-   Revenue pipeline

## Finance

-   Monthly revenue
-   Outstanding
-   Overdue
-   Client-wise payments
-   Invoice report

## Employee

-   Attendance
-   Working hours
-   Leaves
-   Tasks completed
-   Tasks delayed

## Projects

-   Active projects
-   Completed projects
-   Delayed projects
-   Project profitability
-   Team workload

These report categories are directly included in the provided
requirements. fileciteturn0file0L463-L497

------------------------------------------------------------------------

# 21. Notifications

### Notification triggers

-   Lead assigned
-   Follow-up due
-   Proposal accepted
-   Payment received
-   Invoice due
-   Invoice overdue
-   Project assigned
-   Task assigned
-   Task overdue
-   Dependency completed
-   Leave approved
-   Leave rejected

The requirements define these notification triggers and recipients.
fileciteturn0file0L501-L516

### Recommended notification channels

V1:

-   In-app notifications

Later:

-   Email
-   WhatsApp
-   Push notifications
-   Slack / Teams

------------------------------------------------------------------------

# 22. Global Search

A global search should search across:

``` text
Clients
Leads
Proposals
Invoices
Payments
Projects
Tasks
Employees
Documents
Activities
```

Search should support:

-   Exact match
-   Partial match
-   ID search
-   Phone/email search
-   Company/person search
-   Filter by module

The global search requirement is intended to remain useful as the system
grows. fileciteturn0file0L520-L535

------------------------------------------------------------------------

# 23. Activity & Audit Logs

Every important state-changing operation should generate an audit event.

Example:

``` text
User: Tanisha
Action: Changed lead status
From: Warm
To: Hot
Time: 23 Sept, 11:42 AM
```

Other examples:

-   Invoice status changed
-   Payment recorded
-   Task deadline changed
-   Employee role changed
-   Project assigned
-   Client information updated

Audit logging is identified as high priority in the supplied
specification. fileciteturn0file0L540-L558

------------------------------------------------------------------------

# 24. Permission Engine

Do not implement permissions only with frontend checks.

The backend must enforce authorization.

Example permission structure:

``` json
{
  "role": "project_manager",
  "permissions": [
    "project.read",
    "project.create",
    "project.update",
    "task.read",
    "task.create",
    "task.assign",
    "task.update"
  ]
}
```

Recommended permission format:

``` text
module.action
```

Examples:

``` text
lead.read
lead.create
lead.update
lead.assign
proposal.send
invoice.create
invoice.send
payment.record
project.create
task.assign
employee.update
report.view
```

------------------------------------------------------------------------

# 25. JSON Data Layer

Since V1 uses JSON files, all file operations should be centralized.

Do **not** write JSON files directly from route handlers.

Recommended structure:

``` text
Route
  ↓
Controller
  ↓
Service
  ↓
Repository / JSON Data Layer
  ↓
JSON File
```

Example:

``` text
GET /api/leads
        ↓
leadController
        ↓
leadService
        ↓
leadRepository
        ↓
data/leads.json
```

### JSON repository responsibilities

-   Read data
-   Write data
-   Generate IDs
-   Update records
-   Delete/archive records
-   Search records
-   Validate data
-   Handle concurrent writes as safely as practical

### Recommended ID format

Use stable IDs such as:

``` text
EMP-000001
LEAD-000001
CLI-000001
PROJ-000001
TASK-000001
INV-000001
PAY-000001
```

Do not use array indexes as record IDs.

------------------------------------------------------------------------

# 26. REST API Design

Base URL:

``` text
/api
```

### Authentication

``` http
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/change-password
```

### Employees

``` http
GET    /api/employees
GET    /api/employees/:id
POST   /api/employees
PUT    /api/employees/:id
DELETE /api/employees/:id
```

### Attendance

``` http
POST /api/attendance/check-in
POST /api/attendance/check-out
POST /api/attendance/break/start
POST /api/attendance/break/end
GET  /api/attendance
PUT  /api/attendance/:id
```

### Leads

``` http
GET    /api/leads
GET    /api/leads/:id
POST   /api/leads
PUT    /api/leads/:id
DELETE /api/leads/:id
POST   /api/leads/:id/assign
POST   /api/leads/:id/activities
```

### Proposals

``` http
GET  /api/proposals
POST /api/proposals
GET  /api/proposals/:id
PUT  /api/proposals/:id
POST /api/proposals/:id/send
```

### Clients

``` http
GET  /api/clients
POST /api/clients
GET  /api/clients/:id
PUT  /api/clients/:id
```

### Finance

``` http
GET  /api/invoices
POST /api/invoices
GET  /api/invoices/:id
PUT  /api/invoices/:id
POST /api/invoices/:id/send

GET  /api/payments
POST /api/payments
```

### Projects

``` http
GET  /api/projects
POST /api/projects
GET  /api/projects/:id
PUT  /api/projects/:id
POST /api/projects/:id/assign
```

### Tasks

``` http
GET  /api/tasks
POST /api/tasks
GET  /api/tasks/:id
PUT  /api/tasks/:id
POST /api/tasks/:id/comments
POST /api/tasks/:id/attachments
```

------------------------------------------------------------------------

# 27. Development Process

Development should be incremental rather than attempting the complete
platform simultaneously. The supplied requirements already divide the
system into six phases. fileciteturn0file0L615-L687

## Phase 0 --- Planning & Architecture

Before coding:

1.  Finalize requirements.
2.  Define modules.
3.  Define user roles.
4.  Define permissions.
5.  Define JSON schemas.
6.  Define entity relationships.
7.  Define API standards.
8.  Create wireframes.
9.  Define navigation.
10. Create Git repository.
11. Configure development environments.

### Deliverables

``` text
Architecture document
Data model
API specification
UI wireframes
Permission matrix
Development backlog
```

------------------------------------------------------------------------

## Phase 1 --- Foundation

### Priority: P0

Build:

-   Authentication
-   Roles
-   Permissions
-   Employee management
-   Attendance
-   Leave
-   Base dashboard
-   Notifications
-   Global layout/navigation

The original requirements identify these as Phase 1 foundation modules.
fileciteturn0file0L619-L629

------------------------------------------------------------------------

## Phase 2 --- Sales CRM

### Priority: P0

Build:

-   Leads
-   Lead assignment
-   Pipeline
-   Follow-ups
-   Activity timeline
-   Hot/Warm/Cold
-   Proposals

These correspond to the supplied Sales CRM phase.
fileciteturn0file0L631-L641

------------------------------------------------------------------------

## Phase 3 --- Finance

### Priority: P0

Build:

-   Clients
-   Invoices
-   Payments
-   Due dates
-   Automatic reminders
-   Finance dashboard

fileciteturn0file0L643-L652

------------------------------------------------------------------------

## Phase 4 --- Operations

### Priority: P0

Build:

-   Client onboarding
-   Projects
-   Project manager
-   Team assignment
-   Tasks
-   Dependencies
-   Task notifications

fileciteturn0file0L654-L664

------------------------------------------------------------------------

## Phase 5 --- Management Intelligence

### Priority: P1

Build:

-   Advanced dashboards
-   Reports
-   Employee workload
-   Project health
-   Sales analytics
-   Revenue analytics
-   Audit logs

fileciteturn0file0L666-L676

------------------------------------------------------------------------

## Phase 6 --- Automation & Integrations

### Priority: P2

Potential integrations:

-   WhatsApp
-   Gmail
-   Google Calendar
-   Payment gateway
-   GitHub
-   AI automation
-   Automated reporting

These integrations are identified as future enhancements in the supplied
specification. fileciteturn0file0L678-L687

------------------------------------------------------------------------

# 28. Recommended Features Missing From the Current Requirement

The existing requirements cover the core CRM very well. The following
additions would make the system more practical for long-term use.

## A. Document Management

Add a dedicated document module.

### Document types

-   Employee documents
-   Contracts
-   Proposals
-   Client briefs
-   Invoices
-   Receipts
-   Project files
-   Reports

### Features

-   Upload
-   Download
-   Preview
-   Versioning
-   Document categories
-   Access permissions
-   Expiry reminders

------------------------------------------------------------------------

## B. Comments & Mentions

Allow users to communicate inside records.

Example:

``` text
@Rahul Please review this proposal.
@Nikhil Design is blocked because content is pending.
```

Useful locations:

-   Leads
-   Clients
-   Projects
-   Tasks
-   Proposals
-   Invoices

------------------------------------------------------------------------

## C. Approval Engine

Create a reusable approval system rather than implementing approvals
separately.

Possible approvals:

``` text
Leave Approval
Proposal Approval
Invoice Approval
Task Approval
Client Content Approval
Project Completion Approval
Expense Approval
```

This can use:

``` text
Pending → Approved
Pending → Rejected
Pending → Changes Requested
```

------------------------------------------------------------------------

## D. Expense Management

Because the system includes finance, add internal expenses.

### Expense fields

``` text
Expense ID
Employee
Category
Amount
Date
Description
Receipt
Project
Client
Approval Status
Approved By
```

This will allow future calculation of project profitability.

------------------------------------------------------------------------

## E. Sales Forecasting

Add:

-   Weighted pipeline value
-   Expected closing date
-   Deal probability
-   Forecast by salesperson
-   Forecast by month
-   Forecast by service

Example:

``` text
Deal Value × Probability = Weighted Pipeline
```

------------------------------------------------------------------------

## F. Recurring Services / Retainers

This is particularly useful for an agency.

Support:

``` text
Client
Service
Monthly Fee
Start Date
Renewal Date
Billing Cycle
Account Manager
Status
```

Examples:

-   Monthly SEO
-   Social Media Retainer
-   Performance Marketing
-   Website Maintenance

------------------------------------------------------------------------

## G. Client Portal

The existing requirement already includes a Client role with access to
projects, invoices and approvals. fileciteturn0file0L562-L575

A dedicated client portal should provide:

-   Project status
-   Tasks requiring client approval
-   Documents
-   Proposals
-   Invoices
-   Payments
-   Reports
-   Comments
-   Approval actions

------------------------------------------------------------------------

## H. SLA & Escalation System

Add deadlines beyond simple task overdue status.

Example:

``` text
Task overdue by 1 day
    ↓
Notify assignee

Task overdue by 2 days
    ↓
Notify Project Manager

Task overdue by 3 days
    ↓
Notify Department Head
```

This can later become configurable.

------------------------------------------------------------------------

## I. Workload & Capacity Planning

Show:

``` text
Employee
Assigned Tasks
Estimated Hours
Available Hours
Utilization %
Overdue Tasks
Active Projects
```

Example:

``` text
Designer A
Assigned: 18 hours
Available: 40 hours
Utilization: 45%

Designer B
Assigned: 48 hours
Available: 40 hours
Utilization: 120%
```

This helps management identify over-allocation.

------------------------------------------------------------------------

## J. Recurring Tasks

Useful for agency operations.

Examples:

``` text
Every Monday → Weekly SEO report
Every month → Client performance report
Every month → Invoice generation
Every Friday → Internal review
```

------------------------------------------------------------------------

## K. Calendar View

Provide a unified calendar for:

-   Follow-ups
-   Meetings
-   Leaves
-   Project deadlines
-   Task deadlines
-   Invoice due dates
-   Client approvals

Later integrate Google Calendar.

------------------------------------------------------------------------

## L. Data Import / Export

Essential for initial migration.

### Import

-   Leads CSV
-   Employees CSV
-   Clients CSV
-   Payments CSV

### Export

-   CSV
-   Excel
-   PDF reports

------------------------------------------------------------------------

## M. Backup & Recovery

Because V1 uses JSON files, this is **critical**.

Implement:

``` text
Automatic Backup
      ↓
Timestamped Snapshot
      ↓
Backup Storage
      ↓
Restore
```

At minimum, maintain daily backups and avoid keeping backups only on the
same server.

------------------------------------------------------------------------

# 29. Security Requirements

Even though this is an internal CRM, security should be treated as a
core requirement.

### Backend

-   Password hashing using bcrypt/Argon2
-   JWT authentication
-   Authorization middleware
-   Input validation
-   Rate limiting
-   CORS configuration
-   Helmet security headers
-   Secure HTTP-only cookies if cookie-based sessions are used
-   File upload validation
-   Request size limits
-   Audit logging
-   Environment variables for secrets

### Frontend

-   Protected routes
-   Permission-aware UI
-   No secrets in frontend environment variables
-   Form validation
-   Error handling
-   Session expiry handling

### Important

Frontend permission checks are only for UI behavior.

**The backend must always enforce permissions.**

------------------------------------------------------------------------

# 30. Validation & Error Handling

Use a consistent API response structure.

### Success

``` json
{
  "success": true,
  "message": "Lead created successfully",
  "data": {}
}
```

### Error

``` json
{
  "success": false,
  "message": "Unable to create lead",
  "error": {
    "code": "VALIDATION_ERROR",
    "fields": {}
  }
}
```

Recommended HTTP status codes:

``` text
200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Validation Error
429 Too Many Requests
500 Internal Server Error
```

------------------------------------------------------------------------

# 31. Environment Configuration

Create:

``` text
.env.example
```

Example:

``` env
PORT=5000
NODE_ENV=development

JWT_SECRET=replace_with_secure_secret
JWT_EXPIRES_IN=1d

FRONTEND_URL=http://localhost:5173

DATA_DIR=./data
UPLOAD_DIR=./uploads

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
```

Never commit `.env` to Git.

------------------------------------------------------------------------

# 32. Git & Branching Strategy

Recommended:

``` text
main
develop
feature/*
bugfix/*
hotfix/*
```

Example:

``` text
feature/employee-management
feature/lead-pipeline
feature/invoice-management
feature/project-management
bugfix/attendance-calculation
```

Recommended commit format:

``` text
feat: add lead assignment API
fix: correct attendance calculation
refactor: improve JSON repository
docs: update API documentation
style: improve dashboard layout
test: add lead service tests
```

------------------------------------------------------------------------

# 33. Testing Strategy

Testing should be introduced from the beginning.

## Backend

-   Unit tests for services
-   Repository tests
-   API/integration tests
-   Authentication tests
-   Permission tests
-   Validation tests

## Frontend

-   Component tests
-   Form validation tests
-   Route protection tests
-   Permission UI tests

## End-to-End

Important workflows:

``` text
Login
 ↓
Create Lead
 ↓
Assign Lead
 ↓
Create Proposal
 ↓
Mark Deal Won
 ↓
Create Client
 ↓
Create Invoice
 ↓
Record Payment
 ↓
Create Project
 ↓
Assign Tasks
 ↓
Complete Delivery
```

------------------------------------------------------------------------

# 34. UI/UX Guidelines

The application should be designed as an operational dashboard rather
than a simple CRUD application.

### Recommended layout

``` text
┌──────────────────────────────────────────────┐
│ Top Bar                                      │
├─────────────┬────────────────────────────────┤
│             │                                │
│ Sidebar     │ Main Content                   │
│             │                                │
│ Dashboard   │ Cards / Tables / Charts        │
│ CRM         │                                │
│ Employees   │                                │
│ Attendance  │                                │
│ Clients     │                                │
│ Finance     │                                │
│ Projects    │                                │
│ Tasks       │                                │
│ Reports     │                                │
│ Settings    │                                │
│             │                                │
└─────────────┴────────────────────────────────┘
```

### UX principles

-   Responsive design
-   Desktop-first for management screens
-   Mobile-friendly employee/task screens
-   Clear status indicators
-   Consistent forms
-   Search and filtering
-   Pagination for large lists
-   Confirmation for destructive actions
-   Empty states
-   Loading states
-   Error states
-   Toast notifications
-   Keyboard-friendly forms
-   Accessible color contrast

------------------------------------------------------------------------

# 35. Important Data Relationships

The application should be designed around the client/business lifecycle.

Conceptually:

``` text
EMPLOYEE
   │
   ├── Attendance
   ├── Leave
   └── Tasks
          │
          ▼
        PROJECT
          │
          └── CLIENT
                │
                ├── Leads
                ├── Proposals
                ├── Invoices
                ├── Payments
                └── Documents
```

Sales lifecycle:

``` text
Lead
 ↓
Opportunity / Deal
 ↓
Proposal
 ↓
Won
 ↓
Client
```

Delivery lifecycle:

``` text
Client
 ↓
Project
 ↓
Milestones
 ↓
Tasks
 ↓
Delivery
 ↓
Client Approval
 ↓
Reporting
```

The supplied requirements explicitly recommend designing the system
around the client/company and complete lifecycle instead of disconnected
modules. fileciteturn0file0L692-L701

------------------------------------------------------------------------

# 36. Recommended Development Order

A practical implementation order is:

``` text
1. Project setup
2. Authentication
3. User/role/permission engine
4. Employee management
5. Attendance
6. Leave
7. Global notification system
8. Lead management
9. Lead activities
10. Follow-ups
11. Proposal management
12. Client management
13. Invoice management
14. Payments
15. Client onboarding automation
16. Project management
17. Task management
18. Dependencies
19. Project templates
20. Dashboard
21. Reports
22. Audit logs
23. Documents
24. Expenses
25. Client portal
26. Integrations
27. Advanced automation
```

------------------------------------------------------------------------

# 37. MVP Definition

The first usable version should focus on:

### Must Have

-   Authentication
-   Roles & permissions
-   Employee management
-   Attendance
-   Leave
-   Leads
-   Lead pipeline
-   Follow-ups
-   Activity timeline
-   Proposals
-   Clients
-   Invoices
-   Payments
-   Projects
-   Tasks
-   Dependencies
-   Notifications
-   Dashboard
-   Audit logs

### Can Come Later

-   WhatsApp integration
-   Gmail integration
-   Google Calendar
-   Payment gateway
-   E-signature
-   AI automation
-   GitHub integration
-   Advanced forecasting
-   Client portal enhancements
-   Advanced financial accounting

------------------------------------------------------------------------

# 38. Important Recommendation About JSON Storage

JSON files should be treated as a **replaceable storage adapter**, not
as a permanent architecture.

Create a repository interface such as:

``` text
UserRepository
LeadRepository
ClientRepository
ProjectRepository
TaskRepository
InvoiceRepository
PaymentRepository
```

Initially:

``` text
LeadRepository
      ↓
JSON Repository
      ↓
leads.json
```

Later:

``` text
LeadRepository
      ↓
PostgreSQL Repository
      ↓
PostgreSQL
```

This means the React frontend and Express API do not need to be
redesigned when the database changes.

### Why migration will eventually be useful

As the number of records/users grows, JSON files become increasingly
difficult for:

-   Concurrent writes
-   Transactions
-   Relationships
-   Searching
-   Reporting
-   Data integrity
-   Multi-user access
-   Backup consistency
-   Large datasets

For production scale, **PostgreSQL** would be a strong future option.

------------------------------------------------------------------------

# 39. Definition of Done

A feature should not be considered complete until:

-   UI is implemented
-   API is implemented
-   Backend validation exists
-   Permission checks exist
-   Error handling exists
-   Loading/empty/error states exist
-   Audit event is recorded where applicable
-   Notifications are implemented where required
-   Data persistence works
-   Tests exist for critical logic
-   Responsive UI is verified
-   Documentation is updated

------------------------------------------------------------------------

# 40. Final Product Vision

TECHSOLVENT OS should become a single operating platform for:

``` text
PEOPLE
   ↓
Attendance
   ↓
Sales
   ↓
Leads
   ↓
Proposals
   ↓
Clients
   ↓
Finance
   ↓
Projects
   ↓
Tasks
   ↓
Delivery
   ↓
Client Approval
   ↓
Reporting
   ↓
Management Intelligence
```

The goal is not simply to create a CRM.

The goal is to build a centralized **Business, Sales & Agency Operations
Platform** where management can understand what is happening across
people, customers, revenue and delivery from one system.

------------------------------------------------------------------------

# 41. Recommended V1 Technical Stack Summary

  Layer                Technology
  -------------------- -------------------------------
  Frontend             React.js
  Build Tool           Vite
  Styling              Tailwind CSS
  Routing              React Router
  API Client           Axios / Fetch
  Forms                React Hook Form
  Charts               Recharts
  Icons                Lucide React
  Backend              Node.js
  API Framework        Express.js
  Authentication       JWT
  Password Security    bcrypt / Argon2
  Validation           Zod / Joi / express-validator
  Storage V1           JSON files
  File Uploads         Multer
  Scheduling           Node-Cron
  Future Database      PostgreSQL
  Future Cache/Queue   Redis
  Version Control      Git
  Deployment           VPS / Cloud platform
  API Documentation    OpenAPI / Swagger

------------------------------------------------------------------------

# 42. Final Recommendation

The current requirement is strong enough to start development. The most
important additions before coding are:

1.  **Finalize the data schema and entity relationships.**
2.  **Create the permission matrix.**
3.  **Define the API contract before building frontend screens.**
4.  **Build a reusable JSON repository/data-access layer.**
5.  **Add document management.**
6.  **Add expenses and project profitability.**
7.  **Add recurring agency services/retainers.**
8.  **Add an approval engine.**
9.  **Add workload/capacity planning.**
10. **Add calendar functionality.**
11. **Add backup/recovery for JSON data.**
12. **Design the system so PostgreSQL can replace JSON later.**
13. **Implement audit logs from the beginning.**
14. **Implement backend authorization, not only frontend permission
    checks.**
15. **Define MVP acceptance criteria before development starts.**

This approach keeps the initial implementation manageable while
preserving a path toward a full-scale agency operating system.


## Recommended Final Business Architecture

```text
AUTHENTICATION
    ├── Super Admin
    └── Employees / Role-Based Users
             ↓
PEOPLE
    ├── Employees
    ├── Departments
    ├── Attendance
    └── Leave
             ↓
SALES
    ├── Leads
    ├── Activities
    ├── Opportunities / Deals
    └── Proposals
             ↓
CLIENTS
    ├── Client Profile
    ├── Contacts
    ├── Services
    └── Documents
             ↓
FINANCE
    ├── Invoices
    ├── Payments
    ├── Expenses
    └── Recurring Services
             ↓
OPERATIONS
    ├── Projects
    ├── Milestones
    ├── Tasks
    ├── Dependencies
    ├── Approvals
    └── SLA / Escalations
             ↓
MANAGEMENT
    ├── Dashboards
    ├── Reports
    ├── Workload / Capacity
    ├── Global Search
    ├── Notifications
    └── Audit Logs

CROSS-CUTTING SERVICES
    ├── Authentication & Authorization
    ├── Activity Timeline
    ├── Document Management
    ├── ID Generation
    ├── Backup / Restore
    └── Import / Export
```

This keeps the product aligned with the intended TECHSOLVENT OS lifecycle
while separating identity, sales, money, delivery and management
concerns into maintainable modules.


## Email Notification & Communication Service

The CRM must include a centralized email notification service so important system events automatically notify the relevant users by email.

### Task Assignment Email Notification

When a task is assigned by one employee (Y) to another employee (X):

1. Y assigns the task to X.
2. The task is saved successfully.
3. The Notification Service creates an in-app notification.
4. The Email Notification Service sends an email to X's registered email address.
5. The notification should include a direct link to open the task.

**Example:**

`Y → Assign Task → Task Service → Notification Service → Email Service → X`

### Task Assignment Email Content

The email should contain:

- Task ID
- Task name
- Project name
- Client name
- Assigned by
- Assigned employee
- Priority
- Start date
- Due date
- Task description
- Attachments, when applicable
- Direct link to the task

**Example subject:**

`New Task Assigned: Create Homepage Design — TECHSOLVENT`

### Email Service Architecture

The email functionality should be implemented as a reusable service rather than hardcoded inside the task module.

```text
Task Assignment
      ↓
Task Controller
      ↓
Task Service
      ↓
Notification Service
      ├── In-App Notification
      └── Email Notification
                ↓
          Email Service
                ↓
      SMTP / Email Provider
                ↓
       Employee Email
```

### Recommended Initial Implementation

Use **Nodemailer** with SMTP for the initial implementation.

The application should expose an abstraction such as:

```text
EmailService.send()
```

so the underlying provider can later be replaced with:

- SendGrid
- Amazon SES
- Resend
- Microsoft Graph
- Other enterprise email providers

without changing business logic.

### Additional Email Notification Triggers

The centralized email service should also support:

- Task assigned
- Task reassigned
- Task due soon
- Task overdue
- Task blocked, when configured
- Dependency completed, when configured
- Changes requested
- Client approval required
- Task completed, when configured
- Lead assigned
- Lead follow-up reminders
- Proposal sent/viewed/accepted/rejected
- Invoice created
- Invoice due
- Invoice overdue
- Payment received
- Leave approved/rejected
- Project assigned
- Project status changes
- Other important system events

Email notifications should respect user notification preferences and role/permission rules where applicable.


## Internal Chat & Team Communication

The CRM should include an internal real-time chat system inspired by Slack/Microsoft Teams so employees can communicate without leaving TECHSOLVENT OS.

### Chat Access & Group Management

- Super Admin has full control over the chat system.
- Admin users can create, edit, archive, and manage groups/channels.
- Admins can add or remove group members.
- Group members can communicate normally within groups they belong to.
- Employees should only see groups/channels they are authorized to access.
- Group membership should be controlled by permissions and/or explicit membership.
- The system should maintain message history for authorized members.

### Group / Channel Features

Admins should be able to create groups with:

- Group name
- Group description
- Group icon/avatar
- Group type
- Created by
- Created date
- Group members
- Admin/moderator members
- Active/Archived status

Recommended group types:

- Department groups
- Project groups
- Client/project-specific groups
- Management groups
- Custom team groups
- Announcement groups

Example:

```text
TECHSOLVENT OS
│
├── General
├── Management
├── Sales & BD
├── SEO Team
├── Social Media Team
├── Performance Marketing
├── Design Team
├── Web Development
├── Shopify Team
└── Project: ABC Client
```

### Real-Time Messaging

Group members should be able to chat in real time, similar to Slack or Microsoft Teams.

Core features:

- Send and receive messages in real time
- Text messages
- Emojis
- Reply to messages
- Message reactions
- Message editing
- Message deletion
- Message timestamps
- User names and profile pictures
- Online/offline presence
- Typing indicator
- Read/unread state
- Unread message count
- Message history
- Infinite scroll/pagination
- Search messages
- Pin important messages
- Copy message
- Link previews, when applicable

### File & Media Sharing

Users should be able to share files within conversations:

- Images
- PDFs
- Documents
- Spreadsheets
- Presentations
- ZIP files, where permitted
- Other approved business files

Each shared file should store:

- File name
- File type
- File size
- Uploaded by
- Upload date/time
- Related group/message
- Secure file reference

### Mentions & Notifications

Support Slack-style mentions:

- `@username`
- `@group`
- `@everyone` where permitted

When a user is mentioned, the system should create:

- In-app notification
- Unread chat indicator
- Email notification when enabled in notification preferences

Users should be able to configure chat notification preferences such as:

- All messages
- Mentions only
- Direct/group activity
- Muted

### Direct Messaging

In addition to groups, the system should support one-to-one direct messages between employees.

Example:

```text
Employee A
   ↓
Direct Message
   ↓
Employee B
```

Direct messaging should support the same core capabilities as group chat, including messages, replies, reactions, file sharing, unread state, and notifications.

### Threaded Conversations

Messages should support threaded replies so discussions can remain organized.

Example:

```text
Main Message
    ├── Reply 1
    ├── Reply 2
    └── Reply 3
```

Threads should display:

- Original message
- Replies
- Participants
- Reply count
- Latest activity

### Chat Search

Provide a global chat search allowing authorized users to search:

- Message text
- Sender
- Group/channel
- Date range
- File name
- Mentions

Search results should link directly to the relevant message/conversation.

### Group Administration

Group admins should be able to:

- Add members
- Remove members
- Promote/demote group moderators
- Rename groups
- Update group description
- Change group icon
- Archive groups
- Pin important messages
- Manage selected group permissions
- View group members

Super Admin should have system-wide control and be able to manage any group.

### Chat Security & Permissions

Chat must follow the same centralized permission architecture used throughout TECHSOLVENT OS.

Recommended permission examples:

```text
chat.view
chat.create_group
chat.manage_group
chat.add_member
chat.remove_member
chat.send_message
chat.edit_message
chat.delete_message
chat.delete_any_message
chat.send_files
chat.pin_message
chat.view_history
chat.search
chat.manage_permissions
```

Do not hardcode access rules into individual frontend components. Use the centralized User → Role → Permission system.

### Chat Activity & Audit

Important administrative chat actions should be recorded in the audit log:

- Group created
- Group renamed
- Member added
- Member removed
- Moderator changed
- Group archived
- Important message administration
- Permission changes

Normal message content should be stored separately from administrative audit events.

### Recommended Chat Architecture

```text
Frontend Chat UI
      ↓
WebSocket / Real-Time Layer
      ↓
Chat API / Chat Service
      ↓
Message & Group Services
      ↓
Database
      ↓
Notification Service
      ├── In-App Notification
      └── Email Notification
```

For real-time communication, use a WebSocket-based architecture such as Socket.IO/WebSocket. The chat layer should be designed independently so the real-time implementation can scale later.

### Chat Data Model

Recommended core entities:

```text
ChatGroup
- id
- name
- description
- type
- icon
- createdBy
- createdAt
- updatedAt
- status

ChatGroupMember
- id
- groupId
- employeeId
- role
- joinedAt
- muted
- lastReadAt

ChatMessage
- id
- groupId
- senderId
- parentMessageId
- message
- messageType
- createdAt
- updatedAt
- editedAt
- deletedAt

ChatReaction
- id
- messageId
- employeeId
- reaction

ChatAttachment
- id
- messageId
- fileName
- fileType
- fileSize
- fileUrl/reference
- uploadedBy
- uploadedAt

DirectConversation
- id
- createdAt
- updatedAt

DirectConversationMember
- id
- conversationId
- employeeId
- lastReadAt
```

### Chat Integration With Existing CRM Modules

The chat system should connect with other TECHSOLVENT OS modules.

Examples:

- A project can have a dedicated project group.
- A task can link to a relevant chat conversation.
- Task assignment can notify the assignee through chat.
- Client/project discussions can be organized in project groups.
- Proposal or payment events can optionally notify authorized internal groups.
- @mentions can notify employees about tasks, projects, leads, or other CRM activities.
- Important chat messages can link back to CRM records.

Example:

```text
Project Created
      ↓
Project Chat Group Created
      ↓
Project Manager + Assigned Team Added
      ↓
Team Discussion
      ↓
Tasks / Files / Decisions Shared
      ↓
Project Delivery
```

### Chat UI

The recommended desktop layout should follow a familiar Slack/Teams-style structure:

```text
┌──────────────────────────────────────────────────────────────┐
│ TECHSOLVENT OS                         Search     Profile    │
├──────────────┬───────────────────────────────┬───────────────┤
│ Groups       │ # Web Development             │ Members       │
│              │                               │               │
│ General      │ A: Homepage task updated     │ Astitva       │
│ Management   │ B: I'll review it.           │ Rahul         │
│ Sales & BD   │ A: Shared design.pdf         │ Priya         │
│ Design       │                               │               │
│ Web Dev      │ ───────────────────────────   │               │
│ Shopify      │ Message...             Send  │               │
│              │                               │               │
├──────────────┴───────────────────────────────┴───────────────┤
│ Direct Messages: Employee A • Employee B • Employee C       │
└──────────────────────────────────────────────────────────────┘
```

The UI should remain consistent with the overall TECHSOLVENT OS design system and should be responsive for desktop, tablet, and mobile.

### Future Chat Enhancements

The architecture should allow future support for:

- Voice/video calls
- Screen sharing
- Audio messages
- Message scheduling
- Advanced moderation
- AI conversation summaries
- AI action-item extraction
- Automated task creation from messages
- External client chat
- Slack/Microsoft Teams migration or integration
- Enterprise retention policies
