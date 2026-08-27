

# PETTY CASH REQUEST / REMITTANCE / RETIREMENT SYSTEM

## 1. PROJECT OBJECTIVE

Build a custom web-based Petty Cash Request / Remittance / Retirement application that uses a Microsoft SharePoint List as its backend data source.

The application must allow a Requesting Officer (AO) to submit a petty cash request and route that request through the organization's approval workflow.

The approval workflow is:

**REQUESTING OFFICER (AO) → INTERNAL AUDIT (AUD) → GROUP FINCON (GFC) → MD → ACCOUNTS (ACCT) → REQUESTING OFFICER**

The application must support:

* Petty cash request submission
* Request validation
* Approval routing
* Rejection routing
* Approval comments
* Approval timestamps
* Email notifications
* Workflow status tracking
* Role-based approval interfaces
* Final approval notification
* Accounts/disbursement stage
* Retirement/remittance documentation generation

---

# 2. IMPORTANT IMPLEMENTATION RULE

DO NOT invent additional business requirements.

DO NOT rename existing SharePoint columns.

DO NOT delete SharePoint columns.

DO NOT change the existing workflow.

DO NOT assume that every SharePoint column should be displayed on the request form.

The SharePoint List is the backend data structure.

The exposed form fields are only the fields the Requesting Officer should enter or view during request creation.

Approval/system fields should be managed by the application/workflow and should not unnecessarily be exposed to the requester.

If something is technically unclear, keep the implementation modular and clearly identify the item that requires confirmation instead of silently changing the business logic.

---

# 3. SHAREPOINT LIST

## List Name

`PettyCashRequest`

The application must connect to this SharePoint List when the SharePoint environment is provided.

During initial development, build and test the application using a local/mock data layer if the live SharePoint URL has not yet been provided.

Do NOT block the frontend development waiting for the live SharePoint URL.

---

# 4. SHAREPOINT LIST SCHEMA

The following fields already exist or are required in the SharePoint List.

| Column Name                 | SharePoint Type        | Required |
| --------------------------- | ---------------------- | -------- |
| Title                       | Single line of text    | No       |
| Date                        | Date and Time          | No       |
| Amount Requested            | Currency               | No       |
| Account Number              | Single line of text    | No       |
| Description of Need         | Multiple lines of text | No       |
| Amount Approved             | Currency               | No       |
| Officer in Charge           | Person or Group        | No       |
| Internal Audit              | Single line of text    | No       |
| Group FINCON                | Single line of text    | No       |
| MD                          | Single line of text    | No       |
| OfficerApprovalStatus       | Single line of text    | No       |
| OfficerApproval             | Single line of text    | No       |
| OfficerApprovedDate         | Date and Time          | No       |
| InternalAuditApprovedStatus | Single line of text    | No       |
| InternalAuditApproval       | Single line of text    | No       |
| InternalAuditApprovedDate   | Date and Time          | No       |
| GroupFINCONApprovedStatus   | Single line of text    | No       |
| GroupFINCONApproval         | Single line of text    | No       |
| GroupFINCONApprovedDate     | Date and Time          | No       |
| MDApprovalStatus            | Single line of text    | No       |
| MDApproval                  | Single line of text    | No       |
| MDApprovedDate              | Date and Time          | No       |
| OfficerComment              | Multiple lines of text | No       |
| Internal Audit Comment      | Multiple lines of text | No       |
| Group FINCON Comment        | Multiple lines of text | No       |
| MD Comment                  | Multiple lines of text | No       |
| Status                      | Single line of text    | No       |
| BankName                    | Single line of text    | No       |
| CompanyName                 | Single line of text    | No       |
| Supervisor                  | Single line of text    | No       |
| SupAppStatus                | Single line of text    | No       |
| SupervisorComments          | Multiple lines of text | No       |
| HBD                         | Single line of text    | No       |
| HBDAppStatus                | Single line of text    | No       |
| InternalAuditComments       | Multiple lines of text | No       |
| DepartmentName              | Single line of text    | No       |
| GFCEmail                    | Single line of text    | No       |
| MDEmail                     | Single line of text    | No       |
| IntAudEmail                 | Single line of text    | No       |
| Requester                   | Single line of text    | No       |
| AcctEmail                   | Single line of text    | No       |
| ExpenseType                 | Single line of text    | No       |
| ExpenseCode                 | Single line of text    | No       |
| SOUser                      | Person or Group        | No       |
| AUDUser                     | Person or Group        | No       |
| GFCUser                     | Person or Group        | No       |
| MDUser                      | Person or Group        | No       |
| ACCTUser                    | Person or Group        | No       |
| SUser1                      | Single line of text    | No       |
| SOEmail                     | Single line of text    | No       |
| SUser                       | Person or Group        | No       |
| GMDEmail                    | Single line of text    | No       |
| GMDUser                     | Person or Group        | No       |
| GMDName                     | Single line of text    | No       |
| ITUser                      | Person or Group        | No       |
| ITEmail                     | Single line of text    | No       |
| Modified                    | Date and Time          | System   |
| Created                     | Date and Time          | System   |
| Created By                  | Person or Group        | System   |
| Modified By                 | Person or Group        | System   |

