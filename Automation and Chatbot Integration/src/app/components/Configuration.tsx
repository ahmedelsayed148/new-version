import { useState } from 'react';
import { SlidersHorizontal, Clock, Target, Flag, Globe, Server } from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/mockData';
import { mockVercelMetadata } from '../data/mockData';
import { format } from 'date-fns';

const SLA_CONFIG = [
  { label: 'Campaign setup', value: '4 hours', category: 'Setup' },
  { label: 'Influencer invitation', value: '24 hours', category: 'Outreach' },
  { label: 'Client response', value: '2 hours', category: 'Client' },
  { label: 'Coverage QA review', value: 'Same day', category: 'QA' },
  { label: 'Missing coverage follow-up', value: '24 hours', category: 'Coverage' },
  { label: 'Final report delivery', value: '24–48 hours', category: 'Reporting' },
  { label: 'Booking order validation', value: '30 minutes', category: 'Setup' },
  { label: 'Folder creation', value: '1 hour', category: 'Setup' },
  { label: 'Sheet/database setup', value: '2 hours', category: 'Setup' },
  { label: 'System entry', value: '1 hour', category: 'Setup' },
  { label: 'Reply logging', value: '5 minutes', category: 'Logging' },
  { label: 'Status update', value: '5 minutes', category: 'Logging' },
  { label: 'Live visit issue escalation', value: 'Immediate', category: 'Escalation' },
];

const FEATURE_FLAGS = [
  { id: 'live-ops', label: 'Live Ops', desc: 'Real-time campaign health monitoring', enabled: true, roles: ['All'] },
  { id: 'command-palette', label: 'Command Palette', desc: 'Cmd+K global navigation', enabled: true, roles: ['All'] },
  { id: 'templates', label: 'Message Templates', desc: 'Bilingual message template library', enabled: true, roles: ['All'] },
  { id: 'mistake-logger', label: 'Mistake Logger', desc: 'RC/AP operational error logging', enabled: true, roles: ['Admin', 'Ops Lead'] },
  { id: 'update-organizer', label: 'Update Organizer', desc: 'Handover and shift update tools', enabled: true, roles: ['All'] },
  { id: 'reports', label: 'Reports Generator', desc: 'Auto-generate campaign reports', enabled: true, roles: ['Admin', 'AM', 'Ops Lead'] },
  { id: 'archive', label: 'Archive', desc: 'View archived campaigns', enabled: true, roles: ['Admin', 'Ops Lead'] },
  { id: 'configuration', label: 'Configuration Panel', desc: 'Admin config access', enabled: true, roles: ['Admin'] },
  { id: 'member-views', label: 'Member Views', desc: 'View individual member workloads', enabled: true, roles: ['Admin', 'Ops Lead'] },
  { id: 'analytics', label: 'Analytics', desc: 'Performance analytics and charts', enabled: true, roles: ['Admin', 'AM', 'Ops Lead'] },
];

const TABS = ['System', 'SLA Timelines', 'Workflow Stages', 'Feature Flags', 'Vercel Metadata'];

