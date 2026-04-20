import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Calendar, Users, Target, AlertCircle, TrendingUp, FolderOpen, CheckCircle, ArrowRight } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { CampaignStage } from '../types';
import { WORKFLOW_STAGES } from '../data/mockData';

const CLOSURE_CONDITIONS = [
  'Campaign target achieved or campaign period officially ended',
  'Posting coverage reconciled',
  'Missing coverage resolved or documented',
  'QA completed',
  'Client reporting completed',
  'Lessons learned documented',
];

export default function CampaignDetail() {
  const { selectedCampaign, setSelectedCampaign, updateCampaign } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'content' | 'team' | 'closure'>('overview');
  const [lessonsInput, setLessonsInput] = useState(selectedCampaign?.lessonsLearned || '');

  if (!selectedCampaign) return null;

  const achievement = selectedCampaign.targetPostingCoverageCount > 0
    ? Math.round((selectedCampaign.metrics.coverageReceived / selectedCampaign.targetPostingCoverageCount) * 100)
    : 0;

  const confirmationRate = selectedCampaign.metrics.invited > 0
    ? Math.round((selectedCampaign.metrics.confirmed / selectedCampaign.metrics.invited) * 100)
    : 0;

  const visitConversion = selectedCampaign.metrics.actualVisits > 0
    ? Math.round((selectedCampaign.metrics.coverageReceived / selectedCampaign.metrics.actualVisits) * 100)
    : 0;

  const daysLeft = differenceInDays(new Date(selectedCampaign.endDate), new Date());
  const stageIdx = WORKFLOW_STAGES.indexOf(selectedCampaign.stage) + 1;

  const closureChecks = [
    selectedCampaign.closureOutcome || new Date(selectedCampaign.endDate) < new Date(),
    selectedCampaign.metrics.missingCoverage === 0,
    selectedCampaign.stage !== 'Missing Coverage Recovery',
    selectedCampaign.stage === 'Campaign Closure' || !!selectedCampaign.closureOutcome,
    selectedCampaign.stage === 'Campaign Closure' || !!selectedCampaign.closureOutcome,
    !!selectedCampaign.lessonsLearned,
  ];
  const canClose = closureChecks.every(Boolean);

  const getStageClass = (stage: CampaignStage) => {
    if (stage === 'Blocked – Missing Inputs') return 'bg-red-100 text-red-700';
    if (stage === 'Campaign Closure') return 'bg-green-100 text-green-700';
    if (stage === 'QA Review') return 'bg-violet-100 text-violet-700';
    if (stage === 'Coverage in Progress' || stage === 'Missing Coverage Recovery') return 'bg-blue-100 text-blue-700';
    return 'bg-zinc-100 text-zinc-700';
  };

  const handleAdvanceStage = () => {
    const currentIdx = WORKFLOW_STAGES.indexOf(selectedCampaign.stage);
    if (currentIdx < WORKFLOW_STAGES.length - 1) {
      const nextStage = WORKFLOW_STAGES[currentIdx + 1] as CampaignStage;
      updateCampaign(selectedCampaign.id, { stage: nextStage });
      setSelectedCampaign({ ...selectedCampaign, stage: nextStage });
    }
  };

  const handleSaveLessons = () => {
    updateCampaign(selectedCampaign.id, { lessonsLearned: lessonsInput });
    setSelectedCampaign({ ...selectedCampaign, lessonsLearned: lessonsInput });
  };

  const tabs = ['overview', 'metrics', 'content', 'team', 'closure'];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 md:p-8">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-zinc-200 p-5 flex items-start justify-between rounded-t-lg">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h2 className="font-semibold text-xl">{selectedCampaign.campaignName}</h2>
              <span className={`text-xs px-2 py-1 rounded ${getStageClass(selectedCampaign.stage)}`}>
                S{stageIdx} · {selectedCampaign.stage}
              </span>
              {selectedCampaign.closureOutcome && (
                <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700 border border-green-200">
                  {selectedCampaign.closureOutcome}
                </span>
              )}
            </div>
            <p className="text-zinc-500 text-sm">
              {selectedCampaign.brand} · {selectedCampaign.client} · {selectedCampaign.city}, {selectedCampaign.country}
            </p>
          </div>
          <button onClick={() => setSelectedCampaign(null)} className="p-1.5 hover:bg-zinc-100 rounded ml-3 shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Stats Bar */}
        <div className="grid grid-cols-4 gap-0 border-b border-zinc-200 divide-x divide-zinc-200">
          <div className="p-4 text-center">
            <div className={`text-2xl font-semibold ${achievement >= 80 ? 'text-green-600' : achievement >= 50 ? 'text-blue-600' : 'text-red-600'}`}>{achievement}%</div>
            <div className="text-xs text-zinc-500">Coverage</div>
          </div>
          <div className="p-4 text-center">
            <div className="text-2xl font-semibold">{confirmationRate}%</div>
            <div className="text-xs text-zinc-500">Confirm Rate</div>
          </div>
          <div className="p-4 text-center">
            <div className={`text-2xl font-semibold ${selectedCampaign.blockers.length > 0 ? 'text-red-600' : ''}`}>{selectedCampaign.blockers.length}</div>
            <div className="text-xs text-zinc-500">Blockers</div>
          </div>
          <div className="p-4 text-center">
            <div className={`text-2xl font-semibold ${daysLeft < 0 ? 'text-red-600' : daysLeft <= 3 ? 'text-orange-600' : ''}`}>
              {daysLeft < 0 ? 'Ended' : `${daysLeft}d`}
            </div>
            <div className="text-xs text-zinc-500">Remaining</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-200 px-5">
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab as any)}
              className={`py-2.5 px-3 text-xs border-b-2 mr-2 transition-colors capitalize -mb-px ${activeTab === tab ? 'border-blue-600 text-blue-600 font-medium' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}>
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Blockers */}
              {selectedCampaign.blockers.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded p-4">
                  <h3 className="font-medium text-red-800 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />Active Blockers
                  </h3>
                  {selectedCampaign.blockers.map((blocker) => (
                    <div key={blocker.id} className="mb-3 last:mb-0">
                      <div className="font-medium text-red-900 mb-2">{blocker.summary}</div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div><span className="text-red-700 text-xs">Impact:</span> <span className="text-zinc-800">{blocker.impact}</span></div>
                        <div><span className="text-red-700 text-xs">Decision Needed:</span> <span className="text-zinc-800">{blocker.decisionNeeded}</span></div>
                        <div><span className="text-red-700 text-xs">Owner:</span> <span className="text-zinc-800">{blocker.owner}</span></div>
                        <div><span className="text-red-700 text-xs">Deadline:</span> <span className="text-zinc-800">{format(new Date(blocker.deadline), 'MMM d, yyyy')}</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SLA Breaches */}
              {selectedCampaign.slaBreaches.length > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded p-4">
                  <h3 className="font-medium text-orange-800 mb-2 text-sm">SLA Breaches</h3>
                  {selectedCampaign.slaBreaches.map((breach, i) => (
                    <div key={i} className="text-sm text-orange-800">• {breach}</div>
                  ))}
                </div>
              )}

              {/* Campaign Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ['Objective', selectedCampaign.objective],
                  ['Type', `${selectedCampaign.campaignType} · ${selectedCampaign.budgetType}`],
                  ['Budget', `${selectedCampaign.budget.toLocaleString()} SAR`],
                  ['Platforms', selectedCampaign.platforms.join(', ')],
                  ['Target Gender', selectedCampaign.targetGender],
                  ['Period', `${format(new Date(selectedCampaign.startDate), 'MMM d')} – ${format(new Date(selectedCampaign.endDate), 'MMM d, yyyy')}`],
                  ['Reporting Cadence', selectedCampaign.reportingCadence || 'Not set'],
                  ['Visit Required', selectedCampaign.visitRequired ? 'Yes' : 'No'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-xs text-zinc-500 mb-0.5">{label}</div>
                    <div className="text-zinc-800">{value}</div>
                  </div>
                ))}
              </div>

              {/* Next Action */}
              <div className="bg-blue-50 border border-blue-200 rounded p-4">
                <div className="text-xs font-medium text-blue-700 mb-1">Next Action</div>
                <div className="text-zinc-900 mb-2">{selectedCampaign.nextAction}</div>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-zinc-600">
                    Deadline: {format(new Date(selectedCampaign.deadline), 'EEEE, MMMM d, yyyy')}
                  </div>
                  {stageIdx < 18 && !selectedCampaign.closureOutcome && (
                    <button onClick={handleAdvanceStage} className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded transition-colors">
                      Advance to Stage {stageIdx + 1}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Stage Progress */}
              <div>
                <div className="text-xs font-medium text-zinc-600 mb-2">Stage Progress ({stageIdx}/18)</div>
                <div className="flex gap-0.5 overflow-x-auto pb-1">
                  {WORKFLOW_STAGES.map((s, i) => {
                    const isCurrent = s === selectedCampaign.stage;
                    const isPast = i < WORKFLOW_STAGES.indexOf(selectedCampaign.stage);
                    return (
                      <div key={s} title={`${i + 1}. ${s}`}
                        className={`h-2 flex-1 min-w-[8px] rounded-sm transition-colors ${
                          s === 'Blocked – Missing Inputs' && isCurrent ? 'bg-red-500'
                          : isCurrent ? 'bg-blue-600'
                          : isPast ? 'bg-green-400'
                          : 'bg-zinc-200'
                        }`} />
                    );
                  })}
                </div>
              </div>

              {/* Folder Path */}
              {selectedCampaign.folderPath && (
                <div className="flex items-start gap-2 text-sm text-zinc-600">
                  <FolderOpen className="w-4 h-4 shrink-0 mt-0.5 text-zinc-400" />
                  <span className="font-mono text-xs">{selectedCampaign.folderPath}</span>
                </div>
              )}
            </div>
          )}

          {/* METRICS */}
          {activeTab === 'metrics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Target Influencers', value: selectedCampaign.targetInfluencerCount, sub: 'campaign target' },
                  { label: 'Invited', value: selectedCampaign.metrics.invited, sub: `of ${selectedCampaign.targetInfluencerCount} target` },
                  { label: 'Reminder 1', value: selectedCampaign.metrics.reminder1, sub: 'sent' },
                  { label: 'Reminder 2', value: selectedCampaign.metrics.reminder2, sub: 'sent' },
                  { label: 'Confirmed', value: selectedCampaign.metrics.confirmed, sub: `${confirmationRate}% rate` },
                  { label: 'Visit Scheduled', value: selectedCampaign.metrics.visitScheduled, sub: 'with date' },
                  { label: 'Actual Visits', value: selectedCampaign.metrics.actualVisits, sub: `${visitConversion}% → coverage` },
                  { label: 'Coverage Received', value: selectedCampaign.metrics.coverageReceived, sub: `${selectedCampaign.metrics.missingCoverage} missing` },
                ].map(({ label, value, sub }) => (
                  <div key={label} className="bg-zinc-50 border border-zinc-200 rounded p-4">
                    <div className="text-xs text-zinc-500 mb-1">{label}</div>
                    <div className="text-2xl font-semibold">{value}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{sub}</div>
                  </div>
                ))}
              </div>

              {/* Coverage progress bar */}
              <div className="bg-white border border-zinc-200 rounded p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-sm">Posting Coverage Achievement</h3>
                  <span className={`text-xl font-semibold ${achievement >= 80 ? 'text-green-600' : achievement >= 50 ? 'text-blue-600' : 'text-red-600'}`}>{achievement}%</span>
                </div>
                <div className="h-3 bg-zinc-100 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full ${achievement >= 80 ? 'bg-green-500' : achievement >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min(achievement, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-zinc-500">
                  <span>{selectedCampaign.metrics.coverageReceived} received</span>
                  <span>{selectedCampaign.metrics.missingCoverage} missing</span>
                  <span>{selectedCampaign.targetPostingCoverageCount} target</span>
                </div>
              </div>
            </div>
          )}

          {/* CONTENT */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-zinc-600 mb-2">Content Brief / Guidelines</div>
                <div className="bg-zinc-50 border border-zinc-200 rounded p-4 text-sm">
                  {selectedCampaign.contentBrief || <span className="text-red-500">Not provided – campaign blocked</span>}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-600 mb-2">Required Deliverables</div>
                <div className="flex flex-wrap gap-2">
                  {selectedCampaign.requiredDeliverables.map((d, i) => (
                    <span key={i} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">{d}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-600 mb-2">Mandatory Tags / Mentions / Links</div>
                <div className="flex flex-wrap gap-2">
                  {selectedCampaign.mandatoryTags.map((tag, i) => (
                    <span key={i} className="bg-zinc-100 text-zinc-700 px-2 py-1 rounded text-sm font-mono">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Product / Gifting / Experience</div>
                  <div>{selectedCampaign.productDetails || '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Approval Flow</div>
                  <div className={!selectedCampaign.approvalFlow ? 'text-red-500' : ''}>{selectedCampaign.approvalFlow || 'Not provided – required'}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Special Restrictions</div>
                  <div>{selectedCampaign.restrictions || 'None'}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">Influencer Criteria</div>
                  <div>{selectedCampaign.influencerCriteria.niche} · {selectedCampaign.influencerCriteria.category} · {selectedCampaign.influencerCriteria.followerRange}</div>
                </div>
              </div>
            </div>
          )}

          {/* TEAM */}
          {activeTab === 'team' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Account Manager', value: selectedCampaign.owners.accountManager },
                  { label: 'Ops Lead', value: selectedCampaign.owners.opsLead },
                  { label: 'Community', value: selectedCampaign.owners.community },
                  { label: 'Coordination', value: selectedCampaign.owners.coordination },
                  { label: 'Coverage', value: selectedCampaign.owners.coverage },
                  { label: 'Quality', value: selectedCampaign.owners.quality },
                ].map(({ label, value }) => (
                  <div key={label} className={`rounded p-3 border ${!value ? 'bg-red-50 border-red-200' : 'bg-zinc-50 border-zinc-200'}`}>
                    <div className="text-xs text-zinc-500 mb-1">{label}</div>
                    <div className={`font-medium text-sm ${!value ? 'text-red-600' : ''}`}>{value || 'Unassigned'}</div>
                  </div>
                ))}
              </div>

              {selectedCampaign.clientOwners.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-zinc-600 mb-2">Client Contacts</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedCampaign.clientOwners.map((owner, i) => (
                      <span key={i} className="bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded text-sm">{owner}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CLOSURE */}
          {activeTab === 'closure' && (
            <div className="space-y-4">
              <div className={`border rounded p-4 ${canClose ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
                <div className={`font-medium mb-1 ${canClose ? 'text-green-800' : 'text-orange-800'}`}>
                  {canClose ? '✅ Eligible for Closed – Completed' : '⚠ Closure Conditions Not Yet Met'}
                </div>
                <div className="text-xs text-zinc-600">
                  {canClose ? 'All closure conditions satisfied. You may mark this campaign as Closed – Completed.' : 'Complete all conditions below before marking as Closed – Completed.'}
                </div>
              </div>

              <div className="space-y-2">
                {CLOSURE_CONDITIONS.map((condition, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white border border-zinc-200 rounded">
                    {closureChecks[i] ? (
                      <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                    <span className={`text-sm ${closureChecks[i] ? 'text-zinc-700' : 'text-zinc-900 font-medium'}`}>
                      {condition}
                    </span>
                  </div>
                ))}
              </div>

              {/* Lessons Learned */}
              <div>
                <div className="text-xs font-medium text-zinc-700 mb-2">
                  Lessons Learned <span className="text-red-500">*required for closure</span>
                </div>
                <textarea
                  value={lessonsInput}
                  onChange={e => setLessonsInput(e.target.value)}
                  placeholder="Document what went well, what didn't, and what to improve for next campaigns..."
                  rows={4}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button onClick={handleSaveLessons} className="mt-2 px-4 py-2 bg-zinc-700 hover:bg-zinc-800 text-white rounded text-sm">
                  Save Lessons Learned
                </button>
              </div>

              {/* Closure Outcomes */}
              <div>
                <div className="text-xs font-medium text-zinc-700 mb-2">Set Closure Outcome</div>
                <div className="flex flex-wrap gap-2">
                  {['Closed – Completed', 'Closed – Partial', 'On Hold', 'Cancelled'].map(outcome => (
                    <button
                      key={outcome}
                      disabled={outcome === 'Closed – Completed' && !canClose}
                      onClick={() => {
                        updateCampaign(selectedCampaign.id, { closureOutcome: outcome as any, stage: 'Campaign Closure' });
                        setSelectedCampaign({ ...selectedCampaign, closureOutcome: outcome as any, stage: 'Campaign Closure' });
                      }}
                      className={`px-3 py-2 rounded text-sm border transition-colors ${
                        selectedCampaign.closureOutcome === outcome ? 'bg-green-600 text-white border-green-600'
                        : outcome === 'Closed – Completed' && !canClose ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed border-zinc-200'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      {outcome}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
