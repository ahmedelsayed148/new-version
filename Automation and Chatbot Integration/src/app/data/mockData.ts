import { Campaign, Task, Blocker, TeamMember, Escalation, RCAPLog, MessageTemplate, HandoverUpdate, VercelMetadata } from '../types';

export const WORKFLOW_STAGES = [
  'Campaign Creation / Intake',
  'Campaign Validation',
  'Blocked – Missing Inputs',
  'Ready for Setup',
  'Campaign Setup',
  'List Preparation',
  'List Review / Approval',
  'Invitations Running',
  'Reminder 1',
  'Reminder 2',
  'Confirmations in Progress',
  'Visit / Delivery Scheduling',
  'Actual Visit / Execution',
  'Coverage in Progress',
  'Missing Coverage Recovery',
  'QA Review',
  'Client Reporting',
  'Campaign Closure',
];

export const CHATBOT_RESPONSES = {
  stages: `**18 Campaign Workflow Stages:**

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

A campaign cannot move to the next stage unless the required output is complete or blockers are documented with owner and deadline.`,

  slas: `**Key SLAs:**

• Campaign setup: within 4 hours
• Influencer invitation: within 24 hours
• Client response: within 2 hours
• Coverage QA review: same day
• Missing coverage follow-up: within 24 hours
• Final report delivery: 24–48 hours
• Booking order validation: within 30 minutes
• Folder creation: within 1 hour
• Sheet/database setup: within 2 hours
• System entry: within 1 hour
• Reply logging: within 5 minutes
• Status update: within 5 minutes of any change
• Missing setup fields before launch: escalate same day
• Live visit issue: immediate escalation
• Client no-response during live issue: immediate escalation to AM + Ops Lead`,

  roles: `**Team Roles:**

**Account Manager:** Client communication, approvals, commercial decisions, client escalation

**Ops Lead:** Campaign health monitoring, stage gates, escalation management

**Community:** Influencer sourcing, list building, invitations, Reminder 1, Reminder 2, response tracking

**Coordination:** Tracker setup, system entry, folder creation, scheduling, logistics, confirmations

**Coverage:** Posting coverage collection, proof tracking, missing coverage recovery

**Quality:** QA against brief, links, tags, mentions, timing, content compliance

**Onboarding:** Campaign setup validation and kickoff structure

**Systems / Tech:** System accuracy, tracker integrity, automation, Influencers 365`,

  qa: `**QA Requirements:**

QA failures block closure. Every campaign must pass QA before moving to Closure.

**QA Checklist:**
✓ Content matches brief
✓ All mandatory tags present
✓ All mentions included
✓ Links working and correct
✓ Timing requirements met
✓ Content compliance verified
✓ Brand guidelines followed
✓ Coverage reconciled with target

QA must be completed same day. Missing coverage beyond SLA automatically moves to Missing Coverage Recovery stage.`,

  templates: `**Message Templates Available:**

📨 Invitation (AR/EN)
📨 Reminder 1 (AR/EN)
📨 Reminder 2 (AR/EN)
📨 Missing posting coverage chase
📨 Internal blocker notice
📨 Client blocker request
📨 Internal campaign kickoff
📨 Client setup confirmation
📨 Mid-campaign client update
📨 Internal escalation notice

All messages must resolve variables before sending. Sent messages must be logged within 5 minutes.

For KSA campaigns, use KSA dialect Arabic (not formal MSA).`,

  closure: `**Campaign Closure Requirements:**

A campaign can only be marked **Closed – Completed** when:

✓ Campaign target achieved OR campaign period officially ended
✓ Posting coverage reconciled
✓ Missing coverage resolved or documented
✓ QA completed
✓ Client reporting completed
✓ Lessons learned documented

**Closure Outcomes:**
• Closed – Completed
• Closed – Partial
• On Hold
• Cancelled

All closure conditions must be met before marking a campaign complete.`,
};

