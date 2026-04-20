import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Shield, Plus, Users, X, OctagonAlert } from 'lucide-react';
import { Escalation } from '../types';
import { format } from 'date-fns';

const ROLES = ['Account Manager', 'Ops Lead', 'Community Manager', 'Community Specialist', 'Coverage Specialist', 'Quality Lead', 'Coordination Lead', 'Coordinator', 'Systems / Tech', 'Onboarding'];

const ROLE_DESCRIPTIONS: Record<string, string> = {
  'Account Manager': 'Client communication, approvals, commercial decisions, client escalation',
  'Ops Lead': 'Campaign health monitoring, stage gates, escalation management',
  'Community Manager': 'Influencer sourcing, list building, invitations, reminders, response tracking',
  'Community Specialist': 'Influencer outreach support, invitation waves, response logging',
  'Coverage Specialist': 'Posting coverage collection, proof tracking, missing coverage recovery',
  'Quality Lead': 'QA against brief, links, tags, mentions, timing, content compliance',
  'Coordination Lead': 'Tracker setup, system entry, folder creation, scheduling, logistics',
  'Coordinator': 'System entry, confirmations, folder management',
  'Systems / Tech': 'System accuracy, tracker integrity, automation, Influencers 365',
  'Onboarding': 'Campaign setup validation and kickoff structure',
};

