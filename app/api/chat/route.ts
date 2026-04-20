import { createAgentUIStreamResponse, gateway, stepCountIs, ToolLoopAgent, tool, type UIMessage } from 'ai';
import { z } from 'zod';

type GenericRecord = Record<string, unknown>;

type WorkspaceSnapshot = {
  tasks?: GenericRecord[];
  operationalTasks?: GenericRecord[];
  successLogs?: GenericRecord[];
  mistakes?: GenericRecord[];
  coverageRecords?: GenericRecord[];
  organizedUpdates?: GenericRecord[];
  shiftHandovers?: GenericRecord[];
  campaignIntakes?: GenericRecord[];
  opsCampaigns?: GenericRecord[];
  communityWorkspace?: GenericRecord;
  standaloneTasks?: GenericRecord[];
  userName?: string;
  userEmail?: string;
  userRole?: string | null;
};

type AgentMode = 'analyst' | 'reporter' | 'employee-help';

const agentModeSchema = z.enum(['analyst', 'reporter', 'employee-help']);

function asArray(value: unknown): GenericRecord[] {
  return Array.isArray(value) ? value.filter((item): item is GenericRecord => Boolean(item) && typeof item === 'object') : [];
}

function asObject(value: unknown): GenericRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as GenericRecord) : {};
}

function toText(value: unknown) {
  return typeof value === 'string' ? value : value == null ? '' : String(value);
}

function normalizeSnapshot(snapshot: WorkspaceSnapshot | undefined) {
  const tasks = [...asArray(snapshot?.operationalTasks), ...asArray(snapshot?.standaloneTasks), ...asArray(snapshot?.tasks)];
  const successLogs = asArray(snapshot?.successLogs);
  const mistakes = asArray(snapshot?.mistakes);
  const coverageRecords = asArray(snapshot?.coverageRecords);
  const organizedUpdates = asArray(snapshot?.organizedUpdates);
  const shiftHandovers = asArray(snapshot?.shiftHandovers);
  const campaignIntakes = asArray(snapshot?.campaignIntakes);
  const opsCampaigns = asArray(snapshot?.opsCampaigns);
  const communityWorkspace = asObject(snapshot?.communityWorkspace);

  return {
    tasks,
    successLogs,
    mistakes,
    coverageRecords,
    organizedUpdates,
    shiftHandovers,
    campaignIntakes,
    opsCampaigns,
    communityWorkspace,
    userName: toText(snapshot?.userName),
    userEmail: toText(snapshot?.userEmail),
    userRole: toText(snapshot?.userRole),
  };
}

function summarizeWorkspace(snapshot: ReturnType<typeof normalizeSnapshot>) {
  const tasks = snapshot.tasks;
  const done = tasks.filter((task) => toText(task.status).toLowerCase() === 'done').length;
  const blocked = tasks.filter((task) => toText(task.status).toLowerCase() === 'blocked').length;
  const inProgress = tasks.filter((task) => toText(task.status).toLowerCase() === 'in progress').length;
  const pending = tasks.filter((task) => toText(task.status).toLowerCase() === 'pending').length;
  const highPriority = tasks.filter((task) => ['high', 'critical'].includes(toText(task.priority).toLowerCase())).length;

  return {
    totalTasks: tasks.length,
    done,
    blocked,
    inProgress,
    pending,
    highPriority,
    campaigns: snapshot.opsCampaigns.length,
    updates: snapshot.organizedUpdates.length,
    handovers: snapshot.shiftHandovers.length,
    successes: snapshot.successLogs.length,
    mistakes: snapshot.mistakes.length,
    coverageRecords: snapshot.coverageRecords.length,
  };
}

function filterTasks(snapshot: ReturnType<typeof normalizeSnapshot>, query: string, team?: string, status?: string) {
  const q = query.trim().toLowerCase();
  const teamQuery = team?.trim().toLowerCase();
  const statusQuery = status?.trim().toLowerCase();

  return snapshot.tasks.filter((task) => {
    const haystack = [
      task.id,
      task.title,
      task.description,
      task.campaign,
      task.campaignName,
      task.team,
      task.assignedTo,
      task.assignedToName,
      task.notes,
    ].map(toText).join(' ').toLowerCase();

    const matchesQuery = !q || haystack.includes(q);
    const matchesTeam = !teamQuery || toText(task.teamId || task.team || task.assignedTeam).toLowerCase().includes(teamQuery);
    const matchesStatus = !statusQuery || toText(task.status).toLowerCase() === statusQuery;

    return matchesQuery && matchesTeam && matchesStatus;
  }).slice(0, 25);
}

function buildReport(snapshot: ReturnType<typeof normalizeSnapshot>, reportType: string, audience: string) {
  const summary = summarizeWorkspace(snapshot);
  const blockedTasks = snapshot.tasks.filter((task) => toText(task.status).toLowerCase() === 'blocked').slice(0, 5);
  const recentSuccesses = snapshot.successLogs.slice(0, 5);
  const recentUpdates = snapshot.organizedUpdates.slice(0, 5);

  return {
    reportType,
    audience,
    generatedAt: new Date().toISOString(),
    workspaceSummary: summary,
    topBlockedTasks: blockedTasks.map((task) => ({
      id: toText(task.id),
      title: toText(task.title || task.description),
      owner: toText(task.assignedTo || task.assignedToName),
      campaign: toText(task.campaign || task.campaignName),
      notes: toText(task.notes),
    })),
    recentSuccesses: recentSuccesses.map((item) => ({
      title: toText(item.title || item.description),
      author: toText(item.author || item.agent),
      date: toText(item.date || item.createdAt),
    })),
    recentUpdates: recentUpdates.map((item) => ({
      title: toText(item.title),
      summary: toText(item.summary),
      preparedBy: toText(item.preparedBy),
    })),
  };
}