export const mockCampaigns: Campaign[] = [
  {
    id: 'cam-001',
    client: 'Luxury Hospitality Group',
    brand: 'Grand Hotel Riyadh',
    campaignName: 'Ramadan Experience 2026',
    country: 'Saudi Arabia',
    city: 'Riyadh',
    objective: 'Drive awareness and bookings for Ramadan stay packages',
    platforms: ['Instagram', 'TikTok'],
    campaignType: 'Visit',
    budget: 150000,
    budgetType: 'Hybrid',
    targetInfluencerCount: 30,
    targetPostingCoverageCount: 45,
    startDate: '2026-03-15',
    endDate: '2026-04-12',
    stage: 'Coverage in Progress',
    requiredDeliverables: ['Reels', 'Stories', 'In-feed posts'],
    contentBrief: 'Showcase luxury Ramadan dining experience and suite amenities',
    mandatoryTags: ['#GrandHotelRiyadh', '#RamadanLuxury'],
    visitRequired: true,
    productDetails: '2-night suite stay with Iftar and Suhoor',
    approvalFlow: 'AM approval required',
    reportingCadence: 'Weekly',
    restrictions: 'No competitor mentions',
    targetGender: 'Mix',
    influencerCriteria: {
      niche: 'Luxury Lifestyle',
      category: 'Travel & Hospitality',
      followerRange: '50K-500K',
    },
    owners: {
      accountManager: 'Sarah Al-Mansour',
      opsLead: 'Ahmed Hassan',
      community: 'Fatima Khan',
      coordination: 'Omar Khalid',
      coverage: 'Layla Ibrahim',
      quality: 'Noor Rashid',
    },
    clientOwners: ['Mohammed Al-Saud', 'Rania Boutros'],
    metrics: {
      invited: 45,
      reminder1: 30,
      reminder2: 15,
      confirmed: 28,
      visitScheduled: 28,
      actualVisits: 25,
      coverageReceived: 32,
      missingCoverage: 13,
    },
    nextAction: 'Chase missing posting coverage from 13 influencers – SLA breach at risk',
    deadline: '2026-04-13',
    blockers: [],
    slaBreaches: ['Missing posting coverage SLA approaching – 13 outstanding'],
    folderPath: 'Grand Community/LHG/Grand Hotel Riyadh - KSA/2026/03_2026_Visit_Ramadan Experience',
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-04-11T08:30:00Z',
  },
  {
    id: 'cam-002',
    client: 'Tech Brands MENA',
    brand: 'SmartPhone Pro',
    campaignName: 'Galaxy Launch KSA',
    country: 'Saudi Arabia',
    city: 'Jeddah',
    objective: 'Generate buzz for new smartphone launch',
    platforms: ['Instagram', 'YouTube', 'TikTok'],
    campaignType: 'Delivery',
    budget: 250000,
    budgetType: 'Gifted',
    targetInfluencerCount: 50,
    targetPostingCoverageCount: 75,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
    stage: 'Invitations Running',
    requiredDeliverables: ['Unboxing video', 'Review post', 'Stories'],
    contentBrief: 'Focus on camera quality and AI features',
    mandatoryTags: ['#SmartPhonePro', '#GalaxyLaunch'],
    visitRequired: false,
    productDetails: 'Latest smartphone model with accessories',
    approvalFlow: 'Client pre-approval for A-list influencers',
    reportingCadence: 'Bi-weekly',
    restrictions: 'No comparison with competitors',
    targetGender: 'Mix',
    influencerCriteria: {
      niche: 'Tech & Gadgets',
      category: 'Tech Reviews',
      followerRange: '100K-1M',
    },
    owners: {
      accountManager: 'Khalid Rashed',
      opsLead: 'Ahmed Hassan',
      community: 'Yara Mohammed',
      coordination: 'Hassan Ali',
      coverage: 'Amira Salem',
      quality: 'Noor Rashid',
    },
    clientOwners: ['David Chen', 'Sophia Martinez'],
    metrics: {
      invited: 50,
      reminder1: 0,
      reminder2: 0,
      confirmed: 18,
      visitScheduled: 0,
      actualVisits: 0,
      coverageReceived: 0,
      missingCoverage: 0,
    },
    nextAction: 'Monitor responses for next 48h before Reminder 1',
    deadline: '2026-04-13',
    blockers: [],
    slaBreaches: [],
    folderPath: 'Grand Community/TBM/SmartPhone Pro - KSA/2026/04_2026_Delivery_Galaxy Launch',
    createdAt: '2026-03-20T14:00:00Z',
    updatedAt: '2026-04-11T09:15:00Z',
  },
  {
    id: 'cam-003',
    client: 'Fashion Forward',
    brand: 'Elite Couture',
    campaignName: 'Summer Collection UAE',
    country: 'United Arab Emirates',
    city: 'Dubai',
    objective: 'Drive foot traffic to new Dubai Mall flagship store',
    platforms: ['Instagram'],
    campaignType: 'Visit',
    budget: 80000,
    budgetType: 'Paid',
    targetInfluencerCount: 20,
    targetPostingCoverageCount: 30,
    startDate: '2026-05-01',
    endDate: '2026-05-31',
    stage: 'Blocked – Missing Inputs',
    requiredDeliverables: ['In-feed post', 'Stories'],
    contentBrief: '',
    mandatoryTags: ['#EliteCouture'],
    visitRequired: true,
    productDetails: 'Store visit with styling session',
    approvalFlow: '',
    reportingCadence: '',
    restrictions: '',
    targetGender: 'F',
    influencerCriteria: {
      niche: 'Fashion',
      category: 'Luxury Fashion',
      followerRange: '200K-800K',
    },
    owners: {
      accountManager: 'Lina Abdullah',
      opsLead: 'Ahmed Hassan',
      community: '',
      coordination: '',
      coverage: '',
      quality: '',
    },
    clientOwners: [],
    metrics: {
      invited: 0,
      reminder1: 0,
      reminder2: 0,
      confirmed: 0,
      visitScheduled: 0,
      actualVisits: 0,
      coverageReceived: 0,
      missingCoverage: 0,
    },
    nextAction: 'Escalate to client: missing content brief, approval flow, and owner assignments',
    deadline: '2026-04-11',
    blockers: [
      {
        id: 'blk-001',
        campaignId: 'cam-003',
        summary: 'Missing critical campaign setup fields',
        impact: 'Cannot proceed to setup without content brief and team assignments',
        status: 'open',
        actionTaken: 'Escalated to AM for client follow-up',
        decisionNeeded: 'Content brief and internal owner assignments',
        owner: 'Lina Abdullah',
        deadline: '2026-04-11',
        createdAt: '2026-04-09T11:00:00Z',
      },
    ],
    slaBreaches: ['Setup validation overdue by 2 days'],
    createdAt: '2026-04-08T16:30:00Z',
    updatedAt: '2026-04-11T07:45:00Z',
  },
  {
    id: 'cam-004',
    client: 'Food & Beverage Co',
    brand: 'Café Luxe',
    campaignName: 'Grand Opening Riyadh',
    country: 'Saudi Arabia',
    city: 'Riyadh',
    objective: 'Create buzz and drive first-week footfall for new café opening',
    platforms: ['Instagram', 'Snapchat', 'TikTok'],
    campaignType: 'Visit',
    budget: 60000,
    budgetType: 'Gifted',
    targetInfluencerCount: 25,
    targetPostingCoverageCount: 40,
    startDate: '2026-04-08',
    endDate: '2026-04-15',
    stage: 'QA Review',
    requiredDeliverables: ['Reels', 'Stories', 'Snap'],
    contentBrief: 'Showcase ambiance, specialty drinks, and food presentation',
    mandatoryTags: ['#CaféLuxe', '#RiyadhCafé', '#GrandOpening'],
    visitRequired: true,
    productDetails: 'Complimentary menu item + drinks for visit',
    approvalFlow: 'AM approval not required for micro-influencers',
    reportingCadence: 'End-of-campaign only',
    restrictions: 'No competitor café mentions',
    targetGender: 'Mix',
    influencerCriteria: {
      niche: 'Food & Lifestyle',
      category: 'Food Bloggers',
      followerRange: '10K-200K',
    },
    owners: {
      accountManager: 'Sarah Al-Mansour',
      opsLead: 'Ahmed Hassan',
      community: 'Fatima Khan',
      coordination: 'Omar Khalid',
      coverage: 'Layla Ibrahim',
      quality: 'Noor Rashid',
    },
    clientOwners: ['Turki Al-Fahad'],
    metrics: {
      invited: 30,
      reminder1: 18,
      reminder2: 10,
      confirmed: 24,
      visitScheduled: 24,
      actualVisits: 22,
      coverageReceived: 38,
      missingCoverage: 2,
    },
    nextAction: 'Complete QA on remaining 2 missing posting coverage items',
    deadline: '2026-04-12',
    blockers: [],
    slaBreaches: [],
    folderPath: 'Grand Community/FBC/Café Luxe - KSA/2026/04_2026_Visit_Grand Opening Riyadh',
    createdAt: '2026-04-01T09:00:00Z',
    updatedAt: '2026-04-11T10:00:00Z',
  },
  {
    id: 'cam-005',
    client: 'Beauty World MENA',
    brand: 'GlowUp Cosmetics',
    campaignName: 'Spring Beauty Campaign',
    country: 'Saudi Arabia',
    city: 'Riyadh',
    objective: 'Launch new spring collection with influencer reviews and tutorials',
    platforms: ['Instagram', 'TikTok', 'YouTube'],
    campaignType: 'Delivery',
    budget: 120000,
    budgetType: 'Paid',
    targetInfluencerCount: 40,
    targetPostingCoverageCount: 60,
    startDate: '2026-04-15',
    endDate: '2026-05-15',
    stage: 'List Preparation',
    requiredDeliverables: ['Tutorial video', 'Review post', 'Stories'],
    contentBrief: 'Demonstrate 3-step spring skincare routine using GlowUp products',
    mandatoryTags: ['#GlowUpKSA', '#SpringBeauty2026'],
    visitRequired: false,
    productDetails: 'Spring Collection box: cleanser, serum, moisturizer, SPF',
    approvalFlow: 'Client approves final list before invitations',
    reportingCadence: 'Weekly during active phase',
    restrictions: 'Influencer must not have worked with direct competitors in last 3 months',
    targetGender: 'F',
    influencerCriteria: {
      niche: 'Beauty & Skincare',
      category: 'Beauty Influencers',
      followerRange: '30K-500K',
    },
    owners: {
      accountManager: 'Sarah Al-Mansour',
      opsLead: 'Ahmed Hassan',
      community: 'Yara Mohammed',
      coordination: 'Hassan Ali',
      coverage: 'Amira Salem',
      quality: 'Noor Rashid',
    },
    clientOwners: ['Reem Al-Otaibi', 'Megan Foster'],
    metrics: {
      invited: 0,
      reminder1: 0,
      reminder2: 0,
      confirmed: 0,
      visitScheduled: 0,
      actualVisits: 0,
      coverageReceived: 0,
      missingCoverage: 0,
    },
    nextAction: 'Complete influencer list draft and submit to AM for review',
    deadline: '2026-04-14',
    blockers: [],
    slaBreaches: [],
    folderPath: 'Grand Community/BWM/GlowUp Cosmetics - KSA/2026/04_2026_Delivery_Spring Beauty',
    createdAt: '2026-04-05T12:00:00Z',
    updatedAt: '2026-04-11T11:30:00Z',
  },
  {
    id: 'cam-006',
    client: 'Auto Group KSA',
    brand: 'Prestige Motors',
    campaignName: 'EV Collection Launch',
    country: 'Saudi Arabia',
    city: 'Riyadh',
    objective: 'Drive test drive bookings for new EV lineup through aspirational content',
    platforms: ['Instagram', 'YouTube'],
    campaignType: 'Visit',
    budget: 350000,
    budgetType: 'Paid',
    targetInfluencerCount: 15,
    targetPostingCoverageCount: 20,
    startDate: '2026-03-01',
    endDate: '2026-04-05',
    stage: 'Campaign Closure',
    closureOutcome: 'Closed – Completed',
    requiredDeliverables: ['Documentary-style Reel', 'Review post', 'Stories'],
    contentBrief: 'Premium cinematic approach – showcase performance, tech, and luxury',
    mandatoryTags: ['#PrestigeMotors', '#EVCollection', '#DrivetheFuture'],
    visitRequired: true,
    productDetails: 'Exclusive test drive experience at Prestige showroom',
    approvalFlow: 'All content requires client pre-approval',
    reportingCadence: 'Weekly',
    restrictions: 'No discussion of price or financing terms',
    targetGender: 'Mix',
    influencerCriteria: {
      niche: 'Auto & Luxury',
      category: 'Automotive & Lifestyle',
      followerRange: '200K-5M',
    },
    owners: {
      accountManager: 'Khalid Rashed',
      opsLead: 'Ahmed Hassan',
      community: 'Fatima Khan',
      coordination: 'Omar Khalid',
      coverage: 'Layla Ibrahim',
      quality: 'Noor Rashid',
    },
    clientOwners: ['Faisal Al-Qahtani'],
    metrics: {
      invited: 20,
      reminder1: 8,
      reminder2: 3,
      confirmed: 15,
      visitScheduled: 15,
      actualVisits: 15,
      coverageReceived: 20,
      missingCoverage: 0,
    },
    nextAction: 'Archive campaign – all closure conditions met',
    deadline: '2026-04-10',
    blockers: [],
    slaBreaches: [],
    lessonsLearned: 'Client pre-approval workflow caused 2-day delay on 3 influencers. Recommend AM aligns pre-approval SLA with client upfront.',
    folderPath: 'Grand Community/AGK/Prestige Motors - KSA/2026/03_2026_Visit_EV Collection Launch',
    createdAt: '2026-02-20T10:00:00Z',
    updatedAt: '2026-04-10T16:00:00Z',
  },
];