---

# 5. REQUESTER FORM

The Requesting Officer must NOT be presented with the entire SharePoint schema.

The request form must expose only the following business fields:

1. Title
2. Date
3. Amount Requested
4. Bank Account Number
5. Description of Need
6. Amount Approved
7. Department Name
8. Company Name
9. Expense Type
10. Requester Name
11. Attachments
12. Status

### Important field mapping

The custom application should map the friendly UI labels to the actual SharePoint column names.

| UI Label            | SharePoint Column      |
| ------------------- | ---------------------- |
| Title               | `Title`                |
| Date                | `Date`                 |
| Amount Requested    | `Amount Requested`     |
| Bank Account Number | `Account Number`       |
| Description of Need | `Description of Need`  |
| Amount Approved     | `Amount Approved`      |
| Department Name     | `DepartmentName`       |
| Company Name        | `CompanyName`          |
| Expense Type        | `ExpenseType`          |
| Requester Name      | `Requester`            |
| Attachments         | SharePoint attachments |
| Status              | `Status`               |

Do not create duplicate SharePoint fields simply because the UI label is different.

---

# 6. REQUEST SUBMISSION

When the Requesting Officer submits a new request:

1. Validate all required request information.
2. Create a new item in `PettyCashRequest`.
3. Save the request information.
4. Set the initial workflow status.
5. Identify the appropriate Internal Audit user.
6. Send an email notification to Internal Audit.
7. Display a success confirmation to the Requesting Officer.
8. Provide the Request/Reference ID so the request can be tracked.

Initial status:

`Pending Internal Audit`

---

# 7. WORKFLOW

## STAGE 1 — REQUESTING OFFICER

Actor:

**AO / Requesting Officer**

Action:

Create and submit petty cash request.

Expected result:

`Status = Pending Internal Audit`

Notification:

Send email to Internal Audit.

The email should contain:

* Request title/reference
* Requester
* Amount requested
* Date
* Description
* Link to the request/approval page
* Current status
* Required action

---

# 8. STAGE 2 — INTERNAL AUDIT

Actor:

**AUD / Internal Audit**

Internal Audit must be able to view requests awaiting its approval.

The approval interface must show relevant request information.

Internal Audit must have two primary actions:

### APPROVE

When Internal Audit approves:

Update:

`InternalAuditApprovedStatus = Approved`

Record:

`InternalAuditApproval`

Record:

`InternalAuditApprovedDate`

Record any:

`Internal Audit Comment`

Then update:

`Status = Pending Group FINCON`

Send email notification to Group FINCON.

The email must identify the request and provide a link to continue the approval process.

### REJECT

When Internal Audit rejects:

Update:

`InternalAuditApprovedStatus = Rejected`

Record:

`InternalAuditApproval = Rejected`

Record:

`InternalAuditApprovedDate`

Record:

`Internal Audit Comment`

Update:

`Status = Rejected`

Send a rejection notification email to the Requesting Officer.

The rejection email must contain:

* Request reference
* Requester
* Rejection stage
* Rejection comment/reason
* Date
* Link to request/details where appropriate

STOP the workflow.

Do not send the request to Group FINCON after rejection.

---

# 9. STAGE 3 — GROUP FINCON

Actor:

**GFC / Group FINCON**

Group FINCON reviews requests that have passed Internal Audit.

Approval action:

Update:

`GroupFINCONApprovedStatus = Approved`

Record:

`GroupFINCONApproval`

Record:

`GroupFINCONApprovedDate`

Record:

