import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Archive as ArchiveIcon, CheckCircle, XCircle, Clock, Minus } from 'lucide-react';

export default function Archive() {
  const { campaigns, setSelectedCampaign, setCurrentView } = useApp();
  const archived = campaigns.filter(c => c.closureOutcome);

  const outcomeIcon = (outcome: string) => {
    if (outcome === 'Closed – Completed') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (outcome === 'Cancelled') return <XCircle className="w-4 h-4 text-red-500" />;
    if (outcome === 'On Hold') return <Clock className="w-4 h-4 text-orange-500" />;
    return <Minus className="w-4 h-4 text-zinc-400" />;
  };

  const outcomeColor = (outcome: string) => {
    if (outcome === 'Closed – Completed') return 'bg-green-100 text-green-700 border-green-200';
    if (outcome === 'Cancelled') return 'bg-red-100 text-red-700 border-red-200';
    if (outcome === 'On Hold') return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-zinc-100 text-zinc-700 border-zinc-200';
  };

  const handleExport = () => {
    const data = JSON.stringify(archived, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trygc-archive-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
  };

  return (
    <div className="p-6 max-w-[1200px] space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <ArchiveIcon className="w-6 h-6 text-zinc-500" />
            Archive
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">{archived.length} archived campaigns · No live data is deleted without confirmation</p>
        </div>
        {archived.length > 0 && (
          <button onClick={handleExport} className="px-4 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-50">
            Export Archive
          </button>
        )}
      </div>

      <div className="bg-zinc-50 border border-zinc-200 rounded p-3 text-xs text-zinc-600">
        <strong>Data Safety:</strong> Archived campaigns are never deleted. Records are preserved with full audit history.
        Only explicitly confirmed deletions are allowed.
      </div>

      {archived.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded p-12 text-center text-zinc-400">
          <ArchiveIcon className="w-8 h-8 mx-auto mb-2" />
          <div className="text-sm">No archived campaigns yet</div>
        </div>
      ) : (
        <div className="space-y-3">
          {archived.map(campaign => {
            const pct = campaign.targetPostingCoverageCount > 0
              ? Math.round((campaign.metrics.coverageReceived / campaign.targetPostingCoverageCount) * 100) : 0;

            const closureChecks = [
              { label: 'Coverage reconciled', done: campaign.metrics.missingCoverage === 0 },
              { label: 'QA completed', done: !!campaign.closureOutcome },
              { label: 'Lessons learned', done: !!campaign.lessonsLearned },
            ];

            return (
              <div key={campaign.id} className="bg-white border border-zinc-200 rounded p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      {outcomeIcon(campaign.closureOutcome!)}
                      <h3 className="font-semibold">{campaign.campaignName}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded border ${outcomeColor(campaign.closureOutcome!)}`}>
                        {campaign.closureOutcome}
                      </span>
                    </div>
                    <div className="text-sm text-zinc-500 mt-1">{campaign.brand} · {campaign.client} · {campaign.city}, {campaign.country}</div>
                  </div>
                  <button
                    onClick={() => { setSelectedCampaign(campaign); setCurrentView('campaigns'); }}
                    className="text-xs text-blue-600 hover:underline shrink-0"
                  >
                    View details →
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Period</div>
                    <div className="text-sm">{format(new Date(campaign.startDate), 'MMM d')} – {format(new Date(campaign.endDate), 'MMM d, yyyy')}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Coverage Achievement</div>
                    <div className={`text-sm font-medium ${pct >= 80 ? 'text-green-600' : pct >= 50 ? 'text-blue-600' : 'text-red-600'}`}>{pct}%</div>
                    <div className="text-xs text-zinc-400">{campaign.metrics.coverageReceived}/{campaign.targetPostingCoverageCount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Influencer Funnel</div>
                    <div className="text-xs text-zinc-700">
                      {campaign.metrics.invited} → {campaign.metrics.confirmed} → {campaign.metrics.actualVisits} → {campaign.metrics.coverageReceived}
                    </div>
                    <div className="text-xs text-zinc-400">Inv → Conf → Vis → Posted</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-0.5">Closure Conditions</div>
                    <div className="space-y-0.5">
                      {closureChecks.map(c => (
                        <div key={c.label} className="flex items-center gap-1 text-xs">
                          <span className={c.done ? 'text-green-600' : 'text-red-500'}>{c.done ? '✓' : '✗'}</span>
                          <span className="text-zinc-600">{c.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {campaign.lessonsLearned && (
                  <div className="bg-zinc-50 border border-zinc-200 rounded p-3">
                    <div className="text-xs font-medium text-zinc-600 mb-1">Lessons Learned</div>
                    <div className="text-sm text-zinc-700">{campaign.lessonsLearned}</div>
                  </div>
                )}

                {campaign.folderPath && (
                  <div className="mt-3 text-xs text-zinc-500">
                    <span className="font-medium">Folder:</span> {campaign.folderPath}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
