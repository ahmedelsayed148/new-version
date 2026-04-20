"use client";

import React, {
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Bot,
  Copy,
  Edit3,
  Filter,
  Play,
  Plus,
  Power,
  Search,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AppContext } from "./Root";
import { FeatureGate } from "./FeatureGate";
import { cn } from "../lib/utils";

type RuleTrigger = "blocked-task" | "sla-risk" | "coverage-gap" | "campaign-phase";
type RuleAction = "draft-update" | "notify-owner" | "create-brief" | "escalation-note";
type RuleSeverity = "Info" | "Watch" | "Critical";

type AutomationRule = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  trigger: RuleTrigger;
  action: RuleAction;
  severity: RuleSeverity;
  matchText: string;
  owner: string;
  template: string;
  createdAt: string;
  updatedAt: string;
};

type RuleSignal = {
  id: string;
  label: string;
  detail: string;
  source: string;
  trigger: RuleTrigger;
  severity: RuleSeverity;
};

const STORAGE_KEY = "trygc-automation-rules";

const TRIGGER_LABELS: Record<RuleTrigger, string> = {
  "blocked-task": "Blocked task",
  "sla-risk": "SLA risk",
  "coverage-gap": "Coverage gap",
  "campaign-phase": "Campaign phase",
};

const ACTION_LABELS: Record<RuleAction, string> = {
  "draft-update": "Draft update",
  "notify-owner": "Notify owner",
  "create-brief": "Create brief",
  "escalation-note": "Escalation note",
};

const SEVERITY_STYLES: Record<RuleSeverity, string> = {
  Info: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  Watch: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  Critical: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200",
};

const DEFAULT_FORM = {
  name: "",
  description: "",
  enabled: true,
  trigger: "blocked-task" as RuleTrigger,
  action: "escalation-note" as RuleAction,
  severity: "Watch" as RuleSeverity,
  matchText: "",
  owner: "",
  template: "",
};

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultTemplate(action: RuleAction) {
  if (action === "draft-update") {
    return "Update: {signal}\nContext: {detail}\nOwner: {owner}\nNext step: confirm status and post the resolution note.";
  }
  if (action === "notify-owner") {
    return "Hi {owner}, this needs attention: {signal}. Context: {detail}. Please confirm owner, ETA, and blocker status.";
  }
  if (action === "create-brief") {
    return "Brief\nSignal: {signal}\nSource: {source}\nDetail: {detail}\nOwner: {owner}\nDecision needed: define next action and due time.";
  }
  return "Escalation note: {signal}\nSource: {source}\nDetail: {detail}\nOwner: {owner}\nAction needed: unblock or escalate with ETA.";
}

function createRule(seed: Partial<AutomationRule>): AutomationRule {
  const now = new Date().toISOString();
  return {
    id: seed.id || createId("rule"),
    name: seed.name?.trim() || "New automation rule",
    description: seed.description?.trim() || "",
    enabled: seed.enabled !== false,
    trigger: seed.trigger || "blocked-task",
    action: seed.action || "escalation-note",
    severity: seed.severity || "Watch",
    matchText: seed.matchText?.trim() || "",
    owner: seed.owner?.trim() || "",
    template: seed.template?.trim() || defaultTemplate(seed.action || "escalation-note"),
    createdAt: seed.createdAt || now,
    updatedAt: seed.updatedAt || now,
  };
}

function normalizeRules(value: unknown): AutomationRule[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Partial<AutomationRule> => {
      return Boolean(item) && typeof item === "object";
    })
    .map(createRule);
}

