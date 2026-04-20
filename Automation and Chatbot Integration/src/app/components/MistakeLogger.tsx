import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { AlertTriangle, Plus, X, CheckCircle } from 'lucide-react';
import { RCAPLog } from '../types';

const TEAM_MEMBERS = ['Ahmed Hassan', 'Sarah Al-Mansour', 'Fatima Khan', 'Layla Ibrahim', 'Noor Rashid', 'Khalid Rashed', 'Yara Mohammed', 'Hassan Ali', 'Omar Khalid', 'Amira Salem', 'Lina Abdullah'];

export default function MistakeLogger() {
  const { rcapLogs, addRCAPLog, campaigns, currentUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all');
  const [form, setForm] = useState({
    title: '', campaignId: '', rootCause: '', impact: '',
    immediateAction: '', correctiveAction: '', preventiveAction: '',
    owner: currentUser.name, dueDate: '',
  });

  const set = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = () => {
    if (!form.title || !form.rootCause) return;
    const log: RCAPLog = {
      id: `rcap-${Date.now()}`,
      campaignId: form.campaignId || undefined,
      title: form.title,
      rootCause: form.rootCause,
      impact: form.impact,
      immediateAction: form.immediateAction,
      correctiveAction: form.correctiveAction,
      preventiveAction: form.preventiveAction,
      owner: form.owner,
      dueDate: form.dueDate,
      status: 'open',
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
    };
    addRCAPLog(log);
    setShowForm(false);
    setForm({ title: '', campaignId: '', rootCause: '', impact: '', immediateAction: '', correctiveAction: '', preventiveAction: '', owner: currentUser.name, dueDate: '' });
  };

  const filtered = rcapLogs.filter(l => filter === 'all' ? true : l.status === filter);

  const statusColor = (s: string) => {
    if (s === 'open') return 'bg-red-100 text-red-700 border border-red-200';
    if (s === 'in_progress') return 'bg-blue-100 text-blue-700 border border-blue-200';
    return 'bg-green-100 text-green-700 border border-green-200';
  };

  return (
    <div className="p-6 max-w-[1200px] space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-orange-500" />
            Mistake Logger
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">RC/AP log for operational issues and process improvement</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
        >
          <Plus className="w-4 h-4" />
          Log Mistake
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['all', 'open', 'in_progress', 'closed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded text-xs transition-colors capitalize ${filter === f ? 'bg-zinc-800 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}
          >
            {f.replace('_', ' ')} ({f === 'all' ? rcapLogs.length : rcapLogs.filter(l => l.status === f).length})
          </button>
        ))}
      </div>

      {/* RC/AP Log format reference */}
      <div className="bg-zinc-50 border border-zinc-200 rounded p-3 text-xs text-zinc-600">
        <strong>RC/AP Format:</strong> Root Cause → Impact → Immediate Containment → Corrective Action → Preventive Action → Owner → Due Date
      </div>

      {/* Logs list */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded p-8 text-center text-zinc-400">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-sm">No {filter !== 'all' ? filter.replace('_', ' ') : ''} mistakes logged</div>
          </div>
        ) : (
          filtered.map(log => (
            <div key={log.id} className="bg-white border border-zinc-200 rounded p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold">{log.title}</h3>
                  {log.campaignId && (
                    <div className="text-xs text-zinc-500 mt-0.5">
                      Campaign: {campaigns.find(c => c.id === log.campaignId)?.campaignName || log.campaignId}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${statusColor(log.status)}`}>
                    {log.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-zinc-400">{format(new Date(log.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Root Cause</div>
                  <div className="text-zinc-800">{log.rootCause}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Impact</div>
                  <div className="text-zinc-800">{log.impact || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Immediate Containment Action</div>
                  <div className="text-zinc-800">{log.immediateAction || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Corrective Action</div>
                  <div className="text-zinc-800">{log.correctiveAction || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Preventive Action</div>
                  <div className="text-zinc-800">{log.preventiveAction || '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500 mb-1">Owner / Due Date</div>
                  <div className="text-zinc-800">{log.owner} · {log.dueDate ? format(new Date(log.dueDate), 'MMM d, yyyy') : '—'}</div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center gap-2 text-xs text-zinc-400">
                <span>Logged by {log.createdBy}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Log Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200">
              <h2 className="font-semibold">Log Operational Mistake (RC/AP)</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-zinc-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Title *</label>
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Brief description of the mistake" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Campaign (optional)</label>
                <select value={form.campaignId} onChange={e => set('campaignId', e.target.value)} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Not campaign-specific</option>
                  {campaigns.map(c => <option key={c.id} value={c.id}>{c.campaignName}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Root Cause *</label>
                <textarea value={form.rootCause} onChange={e => set('rootCause', e.target.value)} rows={2} placeholder="What caused this to happen?" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Impact</label>
                <textarea value={form.impact} onChange={e => set('impact', e.target.value)} rows={2} placeholder="What was the impact?" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Immediate Containment Action</label>
                <input value={form.immediateAction} onChange={e => set('immediateAction', e.target.value)} placeholder="What was done immediately?" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Corrective Action</label>
                <input value={form.correctiveAction} onChange={e => set('correctiveAction', e.target.value)} placeholder="What will fix this?" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Preventive Action</label>
                <input value={form.preventiveAction} onChange={e => set('preventiveAction', e.target.value)} placeholder="What will prevent recurrence?" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Owner</label>
                  <select value={form.owner} onChange={e => set('owner', e.target.value)} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {TEAM_MEMBERS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Due Date</label>
                  <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-zinc-200">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-50">Cancel</button>
              <button onClick={handleSubmit} disabled={!form.title || !form.rootCause} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-300 text-white rounded text-sm">Submit RC/AP Log</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