export const mockTasks: Task[] = [
  {
    id: 'task-001',
    campaignId: 'cam-001',
    title: 'Chase missing posting coverage – Grand Hotel Ramadan',
    description: 'Follow up with 13 influencers who have not posted coverage after confirmed visit. SLA breach imminent.',
    owner: 'Layla Ibrahim',
    status: 'in_progress',
    priority: 'critical',
    deadline: '2026-04-11',
    tags: ['coverage', 'sla-risk'],
    createdAt: '2026-04-10T14:00:00Z',
  },
  {
    id: 'task-002',
    campaignId: 'cam-002',
    title: 'Schedule Reminder 1 – SmartPhone Pro Galaxy Launch',
    description: 'Send first reminder to non-respondent influencers after 48h window closes. Monitor response rate.',
    owner: 'Yara Mohammed',
    status: 'pending',
    priority: 'medium',
    deadline: '2026-04-13',
    tags: ['reminder', 'outreach'],
    createdAt: '2026-04-11T08:00:00Z',
  },
  {
    id: 'task-003',
    campaignId: 'cam-003',
    title: 'Escalate missing inputs – Elite Couture Summer Collection',
    description: 'Client has not provided content brief or team assignments – campaign blocked. Escalate to AM immediately.',
    owner: 'Lina Abdullah',
    status: 'blocked',
    priority: 'critical',
    deadline: '2026-04-11',
    tags: ['blocked', 'escalation'],
    createdAt: '2026-04-09T11:00:00Z',
  },
  {
    id: 'task-004',
    title: 'Weekly team sync – Campaign health summary preparation',
    description: 'Prepare campaign health summary for Monday team meeting. Include at-risk, blocked, and SLA breach highlights.',
    owner: 'Ahmed Hassan',
    status: 'pending',
    priority: 'medium',
    deadline: '2026-04-14',
    tags: ['reporting', 'team'],
    createdAt: '2026-04-11T09:00:00Z',
  },
  {
    id: 'task-005',
    campaignId: 'cam-004',
    title: 'Complete QA review – Café Luxe Grand Opening',
    description: 'QA remaining 2 missing posting coverage items. Verify tags, links, and content compliance before closure.',
    owner: 'Noor Rashid',
    status: 'in_progress',
    priority: 'high',
    deadline: '2026-04-12',
    tags: ['qa', 'coverage'],
    createdAt: '2026-04-10T16:00:00Z',
  },
  {
    id: 'task-006',
    campaignId: 'cam-005',
    title: 'Draft influencer list – GlowUp Spring Beauty',
    description: 'Build initial list of 40-50 beauty influencer candidates. Filter by niche, follower range, and no-competitor requirement.',
    owner: 'Yara Mohammed',
    status: 'in_progress',
    priority: 'high',
    deadline: '2026-04-14',
    tags: ['list-building', 'influencer'],
    createdAt: '2026-04-10T10:00:00Z',
  },
  {
    id: 'task-007',
    title: 'Daily routine: System entry and status updates',
    description: 'Update all campaign statuses in system. Log any new confirmations, coverage, or stage changes within SLA.',
    owner: 'Hassan Ali',
    status: 'pending',
    priority: 'high',
    deadline: '2026-04-11',
    tags: ['daily', 'system'],
    createdAt: '2026-04-11T07:00:00Z',
  },
];