function buildSeedRules() {
  return [
    createRule({
      name: "Escalate blocked work",
      description: "Flags blocked tasks so the owner can confirm ETA and unblock path.",
      trigger: "blocked-task",
      action: "escalation-note",
      severity: "Critical",
      owner: "Ops Lead",
    }),
    createRule({
      name: "Draft SLA risk note",
      description: "Creates a ready-to-send update when high-priority work is still open.",
      trigger: "sla-risk",
      action: "draft-update",
      severity: "Watch",
      owner: "Campaign Owner",
    }),
    createRule({
      name: "Summarize coverage gaps",
      description: "Prepares a coverage recovery brief when records are not completed.",
      trigger: "coverage-gap",
      action: "create-brief",
      severity: "Watch",
      owner: "Coverage Lead",
    }),
  ];
}

function isClosedStatus(value: unknown) {
  const normalized = String(value || "").toLowerCase();
  return ["done", "complete", "completed", "closed", "archived"].some((status) => {
    return normalized.includes(status);
  });
}

function isHighPriority(value: unknown) {
  const normalized = String(value || "").toLowerCase();
  return normalized.includes("high") || normalized.includes("critical");
}

function matchesRule(rule: AutomationRule, signal: RuleSignal) {
  if (!rule.enabled || rule.trigger !== signal.trigger) return false;
  const query = rule.matchText.trim().toLowerCase();
  return !query || `${signal.label} ${signal.detail} ${signal.source}`.toLowerCase().includes(query);
}

function replaceToken(value: string, token: string, replacement: string) {
  return value.split(token).join(replacement);
}

function fillTemplate(rule: AutomationRule, signal: RuleSignal) {
  return [
    ["{signal}", signal.label],
    ["{detail}", signal.detail],
    ["{source}", signal.source],
    ["{owner}", rule.owner || "Unassigned"],
  ].reduce((current, [token, replacement]) => {
    return replaceToken(current, token, replacement);
  }, rule.template);
}