`Group FINCON Comment`

Then:

`Status = Pending MD`

Send email notification to MD.

### Rejection

If Group FINCON rejects:

Update:

`GroupFINCONApprovedStatus = Rejected`

Record approval/rejection information.

Record:

`GroupFINCONApprovedDate`

Record:

`Group FINCON Comment`

Set:

`Status = Rejected`

Send rejection email to Requesting Officer.

STOP the workflow.

Do not send the request to MD after rejection.

---

# 10. STAGE 4 — MD

Actor:

**MD**

MD reviews requests approved by Group FINCON.

### APPROVE

When MD approves:

Update:

`MDApprovalStatus = Approved`

Record:

`MDApproval`

Record:

`MDApprovedDate`

Record:

`MD Comment`

Then:

`Status = Pending Accounts`

Send notification to Accounts Department.

The notification must indicate that the request has received final management approval and is ready for disbursement.

### REJECT

When MD rejects:

Update:

`MDApprovalStatus = Rejected`

Record:

`MDApproval`

Record:

`MDApprovedDate`

Record:

`MD Comment`

Set:

`Status = Rejected`

Send rejection notification to Requesting Officer.

STOP the workflow.

---

# 11. STAGE 5 — ACCOUNTS DEPARTMENT

Actor:

**ACCT / Accounts Department**

Accounts receives requests after MD approval.

Accounts is responsible for:

* Reviewing the approved request
* Processing disbursement
* Recording/confirming disbursement
* Handling retirement/remittance documentation
* Completing the financial processing stage

The relevant Accounts user is represented by:

`ACCTUser`

Accounts email:

`AcctEmail`

Once Accounts completes the required processing:

`Status = Completed`

A final approval/completion notification must be sent to the Requesting Officer.

---

# 12. FINAL NOTIFICATION

After successful completion of the Accounts stage:

Send a final notification to the Requesting Officer.

The notification should contain:

* Request reference
* Request title
* Amount requested
* Amount approved
* Requester
* Approval status
* Completion status
* Relevant retirement/remittance information
* Date completed

Final status:

`Completed`

---

# 13. REJECTION WORKFLOW

A request may be rejected by:

* Internal Audit
* Group FINCON
* MD

If rejected at any stage:

1. Save the rejection status.
2. Save the approver's comment.
3. Save the approval/rejection timestamp.
4. Set overall `Status = Rejected`.
5. Send rejection email to the Requesting Officer.
6. STOP the workflow.

Never continue to the next approval stage after rejection.

---

# 14. STATUS STATE MACHINE

Use the following controlled workflow states.

### Initial

`Pending Internal Audit`

### After Internal Audit approval

`Pending Group FINCON`

### After Group FINCON approval

`Pending MD`

### After MD approval

`Pending Accounts`

### After Accounts completion

`Completed`

### If rejected anywhere

`Rejected`

The application must not randomly create alternative status strings.

Use these exact status values consistently throughout the application.

---

# 15. APPROVAL STATUS VALUES

For the individual approval status fields, use controlled values:

* `Pending`
* `Approved`
* `Rejected`

Example:

`InternalAuditApprovedStatus = Approved`

`GroupFINCONApprovedStatus = Approved`

`MDApprovalStatus = Approved`

Do not mix values such as:

* `approve`
* `approved`
* `yes`
* `success`
* `completed`

Use the standardized values above.

---

# 16. APPROVAL TIMESTAMPS

Each approval stage must record its approval/rejection date.

Internal Audit:

`InternalAuditApprovedDate`

Group FINCON:

`GroupFINCONApprovedDate`

MD:

`MDApprovedDate`

The timestamp must be generated by the application when the approval/rejection action occurs.

The user should not manually enter these dates.

---

# 17. APPROVAL COMMENTS

Each approver should have an appropriate comment field.

Internal Audit:

`Internal Audit Comment`

Group FINCON:

`Group FINCON Comment`

MD:

`MD Comment`

Supervisor:

`SupervisorComments`

Internal Audit additional comments field:

`InternalAuditComments`

Comments should be preserved and associated with the relevant workflow stage.

---

# 18. ROLE-BASED ACCESS

The application should provide role-specific views.

## REQUESTING OFFICER

Can:

* Create request
* View own requests
* View request status
* View approval progress
* View rejection reason
* View final result

Should not be able to modify approval fields.

---

## INTERNAL AUDIT

