import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { ClipboardList, Plus, X, Send, Eye, Copy, Check } from 'lucide-react';
import { HandoverUpdate } from '../types';

const UPDATE_TYPES = [
  { id: 'daily', label: 'Daily Update' },
  { id: 'shift', label: 'Shift Handover' },
  { id: 'handover', label: 'Campaign Handover' },
  { id: 'stakeholder', label: 'Stakeholder Update' },
  { id: 'client', label: 'Client Update' },
] as const;

const TEAM_MEMBERS = ['Ahmed Hassan', 'Sarah Al-Mansour', 'Fatima Khan', 'Layla Ibrahim', 'Noor Rashid', 'Khalid Rashed', 'Yara Mohammed', 'Hassan Ali', 'Omar Khalid', 'Amira Salem', 'Lina Abdullah'];

export default function UpdateOrganizer() {
  const { handoverUpdates, addHandoverUpdate, campaigns, currentUser } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [viewUpdate, setViewUpdate] = useState<HandoverUpdate | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: 'daily' as HandoverUpdate['type'],
    title: '',
    content: '',
    campaignId: '',
    recipients: [] as string[],
  });

  const set = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const generateTemplate = (type: HandoverUpdate['type']): string => {
    const today = format(new Date(), 'MMMM d, yyyy');
    const activeCampaigns = campaigns.filter(c => !c.closureOutcome);
    switch (type) {
      case 'daily':
        return `DAILY OPS UPDATE — ${today}\n\n🔴 CRITICAL:\n${campaigns.filter(c => c.stage === 'Blocked – Missing Inputs' || c.slaBreaches.length > 0).map(c => `• ${c.campaignName}: ${c.nextAction}`).join('\n') || '• None'}\n\n🟡 IN PROGRESS:\n${activeCampaigns.filter(c => c.stage !== 'Blocked – Missing Inputs').map(c => `• ${c.campaignName} (${c.stage}): ${c.nextAction}`).join('\n')}\n\nTODAY'S PRIORITIES:\n1. [FILL IN]\n2. [FILL IN]\n3. [FILL IN]`;
      case 'shift':
        return `SHIFT HANDOVER — ${today}\n\nHandover from: ${currentUser.name}\nHandover to: [NAME]\nTime: ${format(new Date(), 'HH:mm')}\n\nCOMPLETED THIS SHIFT:\n• [List what was done]\n\nIN PROGRESS (not done):\n• [What's still open]\n\nCRITICAL NEXT ACTIONS:\n• [What the next shift must do first]\n\nBLOCKERS:\n• [Any unresolved blockers]\n\nNOTES:\n• [Any important context]`;
      case 'handover':
        return `CAMPAIGN HANDOVER — ${today}\n\nCampaign: [CAMPAIGN NAME]\nHandover from: ${currentUser.name}\nHandover to: [NAME]\n\nCURRENT STATUS:\n• Stage: [STAGE]\n• Coverage: [X]/[Y] ([Z]%)\n• Next action: [NEXT ACTION]\n• Deadline: [DATE]\n\nKEY CONTACTS:\n• Client: [NAME]\n• Influencers pending: [LIST]\n\nOPEN ITEMS:\n• [List all open items]\n\nACCESS NEEDED:\n• [Links, logins, folders]`;
      case 'stakeholder':
        return `STAKEHOLDER UPDATE — ${today}\n\nACTIVE CAMPAIGNS: ${activeCampaigns.length}\n\nHIGHLIGHTS:\n${activeCampaigns.map(c => `• ${c.campaignName}: ${c.stage} | ${Math.round((c.metrics.coverageReceived / c.targetPostingCoverageCount) * 100 || 0)}% coverage`).join('\n')}\n\nACTION REQUIRED:\n• [List decisions or input needed from leadership]\n\nNEXT UPDATE: [DATE]`;
      case 'client':
        return `Dear [CLIENT NAME],\n\nHere is your campaign update for ${today}.\n\n[CAMPAIGN NAME] — ${today}\n• Coverage: [X]/[Y] ([Z]%)\n• Status: [STATUS]\n• Next milestone: [DATE]\n\nNo action needed from your end at this time.\n\nBest regards,\n${currentUser.name}\nTryGC`;
    }
  };

  const handleSubmit = () => {
    if (!form.title || !form.content) return;
    const update: HandoverUpdate = {
      id: `upd-${Date.now()}`,
      type: form.type,
      title: form.title,
      content: form.content,
      campaignId: form.campaignId || undefined,
      author: currentUser.name,
      recipients: form.recipients,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    addHandoverUpdate(update);
    setShowForm(false);
    setForm({ type: 'daily', title: '', content: '', campaignId: '', recipients: [] });
  };

  const handleCopy = (update: HandoverUpdate) => {
    navigator.clipboard.writeText(update.content);
    setCopiedId(update.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleRecipient = (name: string) => {
    set('recipients', form.recipients.includes(name)
      ? form.recipients.filter(r => r !== name)
      : [...form.recipients, name]
    );
  };

  const filtered = handoverUpdates.filter(u => typeFilter === 'all' ? true : u.type === typeFilter);

  const typeLabel = (type: string) => UPDATE_TYPES.find(t => t.id === type)?.label || type;

  const typeColor = (type: string) => {
    if (type === 'daily') return 'bg-blue-100 text-blue-700';
    if (type === 'shift') return 'bg-orange-100 text-orange-700';
    if (type === 'handover') return 'bg-violet-100 text-violet-700';
    if (type === 'stakeholder') return 'bg-zinc-100 text-zinc-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <div className="p-6 max-w-[1400px] space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-blue-600" />
            Update & Handover Organizer
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">Daily updates, shift handovers, stakeholder reports</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
          <Plus className="w-4 h-4" />
          New Update
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setTypeFilter('all')} className={`px-3 py-1.5 rounded text-xs ${typeFilter === 'all' ? 'bg-zinc-800 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}>
          All ({handoverUpdates.length})
        </button>
        {UPDATE_TYPES.map(t => (
          <button key={t.id} onClick={() => setTypeFilter(t.id)} className={`px-3 py-1.5 rounded text-xs ${typeFilter === t.id ? 'bg-zinc-800 text-white' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}>
            {t.label} ({handoverUpdates.filter(u => u.type === t.id).length})
          </button>
        ))}
      </div>

      {/* Updates list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded p-8 text-center text-zinc-400 text-sm">No updates found</div>
        ) : (
          filtered.map(update => (
            <div key={update.id} className="bg-white border border-zinc-200 rounded p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${typeColor(update.type)}`}>{typeLabel(update.type)}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded border ${update.status === 'sent' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-zinc-50 text-zinc-600 border-zinc-200'}`}>
                      {update.status}
                    </span>
                  </div>
                  <div className="font-medium">{update.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    By {update.author} · {format(new Date(update.createdAt), 'MMM d, yyyy HH:mm')}
                  </div>
                  <div className="text-xs text-zinc-600 mt-2 line-clamp-2">{update.content.substring(0, 150)}…</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setViewUpdate(update)} className="p-1.5 hover:bg-zinc-100 rounded">
                    <Eye className="w-4 h-4 text-zinc-500" />
                  </button>
                  <button onClick={() => handleCopy(update)} className="p-1.5 hover:bg-zinc-100 rounded">
                    {copiedId === update.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-zinc-500" />}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Update Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200">
              <h2 className="font-semibold">Create Update</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-zinc-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Type</label>
                  <select value={form.type} onChange={e => { set('type', e.target.value); set('content', generateTemplate(e.target.value as any)); }}
                    className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {UPDATE_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Campaign (optional)</label>
                  <select value={form.campaignId} onChange={e => set('campaignId', e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Not specific</option>
                    {campaigns.map(c => <option key={c.id} value={c.id}>{c.campaignName}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Title</label>
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Update title" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-zinc-700">Content</label>
                  <button onClick={() => set('content', generateTemplate(form.type))} className="text-xs text-blue-600 hover:underline">Load template</button>
                </div>
                <textarea value={form.content} onChange={e => set('content', e.target.value)} rows={12} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-2">Recipients</label>
                <div className="flex flex-wrap gap-2">
                  {TEAM_MEMBERS.map(m => (
                    <button key={m} onClick={() => toggleRecipient(m)} className={`px-2.5 py-1 rounded text-xs border transition-colors ${form.recipients.includes(m) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-zinc-700 border-zinc-300 hover:border-blue-400'}`}>
                      {m.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-zinc-200">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-50">Cancel</button>
              <button onClick={handleSubmit} disabled={!form.title || !form.content} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-300 text-white rounded text-sm flex items-center justify-center gap-2">
                <Send className="w-4 h-4" />Save Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Update Modal */}
      {viewUpdate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200">
              <div>
                <h2 className="font-semibold">{viewUpdate.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${typeColor(viewUpdate.type)}`}>{typeLabel(viewUpdate.type)}</span>
                  <span className="text-xs text-zinc-500">by {viewUpdate.author} · {format(new Date(viewUpdate.createdAt), 'MMM d, HH:mm')}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleCopy(viewUpdate)} className="flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 rounded text-xs hover:bg-zinc-50">
                  {copiedId === viewUpdate.id ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === viewUpdate.id ? 'Copied' : 'Copy'}
                </button>
                <button onClick={() => setViewUpdate(null)} className="p-1 hover:bg-zinc-100 rounded"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <pre className="text-sm text-zinc-800 whitespace-pre-wrap font-sans leading-relaxed">{viewUpdate.content}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
