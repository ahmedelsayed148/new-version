import { useApp } from '../context/AppContext';
import { format, differenceInDays } from 'date-fns';
import { Zap, AlertCircle, Clock, TrendingUp, TrendingDown, CheckCircle, AlertOctagon, Activity } from 'lucide-react';
import { Campaign } from '../types';

function getRunRate(campaign: Campaign) {
  const totalDays = differenceInDays(new Date(campaign.endDate), new Date(campaign.startDate));
  const daysRemaining = Math.max(0, differenceInDays(new Date(campaign.endDate), new Date()));
  const remaining = campaign.targetPostingCoverageCount - campaign.metrics.coverageReceived;
  const requiredPace = daysRemaining > 0 ? (remaining / daysRemaining).toFixed(1) : 'N/A';
  const elapsed = totalDays - daysRemaining;
  const actualPace = elapsed > 0 ? (campaign.metrics.coverageReceived / elapsed).toFixed(1) : '0';
  const isBehind = daysRemaining > 0 && parseFloat(actualPace) < parseFloat(requiredPace as string);
  return { requiredPace, actualPace, daysRemaining, isBehind };
}

export default function LiveOps() {
  const { campaigns, tasks, escalations, setSelectedCampaign, setCurrentView } = useApp();

  const activeCampaigns = campaigns.filter((c) => !c.closureOutcome);
  const slaBreaches = campaigns.filter((c) => c.slaBreaches.length > 0);
  const openEscalations = escalations.filter((e) => e.status !== 'resolved');
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = tasks.filter((t) => t.deadline === todayStr && t.status !== 'completed');
  const criticalCount = tasks.filter((t) => t.priority === 'critical' && t.status !== 'completed').length;

  const getStageClass = (stage: string) => {
    if (stage === 'Blocked – Missing Inputs') return 'bg-red-100 text-red-700 border border-red-200';
    if (stage === 'Coverage in Progress' || stage === 'Missing Coverage Recovery') return 'bg-blue-100 text-blue-700 border border-blue-200';
    if (stage === 'QA Review') return 'bg-violet-100 text-violet-700 border border-violet-200';
    if (stage === 'Campaign Closure') return 'bg-green-100 text-green-700 border border-green-200';
    if (stage === 'Invitations Running' || stage.includes('Reminder')) return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
    return 'bg-zinc-100 text-zinc-700 border border-zinc-200';
  };

  return (
    <div className="p-6 max-w-[1600px] space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Zap className="w-6 h-6 text-orange-500" />
            Live Ops
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            Real-time campaign monitoring · {format(new Date(), 'HH:mm, MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded">
            <Activity className="w-3.5 h-3.5" />
            Live
          </span>
        </div>
      </div>

      {/* Status KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white border border-zinc-200 rounded p-4 text-center">
          <div className="text-2xl font-semibold">{activeCampaigns.length}</div>
          <div className="text-xs text-zinc-500 mt-0.5">Active</div>
        </div>
        <div className={`border rounded p-4 text-center ${slaBreaches.length > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-zinc-200'}`}>
          <div className={`text-2xl font-semibold ${slaBreaches.length > 0 ? 'text-orange-600' : ''}`}>{slaBreaches.length}</div>
          <div className="text-xs text-zinc-500 mt-0.5">SLA Breaches</div>
        </div>
        <div className={`border rounded p-4 text-center ${openEscalations.length > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-zinc-200'}`}>
          <div className={`text-2xl font-semibold ${openEscalations.length > 0 ? 'text-red-600' : ''}`}>{openEscalations.length}</div>
          <div className="text-xs text-zinc-500 mt-0.5">Escalations</div>
        </div>
        <div className={`border rounded p-4 text-center ${criticalCount > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-zinc-200'}`}>
          <div className={`text-2xl font-semibold ${criticalCount > 0 ? 'text-red-600' : ''}`}>{criticalCount}</div>
          <div className="text-xs text-zinc-500 mt-0.5">Critical Tasks</div>
        </div>
        <div className="bg-white border border-zinc-200 rounded p-4 text-center">
          <div className="text-2xl font-semibold">{todayTasks.length}</div>
          <div className="text-xs text-zinc-500 mt-0.5">Due Today</div>
        </div>
      </div>

      {/* SLA Breach Alerts */}
      {slaBreaches.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded p-4">
          <h2 className="font-medium text-sm text-orange-800 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            SLA Breach Alerts
          </h2>
          <div className="space-y-2">
            {slaBreaches.map((campaign) => (
              <div key={campaign.id} className="flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm font-medium">{campaign.campaignName}</span>
                  <span className="text-xs text-zinc-500 ml-2">({campaign.brand})</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {campaign.slaBreaches.map((breach, i) => (
                      <span key={i} className="text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded">{breach}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Campaign Health Matrix */}
      <div className="bg-white rounded border border-zinc-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-200">
          <h2 className="font-medium text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" />
            Campaign Health Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Campaign</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Stage</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Coverage</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Run Rate</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Funnel</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Next Action</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Owner</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {activeCampaigns.map((campaign) => {
                const pct = campaign.targetPostingCoverageCount > 0
                  ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100)
                  : 0;
                const { requiredPace, actualPace, daysRemaining, isBehind } = getRunRate(campaign);
                const hasSLA = campaign.slaBreaches.length > 0;

                return (
                  <tr
                    key={campaign.id}
                    onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                    className={`cursor-pointer hover:bg-zinc-50 transition-colors ${hasSLA ? 'bg-orange-50/40' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium leading-tight">{campaign.campaignName}</div>
                      <div className="text-xs text-zinc-500">{campaign.brand} · {campaign.city}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded ${getStageClass(campaign.stage)}`}>
                        {campaign.stage.length > 22 ? campaign.stage.substring(0, 22) + '…' : campaign.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{pct}%</span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {campaign.metrics.coverageReceived}/{campaign.targetPostingCoverageCount}
                        {campaign.metrics.missingCoverage > 0 && (
                          <span className="text-red-500 ml-1">({campaign.metrics.missingCoverage} missing)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {daysRemaining > 0 ? (
                        <div className="flex items-center gap-1">
                          {isBehind ? (
                            <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                          ) : (
                            <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                          )}
                          <div>
                            <div className="text-xs">{actualPace}/day actual</div>
                            <div className="text-xs text-zinc-400">{requiredPace}/day needed</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-400">Ended</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs space-y-0.5">
                        <div><span className="text-zinc-400">Inv:</span> {campaign.metrics.invited}</div>
                        <div><span className="text-zinc-400">Conf:</span> {campaign.metrics.confirmed}</div>
                        <div><span className="text-zinc-400">Visits:</span> {campaign.metrics.actualVisits}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-zinc-700 max-w-[180px] leading-tight">{campaign.nextAction}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs">{campaign.owners.opsLead}</div>
                      <div className="text-xs text-zinc-400">AM: {campaign.owners.accountManager}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className={`text-xs ${new Date(campaign.deadline) < new Date() ? 'text-red-600 font-medium' : 'text-zinc-700'}`}>
                        {format(new Date(campaign.deadline), 'MMM d')}
                      </div>
                      {daysRemaining >= 0 && (
                        <div className="text-xs text-zinc-400">{daysRemaining}d left</div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Open Escalations Detail */}
      {openEscalations.length > 0 && (
        <div className="bg-white rounded border border-zinc-200">
          <div className="px-4 py-3 border-b border-zinc-200">
            <h2 className="font-medium text-sm flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-600" />
              Active Escalations
            </h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {openEscalations.map((esc) => (
              <div key={esc.id} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        esc.severity === 'critical' ? 'bg-red-100 text-red-700'
                        : esc.severity === 'high' ? 'bg-orange-100 text-orange-700'
                        : 'bg-yellow-100 text-yellow-700'
                      }`}>{esc.severity.toUpperCase()}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        esc.status === 'open' ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-blue-50 text-blue-600 border border-blue-200'
                      }`}>{esc.status.replace('_', ' ')}</span>
                    </div>
                    <div className="font-medium text-sm">{esc.summary}</div>
                    {esc.campaignName && <div className="text-xs text-zinc-500 mt-0.5">{esc.campaignName}</div>}
                  </div>
                  <div className="md:col-span-2">
                    <div className="text-xs text-zinc-500 mb-0.5">Impact</div>
                    <div className="text-xs text-zinc-700">{esc.impact}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Decision Needed</div>
                    <div className="text-xs text-zinc-700">{esc.decisionNeeded}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Owner Needed</div>
                    <div className="text-xs font-medium text-zinc-800">{esc.ownerNeeded}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Deadline</div>
                    <div className={`text-xs font-medium ${new Date(esc.deadline) < new Date() ? 'text-red-600' : 'text-zinc-800'}`}>
                      {format(new Date(esc.deadline), 'MMM d, yyyy')}
                    </div>
                    <div className="text-xs text-zinc-400">by {esc.createdBy}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Today's Actions by Owner */}
      <div className="bg-white rounded border border-zinc-200">
        <div className="px-4 py-3 border-b border-zinc-200">
          <h2 className="font-medium text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-blue-600" />
            Today's Actions by Owner
          </h2>
        </div>
        <div className="divide-y divide-zinc-100">
          {todayTasks.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-400">No tasks due today</div>
          ) : (
            todayTasks.map((task) => (
              <div key={task.id} className="p-4 flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-medium shrink-0">
                  {task.owner.split(' ').map(n => n[0]).join('').substring(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-sm">{task.title}</div>
                    <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${
                      task.priority === 'critical' ? 'bg-red-100 text-red-700'
                      : task.priority === 'high' ? 'bg-orange-100 text-orange-700'
                      : 'bg-zinc-100 text-zinc-600'
                    }`}>{task.priority}</span>
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">{task.owner} · {task.description}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
