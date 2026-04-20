"use client";

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageSquare, PanelRight, Send, Settings2, X } from 'lucide-react';
import { AppContext } from './Root';
import {
  CAMPAIGN_ASSISTANT_QUICK_ACTIONS,
  getCampaignAssistantKnowledge,
  type CampaignAssistantQuickAction,
} from '../lib/campaignAssistantKnowledge';
import { cn } from '../lib/utils';

type AssistantMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

type AssistantSize = 'compact' | 'standard' | 'large';
type AssistantDock = 'floating' | 'docked';

type AssistantPreferences = {
  dock: AssistantDock;
  size: AssistantSize;
  customKnowledge: string;
};

const STORAGE_KEY = 'trygc-campaign-assistant';

const DEFAULT_PREFERENCES: AssistantPreferences = {
  dock: 'floating',
  size: 'standard',
  customKnowledge: '',
};

const SIZE_CLASS: Record<AssistantSize, string> = {
  compact: 'h-[430px] sm:w-[360px]',
  standard: 'h-[560px] sm:w-[420px]',
  large: 'h-[min(720px,calc(100vh-6rem))] sm:w-[520px]',
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizePreferences(value: unknown): AssistantPreferences {
  if (!value || typeof value !== 'object') {
    return DEFAULT_PREFERENCES;
  }

  const candidate = value as Partial<AssistantPreferences>;

  return {
    dock: candidate.dock === 'docked' ? 'docked' : 'floating',
    size: candidate.size === 'compact' || candidate.size === 'large' ? candidate.size : 'standard',
    customKnowledge: typeof candidate.customKnowledge === 'string' ? candidate.customKnowledge : '',
  };
}

function formatTime(value: string) {
  try {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function buildInitialMessage(): AssistantMessage {
  return {
    id: 'assistant-welcome',
    role: 'assistant',
    createdAt: new Date().toISOString(),
    content: `TryGC Campaign Assistant is ready.

Ask about workflow stages, SLAs, roles, QA, templates, closure, or the current workspace.`,
  };
}

export function CampaignAssistant() {
  const ctx = useContext(AppContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [buildInitialMessage()]);
  const [preferences, setPreferences] = useState<AssistantPreferences>(DEFAULT_PREFERENCES);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return;
      }

      const parsed = JSON.parse(stored) as {
        isOpen?: boolean;
        messages?: AssistantMessage[];
        preferences?: AssistantPreferences;
      };

      setIsOpen(parsed.isOpen ?? false);
      setPreferences(normalizePreferences(parsed.preferences));
      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        setMessages(parsed.messages.slice(-40));
      }
    } catch {
      setPreferences(DEFAULT_PREFERENCES);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        isOpen,
        messages: messages.slice(-40),
        preferences,
      }),
    );
  }, [isOpen, messages, preferences]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isOpen]);

  const workspaceSummary = useMemo(() => {
    const campaigns = ctx?.opsCampaigns || [];
    const tasks = ctx?.operationalTasks || [];
    const coverageRecords = ctx?.coverageRecords || [];
    const updates = ctx?.successLogs || [];
    const openTasks = tasks.filter((task) => !['done', 'completed', 'complete'].includes(String(task.status || '').toLowerCase()));
    const blockedTasks = tasks.filter((task) => String(task.status || '').toLowerCase().includes('block'));
    const highPriorityTasks = tasks.filter((task) => ['high', 'critical'].includes(String(task.priority || '').toLowerCase()));
    const activeCampaigns = campaigns.filter((campaign) => !['closed', 'complete', 'completed', 'archived'].includes(String(campaign.status || '').toLowerCase()));

    return {
      activeCampaigns,
      blockedTasks,
      campaigns,
      coverageRecords,
      highPriorityTasks,
      openTasks,
      tasks,
      updates,
    };
  }, [ctx?.coverageRecords, ctx?.operationalTasks, ctx?.opsCampaigns, ctx?.successLogs]);

  const buildWorkspaceAnswer = useCallback((query: string) => {
    const normalized = query.toLowerCase();
    const topCampaigns = workspaceSummary.activeCampaigns.slice(0, 4);
    const topRisks = [...workspaceSummary.blockedTasks, ...workspaceSummary.highPriorityTasks]
      .filter((task, index, array) => array.findIndex((candidate) => String(candidate.id) === String(task.id)) === index)
      .slice(0, 6);

    if (normalized.includes('summary') || normalized.includes('workspace') || normalized.includes('status')) {
      const campaignLines = topCampaigns.length > 0
        ? topCampaigns.map((campaign) => `- ${campaign.name}: ${campaign.currentPhase || campaign.status || 'Active'} (${campaign.owner || 'unassigned'})`).join('\n')
        : '- No active campaigns loaded yet.';

      return `Workspace summary:

- Campaigns: ${workspaceSummary.campaigns.length} total, ${workspaceSummary.activeCampaigns.length} active
- Open tasks: ${workspaceSummary.openTasks.length}
- Blocked tasks: ${workspaceSummary.blockedTasks.length}
- High/Critical tasks: ${workspaceSummary.highPriorityTasks.length}
- Coverage records: ${workspaceSummary.coverageRecords.length}
- Recent updates: ${workspaceSummary.updates.length}

Active campaign focus:
${campaignLines}`;
    }

    if (normalized.includes('risk') || normalized.includes('blocked') || normalized.includes('urgent') || normalized.includes('overdue')) {
      if (topRisks.length === 0) {
        return `No blocked or high-priority tasks are loaded right now.

Next checks: review campaigns in setup, confirm coverage reconciliation, and validate any tasks missing owners or due dates.`;
      }

      return `SLA and execution risks:

${topRisks.map((task) => `- ${task.description || task.name || 'Task'}: ${task.status || 'Pending'} / ${task.priority || 'Medium'} / ${task.assignedTo || 'unassigned'}`).join('\n')}

Recommended next move: assign an owner, confirm the due time, then log the blocker or resolution note in Updates.`;
    }

    if (normalized.includes('coverage')) {
      const completed = workspaceSummary.coverageRecords.filter((record) => String(record.status || '').toLowerCase().includes('complete')).length;
      return `Coverage snapshot:

- Records: ${workspaceSummary.coverageRecords.length}
- Completed-looking records: ${completed}
- Pending/actionable records: ${Math.max(workspaceSummary.coverageRecords.length - completed, 0)}

For closure, reconcile coverage against target, confirm missing coverage recovery, then move to QA Review.`;
    }

    return null;
  }, [workspaceSummary]);

  const createAssistantResponse = useCallback((query: string) => {
    const workspaceAnswer = buildWorkspaceAnswer(query);
    if (workspaceAnswer) {
      return workspaceAnswer;
    }

    const baseAnswer = getCampaignAssistantKnowledge(query);
    if (!preferences.customKnowledge.trim()) {
      return baseAnswer;
    }

    return `${baseAnswer}

Custom workspace note:
${preferences.customKnowledge.trim()}`;
  }, [buildWorkspaceAnswer, preferences.customKnowledge]);

  const sendMessage = useCallback((text?: string) => {
    const content = (text ?? draft).trim();
    if (!content) {
      return;
    }

    const now = new Date().toISOString();
    const userMessage: AssistantMessage = {
      id: createId('user'),
      role: 'user',
      content,
      createdAt: now,
    };
    const assistantMessage: AssistantMessage = {
      id: createId('assistant'),
      role: 'assistant',
      content: createAssistantResponse(content),
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, userMessage, assistantMessage].slice(-40));
    setDraft('');
    setIsOpen(true);
  }, [createAssistantResponse, draft]);

  const updatePreference = <TKey extends keyof AssistantPreferences>(key: TKey, value: AssistantPreferences[TKey]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const clearMessages = () => {
    setMessages([buildInitialMessage()]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed bottom-[calc(var(--app-mobile-nav-height)+env(safe-area-inset-bottom,0px)+16px)] right-4 z-50 inline-flex h-12 items-center justify-center gap-2 rounded-[var(--app-card-radius-sm)] px-4 text-sm font-black shadow-2xl transition-all lg:bottom-6 lg:right-6',
          isOpen ? 'pointer-events-none scale-95 opacity-0' : 'app-accent-button',
        )}
        aria-label="Open campaign assistant"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="hidden sm:inline">Assistant</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'fixed z-[70] flex w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[var(--app-card-radius)] border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950',
              preferences.dock === 'docked'
                ? 'inset-y-3 right-3 h-auto max-w-[min(480px,calc(100vw-1.5rem))] sm:w-[440px]'
                : `bottom-[calc(var(--app-mobile-nav-height)+env(safe-area-inset-bottom,0px)+12px)] right-4 max-w-[calc(100vw-2rem)] lg:bottom-6 lg:right-6 ${SIZE_CLASS[preferences.size]}`,
            )}
            role="dialog"
            aria-label="Campaign assistant"
          >
            <div className="app-tint-card flex items-start justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--app-card-radius-sm)] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black text-zinc-900 dark:text-zinc-100">Campaign Assistant</div>
                  <div className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Workflow, SLA, QA, templates, and live workspace context
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => updatePreference('dock', preferences.dock === 'docked' ? 'floating' : 'docked')}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  aria-label="Toggle dock"
                >
                  <PanelRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen((current) => !current)}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  aria-label="Assistant settings"
                >
                  <Settings2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                  aria-label="Close assistant"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isSettingsOpen && (
              <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Panel size</div>
                    <div className="flex flex-wrap gap-2">
                      {(['compact', 'standard', 'large'] as AssistantSize[]).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => updatePreference('size', size)}
                          className={cn(
                            'rounded-lg border px-3 py-1.5 text-xs font-bold capitalize',
                            preferences.size === size
                              ? 'app-accent-button border-transparent'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300',
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Actions</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={clearMessages}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                      >
                        Reset chat
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSettingsOpen(false)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-bold text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </div>
                <label className="mt-3 block">
                  <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Custom note</span>
                  <textarea
                    value={preferences.customKnowledge}
                    onChange={(event) => updatePreference('customKnowledge', event.target.value)}
                    className="min-h-20 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    placeholder="Add workspace-specific rules, links, or instructions for the assistant."
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 border-b border-zinc-200 px-4 py-3 text-xs dark:border-zinc-800">
              <div className="rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-900">
                <div className="font-black text-zinc-900 dark:text-zinc-100">{workspaceSummary.activeCampaigns.length}</div>
                <div className="text-zinc-500">Active campaigns</div>
              </div>
              <div className="rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-900">
                <div className="font-black text-zinc-900 dark:text-zinc-100">{workspaceSummary.openTasks.length}</div>
                <div className="text-zinc-500">Open tasks</div>
              </div>
              <div className="rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-900">
                <div className="font-black text-zinc-900 dark:text-zinc-100">{workspaceSummary.blockedTasks.length}</div>
                <div className="text-zinc-500">Blocked</div>
              </div>
            </div>

            <div className="scrollbar-themed flex-1 space-y-4 overflow-y-auto bg-zinc-50/80 px-4 py-4 dark:bg-zinc-900/35">
              {messages.map((message) => (
                <div key={message.id} className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'max-w-[88%] rounded-[var(--app-card-radius-sm)] px-3.5 py-3 text-sm shadow-sm',
                      message.role === 'user'
                        ? 'app-accent-button'
                        : 'border border-zinc-200 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100',
                    )}
                  >
                    <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
                    <div
                      className={cn(
                        'mt-2 text-[10px] font-bold uppercase tracking-[0.16em]',
                        message.role === 'user' ? 'opacity-70' : 'text-zinc-400',
                      )}
                    >
                      {formatTime(message.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {CAMPAIGN_ASSISTANT_QUICK_ACTIONS.map((action: CampaignAssistantQuickAction) => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => sendMessage(action)}
                    className="shrink-0 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-600 hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700"
                  >
                    {action}
                  </button>
                ))}
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-800 outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  placeholder="Ask about a workflow, SLA, campaign, or blocker..."
                />
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  className="app-accent-button inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
