import { useApp } from '../context/AppContext';
import {
  AlertCircle, TrendingUp, Users, CheckCircle, Clock, XCircle,
  Plus, Search, Shield, FileText, Send, Zap, BarChart3, FolderOpen, OctagonAlert
} from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const {
    campaigns, tasks, escalations,
    setCurrentView, setSelectedCampaign, setNewCampaignOpen, setCommandPaletteOpen
  } = useApp();

  const today = format(new Date(), 'yyyy-MM-dd');

  const blockedCampaigns = campaigns.filter((c) => c.stage === 'Blocked – Missing Inputs');
  const activeCampaigns = campaigns.filter((c) => !c.closureOutcome);
  const criticalTasks = tasks.filter((t) => t.priority === 'critical' && t.status !== 'completed');
  const todayTasks = tasks.filter((t) => t.deadline === today && t.status !== 'completed');
  const openEscalations = escalations.filter((e) => e.status !== 'resolved');
  const slaBreaches = campaigns.filter((c) => c.slaBreaches.length > 0);
  const qaReview = campaigns.filter((c) => c.stage === 'QA Review');

  const totalCoverageTarget = campaigns.reduce((sum, c) => sum + c.targetPostingCoverageCount, 0);
  const totalCoverageReceived = campaigns.reduce((sum, c) => sum + c.metrics.coverageReceived, 0);
  const coverageAchievement = totalCoverageTarget > 0
    ? Math.round((totalCoverageReceived / totalCoverageTarget) * 100)
    : 0;
  const totalMissingCoverage = campaigns.reduce((sum, c) => sum + c.metrics.missingCoverage, 0);

  const atRiskCampaigns = campaigns.filter((c) => {
    if (c.closureOutcome) return false;
    const daysUntilEnd = Math.ceil(
      (new Date(c.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    const achievementPercent =
      c.targetPostingCoverageCount > 0
        ? (c.metrics.coverageReceived / c.targetPostingCoverageCount) * 100
        : 0;
    return daysUntilEnd <= 7 && achievementPercent < 70 && !c.closureOutcome;
  });

  const quickActions = [
    { label: 'New Campaign', icon: Plus, color: 'bg-blue-600 hover:bg-blue-700 text-white', action: () => setNewCampaignOpen(true) },
    { label: 'Live Ops', icon: Zap, color: 'bg-orange-500 hover:bg-orange-600 text-white', action: () => setCurrentView('live-ops') },
    { label: 'Escalations', icon: OctagonAlert, color: 'bg-red-600 hover:bg-red-700 text-white', action: () => setCurrentView('team') },
    { label: 'Templates', icon: Send, color: 'bg-green-600 hover:bg-green-700 text-white', action: () => setCurrentView('update-organizer') },
    { label: 'Reports', icon: FileText, color: 'bg-zinc-700 hover:bg-zinc-800 text-white', action: () => setCurrentView('reports') },
    { label: 'Analytics', icon: BarChart3, color: 'bg-zinc-700 hover:bg-zinc-800 text-white', action: () => setCurrentView('analytics') },
    { label: 'Command', icon: Search, color: 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300', action: () => setCommandPaletteOpen(true) },
    { label: 'Archive', icon: FolderOpen, color: 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border border-zinc-300', action: () => setCurrentView('archive') },
  ];

  return (
    <div className="p-6 max-w-[1600px] space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Campaign Health Overview</h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            {format(new Date(), 'EEEE, MMMM d, yyyy')} · TryGC OPS Command Center
          </p>
        </div>
        <button
          onClick={() => setNewCampaignOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={action.action}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors ${action.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {action.label}
            </button>
          );
        })}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded border border-zinc-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Active Campaigns</span>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-semibold">{activeCampaigns.length}</div>
          <div className="text-xs text-zinc-400 mt-1">{campaigns.filter(c => c.closureOutcome).length} closed</div>
        </div>

        <div className={`bg-white p-4 rounded border ${blockedCampaigns.length > 0 ? 'border-red-200 bg-red-50' : 'border-zinc-200'}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Blocked</span>
            <AlertCircle className={`w-4 h-4 ${blockedCampaigns.length > 0 ? 'text-red-600' : 'text-zinc-400'}`} />
          </div>
          <div className={`text-2xl font-semibold ${blockedCampaigns.length > 0 ? 'text-red-600' : ''}`}>{blockedCampaigns.length}</div>
          <div className="text-xs text-zinc-400 mt-1">Missing inputs</div>
        </div>

        <div className="bg-white p-4 rounded border border-zinc-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Coverage Achievement</span>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-semibold">{coverageAchievement}%</div>
          <div className="text-xs text-zinc-400 mt-1">{totalCoverageReceived} / {totalCoverageTarget} posts</div>
        </div>

        <div className={`bg-white p-4 rounded border ${openEscalations.length > 0 ? 'border-orange-200 bg-orange-50' : 'border-zinc-200'}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-zinc-500">Open Escalations</span>
            <Shield className={`w-4 h-4 ${openEscalations.length > 0 ? 'text-orange-600' : 'text-zinc-400'}`} />
          </div>
          <div className={`text-2xl font-semibold ${openEscalations.length > 0 ? 'text-orange-600' : ''}`}>{openEscalations.length}</div>
          <div className="text-xs text-zinc-400 mt-1">{criticalTasks.length} critical tasks</div>
        </div>
      </div>

      {/* Main 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Blocked Campaigns */}
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              Blocked Campaigns
              {blockedCampaigns.length > 0 && (
                <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{blockedCampaigns.length}</span>
              )}
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {blockedCampaigns.length === 0 ? (
              <div className="p-4 text-center text-sm text-zinc-400">No blocked campaigns</div>
            ) : (
              blockedCampaigns.map((campaign) => (
                <button
                  key={campaign.id}
                  onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                  className="w-full p-4 hover:bg-zinc-50 text-left transition-colors"
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="font-medium text-sm">{campaign.campaignName}</div>
                    <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded shrink-0 ml-2">BLOCKED</span>
                  </div>
                  <div className="text-xs text-zinc-500 mb-1">{campaign.brand} · {campaign.client}</div>
                  <div className="text-xs text-zinc-600">{campaign.nextAction}</div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
                    <span>{campaign.owners.accountManager}</span>
                    <span>Due {format(new Date(campaign.deadline), 'MMM d')}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* SLA Breaches */}
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-600" />
              SLA Breaches / At Risk
              {slaBreaches.length > 0 && (
                <span className="bg-orange-100 text-orange-700 text-xs px-1.5 py-0.5 rounded-full">{slaBreaches.length}</span>
              )}
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {slaBreaches.length === 0 && atRiskCampaigns.length === 0 ? (
              <div className="p-4 text-center text-sm text-zinc-400">All campaigns within SLA</div>
            ) : (
              <>
                {slaBreaches.map((campaign) => (
                  <button
                    key={campaign.id}
                    onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                    className="w-full p-4 hover:bg-zinc-50 text-left transition-colors"
                  >
                    <div className="flex items-start justify-between mb-1">
                      <div className="font-medium text-sm">{campaign.campaignName}</div>
                      <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded shrink-0 ml-2">SLA</span>
                    </div>
                    {campaign.slaBreaches.map((breach, i) => (
                      <div key={i} className="text-xs text-orange-700 mt-1">{breach}</div>
                    ))}
                    <div className="text-xs text-zinc-400 mt-1">{campaign.brand}</div>
                  </button>
                ))}
                {atRiskCampaigns.filter(c => !c.slaBreaches.length).map((campaign) => {
                  const pct = Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100);
                  return (
                    <button
                      key={campaign.id}
                      onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                      className="w-full p-4 hover:bg-zinc-50 text-left transition-colors"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <div className="font-medium text-sm">{campaign.campaignName}</div>
                        <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded shrink-0 ml-2">AT RISK</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                          <div className={`h-full ${pct < 50 ? 'bg-red-500' : 'bg-orange-500'}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-medium">{pct}%</span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">Ends {format(new Date(campaign.endDate), 'MMM d')}</div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Open Escalations */}
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <OctagonAlert className="w-4 h-4 text-red-600" />
              Open Escalations
              {openEscalations.length > 0 && (
                <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{openEscalations.length}</span>
              )}
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {openEscalations.length === 0 ? (
              <div className="p-4 text-center text-sm text-zinc-400">No open escalations</div>
            ) : (
              openEscalations.map((esc) => (
                <div key={esc.id} className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="font-medium text-sm leading-tight">{esc.summary}</div>
                    <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ml-2 ${
                      esc.severity === 'critical' ? 'bg-red-100 text-red-700'
                      : esc.severity === 'high' ? 'bg-orange-100 text-orange-700'
                      : 'bg-yellow-100 text-yellow-700'
                    }`}>{esc.severity.toUpperCase()}</span>
                  </div>
                  {esc.campaignName && <div className="text-xs text-zinc-500 mb-1">{esc.campaignName}</div>}
                  <div className="text-xs text-zinc-600 mb-2">{esc.decisionNeeded}</div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400">
                    <span>→ {esc.ownerNeeded}</span>
                    <span>Due {format(new Date(esc.deadline), 'MMM d')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom row: Coverage + Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Posting Coverage Status */}
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Posting Coverage Progress
            </h2>
          </div>
          <div className="p-4 space-y-3">
            {campaigns.filter(c => !c.closureOutcome || c.stage === 'Coverage in Progress').slice(0, 5).map((campaign) => {
              const pct = campaign.targetPostingCoverageCount > 0
                ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100)
                : 0;
              return (
                <div key={campaign.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs font-medium truncate flex-1">{campaign.campaignName}</div>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      {campaign.metrics.missingCoverage > 0 && (
                        <span className="text-xs text-red-600">{campaign.metrics.missingCoverage} missing</span>
                      )}
                      <span className="text-xs font-medium w-8 text-right">{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    {campaign.metrics.coverageReceived} / {campaign.targetPostingCoverageCount} posts · {campaign.stage}
                  </div>
                </div>
              );
            })}
            {totalMissingCoverage > 0 && (
              <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-xs text-red-600 font-medium">{totalMissingCoverage} total missing posts</span>
                <button
                  onClick={() => setCurrentView('live-ops')}
                  className="text-xs text-blue-600 hover:underline"
                >
                  View recovery plan →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Today's Critical Actions */}
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600" />
              Critical Actions
              {criticalTasks.length > 0 && (
                <span className="bg-red-100 text-red-700 text-xs px-1.5 py-0.5 rounded-full">{criticalTasks.length}</span>
              )}
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {criticalTasks.length === 0 ? (
              <div className="p-4 text-center text-sm text-zinc-400">No critical tasks</div>
            ) : (
              criticalTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="font-medium text-sm leading-tight">{task.title}</div>
                    <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ml-2 ${
                      task.status === 'blocked' ? 'bg-red-100 text-red-700'
                      : task.status === 'in_progress' ? 'bg-blue-100 text-blue-700'
                      : 'bg-zinc-100 text-zinc-600'
                    }`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">{task.description}</div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
                    <span>{task.owner}</span>
                    <span className={new Date(task.deadline) < new Date() ? 'text-red-600' : ''}>
                      Due {format(new Date(task.deadline), 'MMM d')}
                    </span>
                  </div>
                </div>
              ))
            )}
            {criticalTasks.length > 5 && (
              <button
                onClick={() => setCurrentView('tasks')}
                className="w-full p-3 text-center text-xs text-blue-600 hover:bg-zinc-50"
              >
                View all {criticalTasks.length} critical tasks →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* QA Pending */}
      {qaReview.length > 0 && (
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-violet-600" />
              QA Pending ({qaReview.length})
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {qaReview.map((campaign) => (
              <button
                key={campaign.id}
                onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                className="w-full p-4 hover:bg-zinc-50 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-medium text-sm">{campaign.campaignName}</div>
                  <div className="text-xs text-zinc-500">{campaign.brand} · Owner: {campaign.owners.quality}</div>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <span className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded">QA REVIEW</span>
                  <div className="text-xs text-zinc-400 mt-1">Due {format(new Date(campaign.deadline), 'MMM d')}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}