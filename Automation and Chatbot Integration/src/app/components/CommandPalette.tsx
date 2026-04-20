import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Search, X, Plus, Zap, BarChart3, CheckSquare, FileText, Settings, Users, FolderKanban, OctagonAlert, Archive, SlidersHorizontal, ClipboardList, AlertTriangle } from 'lucide-react';
import { ViewMode } from '../types';

interface Command {
  id: string;
  label: string;
  description?: string;
  icon: typeof Search;
  action: () => void;
  group: string;
}

export default function CommandPalette() {
  const {
    commandPaletteOpen, setCommandPaletteOpen,
    setCurrentView, setNewCampaignOpen, campaigns, setChatbotOpen
  } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const nav = (view: ViewMode) => { setCurrentView(view); setCommandPaletteOpen(false); };

  const commands: Command[] = [
    { id: 'new-campaign', label: 'Create New Campaign', description: 'Start a new influencer campaign', icon: Plus, group: 'Actions', action: () => { setNewCampaignOpen(true); setCommandPaletteOpen(false); } },
    { id: 'dashboard', label: 'Go to Dashboard', icon: Zap, group: 'Navigation', action: () => nav('dashboard') },
    { id: 'my-dashboard', label: 'My Dashboard', icon: Zap, group: 'Navigation', action: () => nav('my-dashboard') },
    { id: 'live-ops', label: 'Live Ops', description: 'Real-time campaign health', icon: Zap, group: 'Navigation', action: () => nav('live-ops') },
    { id: 'campaigns', label: 'Campaigns', icon: FolderKanban, group: 'Navigation', action: () => nav('campaigns') },
    { id: 'campaign-overview', label: 'Campaign Overview', icon: FolderKanban, group: 'Navigation', action: () => nav('campaign-overview') },
    { id: 'tasks', label: 'All Tasks', icon: CheckSquare, group: 'Navigation', action: () => nav('tasks') },
    { id: 'daily-routines', label: 'Daily Routines', icon: CheckSquare, group: 'Navigation', action: () => nav('daily-routines') },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'Navigation', action: () => nav('analytics') },
    { id: 'reports', label: 'Reports', description: 'Generate campaign reports', icon: FileText, group: 'Navigation', action: () => nav('reports') },
    { id: 'update-organizer', label: 'Update & Handover Organizer', icon: ClipboardList, group: 'Navigation', action: () => nav('update-organizer') },
    { id: 'mistake-logger', label: 'Mistake Logger', icon: AlertTriangle, group: 'Navigation', action: () => nav('mistake-logger') },
    { id: 'member-views', label: 'Member Views', icon: Users, group: 'Navigation', action: () => nav('member-views') },
    { id: 'team', label: 'Team Management', icon: Users, group: 'Navigation', action: () => nav('team') },
    { id: 'archive', label: 'Archive', icon: Archive, group: 'Navigation', action: () => nav('archive') },
    { id: 'settings', label: 'Settings', icon: Settings, group: 'Navigation', action: () => nav('settings') },
    { id: 'configuration', label: 'Configuration', icon: SlidersHorizontal, group: 'Navigation', action: () => nav('configuration') },
    { id: 'chatbot', label: 'Open Campaign Assistant', description: 'Ask about workflow, SLAs, roles', icon: OctagonAlert, group: 'Actions', action: () => { setChatbotOpen(true); setCommandPaletteOpen(false); } },
    ...campaigns.map(c => ({
      id: `campaign-${c.id}`,
      label: c.campaignName,
      description: `${c.brand} · ${c.stage}`,
      icon: FolderKanban,
      group: 'Campaigns',
      action: () => { setCurrentView('campaigns'); setCommandPaletteOpen(false); }
    }))
  ];

  const filtered = query.trim()
    ? commands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.description?.toLowerCase().includes(query.toLowerCase()) ||
        c.group.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const groups = Array.from(new Set(filtered.map(c => c.group)));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setCommandPaletteOpen(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-start justify-center z-[100] pt-24 px-4"
      onClick={(e) => e.target === e.currentTarget && setCommandPaletteOpen(false)}
    >
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-xl overflow-hidden">
        {/* Search */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search commands, campaigns, views..."
            className="flex-1 text-sm outline-none bg-transparent placeholder-zinc-400"
          />
          <button onClick={() => setCommandPaletteOpen(false)} className="p-1 hover:bg-zinc-100 rounded">
            <X className="w-4 h-4 text-zinc-400" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-zinc-400">No results for "{query}"</div>
          ) : (
            groups.map(group => (
              <div key={group}>
                <div className="px-4 py-1.5 text-xs text-zinc-400 font-medium tracking-wide">{group}</div>
                {filtered.filter(c => c.group === group).map(cmd => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      onClick={cmd.action}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-100 transition-colors text-left"
                    >
                      <div className="w-7 h-7 bg-zinc-100 rounded flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5 text-zinc-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{cmd.label}</div>
                        {cmd.description && <div className="text-xs text-zinc-500 truncate">{cmd.description}</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-zinc-100 flex items-center gap-4 text-xs text-zinc-400">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
}