Build a complete automation workflow tool for TryGC / Grand Community Marketing influencer campaign operations.

The tool must work as a portable product that can be implemented in any stack, but the preferred architecture is:
- Frontend: Next.js + React + TypeScript
- UI: clean operations dashboard with responsive desktop/mobile layouts
- Database/workspace layer: Airtable, Supabase, PostgreSQL, or equivalent
- Deployment: Vercel-ready
- Integrations: Airtable-style structured records, Vercel project/deployment metadata, file/folder links, reporting exports, and notification-ready workflows

Primary goal:
Create a centralized campaign operations command center that manages the full influencer campaign lifecycle from intake through closure, including setup validation, influencer outreach, reminders, visit/delivery scheduling, posting coverage tracking, QA, reporting, blockers, escalations, and closure.

Product name:
TryGC OPS Command Center

Core operating rule:
System, sheet/database, and folder records must always match. Every campaign must have a current owner, status, next action, SLA/deadline, blockers, and latest achievement vs target.

Use “posting coverage” everywhere. Do not use vague “posting” language.

Workflow stages:
The product must support this 18-stage campaign workflow:

1. Campaign Creation / Intake
2. Campaign Validation
3. Blocked – Missing Inputs
4. Ready for Setup
5. Campaign Setup
6. List Preparation
7. List Review / Approval
8. Invitations Running
9. Reminder 1
10. Reminder 2
11. Confirmations in Progress
12. Visit / Delivery Scheduling
13. Actual Visit / Execution
14. Coverage in Progress
15. Missing Coverage Recovery
16. QA Review
17. Client Reporting
18. Campaign Closure

Do not allow a campaign to move to the next stage unless the required output of the current stage is complete, or the blocker is clearly documented with owner and deadline.

Closure outcomes:
- Closed – Completed
- Closed – Partial
- On Hold
- Cancelled

A campaign can only be Closed – Completed when:
- Campaign target achieved or campaign period officially ended
- Posting coverage reconciled
- Missing coverage resolved or documented
- QA completed
- Client reporting completed
- Lessons learned documented

Required campaign fields:
- Client / Company
- Brand
- Campaign Name
- Country
- City / Area
- Campaign Objective
- Platform(s)
- Campaign Type: Visit, Delivery, or Mix
- Budget
- Budget Type: Paid, Gifted, Hybrid
- Target Influencer Count
- Target Posting Coverage Count
- Start Date
- End Date
- Required Deliverables
- Content Brief / Guidelines
- Mandatory Tags / Mentions / Links
- Visit Required
- Product / Gifting / Experience Details
- Approval Flow
- Reporting Cadence
- Special Restrictions
- Internal Owners: AM, Ops, Community, Coordination, Coverage, Quality
- Client Owners with actual names
- Target Gender: M, F, Mix
- Influencer Criteria: niche, category, follower range

If any critical field is missing, automatically place the campaign in Stage 3: Blocked – Missing Inputs.

Roles:
- Account Manager: client communication, approvals, commercial decisions, client escalation
- Ops Lead: campaign health monitoring, stage gates, escalation management
- Community: influencer sourcing, list building, invitations, Reminder 1, Reminder 2, response tracking
- Coordination: tracker setup, system entry, folder creation, scheduling, logistics, confirmations
- Coverage: posting coverage collection, proof tracking, missing coverage recovery
- Quality: QA against brief, links, tags, mentions, timing, content compliance
- Onboarding: campaign setup validation and kickoff structure
- Systems / Tech: system accuracy, tracker integrity, automation, Influencers 365

SLA rules:
- Campaign setup: within 4 hours
- Influencer invitation: within 24 hours
- Client response: within 2 hours
- Coverage QA review: same day
- Missing coverage follow-up: within 24 hours
- Final report delivery: 24–48 hours
- Booking order validation: within 30 minutes
- Folder creation: within 1 hour
- Sheet/database setup: within 2 hours
- System entry: within 1 hour
- Reply logging: within 5 minutes
- Status update: within 5 minutes of any change
- Missing setup fields before launch: escalate same day
- Live visit issue: immediate escalation
- Client no-response during live issue: immediate escalation to AM + Ops Lead
- Missing coverage beyond SLA: move to Missing Coverage Recovery

