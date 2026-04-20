import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { User, CheckSquare, AlertCircle, TrendingUp } from 'lucide-react';

export default function MyDashboard() {
  const { campaigns, tasks, currentUser, setSelectedCampaign, setCurrentView } = useApp();
  const today = format(new Date(), 'yyyy-MM-dd');

  const myCampaigns = campaigns.filter(c =>
    c.owners.accountManager === currentUser.name ||
    c.owners.opsLead === currentUser.name ||
    c.owners.community === currentUser.name ||
    c.owners.coordination === currentUser.name ||
    c.owners.coverage === currentUser.name ||
    c.owners.quality === currentUser.name
  );

  const myTasks = tasks.filter(t => t.owner === currentUser.name && t.status !== 'completed');
  const todayTasks = myTasks.filter(t => t.deadline === today);
  const overdueTasks = myTasks.filter(t => new Date(t.deadline) < new Date() && t.deadline !== today);
  const upcomingTasks = myTasks.filter(t => new Date(t.deadline) > new Date());

  const initials = currentUser.name.split(' ').map(n => n[0]).join('');

  return (
    <div className="p-6 max-w-[1200px] space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
          {initials}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">My Dashboard</h1>
          <p className="text-zinc-500 text-sm">{currentUser.name} · {currentUser.role} · {format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded p-4 text-center">
          <TrendingUp className="w-5 h-5 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-semibold">{myCampaigns.filter(c => !c.closureOutcome).length}</div>
          <div className="text-xs text-zinc-500">Active Campaigns</div>
        </div>
        <div className={`border rounded p-4 text-center ${overdueTasks.length > 0 ? 'bg-red-50 border-red-200' : 'bg-white border-zinc-200'}`}>
          <AlertCircle className={`w-5 h-5 mx-auto mb-2 ${overdueTasks.length > 0 ? 'text-red-600' : 'text-zinc-400'}`} />
          <div className={`text-2xl font-semibold ${overdueTasks.length > 0 ? 'text-red-600' : ''}`}>{overdueTasks.length}</div>
          <div className="text-xs text-zinc-500">Overdue Tasks</div>
        </div>
        <div className={`border rounded p-4 text-center ${todayTasks.length > 0 ? 'bg-orange-50 border-orange-200' : 'bg-white border-zinc-200'}`}>
          <CheckSquare className={`w-5 h-5 mx-auto mb-2 ${todayTasks.length > 0 ? 'text-orange-600' : 'text-zinc-400'}`} />
          <div className={`text-2xl font-semibold ${todayTasks.length > 0 ? 'text-orange-600' : ''}`}>{todayTasks.length}</div>
          <div className="text-xs text-zinc-500">Due Today</div>
        </div>
        <div className="bg-white border border-zinc-200 rounded p-4 text-center">
          <User className="w-5 h-5 text-zinc-400 mx-auto mb-2" />
          <div className="text-2xl font-semibold">{upcomingTasks.length}</div>
          <div className="text-xs text-zinc-500">Upcoming</div>
        </div>
      </div>

      {/* My Campaigns */}
      <div className="bg-white border border-zinc-200 rounded">
        <div className="px-4 py-3 border-b border-zinc-200">
          <h2 className="font-medium text-sm">My Campaign Assignments</h2>
        </div>
        <div className="divide-y divide-zinc-100">
          {myCampaigns.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-400">No campaigns assigned</div>
          ) : (
            myCampaigns.map(campaign => {
              const pct = campaign.targetPostingCoverageCount > 0
                ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100) : 0;

              const myRole = campaign.owners.opsLead === currentUser.name ? 'Ops Lead'
                : campaign.owners.accountManager === currentUser.name ? 'Account Manager'
                : campaign.owners.community === currentUser.name ? 'Community'
                : campaign.owners.coordination === currentUser.name ? 'Coordination'
                : campaign.owners.coverage === currentUser.name ? 'Coverage'
                : 'Quality';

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
                        <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">{myRole}</span>
                        {campaign.stage === 'Blocked – Missing Inputs' && (
                          <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded">BLOCKED</span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">{campaign.brand} · {campaign.stage}</div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="w-20">
                        <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5 text-right">{pct}%</div>
                      </div>
                      <div className="text-xs text-zinc-500">Due {format(new Date(campaign.deadline), 'MMM d')}</div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* My Tasks */}
      <div className="space-y-4">
        {overdueTasks.length > 0 && (
          <div className="bg-white border border-red-200 rounded">
            <div className="px-4 py-3 border-b border-red-200 bg-red-50">
              <h2 className="font-medium text-sm text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Overdue ({overdueTasks.length})
              </h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {overdueTasks.map(task => (
                <div key={task.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium text-sm">{task.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{task.description}</div>
                  </div>
                  <div className="text-xs text-red-600 shrink-0">{format(new Date(task.deadline), 'MMM d')}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {todayTasks.length > 0 && (
          <div className="bg-white border border-orange-200 rounded">
            <div className="px-4 py-3 border-b border-orange-200 bg-orange-50">
              <h2 className="font-medium text-sm text-orange-800">Due Today ({todayTasks.length})</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {todayTasks.map(task => (
                <div key={task.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium text-sm">{task.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{task.description}</div>
                  </div>
                  <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${task.priority === 'critical' ? 'bg-red-100 text-red-700' : task.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-zinc-100 text-zinc-600'}`}>
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {upcomingTasks.length > 0 && (
          <div className="bg-white border border-zinc-200 rounded">
            <div className="px-4 py-3 border-b border-zinc-200">
              <h2 className="font-medium text-sm">Upcoming ({upcomingTasks.length})</h2>
            </div>
            <div className="divide-y divide-zinc-100">
              {upcomingTasks.slice(0, 5).map(task => (
                <div key={task.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium text-sm">{task.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{task.description}</div>
                  </div>
                  <div className="text-xs text-zinc-500 shrink-0">{format(new Date(task.deadline), 'MMM d')}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