export const mockTeamMembers: TeamMember[] = [
  {
    id: 'user-001',
    name: 'Ahmed Hassan',
    role: 'Ops Lead',
    email: 'ahmed.hassan@trygc.com',
    permissions: ['admin', 'campaigns', 'analytics', 'team', 'configuration'],
  },
  {
    id: 'user-002',
    name: 'Sarah Al-Mansour',
    role: 'Account Manager',
    email: 'sarah.almansour@trygc.com',
    permissions: ['campaigns', 'analytics', 'tasks'],
  },
  {
    id: 'user-003',
    name: 'Fatima Khan',
    role: 'Community Manager',
    email: 'fatima.khan@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-004',
    name: 'Layla Ibrahim',
    role: 'Coverage Specialist',
    email: 'layla.ibrahim@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-005',
    name: 'Noor Rashid',
    role: 'Quality Lead',
    email: 'noor.rashid@trygc.com',
    permissions: ['campaigns', 'analytics'],
  },
  {
    id: 'user-006',
    name: 'Khalid Rashed',
    role: 'Account Manager',
    email: 'khalid.rashed@trygc.com',
    permissions: ['campaigns', 'analytics', 'tasks'],
  },
  {
    id: 'user-007',
    name: 'Yara Mohammed',
    role: 'Community Specialist',
    email: 'yara.mohammed@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-008',
    name: 'Hassan Ali',
    role: 'Coordination Lead',
    email: 'hassan.ali@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-009',
    name: 'Omar Khalid',
    role: 'Coordinator',
    email: 'omar.khalid@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-010',
    name: 'Amira Salem',
    role: 'Coverage Specialist',
    email: 'amira.salem@trygc.com',
    permissions: ['campaigns', 'tasks'],
  },
  {
    id: 'user-011',
    name: 'Lina Abdullah',
    role: 'Account Manager',
    email: 'lina.abdullah@trygc.com',
    permissions: ['campaigns', 'analytics', 'tasks'],
  },
];