Core database/workspace tabs or tables:
1. Campaigns
2. Campaign Intake
3. Campaign Validation
4. Influencer List
5. Outreach Waves
6. Confirmations
7. Visit / Delivery Scheduling
8. Posting Coverage
9. Missing Coverage Recovery
10. QA Review
11. Client Reporting
12. Campaign Closure
13. Blockers & Escalations
14. RC / AP Log
15. Daily Plan
16. Team Tasks
17. Users & Roles
18. Permissions
19. Configuration
20. Audit Log
21. Reports
22. Archive

For Airtable or Airtable-like workspaces, create a clean base design with:
- Clear table names
- Field descriptions
- Linked records where useful
- Single-select status fields
- Owner fields
- Deadline fields
- SLA breach flags
- Formula fields for run rate and achievement percentage where supported
- Views for blocked campaigns, at-risk campaigns, due today, missing posting coverage, QA pending, and ready for closure

Campaign sheet blueprint:
Each campaign should map to these logical tabs:
- Cam_Info
- Influencer_List
- Missing_Need_Tracker
- Daily_Plan
- Coverage_QA

Influencer tracking must separately track:
- Invited
- Reminder 1
- Reminder 2
- Confirmed
- Visit with date
- Actual visit
- Posting coverage received
- Missing coverage

KPI framework:
Track these metrics for every campaign:
- Total target influencers
- Total invited
- Reminder 1 count
- Reminder 2 count
- Confirmed count
- Visit with date count
- Actual visits count
- Posting coverage received
- Missing coverage count
- Coverage achievement %
- Confirmation rate %
- Visit-to-coverage conversion %
- Required daily pace
- Run rate vs required pace
- Items at risk within 24h / 48h

Run rate rule:
Required pace = remaining target divided by remaining campaign days.
Flag immediately when actual pace falls below required pace.

Escalation system:
Build a structured escalation workflow using this format:
1. Issue summary
2. Impact
3. Current status
4. Action already taken
5. Decision needed
6. Owner needed
7. Deadline / ETA

RC / AP format:
- Root Cause
- Impact
- Immediate containment action
- Corrective action
- Preventive action
- Owner
- Due date

Messaging:
Add ready-to-send bilingual message templates for:
- Invitation
- Reminder 1
- Reminder 2
- Missing posting coverage chase
- Internal blocker notice
- Client blocker request
- Internal campaign kickoff
- Client setup confirmation
- Mid-campaign client update
- Internal escalation notice

Arabic-first for KSA campaigns. Use KSA dialect, not formal MSA.
Never send a message with placeholders. Require all variables to be resolved before send.
Every sent message must be logged with timestamp within 5 minutes.

Folder structure:
Generate or track this folder structure per campaign:

Grand Community
└── [Client]
    └── [Brand + Country]
        └── [YYYY]
            └── [MM_YYYY_CampaignType_CampaignName]
                ├── 01_Brief
                ├── 02_MOM
                ├── 03_Influencer_List
                ├── 04_Confirmations
                ├── 05_Delivery_Logistics
                ├── 06_Coverage
                ├── 07_QA
                └── 08_Reports

Vercel app tabs and features:
Add these tabs/features to the product and, if using Airtable, represent them as either workspace modules, feature flag records, or configuration records:

Core:
- Dashboard
- My Dashboard
- Community Team
- Live Ops
- Widgets

Operations:
- Campaign Overview
- Campaigns
- All Tasks
- Tasks & Daily Routines
- Mistake Logger
- Update & Handover Organizer

Insights:
- Team Analytics
- Member Views
- Updates
- Reports
- Archive

Admin:
- User Management
- Data Export
- Data Import
- Settings
- Configuration

