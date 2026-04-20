import { gateway, isLoopFinished, tool, ToolLoopAgent } from 'ai';
import { z } from 'zod';

type AgentMode = 'analyst' | 'reporter' | 'employee-help';

type WorkspaceTask = {
  id?: string | number;
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  assignedTo?: string;
  assignedToName?: string;
  team?: string;
  campaign?: string;
  dueDate?: string;
  resultSummary?: string;
  notes?: string;
};

type SuccessLog = {
  title?: string;
  description?: string;
  author?: string;
  createdAt?: string;
};

type MistakeLog = {
  title?: string;
  description?: string;
  severity?: string;
  resolved?: boolean;
  team?: string;
  createdAt?: string;
};

type CoverageRecord = {
  influencer?: string;
  platform?: string;
  campaignName?: string;
  status?: string;
  notes?: string;
  createdAt?: string;
};

type UpdateRecord = {
  title?: string;
  summary?: string;
  formattedText?: string;
  category?: string;
  createdAt?: string;
};

type HandoverRecord = {
  title?: string;
  summary?: string;
  blockers?: string;
  team?: string;
  preparedBy?: string;
  shiftDate?: string;
};

type CampaignRecord = {
  id?: string;
  name?: string;
  status?: string;
  phase?: string;
  owner?: string;
  manager?: string;
  priority?: string;
  team?: string;
  summary?: string;
};

export type WorkspaceSnapshot = {
  tasks?: WorkspaceTask[];
  operationalTasks?: WorkspaceTask[];
  standaloneTasks?: WorkspaceTask[];
  successLogs?: SuccessLog[];
  mistakes?: MistakeLog[];
  coverageRecords?: CoverageRecord[];
  organizedUpdates?: UpdateRecord[];
  shiftHandovers?: HandoverRecord[];
  campaignIntakes?: Array<Record<string, unknown>>;
  opsCampaigns?: CampaignRecord[];
  communityWorkspace?: Record<string, unknown>;
  userName?: string;
  userEmail?: string;
  userRole?: string | null;
};

function asArray<T>(value: T[] | undefined) {
  return Array.isArray(value) ? value : [];
}

function lower(value: unknown) {
  return typeof value === 'string' ? value.toLowerCase() : '';
}

function summarizeWorkspace(snapshot: WorkspaceSnapshot) {
  const tasks = asArray(snapshot.tasks);
  const operationalTasks = asArray(snapshot.operationalTasks);
  const standaloneTasks = asArray(snapshot.standaloneTasks);
  const mistakes = asArray(snapshot.mistakes);
  const successLogs = asArray(snapshot.successLogs);
  const coverageRecords = asArray(snapshot.coverageRecords);
  const opsCampaigns = asArray(snapshot.opsCampaigns);
  const organizedUpdates = asArray(snapshot.organizedUpdates);
  const shiftHandovers = asArray(snapshot.shiftHandovers);

  const allTasks = [...tasks, ...operationalTasks, ...standaloneTasks];
  const blockedTasks = allTasks.filter((task) => lower(task.status) === 'blocked');
  const inProgressTasks = allTasks.filter((task) => lower(task.status) === 'in progress');
  const pendingTasks = allTasks.filter((task) => lower(task.status) === 'pending');
  const doneTasks = allTasks.filter((task) => lower(task.status) === 'done');
  const criticalTasks = allTasks.filter((task) => ['high', 'critical'].includes(lower(task.priority)));

  return {
    user: {
      name: snapshot.userName ?? 'Unknown user',
      email: snapshot.userEmail ?? 'Unknown email',
      role: snapshot.userRole ?? 'unknown',
    },
    counts: {
      tasks: allTasks.length,
      blockedTasks: blockedTasks.length,
      inProgressTasks: inProgressTasks.length,
      pendingTasks: pendingTasks.length,
      doneTasks: doneTasks.length,
      criticalTasks: criticalTasks.length,
      mistakes: mistakes.length,
      unresolvedMistakes: mistakes.filter((item) => !item.resolved).length,
      successLogs: successLogs.length,
      coverageRecords: coverageRecords.length,
      campaigns: opsCampaigns.length,
      updates: organizedUpdates.length,
      handovers: shiftHandovers.length,
    },
    highlights: {
      blockedTasks: blockedTasks.slice(0, 10),
      criticalTasks: criticalTasks.slice(0, 10),
      recentSuccesses: successLogs.slice(0, 8),
      recentMistakes: mistakes.slice(0, 8),
      campaigns: opsCampaigns.slice(0, 10),
      updates: organizedUpdates.slice(0, 6),
      handovers: shiftHandovers.slice(0, 6),
    },
  };
}