function formatTime(value: string | null) {
  if (!value) return "Not run yet";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AutomationRules() {
  return (
    <FeatureGate featureId="automation-rules">
      <AutomationRulesContent />
    </FeatureGate>
  );
}

function AutomationRulesContent() {
  const ctx = useContext(AppContext);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedTrigger, setSelectedTrigger] = useState<RuleTrigger | "all">("all");
  const [scanRunAt, setScanRunAt] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const normalized = stored ? normalizeRules(JSON.parse(stored)) : [];
      setRules(normalized.length > 0 ? normalized : buildSeedRules());
    } catch {
      setRules(buildSeedRules());
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || rules.length === 0) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
  }, [rules]);

  const signals = useMemo<RuleSignal[]>(() => {
    const tasks = ctx?.operationalTasks || [];
    const campaigns = ctx?.opsCampaigns || [];
    const coverageRecords = ctx?.coverageRecords || [];
    const taskSignals = tasks.flatMap((task): RuleSignal[] => {
      const source = String(task.campaign || task.category || "Workspace task");
      const label = String(task.description || task.name || "Task");
      const owner = String(task.assignedTo || "Unassigned");
      const detail = `${String(task.status || "Pending")} / ${String(task.priority || "Medium")} / ${owner}`;
      const next: RuleSignal[] = [];

      if (String(task.status || "").toLowerCase().includes("block")) {
        next.push({
          id: `blocked-${String(task.id)}`,
          label,
          detail,
          source,
          trigger: "blocked-task",
          severity: isHighPriority(task.priority) ? "Critical" : "Watch",
        });
      }

      if (!isClosedStatus(task.status) && isHighPriority(task.priority)) {
        next.push({
          id: `sla-${String(task.id)}`,
          label,
          detail,
          source,
          trigger: "sla-risk",
          severity: String(task.priority || "").toLowerCase().includes("critical") ? "Critical" : "Watch",
        });
      }

      return next;
    });

    const coverageSignals = coverageRecords
      .filter((record) => !isClosedStatus(record.status))
      .slice(0, 12)
      .map((record): RuleSignal => ({
        id: `coverage-${String(record.id)}`,
        label: String(record.task || record.campaign || "Coverage record"),
        detail: `${String(record.status || "Pending")} / ${String(record.owner || "Unassigned")}`,
        source: String(record.campaign || "Coverage"),
        trigger: "coverage-gap",
        severity: String(record.status || "").toLowerCase().includes("missing") ? "Critical" : "Watch",
      }));

    const campaignSignals = campaigns
      .filter((campaign) => !isClosedStatus(campaign.status))
      .slice(0, 12)
      .map((campaign): RuleSignal => ({
        id: `campaign-${String(campaign.id || campaign.name)}`,
        label: String(campaign.name || "Active campaign"),
        detail: `${String(campaign.currentPhase || campaign.status || "Active")} / ${String(campaign.owner || "Unassigned")}`,
        source: String(campaign.client || campaign.market || "Campaigns"),
        trigger: "campaign-phase",
        severity: "Info",
      }));

    return [...taskSignals, ...coverageSignals, ...campaignSignals];
  }, [ctx?.coverageRecords, ctx?.operationalTasks, ctx?.opsCampaigns]);

  const ruleMatches = useMemo(() => {
    return rules.map((rule) => ({
      rule,
      matches: signals.filter((signal) => matchesRule(rule, signal)),
    }));
  }, [rules, signals]);

  const filteredRules = useMemo(() => {
    return ruleMatches.filter(({ rule }) => {
      if (selectedTrigger !== "all" && rule.trigger !== selectedTrigger) return false;
      if (!deferredQuery) return true;
      return `${rule.name} ${rule.description} ${rule.owner} ${rule.matchText}`
        .toLowerCase()
        .includes(deferredQuery);
    });
  }, [deferredQuery, ruleMatches, selectedTrigger]);

  const stats = useMemo(() => {
    const active = rules.filter((rule) => rule.enabled).length;
    const matched = ruleMatches.reduce((total, item) => total + item.matches.length, 0);
    const critical = ruleMatches.reduce((total, item) => {
      return total + item.matches.filter((signal) => {
        return signal.severity === "Critical" || item.rule.severity === "Critical";
      }).length;
    }, 0);
    return { active, critical, matched, rules: rules.length, signals: signals.length };
  }, [ruleMatches, rules, signals.length]);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
  }, []);

  const commitRules = useCallback((nextRules: AutomationRule[]) => {
    startTransition(() => setRules(nextRules));
  }, []);

  const handleSubmit = useCallback((event: React.FormEvent) => {
    event.preventDefault();
    const now = new Date().toISOString();
    const nextRule = createRule({
      ...form,
      id: editingId || undefined,
      createdAt: editingId ? rules.find((rule) => rule.id === editingId)?.createdAt : now,
      updatedAt: now,
      template: form.template || defaultTemplate(form.action),
    });
    const nextRules = editingId
      ? rules.map((rule) => (rule.id === editingId ? nextRule : rule))
      : [nextRule, ...rules];
    commitRules(nextRules);
    resetForm();
    setShowEditor(false);
    toast.success(editingId ? "Automation rule updated" : "Automation rule created");
  }, [commitRules, editingId, form, resetForm, rules]);

  const editRule = useCallback((rule: AutomationRule) => {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      description: rule.description,
      enabled: rule.enabled,
      trigger: rule.trigger,
      action: rule.action,
      severity: rule.severity,
      matchText: rule.matchText,
      owner: rule.owner,
      template: rule.template,
    });
    setShowEditor(true);
  }, []);

  const toggleRule = useCallback((ruleId: string) => {
    commitRules(rules.map((rule) => (
      rule.id === ruleId
        ? { ...rule, enabled: !rule.enabled, updatedAt: new Date().toISOString() }
        : rule
    )));
  }, [commitRules, rules]);

  const deleteRule = useCallback((ruleId: string) => {
    commitRules(rules.filter((rule) => rule.id !== ruleId));
    if (editingId === ruleId) {
      resetForm();
      setShowEditor(false);
    }
    toast.success("Automation rule removed");
  }, [commitRules, editingId, resetForm, rules]);

  const runScan = useCallback(() => {
    setScanRunAt(new Date().toISOString());
    toast.success(`Scan complete: ${stats.matched} matches found`);
  }, [stats.matched]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26 }}
      className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 md:px-6"
    >
      <AutomationHero stats={stats} />

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr),390px]">
        <div className="space-y-4">
          <AutomationToolbar
            query={query}
            selectedTrigger={selectedTrigger}
            showEditor={showEditor}
            onNewRule={() => {
              resetForm();
              setShowEditor((current) => !current);
            }}
            onQueryChange={setQuery}
            onRunScan={runScan}
            onSelectedTriggerChange={setSelectedTrigger}
          />

          {showEditor ? (
            <RuleEditor
              editing={Boolean(editingId)}
              form={form}
              isPending={isPending}
              onCancel={() => {
                resetForm();
                setShowEditor(false);
              }}
              onChange={setForm}
              onSubmit={handleSubmit}
            />
          ) : null}

          {filteredRules.length === 0 ? (
            <EmptyRules />
          ) : (
            <div className="grid gap-4 2xl:grid-cols-2">
              {filteredRules.map(({ matches, rule }) => (
                <RuleCard
                  key={rule.id}
                  matches={matches}
                  onDelete={() => deleteRule(rule.id)}
                  onEdit={() => editRule(rule)}
                  onToggle={() => toggleRule(rule.id)}
                  rule={rule}
                />
              ))}
            </div>
          )}
        </div>

        <AutomationSidePanel
          ruleMatches={ruleMatches}
          scanRunAt={scanRunAt}
          stats={stats}
          onRunScan={runScan}
        />
      </section>
    </motion.div>
  );
}