export default function Configuration() {
  const [activeTab, setActiveTab] = useState('System');
  const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>(
    Object.fromEntries(FEATURE_FLAGS.map(f => [f.id, f.enabled]))
  );
  const [workspace, setWorkspace] = useState({
    timezone: 'Asia/Riyadh',
    language: 'English',
    currency: 'SAR',
    analyticsAtRiskThreshold: 70,
    analyticsRunRateThreshold: 80,
    archiveRetentionDays: 365,
  });

  const vercel = mockVercelMetadata;

  return (
    <div className="p-6 max-w-[1200px] space-y-5">
      <div>
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          <SlidersHorizontal className="w-6 h-6 text-zinc-600" />
          Configuration
        </h1>
        <p className="text-zinc-500 text-sm mt-0.5">Admin configuration panel · Changes apply system-wide</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-zinc-200">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm border-b-2 transition-colors -mb-px ${
              activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* System */}
      {activeTab === 'System' && (
        <div className="space-y-4">
          <div className="bg-white border border-zinc-200 rounded p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-zinc-500" />Workspace Settings</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Timezone</label>
                <select value={workspace.timezone} onChange={e => setWorkspace(p => ({ ...p, timezone: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>Asia/Riyadh</option>
                  <option>Asia/Dubai</option>
                  <option>Africa/Cairo</option>
                  <option>Europe/London</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Language</label>
                <select value={workspace.language} onChange={e => setWorkspace(p => ({ ...p, language: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>English</option>
                  <option>Arabic</option>
                  <option>Bilingual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Currency</label>
                <select value={workspace.currency} onChange={e => setWorkspace(p => ({ ...p, currency: e.target.value }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
                  <option>SAR</option>
                  <option>AED</option>
                  <option>USD</option>
                  <option>EGP</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2"><Target className="w-4 h-4 text-zinc-500" />Analytics Thresholds</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">At-Risk Coverage Threshold (%)</label>
                <input type="number" value={workspace.analyticsAtRiskThreshold}
                  onChange={e => setWorkspace(p => ({ ...p, analyticsAtRiskThreshold: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <div className="text-xs text-zinc-400 mt-1">Campaign flagged at-risk below this %</div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Run Rate Alert Threshold (%)</label>
                <input type="number" value={workspace.analyticsRunRateThreshold}
                  onChange={e => setWorkspace(p => ({ ...p, analyticsRunRateThreshold: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <div className="text-xs text-zinc-400 mt-1">Alert when actual pace falls below % of required</div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Archive Retention (days)</label>
                <input type="number" value={workspace.archiveRetentionDays}
                  onChange={e => setWorkspace(p => ({ ...p, archiveRetentionDays: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
                <div className="text-xs text-zinc-400 mt-1">Auto-archive completed campaigns after N days</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded p-5">
            <h2 className="font-medium mb-3">Required Campaign Fields</h2>
            <p className="text-xs text-zinc-500 mb-3">If any critical field is missing, campaign is auto-placed in Stage 3: Blocked – Missing Inputs</p>
            <div className="grid grid-cols-3 gap-2">
              {['Client / Company', 'Brand', 'Campaign Name', 'Country', 'City / Area', 'Campaign Objective', 'Platform(s)', 'Campaign Type', 'Budget Type', 'Target Influencer Count', 'Target Posting Coverage Count', 'Start Date', 'End Date', 'Content Brief', 'Approval Flow', 'Internal Owners'].map(field => (
                <div key={field} className="flex items-center gap-2 text-xs text-zinc-700">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                  {field}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SLA Timelines */}
      {activeTab === 'SLA Timelines' && (
        <div className="bg-white border border-zinc-200 rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-500" />
            <h2 className="font-medium text-sm">SLA Configuration</h2>
          </div>
          <table className="w-full">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Action</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Category</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {SLA_CONFIG.map(sla => (
                <tr key={sla.label}>
                  <td className="px-4 py-3 text-sm">{sla.label}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded">{sla.category}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-zinc-800">{sla.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Workflow Stages */}
      {activeTab === 'Workflow Stages' && (
        <div className="bg-white border border-zinc-200 rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm">18 Campaign Workflow Stages</h2>
            <p className="text-xs text-zinc-500 mt-0.5">A campaign cannot move to the next stage unless required output is complete or blockers are documented</p>
          </div>
          <div className="divide-y divide-zinc-100">
            {WORKFLOW_STAGES.map((stage, idx) => (
              <div key={stage} className={`px-4 py-3 flex items-center gap-4 ${stage === 'Blocked – Missing Inputs' ? 'bg-red-50' : ''}`}>
                <div className={`w-7 h-7 rounded flex items-center justify-center text-xs font-semibold shrink-0 ${
                  stage === 'Blocked – Missing Inputs' ? 'bg-red-500 text-white'
                  : stage === 'Campaign Closure' ? 'bg-green-500 text-white'
                  : idx >= 13 ? 'bg-blue-500 text-white'
                  : idx >= 7 ? 'bg-yellow-500 text-white'
                  : 'bg-zinc-200 text-zinc-700'
                }`}>
                  {idx + 1}
                </div>
                <div className="font-medium text-sm">{stage}</div>
                {stage === 'Blocked – Missing Inputs' && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded ml-auto">Auto-triggered on missing fields</span>
                )}
                {stage === 'Campaign Closure' && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded ml-auto">Requires all closure conditions</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature Flags */}
      {activeTab === 'Feature Flags' && (
        <div className="bg-white border border-zinc-200 rounded overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2">
            <Flag className="w-4 h-4 text-zinc-500" />
            <h2 className="font-medium text-sm">Feature Flags</h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {FEATURE_FLAGS.map(flag => (
              <div key={flag.id} className="px-4 py-4 flex items-center gap-4">
                <div className="flex-1">
                  <div className="font-medium text-sm">{flag.label}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{flag.desc}</div>
                  <div className="flex gap-1 mt-1">
                    {flag.roles.map(r => (
                      <span key={r} className="text-xs bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded">{r}</span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setFeatureFlags(p => ({ ...p, [flag.id]: !p[flag.id] }))}
                  className={`relative w-10 h-6 rounded-full transition-colors ${featureFlags[flag.id] ? 'bg-blue-600' : 'bg-zinc-200'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${featureFlags[flag.id] ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vercel Metadata */}
      {activeTab === 'Vercel Metadata' && (
        <div className="space-y-4">
          <div className="bg-white border border-zinc-200 rounded p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2">
              <Server className="w-4 h-4 text-zinc-500" />
              Vercel Project — {vercel.projectName}
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Project Name', vercel.projectName],
                ['Project ID', vercel.projectId],
                ['Team / Org ID', vercel.teamId],
                ['Framework', vercel.framework],
                ['Node Version', vercel.nodeVersion],
                ['Production Domain', vercel.productionDomain],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-xs text-zinc-500 mb-0.5">{k}</div>
                  <div className="font-mono text-xs bg-zinc-50 border border-zinc-200 rounded px-2 py-1">{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-zinc-200 rounded p-5">
            <h2 className="font-medium mb-4">Latest Deployment</h2>
            <div className="flex items-center gap-2 mb-4">
              <span className={`text-xs px-2 py-1 rounded font-medium ${vercel.deploymentState === 'READY' ? 'bg-green-100 text-green-700' : vercel.deploymentState === 'BUILDING' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                {vercel.deploymentState}
              </span>
              {vercel.rollbackCandidate && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">Rollback Candidate</span>}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Deployment ID', vercel.latestDeploymentId],
                ['Deployment URL', vercel.latestDeploymentUrl],
                ['Target', vercel.deploymentTarget],
                ['Last Deployed', format(new Date(vercel.lastDeploymentTime), 'MMM d, yyyy HH:mm')],
                ['Git Branch', vercel.gitBranch],
                ['Commit SHA', vercel.gitCommitSha.substring(0, 12) + '…'],
                ['Commit Message', vercel.commitMessage],
                ['Creator', vercel.creator],
                ['Deployment Actor', vercel.deploymentActor],
                ['Inspector URL', 'View in Vercel →'],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-xs text-zinc-500 mb-0.5">{k}</div>
                  <div className="font-mono text-xs bg-zinc-50 border border-zinc-200 rounded px-2 py-1 truncate">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
