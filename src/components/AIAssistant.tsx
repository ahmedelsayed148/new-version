'use client';

import React, { useContext, useMemo, useState } from 'react';
import { DefaultChatTransport } from 'ai';
import { useChat } from '@ai-sdk/react';
import { Bot, Loader2, Send, Sparkles, StopCircle } from 'lucide-react';
import { AppContext } from './Root';

type AgentMode = 'analyst' | 'reporter' | 'employee-help';

const AGENT_OPTIONS: Array<{ id: AgentMode; label: string; description: string }> = [
  { id: 'analyst', label: 'Operations Analyst', description: 'Analyze blockers, workload, risks, and performance.' },
  { id: 'reporter', label: 'Report Writer', description: 'Draft daily, weekly, and leadership-ready reports.' },
  { id: 'employee-help', label: 'Employee Assistant', description: 'Answer team questions and summarize current work.' },
];

const QUICK_PROMPTS: Record<AgentMode, string[]> = {
  analyst: [
    'Analyze the current workspace and tell me the top blockers.',
    'Which teams or owners look overloaded right now?',
    'Give me a short operational health summary with recommendations.',
  ],
  reporter: [
    'Generate a daily ops report draft for leadership.',
    'Write a weekly summary report with wins, blockers, and next steps.',
    'Create an employee-facing update about today’s priorities.',
  ],
  'employee-help': [
    'Summarize my current tasks and priorities.',
    'What are the main blocked items in the workspace?',
    'Explain the current campaign status in simple terms for employees.',
  ],
};

function extractText(parts: Array<{ type: string; text?: string }>) {
  return parts
    .filter((part) => part.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('');
}

function buildSnapshot(context: React.ContextType<typeof AppContext>) {
  if (!context) {
    return {};
  }

  return {
    tasks: context.tasks,
    operationalTasks: context.operationalTasks,
    successLogs: context.successLogs,
    mistakes: context.mistakes,
    coverageRecords: context.coverageRecords,
    organizedUpdates: context.organizedUpdates,
    shiftHandovers: context.shiftHandovers,
    campaignIntakes: context.campaignIntakes,
    opsCampaigns: context.opsCampaigns,
    communityWorkspace: context.communityWorkspace,
    standaloneTasks: context.standaloneTasks,
    userName: context.userName,
    userEmail: context.userEmail,
    userRole: context.userRole,
  };
}

export function AIAssistant() {
  const context = useContext(AppContext);
  const [input, setInput] = useState('');
  const [agentMode, setAgentMode] = useState<AgentMode>('analyst');

  const workspaceSnapshot = useMemo(() => buildSnapshot(context), [context]);

  const { messages, sendMessage, status, stop, error, clearError } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: () => ({
        agentMode,
        workspaceSnapshot,
      }),
    }),
  });

  const activePrompts = QUICK_PROMPTS[agentMode];

  const submitPrompt = async (prompt: string) => {
    clearError();
    await sendMessage(
      { text: prompt },
      {
        body: {
          agentMode,
          workspaceSnapshot,
        },
      },
    );
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6">
      <div className="rounded-[2rem] border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <Sparkles className="h-3.5 w-3.5" /> AI Workspace
            </div>
            <h1 className="mt-3 text-3xl font-black text-zinc-900 dark:text-zinc-50">Operations AI Assistant</h1>
            <p className="mt-2 max-w-3xl text-sm text-zinc-600 dark:text-zinc-300">
              Ask for analysis, summaries, employee answers, and report drafts using the current dashboard data.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {AGENT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setAgentMode(option.id)}
                className={`rounded-2xl border px-4 py-3 text-left transition ${agentMode === option.id ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-black' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900'}`}
              >
                <div className="text-sm font-black">{option.label}</div>
                <div className={`mt-1 text-xs ${agentMode === option.id ? 'text-zinc-200 dark:text-zinc-700' : 'text-zinc-500 dark:text-zinc-400'}`}>{option.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="rounded-[2rem] border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="text-xs font-black uppercase tracking-[0.22em] text-zinc-500">Quick prompts</div>
          <div className="mt-4 space-y-3">
            {activePrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                  onClick={() => {
                    void submitPrompt(prompt);
                  }}
                className="w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-left text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            The assistant is read-only in this first version. It can analyze, summarize, answer, and draft reports, but it will not modify workspace data.
          </div>
        </aside>

        <section className="flex min-h-[60vh] flex-col rounded-[2rem] border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-black text-zinc-900 dark:text-zinc-50">{AGENT_OPTIONS.find((option) => option.id === agentMode)?.label}</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Status: {status}</div>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[20rem] items-center justify-center rounded-[1.5rem] border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black">
                    <Bot className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 text-xl font-black text-zinc-900 dark:text-zinc-50">Start a conversation</h2>
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Ask for operational analysis, summaries, employee information, or report drafts.</p>
                </div>
              </div>
            ) : (
              messages.map((message) => {
                const text = extractText(message.parts as Array<{ type: string; text?: string }>);
                return (
                  <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-[1.5rem] px-4 py-3 text-sm leading-6 shadow-sm ${message.role === 'user' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black' : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100'}`}>
                      <div className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{message.role === 'user' ? 'You' : 'Assistant'}</div>
                      <div className="whitespace-pre-wrap">{text || '...'}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-zinc-200 p-5 dark:border-zinc-800">
            {error ? (
              <div className="mb-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                Something went wrong. Check `AI_GATEWAY_API_KEY` in `.env.local` if the assistant has not been configured yet.
              </div>
            ) : null}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                const nextInput = input.trim();
                if (!nextInput || status !== 'ready') {
                  return;
                }

                void submitPrompt(nextInput);
                setInput('');
              }}
              className="flex flex-col gap-3"
            >
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask for analysis, reports, summaries, or employee guidance..."
                className="min-h-[120px] resize-y rounded-[1.5rem] border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-800 outline-none transition focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Current mode: <span className="font-bold text-zinc-700 dark:text-zinc-200">{AGENT_OPTIONS.find((option) => option.id === agentMode)?.label}</span>
                </div>

                <div className="flex items-center gap-2">
                  {(status === 'submitted' || status === 'streaming') ? (
                    <button type="button" onClick={() => stop()} className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 px-4 py-3 text-sm font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-900">
                      <StopCircle className="h-4 w-4" /> Stop
                    </button>
                  ) : null}

                  <button type="submit" disabled={status !== 'ready'} className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-black">
                    {status === 'ready' ? <Send className="h-4 w-4" /> : <Loader2 className="h-4 w-4 animate-spin" />}
                    Send
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
