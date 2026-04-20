import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Users, Mail, CheckSquare, FolderKanban, TrendingUp } from 'lucide-react';
import { TeamMember } from '../types';

export default function MemberViews() {
  const { teamMembers, campaigns, tasks } = useApp();
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const getMemberStats = (member: TeamMember) => {
    const memberCampaigns = campaigns.filter(c =>
      c.owners.accountManager === member.name || c.owners.opsLead === member.name ||
      c.owners.community === member.name || c.owners.coordination === member.name ||
      c.owners.coverage === member.name || c.owners.quality === member.name
    );
    const memberTasks = tasks.filter(t => t.owner === member.name);
    const openTasks = memberTasks.filter(t => t.status !== 'completed');
    const critical = memberTasks.filter(t => t.priority === 'critical' && t.status !== 'completed');

    return {
      campaigns: memberCampaigns,
      activeCampaigns: memberCampaigns.filter(c => !c.closureOutcome),
      tasks: memberTasks,
      openTasks,
      critical,
    };
  };

  const roleColor = (role: string) => {
    if (role.includes('Manager') || role.includes('AM')) return 'bg-blue-100 text-blue-700';
    if (role.includes('Ops') || role.includes('Lead')) return 'bg-red-100 text-red-700';
    if (role.includes('Community')) return 'bg-green-100 text-green-700';
    if (role.includes('Coverage')) return 'bg-orange-100 text-orange-700';
    if (role.includes('Quality')) return 'bg-violet-100 text-violet-700';
    if (role.includes('Coord')) return 'bg-yellow-100 text-yellow-700';
    return 'bg-zinc-100 text-zinc-700';
  };

  return (
    <div className="p-6 max-w-[1400px] space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Member Views</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Campaign workload and performance by team member</p>
      </div>

      <div className="flex gap-4">
        {/* Member list */}
        <div className="w-64 shrink-0 space-y-2">
          {teamMembers.map(member => {
            const stats = getMemberStats(member);
            const initials = member.name.split(' ').map(n => n[0]).join('');
            const isSelected = selectedMember?.id === member.id;
            return (
              <button
                key={member.id}
                onClick={() => setSelectedMember(isSelected ? null : member)}
                className={`w-full bg-white border rounded p-3 text-left hover:shadow-sm transition-all ${isSelected ? 'border-blue-500 shadow-sm' : 'border-zinc-200'}`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{member.name}</div>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${roleColor(member.role)}`}>{member.role}</span>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>{stats.activeCampaigns.length} campaigns</span>
                  <span className={stats.critical.length > 0 ? 'text-red-600 font-medium' : ''}>
                    {stats.critical.length} critical
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Member detail */}
        <div className="flex-1 min-w-0">
          {!selectedMember ? (
            <div className="bg-white border border-zinc-200 rounded p-8 flex flex-col items-center justify-center text-center text-zinc-400">
              <Users className="w-8 h-8 mb-2" />
              <div className="text-sm">Select a team member to view their workload</div>
            </div>
          ) : (() => {
            const stats = getMemberStats(selectedMember);
            const initials = selectedMember.name.split(' ').map(n => n[0]).join('');
            return (
              <div className="space-y-4">
                {/* Header */}
                <div className="bg-white border border-zinc-200 rounded p-5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                      {initials}
                    </div>
                    <div>
                      <h2 className="font-semibold text-lg">{selectedMember.name}</h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${roleColor(selectedMember.role)}`}>{selectedMember.role}</span>
                        <span className="text-xs text-zinc-500 flex items-center gap-1"><Mail className="w-3 h-3" />{selectedMember.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-semibold">{stats.activeCampaigns.length}</div>
                      <div className="text-xs text-zinc-500">Active Campaigns</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold">{stats.openTasks.length}</div>
                      <div className="text-xs text-zinc-500">Open Tasks</div>
                    </div>
                    <div className={`text-center ${stats.critical.length > 0 ? 'text-red-600' : ''}`}>
                      <div className="text-2xl font-semibold">{stats.critical.length}</div>
                      <div className="text-xs text-zinc-500">Critical</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-semibold">{stats.tasks.filter(t => t.status === 'completed').length}</div>
                      <div className="text-xs text-zinc-500">Completed</div>
                    </div>
                  </div>
                </div>

                {/* Campaign assignments */}
                <div className="bg-white border border-zinc-200 rounded">
                  <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2">
                    <FolderKanban className="w-4 h-4 text-zinc-500" />
                    <h3 className="font-medium text-sm">Campaign Assignments</h3>
                  </div>
                  <div className="divide-y divide-zinc-100">
                    {stats.campaigns.length === 0 ? (
                      <div className="p-4 text-center text-sm text-zinc-400">No campaigns assigned</div>
                    ) : (
                      stats.campaigns.map(c => {
                        const pct = c.targetPostingCoverageCount > 0
                          ? Math.round((c.metrics.coverageReceived / c.targetPostingCoverageCount) * 100) : 0;
                        const myRole = c.owners.opsLead === selectedMember.name ? 'Ops Lead'
                          : c.owners.accountManager === selectedMember.name ? 'Account Manager'
                          : c.owners.community === selectedMember.name ? 'Community'
                          : c.owners.coordination === selectedMember.name ? 'Coordination'
                          : c.owners.coverage === selectedMember.name ? 'Coverage'
                          : 'Quality';
                        return (
                          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{c.campaignName}</span>
                                <span className="text-xs bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded">{myRole}</span>
                              </div>
                              <div className="text-xs text-zinc-500 mt-0.5">{c.brand} · {c.stage}</div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="w-16 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                                <div className={`h-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-blue-500' : 'bg-red-500'}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                              </div>
                              <span className="text-xs text-zinc-500">{pct}%</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Tasks */}
                <div className="bg-white border border-zinc-200 rounded">
                  <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-zinc-500" />
                    <h3 className="font-medium text-sm">Open Tasks</h3>
                  </div>
                  <div className="divide-y divide-zinc-100">
                    {stats.openTasks.length === 0 ? (
                      <div className="p-4 text-center text-sm text-zinc-400">No open tasks</div>
                    ) : (
                      stats.openTasks.map(t => (
                        <div key={t.id} className="p-4 flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium text-sm">{t.title}</div>
                            <div className="text-xs text-zinc-500 mt-0.5">{t.description}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-xs px-1.5 py-0.5 rounded ${t.priority === 'critical' ? 'bg-red-100 text-red-700' : t.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-zinc-100 text-zinc-600'}`}>
                              {t.priority}
                            </span>
                            <span className={`text-xs ${new Date(t.deadline) < new Date() ? 'text-red-600 font-medium' : 'text-zinc-400'}`}>
                              {format(new Date(t.deadline), 'MMM d')}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
