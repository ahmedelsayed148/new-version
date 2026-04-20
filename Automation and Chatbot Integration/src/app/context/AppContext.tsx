import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Campaign, Task, TeamMember, ViewMode, AuditLog, Escalation, RCAPLog, HandoverUpdate } from '../types';
import { mockCampaigns, mockTasks, mockTeamMembers, mockEscalations, mockRCAPLogs, mockHandoverUpdates } from '../data/mockData';

interface AppContextType {
  campaigns: Campaign[];
  tasks: Task[];
  teamMembers: TeamMember[];
  escalations: Escalation[];
  rcapLogs: RCAPLog[];
  handoverUpdates: HandoverUpdate[];
  currentView: ViewMode;
  currentUser: TeamMember;
  selectedCampaign: Campaign | null;
  chatbotOpen: boolean;
  commandPaletteOpen: boolean;
  auditLogs: AuditLog[];
  newCampaignOpen: boolean;
  setCampaigns: (campaigns: Campaign[]) => void;
  setTasks: (tasks: Task[]) => void;
  setCurrentView: (view: ViewMode) => void;
  setSelectedCampaign: (campaign: Campaign | null) => void;
  setChatbotOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setNewCampaignOpen: (open: boolean) => void;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  addCampaign: (campaign: Campaign) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  addEscalation: (escalation: Escalation) => void;
  updateEscalation: (id: string, updates: Partial<Escalation>) => void;
  addRCAPLog: (log: RCAPLog) => void;
  addHandoverUpdate: (update: HandoverUpdate) => void;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_campaigns');
      return stored ? JSON.parse(stored) : mockCampaigns;
    } catch { return mockCampaigns; }
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_tasks');
      return stored ? JSON.parse(stored) : mockTasks;
    } catch { return mockTasks; }
  });

  const [escalations, setEscalations] = useState<Escalation[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_escalations');
      return stored ? JSON.parse(stored) : mockEscalations;
    } catch { return mockEscalations; }
  });

  const [rcapLogs, setRcapLogs] = useState<RCAPLog[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_rcap_logs');
      return stored ? JSON.parse(stored) : mockRCAPLogs;
    } catch { return mockRCAPLogs; }
  });

  const [handoverUpdates, setHandoverUpdates] = useState<HandoverUpdate[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_handover_updates');
      return stored ? JSON.parse(stored) : mockHandoverUpdates;
    } catch { return mockHandoverUpdates; }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const stored = localStorage.getItem('trygc_audit_logs');
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [teamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);
  const [currentUser] = useState<TeamMember>(mockTeamMembers[0]);

  useEffect(() => {
    localStorage.setItem('trygc_campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem('trygc_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('trygc_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('trygc_escalations', JSON.stringify(escalations));
  }, [escalations]);

  useEffect(() => {
    localStorage.setItem('trygc_rcap_logs', JSON.stringify(rcapLogs));
  }, [rcapLogs]);

  useEffect(() => {
    localStorage.setItem('trygc_handover_updates', JSON.stringify(handoverUpdates));
  }, [handoverUpdates]);

  // Command palette keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const updateCampaign = (id: string, updates: Partial<Campaign>) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      )
    );
    addAuditLog({
      campaignId: id,
      action: 'Campaign Updated',
      user: currentUser.name,
      details: JSON.stringify(updates),
    });
  };

  const addCampaign = (campaign: Campaign) => {
    setCampaigns((prev) => [...prev, campaign]);
    addAuditLog({
      campaignId: campaign.id,
      action: 'Campaign Created',
      user: currentUser.name,
      details: `New campaign: ${campaign.campaignName} for ${campaign.brand}`,
    });
  };

  const addTask = (task: Task) => {
    setTasks((prev) => [...prev, task]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const addEscalation = (escalation: Escalation) => {
    setEscalations((prev) => [escalation, ...prev]);
    addAuditLog({
      campaignId: escalation.campaignId,
      action: 'Escalation Raised',
      user: currentUser.name,
      details: escalation.summary,
    });
  };

  const updateEscalation = (id: string, updates: Partial<Escalation>) => {
    setEscalations((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const addRCAPLog = (log: RCAPLog) => {
    setRcapLogs((prev) => [log, ...prev]);
  };

  const addHandoverUpdate = (update: HandoverUpdate) => {
    setHandoverUpdates((prev) => [update, ...prev]);
  };

  const addAuditLog = (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...log,
    };
    setAuditLogs((prev) => [newLog, ...prev.slice(0, 499)]);
  };

  return (
    <AppContext.Provider
      value={{
        campaigns,
        tasks,
        teamMembers,
        escalations,
        rcapLogs,
        handoverUpdates,
        currentView,
        currentUser,
        selectedCampaign,
        chatbotOpen,
        commandPaletteOpen,
        newCampaignOpen,
        auditLogs,
        setCampaigns,
        setTasks,
        setCurrentView,
        setSelectedCampaign,
        setChatbotOpen,
        setCommandPaletteOpen,
        setNewCampaignOpen,
        updateCampaign,
        addCampaign,
        addTask,
        updateTask,
        addEscalation,
        updateEscalation,
        addRCAPLog,
        addHandoverUpdate,
        addAuditLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
