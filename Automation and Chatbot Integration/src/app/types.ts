export type CampaignStage =
  | 'Campaign Creation / Intake'
  | 'Campaign Validation'
  | 'Blocked – Missing Inputs'
  | 'Ready for Setup'
  | 'Campaign Setup'
  | 'List Preparation'
  | 'List Review / Approval'
  | 'Invitations Running'
  | 'Reminder 1'
  | 'Reminder 2'
  | 'Confirmations in Progress'
  | 'Visit / Delivery Scheduling'
  | 'Actual Visit / Execution'
  | 'Coverage in Progress'
  | 'Missing Coverage Recovery'
  | 'QA Review'
  | 'Client Reporting'
  | 'Campaign Closure';

export type ClosureOutcome = 'Closed – Completed' | 'Closed – Partial' | 'On Hold' | 'Cancelled';
export type CampaignType = 'Visit' | 'Delivery' | 'Mix';
export type BudgetType = 'Paid' | 'Gifted' | 'Hybrid';
export type TargetGender = 'M' | 'F' | 'Mix';
export type Platform = 'Instagram' | 'TikTok' | 'YouTube' | 'Snapchat' | 'Twitter/X' | 'Mix';

export interface Campaign {
  id: string;
  client: string;
  brand: string;
  campaignName: string;
  country: string;
  city: string;
  objective: string;
  platforms: Platform[];
  campaignType: CampaignType;
  budget: number;
  budgetType: BudgetType;
  targetInfluencerCount: number;
  targetPostingCoverageCount: number;
  startDate: string;
  endDate: string;
  stage: CampaignStage;
  closureOutcome?: ClosureOutcome;
  requiredDeliverables: string[];
  contentBrief: string;
  mandatoryTags: string[];
  visitRequired: boolean;
  productDetails: string;
  approvalFlow: string;
  reportingCadence: string;
  restrictions: string;
  targetGender: TargetGender;
  influencerCriteria: {
    niche: string;
    category: string;
    followerRange: string;
  };
  owners: {
    accountManager: string;
    opsLead: string;
    community: string;
    coordination: string;
    coverage: string;
    quality: string;
  };
  clientOwners: string[];
  metrics: {
    invited: number;
    reminder1: number;
    reminder2: number;
    confirmed: number;
    visitScheduled: number;
    actualVisits: number;
    coverageReceived: number;
    missingCoverage: number;
  };
  nextAction: string;
  deadline: string;
  blockers: Blocker[];
  slaBreaches: string[];
  lessonsLearned?: string;
  folderPath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Blocker {
  id: string;
  campaignId: string;
  summary: string;
  impact: string;
  status: string;
  actionTaken: string;
  decisionNeeded: string;
  owner: string;
  deadline: string;
  createdAt: string;
}

export interface Escalation {
  id: string;
  campaignId?: string;
  campaignName?: string;
  summary: string;
  impact: string;
  currentStatus: string;
  actionTaken: string;
  decisionNeeded: string;
  ownerNeeded: string;
  deadline: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved';
  createdBy: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface RCAPLog {
  id: string;
  campaignId?: string;
  title: string;
  rootCause: string;
  impact: string;
  immediateAction: string;
  correctiveAction: string;
  preventiveAction: string;
  owner: string;
  dueDate: string;
  status: 'open' | 'in_progress' | 'closed';
  createdBy: string;
  createdAt: string;
}

export interface Task {
  id: string;
  campaignId?: string;
  title: string;
  description: string;
  owner: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline: string;
  tags?: string[];
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  permissions: string[];
  avatar?: string;
  activeCampaigns?: number;
}

export interface AuditLog {
  id: string;
  campaignId?: string;
  action: string;
  user: string;
  details: string;
  timestamp: string;
}

export interface MessageTemplate {
  id: string;
  type: string;
  titleEn: string;
  titleAr: string;
  contentEn: string;
  contentAr: string;
  variables: string[];
  category: 'influencer' | 'client' | 'internal';
}

export interface HandoverUpdate {
  id: string;
  campaignId?: string;
  type: 'daily' | 'shift' | 'handover' | 'stakeholder' | 'client';
  title: string;
  content: string;
  author: string;
  recipients: string[];
  status: 'draft' | 'sent';
  createdAt: string;
}

export interface VercelMetadata {
  projectName: string;
  projectId: string;
  teamId: string;
  framework: string;
  nodeVersion: string;
  productionDomain: string;
  latestDeploymentUrl: string;
  latestDeploymentId: string;
  deploymentState: 'READY' | 'BUILDING' | 'ERROR' | 'CANCELLED';
  deploymentTarget: string;
  lastDeploymentTime: string;
  rollbackCandidate: boolean;
  inspectorUrl: string;
  gitBranch: string;
  gitCommitSha: string;
  commitMessage: string;
  creator: string;
  deploymentActor: string;
}

export type ViewMode =
  | 'dashboard'
  | 'my-dashboard'
  | 'live-ops'
  | 'campaigns'
  | 'campaign-overview'
  | 'tasks'
  | 'daily-routines'
  | 'mistake-logger'
  | 'update-organizer'
  | 'analytics'
  | 'member-views'
  | 'reports'
  | 'archive'
  | 'team'
  | 'settings'
  | 'configuration';