export const mockEscalations: Escalation[] = [
  {
    id: 'esc-001',
    campaignId: 'cam-001',
    campaignName: 'Ramadan Experience 2026',
    summary: 'Missing posting coverage from 13 influencers – SLA at risk',
    impact: 'Campaign will miss 29% of target posting coverage count if not resolved by Apr 13',
    currentStatus: 'Coverage team actively chasing. 3 influencers confirmed they will post in 24h.',
    actionTaken: 'Coverage team sent personal DMs. 3 flagged as unresponsive for 48h+.',
    decisionNeeded: 'AM to approve extending deadline by 48h or move to Closed – Partial',
    ownerNeeded: 'Sarah Al-Mansour (AM)',
    deadline: '2026-04-12',
    severity: 'high',
    status: 'in_progress',
    createdBy: 'Ahmed Hassan',
    createdAt: '2026-04-11T08:00:00Z',
  },
  {
    id: 'esc-002',
    campaignId: 'cam-003',
    campaignName: 'Summer Collection UAE',
    summary: 'Campaign blocked – client has not responded to missing inputs request',
    impact: 'Campaign cannot proceed. Launch date at risk. AM has not received brief in 3 days.',
    currentStatus: 'Blocked at Stage 3. No response from client for 72h.',
    actionTaken: 'AM sent 2 follow-up emails. No response.',
    decisionNeeded: 'Escalate to client leadership or place campaign On Hold',
    ownerNeeded: 'Lina Abdullah (AM)',
    deadline: '2026-04-11',
    severity: 'critical',
    status: 'open',
    createdBy: 'Ahmed Hassan',
    createdAt: '2026-04-10T14:00:00Z',
  },
];

export const mockRCAPLogs: RCAPLog[] = [
  {
    id: 'rcap-001',
    campaignId: 'cam-006',
    title: 'Client pre-approval delay caused 2-day coverage slip',
    rootCause: 'No SLA agreed with client for content pre-approval turnaround before campaign start',
    impact: 'Content from 3 influencers delayed by 48h. Required extra Reminder 2 round.',
    immediateAction: 'AM negotiated 24h approval window with client on-the-fly',
    correctiveAction: 'Add client approval SLA as mandatory campaign setup field',
    preventiveAction: 'Include approval turnaround commitment in campaign kickoff template',
    owner: 'Khalid Rashed',
    dueDate: '2026-04-15',
    status: 'in_progress',
    createdBy: 'Ahmed Hassan',
    createdAt: '2026-04-10T16:00:00Z',
  },
];