Feature controls:
Support role-based feature visibility:
- Admin users see all core, operations, insights, and admin features
- Member users see personal dashboard, community team, live ops, widgets, daily routines, campaigns, mistakes, update organizer, updates, and settings
- Owner account can see every feature
- Widgets should always be available

Vercel project metadata module:
Add a Vercel app/project table or config section with:
- Project name
- Project ID
- Team / org ID
- Framework
- Node version
- Production domain
- Latest deployment URL
- Latest deployment ID
- Deployment state
- Deployment target
- Last deployment time
- Rollback candidate flag
- Inspector URL
- Git branch
- Git commit SHA
- Commit message
- Creator
- Deployment actor
- Build/bundler metadata

Use this as an example project:
- Project name: try-gc-dashboard
- Framework: Next.js
- Node version: 24.x
- Main domain: try-gc-dashboard.vercel.app

Automation requirements:
Build automations for:
- Move incomplete campaign intake to Blocked – Missing Inputs
- Notify AM/Ops when critical setup fields are missing
- Notify Community when campaign is Ready for Setup/List Preparation
- Trigger Invitation wave when approved list is ready
- Trigger Reminder 1 and Reminder 2 based on no-response windows
- Move missing posting coverage beyond SLA into Missing Coverage Recovery
- Escalate live visit issues immediately
- Flag campaigns below required run rate
- Flag QA failures and prevent closure until resolved
- Generate daily campaign health summary
- Generate stakeholder update
- Generate client-ready report
- Generate closure report
- Archive completed campaigns after configured retention period
- Log every status change to Audit Log

UI requirements:
Build a serious operations dashboard, not a marketing landing page.
The first screen must be the usable command center.
Include:
- Global sidebar navigation
- Current campaign health
- Blocked campaigns
- SLA breach list
- At-risk campaigns
- Today’s owner-assigned actions
- Posting coverage progress
- QA pending list
- Escalations panel
- Quick actions: create campaign, audit campaign, build setup sheet, send invitations, send reminders, show missing coverage plan, generate stakeholder update, draft escalation, build closure report
- Command palette for fast navigation/actions
- Data import/export
- Admin configuration panel
- Role/permission management

Design constraints:
- Clean, operational, high-density but readable
- Stable layouts with no shifting cards
- Mobile usable but desktop-first for ops teams
- Avoid decorative clutter
- Keep button/card radius 8px or less unless the existing design system requires otherwise
- Do not use a one-note purple, beige, brown/orange, or dark blue/slate palette
- Use clear status colors only where they communicate action or risk
- All text must fit on mobile and desktop

Configuration requirements:
Create an admin configuration module for:
- System settings
- Campaign phases
- Required fields
- SLA timelines
- Team list
- Escalation rules
- Notification preferences
- Workspace timezone/language/currency
- Task statuses and priorities
- Analytics thresholds
- Data import/export settings
- Feature flags
- Update organizer templates and shift windows

Data safety:
Never silently delete data.
If “clean workspace” is requested:
- First inventory current tables/fields/records
- Back up or export the existing state
- Mark old records archived/cancelled unless explicit deletion is confirmed
- Preserve audit logs
- Produce a migration summary

Deliverables:
1. Working app or configured workspace
2. Database schema or Airtable base structure
3. Seed records for configuration, feature flags, roles, and example campaign
4. Automation rules
5. Vercel project metadata module
6. User role/permission model
7. Reporting views
8. Import/export workflow
9. QA and closure workflow
10. Documentation of setup and operating rules

Acceptance criteria:
- A new campaign cannot proceed if critical setup fields are missing
- Every campaign always shows owner, status, next action, deadline, blockers, and target achievement
- Posting coverage is tracked separately from visits and confirmations
- Missing posting coverage automatically escalates after SLA
- QA failures block closure
- Closed – Completed is only allowed after all closure conditions are met
- Vercel app tabs/features are represented in navigation and configuration
- Airtable/workspace structure is clean, documented, and role-aware
- No live data is deleted without explicit confirmation
- The tool can generate owner-assigned daily follow-up plans, stakeholder updates, escalation notices, and closure reports