Can:

* View pending Internal Audit requests
* View request details
* Approve
* Reject
* Add comments
* View approval history

---

## GROUP FINCON

Can:

* View requests approved by Internal Audit
* Review request
* Approve
* Reject
* Add comments
* View approval history

---

## MD

Can:

* View requests approved by Group FINCON
* Review request
* Approve
* Reject
* Add comments
* View approval history

---

## ACCOUNTS

Can:

* View MD-approved requests
* Process disbursement
* Complete financial processing
* Handle retirement/remittance documentation
* Mark request as completed

---

# 19. APPROVAL HISTORY

The interface should clearly show the progression of the request.

Example:

```text
AO
↓
Submitted
↓
Internal Audit
Approved
↓
Group FINCON
Approved
↓
MD
Approved
↓
Accounts
Completed
↓
Requester Notified
```

For rejected requests:

```text
AO
↓
Submitted
↓
Internal Audit
Rejected
↓
Requester Notified
```

The user must be able to see which stage the request is currently at.

---

# 20. REQUEST DETAILS PAGE

Create a dedicated Request Details page.

It should display:

### Request Information

* Request ID
* Title
* Date
* Requester
* Department
* Company
* Expense Type
* Amount Requested
* Amount Approved
* Bank Account Number
* Description
* Attachments

### Workflow Information

* Current Status
* Current Approval Stage
* Internal Audit status
* Group FINCON status
* MD status
* Accounts status

### Approval History

For each approval stage display:

* Approver
* Decision
* Date
* Comment

---

# 21. EMAIL NOTIFICATIONS

The workflow requires email notifications at the following points.

### Email 1

AO submits request.

Recipient:

Internal Audit.

Purpose:

Request requires Internal Audit review.

---

### Email 2

Internal Audit approves.

Recipient:

Group FINCON.

Purpose:

Request requires Group FINCON review.

---

### Email 3

Group FINCON approves.

Recipient:

MD.

Purpose:

Request requires MD final approval.

---

### Email 4

MD approves.

Recipient:

Accounts Department.

Purpose:

Request is ready for disbursement.

---

### Email 5

Request completed.

Recipient:

Requesting Officer.

Purpose:

Notify requester that the process has been completed.

---

### Rejection Email

If Internal Audit, Group FINCON, or MD rejects:

Recipient:

Requesting Officer.

Purpose:

Notify requester of rejection.

The email must identify the stage that rejected the request and include the approver's comment/reason.

---

# 22. EMAIL FIELD MAPPING

Existing email-related fields include:

Internal Audit:

`IntAudEmail`

Group FINCON:

`GFCEmail`

MD:

`MDEmail`

Accounts:

`AcctEmail`

Supervisor:

`SOEmail`

GMD:

`GMDEmail`

IT:

`ITEmail`

The application should use the appropriate existing email fields rather than creating duplicate email fields.

---

# 23. PERSON/GROUP FIELDS

Existing Person/Group fields include:

`Officer in Charge`

`SOUser`

`AUDUser`

`GFCUser`

`MDUser`

`ACCTUser`

`SUser`

`GMDUser`

`ITUser`

`Created By`

`Modified By`

The application must respect the SharePoint Person/Group data type.

Do not store arbitrary strings in Person/Group columns.

---

# 24. ATTACHMENTS

The request form must support attachments.

Attachments should remain associated with the corresponding SharePoint List item.

The requester should be able to attach relevant supporting documents when submitting the request.

The approval interfaces should allow authorized approvers to view/download the attachments.

---

# 25. AMOUNT HANDLING

`Amount Requested` and `Amount Approved` are Currency fields.

The UI must:

* Accept valid numeric currency input.
* Prevent invalid negative values unless explicitly required.
* Format currency consistently.
* Display the currency appropriately.
* Prevent unauthorized users from changing `Amount Approved`.

`Amount Approved` should be controlled by the appropriate approval process rather than freely editable by the requester.

---

# 26. DATA VALIDATION

Before submission:

Validate:

* Title
* Date
* Amount Requested
* Bank Account Number
* Description of Need
* Department Name
* Company Name
* Expense Type
* Requester Name

The application should provide clear validation messages.

Do not submit incomplete requests.

---

# 27. SECURITY REQUIREMENTS

The application must enforce role-based behavior.

A Requesting Officer must not be able to:

