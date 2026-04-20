import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Database, Bell, Shield, FileText, Upload, Download } from 'lucide-react';
import { format } from 'date-fns';
import { mockCampaigns, mockTasks } from '../data/mockData';

export default function Settings() {
  const { campaigns, tasks, auditLogs, setCampaigns, setTasks, addAuditLog } = useApp();
  const [importError, setImportError] = useState('');
  const [notifications, setNotifications] = useState({
    slaBreaches: true,
    blockers: true,
    missingCoverage: true,
    dailySummary: false,
    escalations: true,
    stageMoves: true,
  });

  const handleExportData = () => {
    const data = { campaigns, tasks, auditLogs, exportedAt: new Date().toISOString(), version: '1.0' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trygc-export-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    addAuditLog({ action: 'Data Exported', user: 'Ahmed Hassan', details: `Exported ${campaigns.length} campaigns, ${tasks.length} tasks` });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.campaigns) {
          setCampaigns(data.campaigns);
          if (data.tasks) setTasks(data.tasks);
          addAuditLog({ action: 'Data Imported', user: 'Ahmed Hassan', details: `Imported ${data.campaigns.length} campaigns` });
          setImportError('');
        } else {
          setImportError('Invalid file format. Expected campaigns array.');
        }
      } catch {
        setImportError('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDemo = () => {
    if (confirm('Reset to demo data? This will replace all current data.')) {
      setCampaigns(mockCampaigns);
      setTasks(mockTasks);
      addAuditLog({ action: 'Reset to Demo', user: 'Ahmed Hassan', details: 'Data reset to demo data' });
    }
  };

  const handleClearData = () => {
    if (confirm('Are you sure? This will archive all campaigns (not delete). Confirm?')) {
      // Mark all as archived (do not delete)
      setCampaigns(campaigns.map(c => c.closureOutcome ? c : { ...c, closureOutcome: 'Cancelled' as const }));
      addAuditLog({ action: 'Workspace Clear', user: 'Ahmed Hassan', details: 'All campaigns marked Cancelled for workspace reset' });
    }
  };

  return (
    <div className="p-6 max-w-[1000px] space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-zinc-500 text-sm mt-0.5">System configuration and data management</p>
      </div>

      {/* Data Management */}
      <div className="bg-white border border-zinc-200 rounded p-5">
        <div className="flex items-center gap-3 mb-4">
          <Database className="w-4 h-4 text-blue-600" />
          <h2 className="font-medium">Data Management</h2>
        </div>
        <p className="text-sm text-zinc-600 mb-4">
          Export your full workspace or import from a previous export. All data is currently stored locally in browser localStorage.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleExportData} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
            <Download className="w-4 h-4" />
            Export All Data
          </button>
          <label className="flex items-center gap-2 bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 px-4 py-2 rounded text-sm cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Data
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button onClick={handleResetToDemo} className="flex items-center gap-2 bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 px-4 py-2 rounded text-sm">
            Reset to Demo
          </button>
        </div>
        {importError && <div className="mt-3 text-sm text-red-600">{importError}</div>}
      </div>

      {/* System Info */}
      <div className="bg-white border border-zinc-200 rounded p-5">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-4 h-4 text-zinc-600" />
          <h2 className="font-medium">System Information</h2>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          {[
            ['Total Campaigns', campaigns.length.toString()],
            ['Active Campaigns', campaigns.filter(c => !c.closureOutcome).length.toString()],
            ['Total Tasks', tasks.length.toString()],
            ['Audit Log Entries', auditLogs.length.toString()],
            ['Storage Type', 'LocalStorage (Frontend Only)'],
            ['Last Updated', format(new Date(), 'MMM d, yyyy HH:mm')],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="text-zinc-500 mb-0.5">{label}</div>
              <div className="font-medium">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white border border-zinc-200 rounded p-5">
        <div className="flex items-center gap-3 mb-4">
          <Bell className="w-4 h-4 text-orange-500" />
          <h2 className="font-medium">Notification Preferences</h2>
        </div>
        <div className="space-y-3">
          {[
            ['slaBreaches', 'SLA breach alerts'],
            ['blockers', 'Campaign blocker notifications'],
            ['missingCoverage', 'Missing posting coverage alerts'],
            ['escalations', 'Escalation alerts'],
            ['stageMoves', 'Stage change notifications'],
            ['dailySummary', 'Daily campaign health summary'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications[key as keyof typeof notifications]}
                onChange={(e) => setNotifications(p => ({ ...p, [key]: e.target.checked }))}
                className="w-4 h-4 accent-blue-600"
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Documentation */}
      <div className="bg-white border border-zinc-200 rounded p-5">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-4 h-4 text-green-600" />
          <h2 className="font-medium">Documentation Links</h2>
        </div>
        <div className="space-y-2">
          {[
            '18-Stage Campaign Workflow',
            'SLA Requirements & Timelines',
            'Role Responsibilities Matrix',
            'QA & Closure Checklist',
            'Message Templates Library',
            'Folder Structure Guide',
            'Escalation Protocol',
            'RC/AP Log Format',
          ].map(doc => (
            <button key={doc} className="block text-sm text-blue-600 hover:underline text-left">
              → {doc}
            </button>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white border border-red-200 rounded p-5">
        <h2 className="font-medium text-red-800 mb-3">Danger Zone</h2>
        <p className="text-sm text-zinc-600 mb-4">
          Per data safety policy, no data is silently deleted. "Clear workspace" marks campaigns as Cancelled and preserves audit logs.
        </p>
        <button onClick={handleClearData} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
          Clear Workspace (Mark All Cancelled)
        </button>
      </div>

      {/* Supabase Upgrade */}
      <div className="bg-blue-50 border border-blue-200 rounded p-5">
        <div className="flex items-center gap-3 mb-3">
          <Database className="w-4 h-4 text-blue-700" />
          <h2 className="font-medium text-blue-900">Enable Backend Persistence</h2>
        </div>
        <p className="text-sm text-blue-800 mb-3">
          This is a frontend-only version. Connect Supabase to unlock:
        </p>
        <ul className="text-sm text-blue-700 space-y-1 mb-3 list-disc list-inside">
          <li>Real-time multi-user collaboration</li>
          <li>Persistent database across devices and sessions</li>
          <li>Automated workflows and SLA breach detection</li>
          <li>Role-based access control</li>
          <li>Complete immutable audit logs</li>
          <li>Webhook-based notifications</li>
        </ul>
        <p className="text-xs text-blue-600">Connect Supabase from the Make settings page to unlock full backend functionality.</p>
      </div>

      {/* Recent Audit Log */}
      {auditLogs.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm">Recent Audit Log ({auditLogs.length} entries)</h2>
          </div>
          <div className="divide-y divide-zinc-100 max-h-64 overflow-y-auto">
            {auditLogs.slice(0, 20).map(log => (
              <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium">{log.action}</div>
                  <div className="text-xs text-zinc-500">{log.user} · {log.details.substring(0, 80)}</div>
                </div>
                <div className="text-xs text-zinc-400 shrink-0">
                  {format(new Date(log.timestamp), 'MMM d, HH:mm')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