function findTasks(snapshot: WorkspaceSnapshot, query: string) {
  const normalized = query.trim().toLowerCase();
  const allTasks = [...asArray(snapshot.tasks), ...asArray(snapshot.operationalTasks), ...asArray(snapshot.standaloneTasks)];

  return allTasks.filter((task) => {
    const haystack = [
      task.title,
      task.description,
      task.status,
      task.priority,
      task.assignedTo,
      task.assignedToName,
      task.team,
      task.campaign,
      task.notes,
      task.resultSummary,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  }).slice(0, 20);
}

function findCampaigns(snapshot: WorkspaceSnapshot, query: string) {
  const normalized = query.trim().toLowerCase();

  return asArray(snapshot.opsCampaigns)
    .filter((campaign) => {
      const haystack = [campaign.name, campaign.status, campaign.phase, campaign.owner, campaign.manager, campaign.summary]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    })
    .slice(0, 20);
}

function getPromptForMode(mode: AgentMode) {
  const shared = [
    'You are the TryGC Operations AI Assistant inside an internal dashboard.',
    'Use the available tools before making claims about workspace status, campaigns, blockers, workload, reports, or employee guidance.',
    'Treat tool outputs as the source of truth for the current workspace snapshot.',
    'Be concise, structured, and practical.',
    'Do not invent policies, metrics, or data that are not present in tool outputs.',
    'If the user asks for something not available in the current workspace snapshot, say what is missing and offer the closest helpful answer.',
    'This version is read-only. Never claim you changed data, assigned work, or sent messages.',
  ];

  if (mode === 'reporter') {
    return [
      ...shared,
      'Your specialty is drafting polished internal reports, daily summaries, weekly leadership updates, and employee-facing briefings.',
      'Prefer clear headings, bullets, and action-oriented summaries.',
    ].join(' ');
  }

  if (mode === 'employee-help') {
    return [
      ...shared,
      'Your specialty is answering employee questions in simple language and summarizing the current state of work.',
      'Be clear, friendly, and avoid executive jargon unless asked.',
    ].join(' ');
  }

  return [
    ...shared,
    'Your specialty is operational analysis: blockers, risk, workload, prioritization, and performance patterns.',
    'When useful, end with a short list of recommendations or next actions.',
  ].join(' ');
}

export function createWorkspaceAgent(mode: AgentMode, snapshot: WorkspaceSnapshot) {
  return new ToolLoopAgent({
    model: gateway('openai/gpt-5.1-thinking'),
    instructions: getPromptForMode(mode),
    stopWhen: isLoopFinished(),
    tools: {
      get_workspace_summary: tool({
        description: 'Get a concise summary of the current workspace snapshot, including task counts, blockers, campaign counts, and recent highlights.',
        inputSchema: z.object({}),
        execute: async () => summarizeWorkspace(snapshot),
      }),
      search_tasks: tool({
        description: 'Search tasks by keyword, owner, team, status, campaign, or description.',
        inputSchema: z.object({
          query: z.string().min(1).describe('Keyword, owner, team, campaign, status, or task phrase to search for.'),
        }),
        execute: async ({ query }) => ({
          query,
          results: findTasks(snapshot, query),
        }),
      }),
      search_campaigns: tool({
        description: 'Search campaign records by campaign name, status, phase, owner, or summary.',
        inputSchema: z.object({
          query: z.string().min(1).describe('Campaign name, phase, status, owner, or keyword.'),
        }),
        execute: async ({ query }) => ({
          query,
          results: findCampaigns(snapshot, query),
        }),
      }),
      get_recent_updates: tool({
        description: 'Fetch recent organized updates, handovers, success logs, and unresolved mistakes for summaries or employee communication.',
        inputSchema: z.object({
          limit: z.number().int().min(1).max(20).default(8),
        }),
        execute: async ({ limit }) => ({
          updates: asArray(snapshot.organizedUpdates).slice(0, limit),
          handovers: asArray(snapshot.shiftHandovers).slice(0, limit),
          successLogs: asArray(snapshot.successLogs).slice(0, limit),
          unresolvedMistakes: asArray(snapshot.mistakes).filter((item) => !item.resolved).slice(0, limit),
        }),
      }),
      generate_report_brief: tool({
        description: 'Prepare structured raw material for a report draft using the current workspace snapshot.',
        inputSchema: z.object({
          reportType: z.enum(['daily', 'weekly', 'employee-update', 'leadership']).describe('The type of report to prepare.'),
        }),
        execute: async ({ reportType }) => ({
          reportType,
          generatedAt: new Date().toISOString(),
          workspace: summarizeWorkspace(snapshot),
          topTasks: [...asArray(snapshot.tasks), ...asArray(snapshot.operationalTasks), ...asArray(snapshot.standaloneTasks)].slice(0, 15),
          campaigns: asArray(snapshot.opsCampaigns).slice(0, 10),
          recentUpdates: asArray(snapshot.organizedUpdates).slice(0, 8),
          handovers: asArray(snapshot.shiftHandovers).slice(0, 5),
          successLogs: asArray(snapshot.successLogs).slice(0, 8),
          unresolvedMistakes: asArray(snapshot.mistakes).filter((item) => !item.resolved).slice(0, 8),
        }),
      }),
    },
  });
}