export default function Team() {
  const { teamMembers, campaigns, escalations, addEscalation, updateEscalation, currentUser } = useApp();
  const [showNewEscalation, setShowNewEscalation] = useState(false);
  const [form, setForm] = useState({
    campaignId: '',
    summary: '',
    impact: '',
    currentStatus: '',
    actionTaken: '',
    decisionNeeded: '',
    ownerNeeded: '',
    deadline: '',
    severity: 'high' as Escalation['severity'],
  });

  const getCampaignsByRole = (memberName: string) => {
    return campaigns.filter(c =>
      c.owners.accountManager === memberName || c.owners.opsLead === memberName ||
      c.owners.community === memberName || c.owners.coordination === memberName ||
      c.owners.coverage === memberName || c.owners.quality === memberName
    );
  };

  const handleSubmitEscalation = () => {
    if (!form.summary) return;
    const campaign = campaigns.find(c => c.id === form.campaignId);
    addEscalation({
      id: `esc-${Date.now()}`,
      campaignId: form.campaignId || undefined,
      campaignName: campaign?.campaignName,
      summary: form.summary,
      impact: form.impact,
      currentStatus: form.currentStatus,
      actionTaken: form.actionTaken,
      decisionNeeded: form.decisionNeeded,
      ownerNeeded: form.ownerNeeded,
      deadline: form.deadline,
      severity: form.severity,
      status: 'open',
      createdBy: currentUser.name,
      createdAt: new Date().toISOString(),
    });
    setShowNewEscalation(false);
    setForm({ campaignId: '', summary: '', impact: '', currentStatus: '', actionTaken: '', decisionNeeded: '', ownerNeeded: '', deadline: '', severity: 'high' });
  };

  const openEscalations = escalations.filter(e => e.status !== 'resolved');

  return (
    <div className="p-6 max-w-[1400px] space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">User Management & Escalations</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{teamMembers.length} team members · {openEscalations.length} open escalations</p>
        </div>
        <button onClick={() => setShowNewEscalation(true)} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">
          <OctagonAlert className="w-4 h-4" />
          Raise Escalation
        </button>
      </div>

      {/* Open Escalations */}
      {openEscalations.length > 0 && (
        <div className="bg-white border border-orange-200 rounded">
          <div className="px-4 py-3 border-b border-orange-200 bg-orange-50">
            <h2 className="font-medium text-sm flex items-center gap-2 text-orange-800">
              <OctagonAlert className="w-4 h-4" />
              Open Escalations ({openEscalations.length})
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {openEscalations.map(esc => (
              <div key={esc.id} className="p-4">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-1.5 py-0.5 rounded border ${
                        esc.severity === 'critical' ? 'bg-red-100 text-red-700 border-red-200'
                        : esc.severity === 'high' ? 'bg-orange-100 text-orange-700 border-orange-200'
                        : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                      }`}>{esc.severity.toUpperCase()}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${esc.status === 'open' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                        {esc.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-medium mt-1">{esc.summary}</h3>
                    {esc.campaignName && <div className="text-xs text-zinc-500 mt-0.5">{esc.campaignName}</div>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => updateEscalation(esc.id, { status: 'in_progress' })}
                      className="text-xs px-2 py-1 border border-zinc-200 rounded hover:bg-zinc-50">In Progress</button>
                    <button onClick={() => updateEscalation(esc.id, { status: 'resolved', resolvedAt: new Date().toISOString() })}
                      className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700">Resolve</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div><span className="text-zinc-500">Impact:</span> <span className="text-zinc-700">{esc.impact}</span></div>
                  <div><span className="text-zinc-500">Decision:</span> <span className="text-zinc-700">{esc.decisionNeeded}</span></div>
                  <div><span className="text-zinc-500">Owner needed:</span> <span className="font-medium text-zinc-800">{esc.ownerNeeded}</span></div>
                  <div><span className="text-zinc-500">Deadline:</span> <span className={`font-medium ${new Date(esc.deadline) < new Date() ? 'text-red-600' : 'text-zinc-800'}`}>{format(new Date(esc.deadline), 'MMM d, yyyy')}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team members grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((member) => {
          const assignedCampaigns = getCampaignsByRole(member.name);
          const activeCampaigns = assignedCampaigns.filter((c) => !c.closureOutcome);
          const initials = member.name.split(' ').map(n => n[0]).join('');

          return (
            <div key={member.id} className="bg-white border border-zinc-200 rounded p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold shrink-0">
                  {initials}
                </div>
                <div className="flex gap-1">
                  {member.permissions.includes('admin') && (
                    <div className="bg-violet-100 text-violet-700 p-1 rounded">
                      <Shield className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>

              <h3 className="font-semibold mb-0.5">{member.name}</h3>
              <p className="text-zinc-500 text-sm mb-3">{member.role}</p>

              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-4">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{member.email}</span>
              </div>

              <div className="border-t border-zinc-100 pt-3 flex items-center justify-between">
                <div>
                  <div className="text-xs text-zinc-500">Active Campaigns</div>
                  <div className="text-xl font-semibold">{activeCampaigns.length}</div>
                </div>
                <div className="flex flex-wrap gap-1 max-w-[120px] justify-end">
                  {member.permissions.map((p) => (
                    <span key={p} className="text-xs bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded">{p}</span>
                  ))}
                </div>
              </div>

              {ROLE_DESCRIPTIONS[member.role] && (
                <div className="mt-3 pt-3 border-t border-zinc-100 text-xs text-zinc-500 leading-relaxed">
                  {ROLE_DESCRIPTIONS[member.role]}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Escalation Form */}
      {showNewEscalation && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200">
              <h2 className="font-semibold">Raise Escalation</h2>
              <button onClick={() => setShowNewEscalation(false)} className="p-1 hover:bg-zinc-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-600">
              <strong>Escalation Format:</strong> Issue Summary → Impact → Current Status → Action Taken → Decision Needed → Owner Needed → Deadline
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Campaign (optional)</label>
                  <select value={form.campaignId} onChange={e => setForm(p => ({ ...p, campaignId: e.target.value }))}
                    className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Not campaign-specific</option>
                    {campaigns.map(c => <option key={c.id} value={c.id}>{c.campaignName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Severity *</label>
                  <select value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              {[
                ['summary', '1. Issue Summary *', 'Brief description of the issue'],
                ['impact', '2. Impact', 'What will happen if not resolved'],
                ['currentStatus', '3. Current Status', 'What is happening right now'],
                ['actionTaken', '4. Action Already Taken', 'What has been done so far'],
                ['decisionNeeded', '5. Decision Needed', 'What decision or input is required'],
                ['ownerNeeded', '6. Owner Needed', 'Who needs to take ownership'],
              ].map(([key, label, placeholder]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">{label}</label>
                  <textarea
                    value={(form as any)[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    rows={2}
                    className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">7. Deadline / ETA</label>
                <input type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-zinc-200">
              <button onClick={() => setShowNewEscalation(false)} className="flex-1 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-50">Cancel</button>
              <button onClick={handleSubmitEscalation} disabled={!form.summary} className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:bg-zinc-300 text-white rounded text-sm">
                Raise Escalation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}