export const mockMessageTemplates: MessageTemplate[] = [
  {
    id: 'tpl-001',
    type: 'invitation',
    titleEn: 'Influencer Invitation',
    titleAr: 'دعوة مؤثر',
    category: 'influencer',
    contentEn: `Hi {{influencer_name}} 👋

We're reaching out on behalf of {{brand_name}} for an exciting collaboration opportunity!

🎯 Campaign: {{campaign_name}}
📅 Period: {{start_date}} – {{end_date}}
📍 Location: {{city}}, {{country}}
🎁 Offer: {{product_details}}

📋 What we need from you:
{{required_deliverables}}

✅ Mandatory: {{mandatory_tags}}

To confirm your participation, please reply to this message by {{response_deadline}}.

Looking forward to working with you!
{{sender_name}}
TryGC / Grand Community`,
    contentAr: `هلا {{influencer_name}} 👋

نتواصل معك من قبل {{brand_name}} لفرصة تعاون رائعة!

🎯 الحملة: {{campaign_name}}
📅 الفترة: {{start_date}} – {{end_date}}
📍 الموقع: {{city}}
🎁 العرض: {{product_details}}

📋 المطلوب منك:
{{required_deliverables}}

✅ إلزامي: {{mandatory_tags}}

للتأكيد، ردّ علينا قبل {{response_deadline}}.

نتطلع للتعاون معك!
{{sender_name}}
TryGC / Grand Community`,
    variables: ['influencer_name', 'brand_name', 'campaign_name', 'start_date', 'end_date', 'city', 'country', 'product_details', 'required_deliverables', 'mandatory_tags', 'response_deadline', 'sender_name'],
  },
  {
    id: 'tpl-002',
    type: 'reminder1',
    titleEn: 'Reminder 1 – No Response',
    titleAr: 'تذكير 1 – لم يتم الرد',
    category: 'influencer',
    contentEn: `Hi {{influencer_name}},

Just a quick follow-up on our invitation for the {{brand_name}} × {{campaign_name}} collaboration!

We haven't received a response yet and would love to have you on board. 

⏰ Please confirm by: {{response_deadline}}

If you have any questions, we're here to help!

{{sender_name}}
TryGC / Grand Community`,
    contentAr: `هلا {{influencer_name}}،

نتابع معك على دعوتنا للتعاون مع {{brand_name}} – حملة {{campaign_name}}!

ما وصلنا ردّك لحد الآن، ونبغاك تكون معنا 🙏

⏰ يرجى التأكيد قبل: {{response_deadline}}

لو عندك أي سؤال، احنا هنا!

{{sender_name}}
TryGC / Grand Community`,
    variables: ['influencer_name', 'brand_name', 'campaign_name', 'response_deadline', 'sender_name'],
  },
  {
    id: 'tpl-003',
    type: 'reminder2',
    titleEn: 'Reminder 2 – Final Follow-up',
    titleAr: 'تذكير 2 – المتابعة الأخيرة',
    category: 'influencer',
    contentEn: `Hi {{influencer_name}},

This is our final follow-up regarding the {{brand_name}} × {{campaign_name}} collaboration.

We'd really love to work with you on this! If you're interested, please confirm ASAP.

⚠️ Final deadline: {{final_deadline}}

After this date, we'll need to move forward with other partners.

{{sender_name}}
TryGC / Grand Community`,
    contentAr: `هلا {{influencer_name}}،

هذا آخر تواصل معنا بخصوص التعاون مع {{brand_name}} – حملة {{campaign_name}}.

نبغاك تكون معنا واللي نبغاه منك بسيط جداً!

⚠️ آخر موعد: {{final_deadline}}

بعد هذا الموعد راح ننتقل لمؤثرين ثانيين.

{{sender_name}}
TryGC / Grand Community`,
    variables: ['influencer_name', 'brand_name', 'campaign_name', 'final_deadline', 'sender_name'],
  },
  {
    id: 'tpl-004',
    type: 'missing-coverage-chase',
    titleEn: 'Missing Posting Coverage Chase',
    titleAr: 'متابعة البوستات الناقصة',
    category: 'influencer',
    contentEn: `Hi {{influencer_name}},

Hope you're doing well! We're following up on your posting coverage for the {{brand_name}} collaboration.

📋 Outstanding: {{missing_deliverables}}
⏰ Expected by: {{coverage_deadline}}

Your content hasn't been logged yet. If you've already posted, please share the link(s) so we can confirm.

If there's an issue, let us know and we'll find a solution together.

{{sender_name}}
TryGC / Grand Community`,
    contentAr: `هلا {{influencer_name}}،

عساك بخير! نتابع معك بخصوص البوستات المطلوبة من تعاونك مع {{brand_name}}.

📋 الباقي: {{missing_deliverables}}
⏰ المطلوب قبل: {{coverage_deadline}}

محتاجين منك الروابط عشان نقدر نوثقها. لو نشرت شي ابعث الروابط.

لو في مشكلة، خبرنا وراح نحل سوا.

{{sender_name}}
TryGC / Grand Community`,
    variables: ['influencer_name', 'brand_name', 'missing_deliverables', 'coverage_deadline', 'sender_name'],
  },
  {
    id: 'tpl-005',
    type: 'internal-blocker',
    titleEn: 'Internal Blocker Notice',
    titleAr: 'إشعار عائق داخلي',
    category: 'internal',
    contentEn: `🚨 CAMPAIGN BLOCKER – ACTION REQUIRED

Campaign: {{campaign_name}} | {{brand_name}}
Stage: {{current_stage}}
Owner: {{owner_name}}
Deadline: {{blocker_deadline}}

ISSUE:
{{blocker_summary}}

IMPACT:
{{blocker_impact}}

ACTION NEEDED FROM YOU:
{{decision_needed}}

Please respond/act by {{blocker_deadline}}.

Raised by: {{sender_name}}
Timestamp: {{timestamp}}`,
    contentAr: `🚨 عائق في الحملة – مطلوب إجراء

الحملة: {{campaign_name}} | {{brand_name}}
المرحلة: {{current_stage}}
المسؤول: {{owner_name}}
الموعد: {{blocker_deadline}}

المشكلة:
{{blocker_summary}}

التأثير:
{{blocker_impact}}

المطلوب منك:
{{decision_needed}}

يرجى الرد/الإجراء قبل {{blocker_deadline}}.

رافع العائق: {{sender_name}}
الوقت: {{timestamp}}`,
    variables: ['campaign_name', 'brand_name', 'current_stage', 'owner_name', 'blocker_deadline', 'blocker_summary', 'blocker_impact', 'decision_needed', 'sender_name', 'timestamp'],
  },
  {
    id: 'tpl-006',
    type: 'client-blocker',
    titleEn: 'Client Blocker Request',
    titleAr: 'طلب رفع عائق من العميل',
    category: 'client',
    contentEn: `Dear {{client_name}},

I hope this message finds you well.

We're currently managing your {{brand_name}} – {{campaign_name}} campaign and require your urgent input to proceed.

WHAT WE NEED:
{{required_inputs}}

WITHOUT THIS, WE CANNOT:
{{blocker_impact}}

⏰ We need your response by: {{response_deadline}}

Please don't hesitate to call me directly if easier: {{sender_phone}}

Best regards,
{{sender_name}}
{{sender_role}} | TryGC`,
    contentAr: `عزيزي/عزيزتي {{client_name}}،

أتمنى أن تكون بخير.

نحن نتابع حملتكم {{brand_name}} – {{campaign_name}} ونحتاج مدخلاتكم العاجلة للمتابعة.

ما نحتاجه:
{{required_inputs}}

بدون هذا لا نقدر نكمل:
{{blocker_impact}}

⏰ نحتاج ردكم قبل: {{response_deadline}}

لا تترددوا في التواصل المباشر: {{sender_phone}}

مع التحية،
{{sender_name}}
{{sender_role}} | TryGC`,
    variables: ['client_name', 'brand_name', 'campaign_name', 'required_inputs', 'blocker_impact', 'response_deadline', 'sender_phone', 'sender_name', 'sender_role'],
  },
  {
    id: 'tpl-007',
    type: 'campaign-kickoff',
    titleEn: 'Internal Campaign Kickoff',
    titleAr: 'إطلاق الحملة داخلياً',
    category: 'internal',
    contentEn: `🚀 CAMPAIGN KICKOFF – {{campaign_name}}

Client: {{client_name}}
Brand: {{brand_name}}
Type: {{campaign_type}} | {{budget_type}}
Period: {{start_date}} – {{end_date}}
Target: {{target_influencer_count}} influencers | {{target_coverage_count}} posting coverage

TEAM ASSIGNMENTS:
• AM: {{am_name}}
• Ops: {{ops_name}}
• Community: {{community_name}}
• Coordination: {{coord_name}}
• Coverage: {{coverage_name}}
• Quality: {{quality_name}}

KEY DATES:
• List ready by: {{list_deadline}}
• Invitations by: {{invitation_deadline}}
• Coverage deadline: {{end_date}}

SLAs apply from now. Please confirm receipt.

{{sender_name}} | Ops Lead`,
    contentAr: `🚀 إطلاق الحملة – {{campaign_name}}

العميل: {{client_name}}
الماركة: {{brand_name}}
النوع: {{campaign_type}} | {{budget_type}}
الفترة: {{start_date}} – {{end_date}}
الهدف: {{target_influencer_count}} مؤثر | {{target_coverage_count}} بوست

توزيع المهام:
• مدير الحساب: {{am_name}}
• العمليات: {{ops_name}}
• كوميونيتي: {{community_name}}
• التنسيق: {{coord_name}}
• التغطية: {{coverage_name}}
• الجودة: {{quality_name}}

المواعيد المهمة:
• القائمة جاهزة بتاريخ: {{list_deadline}}
• الدعوات بتاريخ: {{invitation_deadline}}
• موعد انتهاء التغطية: {{end_date}}

معايير الخدمة (SLA) سارية من الآن. أرجو التأكيد.

{{sender_name}} | مسؤول العمليات`,
    variables: ['campaign_name', 'client_name', 'brand_name', 'campaign_type', 'budget_type', 'start_date', 'end_date', 'target_influencer_count', 'target_coverage_count', 'am_name', 'ops_name', 'community_name', 'coord_name', 'coverage_name', 'quality_name', 'list_deadline', 'invitation_deadline', 'sender_name'],
  },
  {
    id: 'tpl-008',
    type: 'client-setup-confirmation',
    titleEn: 'Client Setup Confirmation',
    titleAr: 'تأكيد إعداد الحملة للعميل',
    category: 'client',
    contentEn: `Dear {{client_name}},

We're pleased to confirm that your {{brand_name}} – {{campaign_name}} campaign has been fully set up and is ready to proceed.

CAMPAIGN SUMMARY:
• Type: {{campaign_type}}
• Period: {{start_date}} – {{end_date}}
• Target Influencers: {{target_influencer_count}}
• Target Posting Coverage: {{target_coverage_count}}
• Platforms: {{platforms}}

NEXT STEPS:
1. Influencer list will be shared for your review by {{list_review_date}}
2. Invitations begin upon your approval
3. Weekly updates will be sent every {{reporting_day}}

Please confirm you've received this setup summary.

Best regards,
{{sender_name}} | {{sender_role}}
TryGC`,
    contentAr: `عزيزي/عزيزتي {{client_name}}،

يسعدنا إخطاركم بأن حملة {{brand_name}} – {{campaign_name}} تم إعدادها بالكامل وجاهزة للانطلاق.

ملخص الحملة:
• النوع: {{campaign_type}}
• الفترة: {{start_date}} – {{end_date}}
• المؤثرون المستهدفون: {{target_influencer_count}}
• البوستات المستهدفة: {{target_coverage_count}}
• المنصات: {{platforms}}

الخطوات التالية:
1. ستصلكم قائمة المؤثرين للمراجعة بتاريخ {{list_review_date}}
2. تبدأ الدعوات بعد موافقتكم
3. تصلكم تحديثات أسبوعية كل {{reporting_day}}

يرجى التأكيد باستلام هذا الملخص.

مع التحية،
{{sender_name}} | {{sender_role}}
TryGC`,
    variables: ['client_name', 'brand_name', 'campaign_name', 'campaign_type', 'start_date', 'end_date', 'target_influencer_count', 'target_coverage_count', 'platforms', 'list_review_date', 'reporting_day', 'sender_name', 'sender_role'],
  },
  {
    id: 'tpl-009',
    type: 'mid-campaign-update',
    titleEn: 'Mid-Campaign Client Update',
    titleAr: 'تحديث منتصف الحملة للعميل',
    category: 'client',
    contentEn: `Dear {{client_name}},

Here is your mid-campaign update for {{brand_name}} – {{campaign_name}}.

📊 PERFORMANCE SNAPSHOT (as of {{update_date}}):
• Influencers Confirmed: {{confirmed}} / {{target_influencer_count}}
• Posting Coverage Received: {{coverage_received}} / {{target_coverage_count}}
• Achievement: {{achievement_pct}}%
• Missing Coverage: {{missing_coverage}}

📅 REMAINING TIMELINE:
• Campaign ends: {{end_date}} ({{days_remaining}} days remaining)
• Required daily pace to hit target: {{daily_pace}} posts/day

🎯 STATUS: {{campaign_status}}

NEXT ACTIONS:
{{next_actions}}

Let me know if you have any questions.

Best regards,
{{sender_name}} | {{sender_role}}
TryGC`,
    contentAr: `عزيزي/عزيزتي {{client_name}}،

هذا تحديث منتصف حملة {{brand_name}} – {{campaign_name}}.

📊 لمحة عن الأداء (بتاريخ {{update_date}}):
• المؤثرون المؤكدون: {{confirmed}} / {{target_influencer_count}}
• البوستات المستلمة: {{coverage_received}} / {{target_coverage_count}}
• نسبة التحقيق: {{achievement_pct}}%
• البوستات الناقصة: {{missing_coverage}}

📅 الجدول الزمني المتبقي:
• تنتهي الحملة: {{end_date}} (متبقي {{days_remaining}} أيام)
• المعدل اليومي المطلوب: {{daily_pace}} بوست/يوم

🎯 الوضع: {{campaign_status}}

الخطوات التالية:
{{next_actions}}

نحن هنا لأي استفسار.

مع التحية،
{{sender_name}} | {{sender_role}}
TryGC`,
    variables: ['client_name', 'brand_name', 'campaign_name', 'update_date', 'confirmed', 'target_influencer_count', 'coverage_received', 'target_coverage_count', 'achievement_pct', 'missing_coverage', 'end_date', 'days_remaining', 'daily_pace', 'campaign_status', 'next_actions', 'sender_name', 'sender_role'],
  },
  {
    id: 'tpl-010',
    type: 'internal-escalation',
    titleEn: 'Internal Escalation Notice',
    titleAr: 'إشعار التصعيد الداخلي',
    category: 'internal',
    contentEn: `⚠️ ESCALATION NOTICE – REQUIRES IMMEDIATE ACTION

Campaign: {{campaign_name}}
Severity: {{severity}}
Raised by: {{escalation_owner}}
Time: {{timestamp}}

1. ISSUE SUMMARY:
{{issue_summary}}

2. IMPACT:
{{impact}}

3. CURRENT STATUS:
{{current_status}}

4. ACTION ALREADY TAKEN:
{{action_taken}}

5. DECISION NEEDED:
{{decision_needed}}

6. OWNER NEEDED:
{{owner_needed}}

7. DEADLINE / ETA:
{{deadline}}

Please escalate or resolve within SLA. Reply to confirm ownership.`,
    contentAr: `⚠️ إشعار تصعيد – مطلوب إجراء فوري

الحملة: {{campaign_name}}
مستوى الخطورة: {{severity}}
رافع التصعيد: {{escalation_owner}}
الوقت: {{timestamp}}

1. ملخص المشكلة:
{{issue_summary}}

2. التأثير:
{{impact}}

3. الوضع الحالي:
{{current_status}}

4. ما تم حتى الآن:
{{action_taken}}

5. القرار المطلوب:
{{decision_needed}}

6. المسؤول المطلوب:
{{owner_needed}}

7. الموعد النهائي:
{{deadline}}

يرجى التصعيد أو الحل ضمن معايير الخدمة. ردّ لتأكيد المسؤولية.`,
    variables: ['campaign_name', 'severity', 'escalation_owner', 'timestamp', 'issue_summary', 'impact', 'current_status', 'action_taken', 'decision_needed', 'owner_needed', 'deadline'],
  },
];