* Approve their own request
* Change Internal Audit approval
* Change Group FINCON approval
* Change MD approval
* Change approval timestamps
* Change rejection comments
* Change workflow status manually

Approval actions must only be available to the authorized approval role.

Do not rely only on hiding buttons in the frontend.

The backend/API/data access layer must also validate authorization where applicable.

---

# 28. UI REQUIREMENTS

The UI should be professional and suitable for an organization's internal financial workflow.

The application should include:

* Dashboard
* New Request page
* My Requests page
* Request Details page
* Approval Queue
* Approval Details
* Approval History
* Notifications/feedback
* Loading states
* Error states
* Success messages
* Empty states

The UI should clearly distinguish:

* Pending
* Approved
* Rejected
* Completed

Use a clean corporate design.

Do not overcomplicate the interface.

---

# 29. DASHBOARD

The dashboard should be role-aware.

For Requesting Officer:

* Total requests
* Pending requests
* Approved requests
* Rejected requests
* Completed requests

For approvers:

* Pending approvals
* Approved
* Rejected
* Recently processed

For Accounts:

* Requests awaiting disbursement
* Processed requests
* Completed requests

---

# 30. SEARCH AND FILTERING

The application should support searching/filtering requests by relevant fields such as:

* Request ID
* Title
* Requester
* Department
* Company
* Status
* Date
* Amount
* Expense Type

Approvers should primarily see requests requiring their action.

---

# 31. RETIREMENT / REMITTANCE

After MD approval, the request moves to Accounts.

The system should support the generation/handling of the required Retirement/Remittance documentation.

The generated document must reference the original petty cash request.

It should include relevant information such as:

* Request reference
* Requester
* Department
* Company
* Amount requested
* Amount approved
* Date
* Expense type
* Description
* Approval information

Do not invent additional retirement business rules until they are provided.

Implement the document generation in a modular manner so the exact retirement document template can be added later.

---

# 32. EXISTING ADDITIONAL FIELDS

The SharePoint List contains additional fields such as:

* Supervisor
* HBD
* GMD
* IT
* SUser1
* SUser
* HBDAppStatus
* SupAppStatus
* GMDEmail
* GMDUser
* ITUser
* ITEmail

These fields must NOT be deleted.

Do not automatically insert them into the primary AO → AUD → GFC → MD → ACCT workflow unless the project owner explicitly confirms that they belong to this workflow.

They should remain available for future/extended workflow requirements.

---

# 33. IMPORTANT DISTINCTION

There are three categories of data.

## A. Request Data

Examples:

* Title
* Date
* Amount Requested
* Account Number
* Description
* Department
* Company
* Expense Type
* Requester

## B. Workflow Data

Examples:

* Status
* OfficerApprovalStatus
* InternalAuditApprovedStatus
* GroupFINCONApprovedStatus
* MDApprovalStatus
* Approval dates
* Approval decisions
* Comments

## C. System / Configuration Data

Examples:

* AUDUser
* GFCUser
* MDUser
* ACCTUser
* Email fields
* Created
* Modified
* Created By
* Modified By

Keep these categories logically separated in the application.

---

# 34. RECOMMENDED WORKFLOW LOGIC

Use the following logic:

```text
CREATE REQUEST

Status = Pending Internal Audit

        ↓

INTERNAL AUDIT

Approve?
    YES
        ↓
Status = Pending Group FINCON
Email GFC

    NO
        ↓
Status = Rejected
Email Requester
STOP


GROUP FINCON

Approve?
    YES
        ↓
Status = Pending MD
Email MD

    NO
        ↓
Status = Rejected
Email Requester
STOP


MD

Approve?
    YES
        ↓
Status = Pending Accounts
Email Accounts

    NO
        ↓
Status = Rejected
Email Requester
STOP


ACCOUNTS

Process disbursement
Generate/handle retirement documentation

        ↓

Status = Completed

        ↓

Email Requester
```

---

# 35. TECHNICAL DEVELOPMENT APPROACH

Build the application in phases.

## Phase 1 — Frontend

Build:

* Application shell
* Navigation
* Dashboard
* Request form
* Request list
* Request details
* Approval interface
* Status tracking
* Approval timeline

Use mock/local data initially if the SharePoint environment is unavailable.

---

## Phase 2 — Data Layer

Create a clean data/service abstraction.

Example:

