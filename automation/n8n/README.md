# 01 - Ticket Intake Webhook (n8n)

Receives a ticket over a Webhook, validates it, and routes it by priority.

## Workflow
Webhook (POST) -> Edit Fields -> Ticket Validation (If) -> Urgent priority check (If) -> Urgent Alert / Standard Priority Check -> Standard Alert -> Respond to Webhook

Invalid tickets return a separate invalid-ticket response. If the downstream HTTP Request fails, a downstream-failure response is returned instead.

## Setup
1. Import `01-ticket-notifications.json` into n8n (Workflows -> Import from File).
2. Activate the workflow and use the production Webhook URL.
3. Send a POST request with the ticket fields to test urgent, standard, and invalid cases.#  
02 - Daily Digest (n8n)

Fetches support tickets from the API, calculates KPIs, and appends one report row per day to Google Sheets.

## Workflow
Schedule Trigger -> HTTP Request (page 1) -> HTTP Request (page 2) -> Split Out -> Filter -> Aggregate -> Code (KPIs) -> Edit Fields (reportText) -> Google Sheets (Get rows) -> Code (dedupe check) -> Google Sheets (Append row)

## Setup
1. Import `02-daily-digest.json` into n8n (Workflows -> Import from File).
2. Create the Google Sheets credential (see below) and select it on both Google Sheets nodes.
3. Select the `Ticket Report` spreadsheet and the report sheet tab.
4. Activate the workflow so the Schedule Trigger runs it daily.

## Credential placeholders
- Google Sheets OAuth2: create your own Client ID and Client Secret in Google Cloud Console. Enable Google Sheets API and Google Drive API. No secrets are stored in this repo; the exported JSON only contains the credential name/id.
- Tickets API: base URL is set in the HTTP Request nodes. Add your own API key/header if your environment needs one.

## KPI definitions
- Total Tickets: all tickets fetched from both API pages.
- Open: tickets with status open.
- P1 / P2 / P3: tickets grouped by priority.
- Unassigned: tickets with no assignee.
- Category counts: tickets grouped by category (Account, Technical, Billing).
- Oldest Ticket: ticket with the earliest created date.
- runId: `daily-YYYY-MM-DD`, one per day, used for dedupe.

## SQL verification
Run against the tickets table and compare with the sheet row:
`SELECT COUNT(*) AS total, SUM(status='open') AS open_count, SUM(priority='P1') AS p1, SUM(assignee IS NULL) AS unassigned FROM tickets;`

## Schedule
Runs once daily via the Schedule Trigger. Manual execution is also supported for testing.

## Test results
- Fetched 10 tickets from 2 API pages: Pass
- Split Out created 10 items, Filter kept 10 / discarded 0: Pass
- Aggregate combined tickets into 1 item: Pass
- KPI Code node output verified (Total 10, Open 10, P1 3, P2 4, P3 3, Unassigned 3): Pass
- Report row appended to Google Sheets: Pass
- Dedupe: second run on the same day did not add a duplicate row: Pass

## Known limitations
- Only 2 API pages are fetched; more pages need extra HTTP nodes or a loop.
- Dedupe depends on the runId column in the sheet; do not edit it manually.
- n8n on localhost needs manually created OAuth credentials.
# 03 - SLA Escalation (n8n)

Runs every 15 minutes (Asia/Kolkata). Fetches all tickets from the SupportDesk API with pagination and detects overdue, unassigned, unresolved tickets.

## Workflow
Schedule Trigger (15 min) -> HTTP Request (paginated) -> Split Out -> Code (Detect SLA breach)

## SLA policy finding
The Ticket model has an optional `slaDueAt` field, but no SLA policy is defined in the codebase, and all 10 tickets returned by the deployed API had `slaDueAt: null`.

## Proposed test-only policy
This is a proposed policy for testing only, not a production deadline:
- P1: 4 hours, P2: 24 hours, P3: 72 hours, P4: 120 hours
- If `slaDueAt` is set, it is used as the deadline.
- If `slaDueAt` is null, deadline = `createdAt` + policy hours, and `deadlineSource` is marked `test-only-policy`.

## Detection rules
- Unresolved: status is OPEN, IN_PROGRESS, or WAITING_ON_CUSTOMER
- Unassigned: `assigneeId` is null
- Overdue: deadline is before the current time

## Test results
- Fetched 10 tickets from 2 API pages: Pass
- Detected 3 overdue unassigned tickets (IDs 7, 8, 9): Pass
- Assigned tickets were excluded: Pass

# Notify (n8n sub-workflow)

Shared notification sub-workflow called by other workflows.

## Workflow
When Executed by Another Workflow -> If -> Slack (Send a message) / No Operation

Sends a Slack message only when the condition is true; otherwise it does nothing.

## Setup
1. Import `notify.json` into n8n.
2. Create your own Slack credential and select it on the Slack node. No secrets are stored in this repo; the exported JSON only contains the credential name/id.
3. Select this workflow in the Execute Workflow node of the calling workflow.

# Error Handler (n8n)

Central error workflow. Sends a Slack message when another workflow fails.

## Workflow
Error Trigger -> Slack (Send a message)

## Setup
1. Import `error-handler.json` into n8n.
2. Create your own Slack credential and select it on the Slack node.
3. In each workflow's Settings, set Error Workflow to this workflow.

## 04 — Email to Ticket Automation

Workflow file: `automation/n8n/04-email-to-ticket.json`

### Trigger Setup
- The workflow is triggered when a new eligible support email is received.
- Each email is processed once and converted into a support ticket.
- An acknowledgement email is sent to the sender after successful ticket creation.

### Model Configuration
- The AI model classifies the incoming email and returns structured JSON only.
- The model is not allowed to change recipients, call external actions, or bypass validation.
- Email content is treated as untrusted input to prevent prompt injection.

### Structured Schema
The AI response must contain:

| Field | Type | Description |
| --- | --- | --- |
| category | string | Ticket category |
| priority | string | Ticket priority |
| summary | string | Short summary of the issue |

### Category Mapping

| Category | Example Issues |
| --- | --- |
| Account | Password reset |
| Hardware | Printer, laptop, monitor, keyboard |
| Network | VPN, Wi-Fi |
| Software | Software installation |
| Email | Outlook syncing |
| Access | Shared drive access |

### Fallback Logic
- If the AI response is malformed or invalid, default category and priority values are used.
- The ticket is still created instead of failing the complete workflow.
- This was verified with a malformed AI response, which successfully created Ticket 42 using fallback values.

### Duplicate Prevention
- Processed emails are checked before ticket creation.
- Replaying the same message does not create a duplicate ticket.
- This was verified in Execution 452; no new ticket was created.

### API Failure Handling
- If ticket creation fails, no success acknowledgement is sent.
- This prevents false confirmation to the sender.

### Test Results

| Test | Result |
| --- | --- |
| Ten synthetic test emails | Pass |
| Malformed AI response | Pass |
| Concurrency test | Pass with retry |
| Replay / duplicate check | Pass |
| API failure simulation | Pass |
| Prompt injection check | Pass |

All ten synthetic emails created tickets and received acknowledgements. No credentials, tokens, API keys, or personal email addresses are included in the exported workflow or test log.