function AutomationHero({
  stats,
}: {
  stats: { active: number; critical: number; matched: number; rules: number; signals: number };
}) {
  return (
    <section className="app-hero-panel rounded-[var(--app-card-radius)] border p-6 md:p-7">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-3xl">
          <div className="app-hero-chip inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em]">
            <Wand2 className="h-3.5 w-3.5" />
            Automation Studio
          </div>
          <h1 className="app-hero-title mt-4 text-3xl font-black tracking-tight md:text-4xl">
            Automation Rules
          </h1>
          <p className="app-hero-copy mt-2 text-sm leading-6 md:text-base">
            Build editable workflow rules for blocked work, SLA risk, campaign phases,
            coverage gaps, and handoff updates.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 xl:w-[620px]">
          <HeroStat label="Rules" value={stats.rules} />
          <HeroStat label="Active" value={stats.active} />
          <HeroStat label="Signals" value={stats.signals} />
          <HeroStat label="Matches" value={stats.matched} />
          <HeroStat label="Critical" value={stats.critical} />
        </div>
      </div>
    </section>
  );
}

function AutomationToolbar({
  onNewRule,
  onQueryChange,
  onRunScan,
  onSelectedTriggerChange,
  query,
  selectedTrigger,
  showEditor,
}: {
  onNewRule: () => void;
  onQueryChange: (value: string) => void;
  onRunScan: () => void;
  onSelectedTriggerChange: (value: RuleTrigger | "all") => void;
  query: string;
  selectedTrigger: RuleTrigger | "all";
  showEditor: boolean;
}) {
  return (
    <div className="app-panel rounded-[var(--app-card-radius)] border p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.7)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search rules, owners, or match text"
            className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRunScan}
            className="rounded-xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--card)/0.75)] px-3 py-2 text-xs font-bold text-zinc-600 hover:bg-[hsl(var(--muted)/0.8)] dark:text-zinc-300"
          >
            <Play className="mr-1.5 inline h-3.5 w-3.5" />
            Run Scan
          </button>
          <button onClick={onNewRule} className="app-accent-button rounded-xl px-4 py-2 text-xs font-black">
            {showEditor ? (
              <X className="mr-1.5 inline h-3.5 w-3.5" />
            ) : (
              <Plus className="mr-1.5 inline h-3.5 w-3.5" />
            )}
            {showEditor ? "Close Editor" : "New Rule"}
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <TriggerChip
          active={selectedTrigger === "all"}
          label="All triggers"
          onClick={() => onSelectedTriggerChange("all")}
        />
        {(Object.keys(TRIGGER_LABELS) as RuleTrigger[]).map((trigger) => (
          <TriggerChip
            key={trigger}
            active={selectedTrigger === trigger}
            label={TRIGGER_LABELS[trigger]}
            onClick={() => onSelectedTriggerChange(trigger)}
          />
        ))}
      </div>
    </div>
  );
}

