import { useApp } from '../context/AppContext';
import { format, differenceInDays } from 'date-fns';
import { AlertCircle, TrendingUp, CheckCircle, Clock, FolderOpen } from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/mockData';

export default function CampaignOverview() {
  const { campaigns, setSelectedCampaign, setCurrentView } = useApp();

  const stageGroups = WORKFLOW_STAGES.map(stage => ({
    stage,
    campaigns: campaigns.filter(c => c.stage === stage),
  })).filter(g => g.campaigns.length > 0);

  const totalTarget = campaigns.reduce((s, c) => s + c.targetPostingCoverageCount, 0);
  const totalReceived = campaigns.reduce((s, c) => s + c.metrics.coverageReceived, 0);
  const avgAchievement = totalTarget > 0 ? Math.round((totalReceived / totalTarget) * 100) : 0;
  const active = campaigns.filter(c => !c.closureOutcome).length;
  const blocked = campaigns.filter(c => c.stage === 'Blocked – Missing Inputs').length;
  const closed = campaigns.filter(c => c.closureOutcome).length;

  const getStageColor = (stage: string) => {
    const idx = WORKFLOW_STAGES.indexOf(stage as any);
    if (stage === 'Blocked – Missing Inputs') return 'bg-red-500';
    if (stage === 'Campaign Closure') return 'bg-green-500';
    if (idx >= 13 && idx <= 15) return 'bg-blue-500';
    if (idx >= 7 && idx <= 12) return 'bg-yellow-500';
    return 'bg-zinc-400';
  };

  const getStageTextColor = (stage: string) => {
    const idx = WORKFLOW_STAGES.indexOf(stage as any);
    if (stage === 'Blocked – Missing Inputs') return 'text-red-700 bg-red-50 border-red-200';
    if (stage === 'Campaign Closure') return 'text-green-700 bg-green-50 border-green-200';
    if (idx >= 13 && idx <= 15) return 'text-blue-700 bg-blue-50 border-blue-200';
    if (idx >= 7 && idx <= 12) return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-zinc-700 bg-zinc-50 border-zinc-200';
  };

  return (
    <div className="p-6 max-w-[1600px] space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Campaign Overview</h1>
        <p className="text-zinc-500 text-sm mt-0.5">{campaigns.length} campaigns · {active} active · {blocked} blocked · {closed} closed</p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-zinc-500">Active</span>
          </div>
          <div className="text-2xl font-semibold">{active}</div>
        </div>
        <div className={`border rounded p-4 ${blocked > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-zinc-200'}`}>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className={`w-4 h-4 ${blocked > 0 ? 'text-red-600' : 'text-zinc-400'}`} />
            <span className="text-xs text-zinc-500">Blocked</span>
          </div>
          <div className={`text-2xl font-semibold ${blocked > 0 ? 'text-red-600' : ''}`}>{blocked}</div>
        </div>
        <div className="bg-white border border-zinc-200 rounded p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs text-zinc-500">Coverage Achievement</span>
          </div>
          <div className="text-2xl font-semibold">{avgAchievement}%</div>
          <div className="text-xs text-zinc-400">{totalReceived}/{totalTarget} posts</div>
        </div>
        <div className="bg-white border border-zinc-200 rounded p-4">
          <div className="flex items-center gap-2 mb-2">
            <FolderOpen className="w-4 h-4 text-zinc-500" />
            <span className="text-xs text-zinc-500">Closed</span>
          </div>
          <div className="text-2xl font-semibold">{closed}</div>
        </div>
      </div>

      {/* Stage pipeline visual */}
      <div className="bg-white border border-zinc-200 rounded p-4">
        <h2 className="font-medium text-sm mb-4">18-Stage Pipeline</h2>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const count = campaigns.filter(c => c.stage === stage).length;
            return (
              <div key={stage} className="flex flex-col items-center shrink-0">
                <div className={`w-16 h-1.5 ${count > 0 ? getStageColor(stage) : 'bg-zinc-200'} rounded-full`} />
                <div className="mt-2 text-center">
                  <div className={`text-xs font-medium ${count > 0 ? 'text-zinc-800' : 'text-zinc-300'}`}>{count}</div>
                  <div className="text-[9px] text-zinc-400 w-14 text-center leading-tight mt-0.5 truncate" title={stage}>
                    {idx + 1}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-xs text-zinc-400 text-center">Stages 1–18. Hover stage number to see name.</div>
      </div>

      {/* By Stage */}
      <div className="space-y-4">
        {stageGroups.map(({ stage, campaigns: stageCamps }) => {
          const stageIdx = WORKFLOW_STAGES.indexOf(stage as any) + 1;
          return (
            <div key={stage} className="bg-white border border-zinc-200 rounded overflow-hidden">
              <div className={`px-4 py-3 border-b flex items-center justify-between ${getStageTextColor(stage)}`}>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium">Stage {stageIdx}</span>
                  <span className="font-medium text-sm">{stage}</span>
                </div>
                <span className="text-xs">{stageCamps.length} campaign{stageCamps.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="divide-y divide-zinc-100">
                {stageCamps.map(campaign => {
                  const pct = campaign.targetPostingCoverageCount > 0
                    ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100)
                    : 0;
                  const daysLeft = differenceInDays(new Date(campaign.endDate), new Date());

                  return (
                    <button
                      key={campaign.id}
                      onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                      className="w-full p-4 hover:bg-zinc-50 transition-colors text-left"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{campaign.campaignName}</span>
                            {campaign.blockers.length > 0 && (
                              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            )}
                            {campaign.slaBreaches.length > 0 && (
                              <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                            )}
                          </div>
                          <div className="text-xs text-zinc-500">{campaign.brand} · {campaign.client} · {campaign.city}</div>
                        </div>

                        <div className="flex items-center gap-6 shrink-0 text-xs text-zinc-500">
                          <div className="text-center">
                            <div className="font-medium text-zinc-800">{pct}%</div>
                            <div>{campaign.metrics.coverageReceived}/{campaign.targetPostingCoverageCount}</div>
                          </div>
                          <div className="text-center">
                            <div className={`font-medium ${daysLeft < 0 ? 'text-red-600' : 'text-zinc-800'}`}>{daysLeft < 0 ? 'Ended' : `${daysLeft}d`}</div>
                            <div>remaining</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium text-zinc-800">{campaign.owners.opsLead.split(' ')[0]}</div>
                            <div>Ops</div>
                          </div>
                          <div className="text-right max-w-[180px]">
                            <div className="font-medium text-zinc-800 leading-tight truncate">{campaign.nextAction}</div>
                            <div>Due {format(new Date(campaign.deadline), 'MMM d')}</div>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
