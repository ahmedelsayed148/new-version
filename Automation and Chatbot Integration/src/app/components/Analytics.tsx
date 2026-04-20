import { useApp } from '../context/AppContext';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Users, Target, CheckCircle } from 'lucide-react';

export default function Analytics() {
  const { campaigns } = useApp();

  const stageDistribution = campaigns.reduce((acc, campaign) => {
    const stage = campaign.stage;
    acc[stage] = (acc[stage] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stageData = Object.entries(stageDistribution).map(([stage, count]) => ({
    stage: stage.length > 20 ? stage.substring(0, 20) + '...' : stage,
    count,
  }));

  const coverageData = campaigns.map((c) => ({
    name: c.campaignName.length > 15 ? c.campaignName.substring(0, 15) + '...' : c.campaignName,
    target: c.targetPostingCoverageCount,
    received: c.metrics.coverageReceived,
    achievement: Math.round((c.metrics.coverageReceived / c.targetPostingCoverageCount) * 100),
  }));

  const totalBudget = campaigns.reduce((sum, c) => sum + c.budget, 0);
  const totalTarget = campaigns.reduce((sum, c) => sum + c.targetPostingCoverageCount, 0);
  const totalReceived = campaigns.reduce((sum, c) => sum + c.metrics.coverageReceived, 0);
  const totalInfluencers = campaigns.reduce((sum, c) => sum + c.metrics.invited, 0);
  const avgAchievement = Math.round((totalReceived / totalTarget) * 100);

  return (
    <div className="p-8 max-w-[1600px]">
      <div className="mb-8">
        <h1 className="font-semibold text-3xl mb-2">Campaign Analytics</h1>
        <p className="text-zinc-600">Performance overview and insights</p>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-zinc-600 text-sm">Total Budget</div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-semibold mb-1">
            {(totalBudget / 1000).toFixed(0)}K
          </div>
          <div className="text-xs text-zinc-500">SAR across {campaigns.length} campaigns</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-zinc-600 text-sm">Total Influencers</div>
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-semibold mb-1">{totalInfluencers}</div>
          <div className="text-xs text-zinc-500">Invited across all campaigns</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-zinc-600 text-sm">Coverage Target</div>
            <Target className="w-5 h-5 text-orange-600" />
          </div>
          <div className="text-3xl font-semibold mb-1">{totalTarget}</div>
          <div className="text-xs text-zinc-500">Total posting coverage goal</div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between mb-4">
            <div className="text-zinc-600 text-sm">Avg Achievement</div>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div className="text-3xl font-semibold mb-1">{avgAchievement}%</div>
          <div className="text-xs text-zinc-500">{totalReceived} posts received</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <h2 className="font-semibold text-lg mb-6">Campaign Stage Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis
                dataKey="stage"
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg border border-zinc-200">
          <h2 className="font-semibold text-lg mb-6">Coverage Achievement by Campaign</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={coverageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="received" fill="#10b981" radius={[4, 4, 0, 0]} name="Received" />
              <Bar dataKey="target" fill="#e4e4e7" radius={[4, 4, 0, 0]} name="Target" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-zinc-200">
        <div className="p-6 border-b border-zinc-200">
          <h2 className="font-semibold text-lg">Campaign Performance Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Campaign</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Budget</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Influencers</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Confirmed</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Coverage</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-zinc-700">Achievement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {campaigns.map((campaign) => {
                const achievement = Math.round(
                  (campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100
                );
                return (
                  <tr key={campaign.id}>
                    <td className="px-6 py-4">
                      <div className="font-medium">{campaign.campaignName}</div>
                      <div className="text-sm text-zinc-600">{campaign.brand}</div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {(campaign.budget / 1000).toFixed(0)}K SAR
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {campaign.metrics.invited} / {campaign.targetInfluencerCount}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {campaign.metrics.confirmed}
                      <span className="text-zinc-500 ml-1">
                        (
                        {campaign.metrics.invited > 0
                          ? Math.round((campaign.metrics.confirmed / campaign.metrics.invited) * 100)
                          : 0}
                        %)
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {campaign.metrics.coverageReceived} / {campaign.targetPostingCoverageCount}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              achievement >= 80
                                ? 'bg-green-500'
                                : achievement >= 50
                                ? 'bg-blue-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(achievement, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12">{achievement}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