```text
services/
    pettyCashService
    approvalService
    userService
    notificationService
    attachmentService
```

Do not scatter SharePoint API calls throughout UI components.

The UI should communicate with service functions.

---

## Phase 3 — SharePoint Integration

Once the live SharePoint URL and required authentication/configuration are provided:

Connect the service layer to:

`PettyCashRequest`

Map all fields explicitly.

Do not rely on display names when internal SharePoint field names are different.

Verify every field mapping before implementing the workflow.

---

## Phase 4 — Workflow

Implement:

1. AO submission
2. Internal Audit approval
3. GFC approval
4. MD approval
5. Accounts processing
6. Completion
7. Rejection handling
8. Email notifications

---

## Phase 5 — Testing

Test every workflow branch.

### Test 1

AO → AUD → Approve → GFC → Approve → MD → Approve → Accounts → Complete

Expected:

`Completed`

---

### Test 2

AO → AUD → Reject

Expected:

`Rejected`

Requester receives rejection notification.

---

### Test 3

AO → AUD → Approve → GFC → Reject

Expected:

`Rejected`

Requester receives rejection notification.

---

### Test 4

AO → AUD → Approve → GFC → Approve → MD → Reject

Expected:

`Rejected`

Requester receives rejection notification.

---

### Test 5

Invalid/incomplete request.

Expected:

Request is not submitted.

Validation errors are displayed.

---

### Test 6

Unauthorized user attempts approval.

Expected:

Approval action is denied.

---

# 36. DEVELOPMENT RULE

Do not connect to or modify the live SharePoint environment until the project owner provides the SharePoint URL and confirms that the application is ready for integration testing.

Build the application locally first.

When the implementation reaches the SharePoint integration stage, explicitly state:

**"The application is ready for SharePoint integration. Please provide the live SharePoint URL and required configuration."**

Do not fabricate a SharePoint URL.

Do not fabricate credentials.

Do not fabricate SharePoint users.

---

# 37. DELIVERABLE

The final application must provide:

* Functional Petty Cash Request form
* SharePoint integration
* Request tracking
* Role-based approval workflow
* Internal Audit approval
* Group FINCON approval
* MD approval
* Accounts processing
* Rejection handling
* Email notification architecture
* Approval history
* Status tracking
* Attachments
* Retirement/Remittance document architecture
* Responsive professional UI
* Proper validation
* Error handling
* Loading states
* Clean modular code

---

# 38. SUCCESS CRITERIA

The implementation is considered correct only when:

1. A Requesting Officer can submit a petty cash request.
2. The request is stored in `PettyCashRequest`.
3. The request starts at `Pending Internal Audit`.
4. Internal Audit can approve/reject.
5. Approval routes to Group FINCON.
6. Group FINCON can approve/reject.
7. Approval routes to MD.
8. MD can approve/reject.
9. MD approval routes to Accounts.
10. Accounts can complete the process.
11. Completed requests have `Status = Completed`.
12. Any rejection produces `Status = Rejected`.
13. Rejected requests stop moving through the approval chain.
14. The requester receives appropriate notifications.
15. Approval dates are recorded automatically.
16. Approval comments are preserved.
17. Unauthorized users cannot perform approval actions.
18. Attachments remain associated with the request.
19. The UI clearly shows the current workflow stage.
20. Existing SharePoint columns are preserved.
21. No unapproved business rules are invented.
22. The application can be developed locally before live SharePoint integration.

---

# 39. FINAL INSTRUCTION TO ANTIGRAVITY

Treat this document as the authoritative functional specification for the Petty Cash Request / Remittance / Retirement application.

Before writing implementation code:

1. Analyze the complete specification.
2. Create the project architecture.
3. Identify the data models.
4. Identify the workflow states.
5. Identify the role permissions.
6. Identify the SharePoint field mappings.
7. Identify the notification points.
8. Identify any genuine ambiguities.
9. Do not silently invent missing requirements.
10. Build incrementally.
11. Test each workflow stage before moving to the next.
12. Keep the SharePoint integration isolated behind a service/data layer.
13. Do not modify the live SharePoint List until explicitly instructed.
14. Do not ask for the SharePoint URL until the local application reaches the integration stage.

The primary workflow must remain:

**AO → AUD → GFC → MD → ACCT → AO**

with rejection at any approval stage returning the process to:

**Requester ← Rejected**

and stopping the workflow.
