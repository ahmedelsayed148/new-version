import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, AlertCircle, Clock, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { CampaignStage } from '../types';
import { WORKFLOW_STAGES } from '../data/mockData';

export default function CampaignList() {
  const { campaigns, setSelectedCampaign, setNewCampaignOpen } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<CampaignStage | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredCampaigns = campaigns.filter((campaign) => {
    const matchesSearch =
      campaign.campaignName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      campaign.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === 'all' || campaign.stage === stageFilter;
    const matchesType = typeFilter === 'all' || campaign.campaignType === typeFilter;
    return matchesSearch && matchesStage && matchesType;
  });

  const getStageColor = (stage: CampaignStage) => {
    if (stage === 'Blocked – Missing Inputs') return 'bg-red-100 text-red-700 border border-red-200';
    if (stage === 'Campaign Closure') return 'bg-green-100 text-green-700 border border-green-200';
    if (stage === 'QA Review') return 'bg-violet-100 text-violet-700 border border-violet-200';
    if (stage === 'Coverage in Progress' || stage === 'Missing Coverage Recovery') return 'bg-blue-100 text-blue-700 border border-blue-200';
    if (stage === 'Invitations Running' || stage === 'Reminder 1' || stage === 'Reminder 2') return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
    return 'bg-zinc-100 text-zinc-700 border border-zinc-200';
  };

  const stageIdx = (stage: CampaignStage) => WORKFLOW_STAGES.indexOf(stage) + 1;

  return (
    <div className="p-6 max-w-[1600px]">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold">Campaign Management</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{filteredCampaigns.length} campaigns</p>
        </div>
        <button
          onClick={() => setNewCampaignOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded border border-zinc-200 mb-4 p-3">
        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-48 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search campaigns, brands, clients, city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as CampaignStage | 'all')}
            className="px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Stages</option>
            {WORKFLOW_STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            <option value="Visit">Visit</option>
            <option value="Delivery">Delivery</option>
            <option value="Mix">Mix</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded border border-zinc-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Campaign</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Stage</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Posting Coverage</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Funnel</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Timeline</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Owner</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-zinc-600">Next Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {filteredCampaigns.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-zinc-400">
                  No campaigns found
                </td>
              </tr>
            ) : (
              filteredCampaigns.map((campaign) => {
                const achievement = campaign.targetPostingCoverageCount > 0
                  ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100)
                  : 0;
                const confirmRate = campaign.metrics.invited > 0
                  ? Math.round((campaign.metrics.confirmed / campaign.metrics.invited) * 100)
                  : 0;
                const hasSLA = campaign.slaBreaches.length > 0;
                const isBlocked = campaign.stage === 'Blocked – Missing Inputs';

                return (
                  <tr
                    key={campaign.id}
                    onClick={() => setSelectedCampaign(campaign)}
                    className={`hover:bg-zinc-50 cursor-pointer transition-colors ${isBlocked ? 'bg-red-50/40' : hasSLA ? 'bg-orange-50/40' : ''}`}
                  >
                    <td className="px-4 py-4">
                      <div className="font-medium text-sm">{campaign.campaignName}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {campaign.brand} · {campaign.client}
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {campaign.city}, {campaign.country} · {campaign.campaignType}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-xs text-zinc-400">S{stageIdx(campaign.stage)}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${getStageColor(campaign.stage)}`}>
                          {campaign.stage.length > 20 ? campaign.stage.substring(0, 20) + '…' : campaign.stage}
                        </span>
                      </div>
                      {campaign.blockers.length > 0 && (
                        <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                          <AlertCircle className="w-3 h-3" />
                          {campaign.blockers.length} blocker
                        </div>
                      )}
                      {hasSLA && (
                        <div className="flex items-center gap-1 text-orange-600 text-xs mt-0.5">
                          <Clock className="w-3 h-3" />
                          SLA breach
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium mb-1">{achievement}%</div>
                      <div className="w-20 h-1.5 bg-zinc-100 rounded-full overflow-hidden mb-1">
                        <div
                          className={`h-full ${achievement >= 80 ? 'bg-green-500' : achievement >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                          style={{ width: `${Math.min(achievement, 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-zinc-500">{campaign.metrics.coverageReceived}/{campaign.targetPostingCoverageCount}</div>
                      {campaign.metrics.missingCoverage > 0 && (
                        <div className="text-xs text-red-600">{campaign.metrics.missingCoverage} missing</div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs text-zinc-600 space-y-0.5">
                        <div><span className="text-zinc-400">Inv</span> {campaign.metrics.invited}</div>
                        <div><span className="text-zinc-400">Conf</span> {campaign.metrics.confirmed} <span className="text-zinc-400">({confirmRate}%)</span></div>
                        <div><span className="text-zinc-400">Vis</span> {campaign.metrics.actualVisits}</div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs text-zinc-700">
                        {format(new Date(campaign.startDate), 'MMM d')} – {format(new Date(campaign.endDate), 'MMM d, yy')}
                      </div>
                      <div className={`text-xs mt-0.5 ${new Date(campaign.deadline) < new Date() ? 'text-red-600 font-medium' : 'text-zinc-400'}`}>
                        Due {format(new Date(campaign.deadline), 'MMM d')}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs font-medium">{campaign.owners.opsLead}</div>
                      <div className="text-xs text-zinc-400">AM: {campaign.owners.accountManager}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs text-zinc-700 max-w-[200px] leading-relaxed">{campaign.nextAction}</div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