function RuleEditor({
  editing,
  form,
  isPending,
  onCancel,
  onChange,
  onSubmit,
}: {
  editing: boolean;
  form: typeof DEFAULT_FORM;
  isPending: boolean;
  onCancel: () => void;
  onChange: React.Dispatch<React.SetStateAction<typeof DEFAULT_FORM>>;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <div className="app-panel rounded-[var(--app-card-radius)] border p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-zinc-400">
            {editing ? "Edit Rule" : "New Rule"}
          </div>
          <h2 className="mt-1 text-xl font-black text-zinc-900 dark:text-zinc-100">
            Create a workflow automation
          </h2>
        </div>
        <div className="rounded-full bg-[hsl(var(--muted)/0.8)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-500">
          {isPending ? "Saving" : "Local rule"}
        </div>
      </div>
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <Field label="Rule name">
          <input
            required
            value={form.name}
            onChange={(event) => onChange((current) => ({ ...current, name: event.target.value }))}
            className="app-input"
            placeholder="Escalate blocked launch work"
          />
        </Field>
        <Field label="Owner">
          <input
            value={form.owner}
            onChange={(event) => onChange((current) => ({ ...current, owner: event.target.value }))}
            className="app-input"
            placeholder="Ops Lead"
          />
        </Field>
        <Field label="Trigger">
          <select
            value={form.trigger}
            onChange={(event) => onChange((current) => ({
              ...current,
              trigger: event.target.value as RuleTrigger,
            }))}
            className="app-input"
          >
            {(Object.keys(TRIGGER_LABELS) as RuleTrigger[]).map((trigger) => (
              <option key={trigger} value={trigger}>{TRIGGER_LABELS[trigger]}</option>
            ))}
          </select>
        </Field>
        <Field label="Action">
          <select
            value={form.action}
            onChange={(event) => {
              const action = event.target.value as RuleAction;
              onChange((current) => ({
                ...current,
                action,
                template: current.template || defaultTemplate(action),
              }));
            }}
            className="app-input"
          >
            {(Object.keys(ACTION_LABELS) as RuleAction[]).map((action) => (
              <option key={action} value={action}>{ACTION_LABELS[action]}</option>
            ))}
          </select>
        </Field>
        <Field label="Severity">
          <select
            value={form.severity}
            onChange={(event) => onChange((current) => ({
              ...current,
              severity: event.target.value as RuleSeverity,
            }))}
            className="app-input"
          >
            {(["Info", "Watch", "Critical"] as RuleSeverity[]).map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </select>
        </Field>
        <Field label="Match text">
          <input
            value={form.matchText}
            onChange={(event) => onChange((current) => ({ ...current, matchText: event.target.value }))}
            className="app-input"
            placeholder="Optional campaign, owner, status, or keyword"
          />
        </Field>
        <Field label="Description" className="md:col-span-2">
          <textarea
            value={form.description}
            onChange={(event) => onChange((current) => ({ ...current, description: event.target.value }))}
            className="app-input min-h-[88px] resize-y py-3"
            placeholder="What this automation catches and what the team should do next."
          />
        </Field>
        <Field label="Action template" className="md:col-span-2">
          <textarea
            value={form.template}
            onChange={(event) => onChange((current) => ({ ...current, template: event.target.value }))}
            className="app-input min-h-[130px] resize-y py-3 font-mono text-xs"
            placeholder={defaultTemplate(form.action)}
          />
          <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            Tokens: {"{signal}"}, {"{detail}"}, {"{source}"}, {"{owner}"}
          </div>
        </Field>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <button
            type="button"
            onClick={() => onChange((current) => ({ ...current, enabled: !current.enabled }))}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-black",
              form.enabled
                ? "app-accent-button"
                : "border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300",
            )}
          >
            {form.enabled ? "Enabled" : "Disabled"}
          </button>
          <button type="submit" className="app-accent-button rounded-xl px-4 py-2 text-sm font-black">
            <Wand2 className="mr-1.5 inline h-4 w-4" />
            {editing ? "Save Changes" : "Create Rule"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[rgba(var(--app-primary-rgb),0.08)] px-4 py-2 text-sm font-black text-zinc-600 dark:text-zinc-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function RuleCard({
  matches,
  onDelete,
  onEdit,
  onToggle,
  rule,
}: {
  matches: RuleSignal[];
  onDelete: () => void;
  onEdit: () => void;
  onToggle: () => void;
  rule: AutomationRule;
}) {
  return (
    <div className={cn("app-panel rounded-[var(--app-card-radius)] border p-5", !rule.enabled && "opacity-70")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn(
              "rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em]",
              SEVERITY_STYLES[rule.severity],
            )}>
              {rule.severity}
            </span>
            <span className="rounded-full bg-[hsl(var(--muted)/0.8)] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-zinc-500">
              {TRIGGER_LABELS[rule.trigger]}
            </span>
          </div>
          <h3 className="mt-3 text-lg font-black text-zinc-900 dark:text-zinc-100">{rule.name}</h3>
          <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            {rule.description || "No description provided."}
          </p>
        </div>
        <button
          onClick={onToggle}
          className={cn(
            "rounded-xl p-2",
            rule.enabled ? "app-accent-button" : "border border-zinc-200 text-zinc-500 dark:border-zinc-700",
          )}
          aria-label={rule.enabled ? "Disable rule" : "Enable rule"}
        >
          <Power className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <Meta label="Action" value={ACTION_LABELS[rule.action]} />
        <Meta label="Owner" value={rule.owner || "Unassigned"} />
        <Meta label="Matches" value={String(matches.length)} />
      </div>

      {matches.length > 0 ? (
        <div className="mt-4 space-y-2">
          {matches.slice(0, 3).map((signal) => (
            <div
              key={signal.id}
              className="rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.45)] p-3"
            >
              <div className="text-sm font-black text-zinc-900 dark:text-zinc-100">{signal.label}</div>
              <div className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{signal.detail}</div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={onEdit}
          className="rounded-xl border border-[rgba(var(--app-primary-rgb),0.08)] px-3 py-2 text-xs font-black text-zinc-600 dark:text-zinc-300"
        >
          <Edit3 className="mr-1.5 inline h-3.5 w-3.5" />
          Edit
        </button>
        <button
          onClick={onDelete}
          className="rounded-xl border border-rose-500/20 px-3 py-2 text-xs font-black text-rose-600 dark:text-rose-300"
        >
          <Trash2 className="mr-1.5 inline h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}

function AutomationSidePanel({
  onRunScan,
  ruleMatches,
  scanRunAt,
  stats,
}: {
  onRunScan: () => void;
  ruleMatches: Array<{ rule: AutomationRule; matches: RuleSignal[] }>;
  scanRunAt: string | null;
  stats: { matched: number };
}) {
  const actionDrafts = ruleMatches
    .flatMap(({ matches, rule }) => matches.slice(0, 2).map((signal) => ({ rule, signal })))
    .slice(0, 8);

  return (
    <aside className="space-y-4">
      <div className="app-panel rounded-[var(--app-card-radius)] border p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.18em] text-zinc-400">
              Scan Preview
            </div>
            <h2 className="mt-1 text-xl font-black text-zinc-900 dark:text-zinc-100">
              Live workspace signals
            </h2>
          </div>
          <div className="rounded-xl bg-[hsl(var(--muted)/0.75)] p-2 text-zinc-500">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          Rules are evaluated against workspace data already loaded in the app.
          The preview is local and editable.
        </p>
        <div className="mt-4 rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.45)] p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-zinc-700 dark:text-zinc-200">Last scan</span>
            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
              {formatTime(scanRunAt)}
            </span>
          </div>
          <button onClick={onRunScan} className="app-accent-button mt-4 w-full rounded-xl px-4 py-2 text-sm font-black">
            <Play className="mr-1.5 inline h-4 w-4" />
            Refresh Scan
          </button>
        </div>
      </div>

      <div className="app-panel rounded-[var(--app-card-radius)] border p-5">
        <div className="text-[11px] font-black uppercase tracking-[0.18em] text-zinc-400">
          Action Drafts
        </div>
        <div className="mt-4 max-h-[520px] space-y-3 overflow-y-auto pr-1 scrollbar-themed">
          {actionDrafts.map(({ rule, signal }) => (
            <DraftCard key={`${rule.id}-${signal.id}`} rule={rule} signal={signal} />
          ))}
          {stats.matched === 0 ? (
            <div className="rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.45)] p-4 text-sm text-zinc-500 dark:text-zinc-400">
              No action drafts yet. Create an enabled rule or run a scan after workspace data loads.
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

function DraftCard({ rule, signal }: { rule: AutomationRule; signal: RuleSignal }) {
  const draft = fillTemplate(rule, signal);
  const copyDraft = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      toast.error("Clipboard is not available");
      return;
    }
    void navigator.clipboard.writeText(draft).then(
      () => toast.success("Draft copied"),
      () => toast.error("Could not copy draft"),
    );
  };

  return (
    <div className="rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.45)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-black text-zinc-900 dark:text-zinc-100">{rule.name}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {ACTION_LABELS[rule.action]} for {signal.source}
          </div>
        </div>
        <button
          onClick={copyDraft}
          className="rounded-lg p-2 text-zinc-500 hover:bg-[hsl(var(--muted))] hover:text-zinc-900 dark:hover:text-zinc-100"
          aria-label="Copy action draft"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
      <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-[hsl(var(--card)/0.78)] p-3 text-xs leading-5 text-zinc-600 dark:text-zinc-300">
        {draft}
      </pre>
    </div>
  );
}

function EmptyRules() {
  return (
    <div className="app-panel rounded-[var(--app-card-radius)] border px-6 py-12 text-center">
      <Filter className="mx-auto h-9 w-9 text-zinc-300 dark:text-zinc-700" />
      <h2 className="mt-4 text-xl font-black text-zinc-900 dark:text-zinc-100">
        No rules match the current view
      </h2>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        Clear the search, switch triggers, or create a new rule for your workflow.
      </p>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[1.4rem] border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
      <div className="app-hero-kicker text-[11px] font-black uppercase tracking-[0.18em]">{label}</div>
      <div className="app-hero-title mt-3 text-2xl font-black">{value}</div>
    </div>
  );
}

function TriggerChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-xs font-black transition-all",
        active
          ? "app-accent-button"
          : "border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--card)/0.72)] text-zinc-500 hover:bg-[hsl(var(--muted)/0.75)] dark:text-zinc-300",
      )}
    >
      {label}
    </button>
  );
}

function Field({
  children,
  className = "",
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <label className={`block ${className}`}>
      <div className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">{label}</div>
      {children}
    </label>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[rgba(var(--app-primary-rgb),0.08)] bg-[hsl(var(--muted)/0.45)] px-3 py-2">
      <div className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-400">{label}</div>
      <div className="mt-1 truncate text-sm font-bold text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
  );
}
