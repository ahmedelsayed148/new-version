export const CAMPAIGN_ASSISTANT_QUICK_ACTIONS = [
  'Workspace summary',
  'SLA risks',
  '18 stages',
  'Roles',
  'QA',
  'Templates',
  'Closure',
] as const;

export type CampaignAssistantQuickAction = (typeof CAMPAIGN_ASSISTANT_QUICK_ACTIONS)[number];

export const CAMPAIGN_ASSISTANT_RESPONSES = {
  stages: `18 campaign workflow stages:

1. Campaign Creation / Intake
2. Campaign Validation
3. Blocked - Missing Inputs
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

Do not move a campaign to the next stage until the required output is complete or the blocker has an owner and deadline.`,
  slas: `Key SLA checks:

- Campaign setup: within 4 hours
- Influencer invitation: within 24 hours
- Client response: within 2 hours
- Coverage QA review: same day
- Missing coverage follow-up: within 24 hours
- Final report delivery: 24-48 hours
- Booking order validation: within 30 minutes
- Folder creation: within 1 hour
- Sheet/database setup: within 2 hours
- System entry: within 1 hour
- Reply logging: within 5 minutes
- Status update: within 5 minutes of any change
- Live visit issue: immediate escalation`,
  roles: `Team role map:

- Account Manager: client communication, approvals, commercial decisions, client escalation.
- Ops Lead: campaign health monitoring, stage gates, escalation management.
- Community: influencer sourcing, list building, invitations, reminders, response tracking.
- Coordination: tracker setup, system entry, folder creation, scheduling, logistics, confirmations.
- Coverage: posting coverage collection, proof tracking, missing coverage recovery.
- Quality: QA against brief, links, tags, mentions, timing, and content compliance.
- Onboarding: campaign setup validation and kickoff structure.
- Systems / Tech: system accuracy, tracker integrity, automation, and Influencers 365.`,
  qa: `QA requirements:

QA failures block closure. Every campaign should pass QA before moving to Closure.

Checklist:
- Content matches brief
- Mandatory tags are present
- Mentions are included
- Links are working and correct
- Timing requirements are met
- Content compliance is verified
- Brand guidelines are followed
- Coverage reconciles with target

Missing coverage beyond SLA should move to Missing Coverage Recovery.`,
  templates: `Message templates to keep ready:

- Invitation (AR/EN)
- Reminder 1 (AR/EN)
- Reminder 2 (AR/EN)
- Missing posting coverage chase
- Internal blocker notice
- Client blocker request
- Internal campaign kickoff
- Client setup confirmation
- Mid-campaign client update
- Internal escalation notice

Resolve variables before sending. Log sent messages within 5 minutes. For KSA campaigns, use KSA dialect Arabic where appropriate.`,
  closure: `Campaign closure requirements:

A campaign can be marked Closed - Completed only when:
- Campaign target is achieved or the campaign period officially ended
- Posting coverage is reconciled
- Missing coverage is resolved or documented
- QA is completed
- Client reporting is completed
- Lessons learned are documented

Closure outcomes: Closed - Completed, Closed - Partial, On Hold, or Cancelled.`,
  fallback: `I can help with workflow stages, SLAs, roles, QA, templates, closure, current campaign status, coverage, and task risks. Try: "SLA risks", "Workspace summary", "18 stages", or "QA".`,
};

export function getCampaignAssistantKnowledge(query: string) {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return CAMPAIGN_ASSISTANT_RESPONSES.fallback;
  }

  if (normalized.includes('stage') || normalized.includes('workflow') || normalized.includes('18')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.stages;
  }

  if (normalized.includes('sla') || normalized.includes('deadline') || normalized.includes('timeline') || normalized.includes('risk')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.slas;
  }

  if (normalized.includes('role') || normalized.includes('owner') || normalized.includes('responsibility')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.roles;
  }

  if (normalized.includes('qa') || normalized.includes('quality')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.qa;
  }

  if (normalized.includes('template') || normalized.includes('message')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.templates;
  }

  if (normalized.includes('closure') || normalized.includes('close') || normalized.includes('complete')) {
    return CAMPAIGN_ASSISTANT_RESPONSES.closure;
  }

  return CAMPAIGN_ASSISTANT_RESPONSES.fallback;
}