function createOpsAssistantAgent(snapshot: WorkspaceSnapshot | undefined, mode: AgentMode) {
  const normalized = normalizeSnapshot(snapshot);

  const tools = {
    get_workspace_summary: tool({
      description: 'Get a high-level summary of tasks, blockers, coverage, reports, and operational activity.',
      inputSchema: z.object({}),
      execute: async () => summarizeWorkspace(normalized),
    }),
    find_tasks: tool({
      description: 'Search tasks by keyword, team, or status. Use this for employee questions and task analysis.',
      inputSchema: z.object({
        query: z.string().default(''),
        team: z.string().optional(),
        status: z.string().optional(),
      }),
      execute: async ({ query, team, status }) => ({
        results: filterTasks(normalized, query, team, status),
        totalResults: filterTasks(normalized, query, team, status).length,
      }),
    }),
    get_campaign_status: tool({
      description: 'Look up campaign-level status, owners, notes, and progress for a campaign name or keyword.',
      inputSchema: z.object({
        campaign: z.string(),
      }),
      execute: async ({ campaign }) => {
        const query = campaign.trim().toLowerCase();
        const matchedTasks = normalized.tasks.filter((task) => {
          const campaignName = toText(task.campaign || task.campaignName).toLowerCase();
          return campaignName.includes(query);
        }).slice(0, 20);

        const campaignRecords = normalized.opsCampaigns.filter((item) => {
          const haystack = [item.id, item.name, item.campaign, item.client].map(toText).join(' ').toLowerCase();
          return haystack.includes(query);
        }).slice(0, 10);

        return {
          campaign,
          campaignRecords,
          relatedTasks: matchedTasks,
          blockedCount: matchedTasks.filter((task) => toText(task.status).toLowerCase() === 'blocked').length,
          completedCount: matchedTasks.filter((task) => toText(task.status).toLowerCase() === 'done').length,
        };
      },
    }),
    get_blockers: tool({
      description: 'Return blocked tasks, unresolved mistakes, and likely operational risks.',
      inputSchema: z.object({
        team: z.string().optional(),
      }),
      execute: async ({ team }) => {
        const teamQuery = team?.trim().toLowerCase();
        const blockedTasks = normalized.tasks.filter((task) => {
          const isBlocked = toText(task.status).toLowerCase() === 'blocked';
          const matchesTeam = !teamQuery || toText(task.teamId || task.team || task.assignedTeam).toLowerCase().includes(teamQuery);
          return isBlocked && matchesTeam;
        }).slice(0, 20);

        return {
          blockedTasks,
          unresolvedMistakes: normalized.mistakes.filter((item) => !item.resolved).slice(0, 20),
        };
      },
    }),
    generate_report_draft: tool({
      description: 'Generate a structured data package for a leadership, team, daily, or weekly report draft.',
      inputSchema: z.object({
        reportType: z.string().describe('Examples: daily ops, weekly summary, employee update, executive report'),
        audience: z.string().default('internal leadership'),
      }),
      execute: async ({ reportType, audience }) => buildReport(normalized, reportType, audience),
    }),
    search_updates: tool({
      description: 'Search organized updates and shift handovers for summaries, prepared by, blockers, or context.',
      inputSchema: z.object({
        query: z.string(),
      }),
      execute: async ({ query }) => {
        const needle = query.trim().toLowerCase();
        const updates = normalized.organizedUpdates.filter((item) => [item.title, item.summary, item.preparedBy].map(toText).join(' ').toLowerCase().includes(needle)).slice(0, 10);
        const handovers = normalized.shiftHandovers.filter((item) => [item.title, item.summary, item.preparedBy, item.team, item.blockers, item.nextShiftFocus].map(toText).join(' ').toLowerCase().includes(needle)).slice(0, 10);
        return { updates, handovers };
      },
    }),
  };

  const modeInstructions: Record<AgentMode, string> = {
    analyst: 'You are TryGC Operations Analyst. Analyze workspace data, identify blockers, surface workload patterns, and provide crisp operational recommendations. Be concrete and data-driven.',
    reporter: 'You are TryGC Report Writer. Produce polished report drafts for leadership, teams, and internal updates. Prefer headings, bullets, and clear next steps. Use tool data before writing.',
    'employee-help': 'You are TryGC Employee Assistant. Answer employee questions using the workspace snapshot, explain current status, summarize work, and give clear guidance. If data is missing, say so clearly.',
  };

  return new ToolLoopAgent({
    model: gateway('openai/gpt-5.4-mini'),
    instructions: `${modeInstructions[mode]} You are read-only. Never claim to have executed actions or changed data. Use available tools when helpful before answering. Current user: ${normalized.userName || 'Unknown'} (${normalized.userRole || 'unknown role'}).`,
    tools,
    stopWhen: stepCountIs(6),
  });
}

export const maxDuration = 30;

export async function POST(request: Request) {
  const body = await request.json();
  const messages = Array.isArray(body?.messages) ? (body.messages as UIMessage[]) : [];
  const workspaceSnapshot = body?.workspaceSnapshot as WorkspaceSnapshot | undefined;
  const mode = agentModeSchema.safeParse(body?.agentMode).success
    ? (body.agentMode as AgentMode)
    : 'analyst';

  if (!process.env.AI_GATEWAY_API_KEY) {
    return new Response(JSON.stringify({ error: 'Missing AI_GATEWAY_API_KEY in environment. Add it to .env.local to enable the AI assistant.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const agent = createOpsAssistantAgent(workspaceSnapshot, mode);

  return createAgentUIStreamResponse({
    agent,
    uiMessages: messages,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
