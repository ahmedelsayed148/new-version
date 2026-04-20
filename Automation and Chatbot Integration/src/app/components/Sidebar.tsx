import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ViewMode } from '../types';
import {
  LayoutDashboard,
  User,
  Zap,
  FolderKanban,
  LayoutList,
  CheckSquare,
  CalendarCheck,
  AlertTriangle,
  ClipboardList,
  BarChart3,
  Users,
  FileText,
  Archive,
  UserCog,
  Settings,
  SlidersHorizontal,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Terminal,
} from 'lucide-react';

interface NavSection {
  label: string;
  items: {
    view: ViewMode;
    icon: typeof LayoutDashboard;
    label: string;
    badge?: number;
    badgeColor?: string;
  }[];
}

export default function Sidebar() {
  const { currentView, setCurrentView, campaigns, tasks, escalations, setCommandPaletteOpen, setChatbotOpen } = useApp();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const blockedCount = campaigns.filter((c) => c.stage === 'Blocked – Missing Inputs').length;
  const criticalTasks = tasks.filter((t) => t.priority === 'critical' && t.status !== 'completed').length;
  const openEscalations = escalations.filter((e) => e.status !== 'resolved').length;
  const slaBreachCount = campaigns.filter((c) => c.slaBreaches.length > 0).length;

  const navSections: NavSection[] = [
    {
      label: 'CORE',
      items: [
        { view: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { view: 'my-dashboard', icon: User, label: 'My Dashboard' },
        { view: 'live-ops', icon: Zap, label: 'Live Ops', badge: slaBreachCount > 0 ? slaBreachCount : undefined, badgeColor: 'bg-orange-500' },
      ],
    },
    {
      label: 'OPERATIONS',
      items: [
        { view: 'campaign-overview', icon: LayoutList, label: 'Campaign Overview' },
        { view: 'campaigns', icon: FolderKanban, label: 'Campaigns', badge: blockedCount > 0 ? blockedCount : undefined, badgeColor: 'bg-red-500' },
        { view: 'tasks', icon: CheckSquare, label: 'All Tasks', badge: criticalTasks > 0 ? criticalTasks : undefined, badgeColor: 'bg-red-500' },
        { view: 'daily-routines', icon: CalendarCheck, label: 'Daily Routines' },
        { view: 'mistake-logger', icon: AlertTriangle, label: 'Mistake Logger' },
        { view: 'update-organizer', icon: ClipboardList, label: 'Update Organizer' },
      ],
    },
    {
      label: 'INSIGHTS',
      items: [
        { view: 'analytics', icon: BarChart3, label: 'Analytics' },
        { view: 'member-views', icon: Users, label: 'Member Views' },
        { view: 'reports', icon: FileText, label: 'Reports' },
        { view: 'archive', icon: Archive, label: 'Archive' },
      ],
    },
    {
      label: 'ADMIN',
      items: [
        { view: 'team', icon: UserCog, label: 'User Management', badge: openEscalations > 0 ? openEscalations : undefined, badgeColor: 'bg-orange-500' },
        { view: 'settings', icon: Settings, label: 'Settings' },
        { view: 'configuration', icon: SlidersHorizontal, label: 'Configuration' },
      ],
    },
  ];

  const toggleSection = (label: string) => {
    setCollapsed((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <div className="w-60 bg-zinc-950 text-white flex flex-col h-screen shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-zinc-800">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center shrink-0">
            <Terminal className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">TryGC OPS</div>
            <div className="text-xs text-zinc-400 leading-tight">Command Center</div>
          </div>
        </div>
      </div>

      {/* Command palette trigger */}
      <div className="px-3 pt-3">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span className="text-xs flex-1 text-left">Quick actions...</span>
          <kbd className="text-xs bg-zinc-700 px-1.5 py-0.5 rounded text-zinc-400">⌘K</kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {navSections.map((section) => (
          <div key={section.label} className="mb-4">
            <button
              onClick={() => toggleSection(section.label)}
              className="flex items-center justify-between w-full px-2 py-1 mb-1"
            >
              <span className="text-xs text-zinc-500 tracking-wider">{section.label}</span>
              {collapsed[section.label] ? (
                <ChevronRight className="w-3 h-3 text-zinc-600" />
              ) : (
                <ChevronDown className="w-3 h-3 text-zinc-600" />
              )}
            </button>
            {!collapsed[section.label] && (
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.view;
                  return (
                    <button
                      key={item.view}
                      onClick={() => setCurrentView(item.view)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-sm transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="flex-1 text-left leading-tight">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className={`${item.badgeColor ?? 'bg-red-500'} text-white text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* AI Assistant */}
      <div className="px-3 pb-2">
        <button
          onClick={() => setChatbotOpen(true)}
          className="w-full flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="text-xs">Campaign Assistant</span>
        </button>
      </div>

      {/* Current User */}
      <div className="p-3 border-t border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-semibold shrink-0">
            AH
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">Ahmed Hassan</div>
            <div className="text-xs text-zinc-400">Ops Lead · Admin</div>
          </div>
        </div>
      </div>
    </div>
  );
}