export const mockHandoverUpdates: HandoverUpdate[] = [
  {
    id: 'upd-001',
    type: 'daily',
    title: 'Daily OPS Update – April 11, 2026',
    content: `CAMPAIGN STATUS SUMMARY – APRIL 11, 2026

🔴 CRITICAL:
• cam-001 – Ramadan Experience: 13 missing posting coverage. SLA deadline tomorrow. Coverage team chasing.
• cam-003 – Summer Collection UAE: BLOCKED. Client no response for 72h. Escalation raised.

🟡 AT RISK:
• cam-004 – Café Luxe: QA in progress. 2 items outstanding. Target closure Apr 12.

🟢 ON TRACK:
• cam-002 – Galaxy Launch KSA: Invitations running. 18/50 confirmed. Reminder 1 scheduled Apr 13.
• cam-005 – GlowUp Spring Beauty: List preparation in progress. On track.
• cam-006 – EV Collection Launch: ✅ CLOSED – COMPLETED

TODAY'S PRIORITIES:
1. Layla Ibrahim: Chase 13 missing coverage items – cam-001
2. Lina Abdullah: Escalate cam-003 to AM leadership
3. Noor Rashid: Complete QA for cam-004
4. Yara Mohammed: Finalize list draft for cam-005`,
    author: 'Ahmed Hassan',
    recipients: ['ops-team', 'account-managers'],
    status: 'draft',
    createdAt: '2026-04-11T07:30:00Z',
  },
];

export const mockVercelMetadata: VercelMetadata = {
  projectName: 'try-gc-dashboard',
  projectId: 'prj_tKx9mNpQrS4wVbY7jLhA3dFcE',
  teamId: 'team_GrandCommunityOPS',
  framework: 'Next.js',
  nodeVersion: '24.x',
  productionDomain: 'try-gc-dashboard.vercel.app',
  latestDeploymentUrl: 'https://try-gc-dashboard-abc123.vercel.app',
  latestDeploymentId: 'dpl_HkR8vMcWxLpN2YoE5qTbA',
  deploymentState: 'READY',
  deploymentTarget: 'production',
  lastDeploymentTime: '2026-04-11T06:15:00Z',
  rollbackCandidate: false,
  inspectorUrl: 'https://vercel.com/grand-community/try-gc-dashboard/deployments/dpl_HkR8vMcWxLpN2YoE5qTbA',
  gitBranch: 'main',
  gitCommitSha: 'a7f4c2e9b1d3f8a5c0e2b6d4f1a8c3e5b7d9f2a4',
  commitMessage: 'feat: add escalation panel and command palette to dashboard',
  creator: 'Ahmed Hassan',
  deploymentActor: 'github-actions',
};
