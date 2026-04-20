import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, AlertCircle, CheckCircle } from 'lucide-react';
import { Campaign, CampaignStage, Platform, CampaignType, BudgetType, TargetGender } from '../types';

const CRITICAL_FIELDS = ['client', 'brand', 'campaignName', 'country', 'city', 'objective', 'campaignType', 'budgetType', 'targetInfluencerCount', 'targetPostingCoverageCount', 'startDate', 'endDate', 'contentBrief', 'approvalFlow'];

const PLATFORMS: Platform[] = ['Instagram', 'TikTok', 'YouTube', 'Snapchat', 'Twitter/X'];
const TEAM_MEMBERS = ['Ahmed Hassan', 'Sarah Al-Mansour', 'Fatima Khan', 'Layla Ibrahim', 'Noor Rashid', 'Khalid Rashed', 'Yara Mohammed', 'Hassan Ali', 'Omar Khalid', 'Amira Salem', 'Lina Abdullah'];

interface FormData {
  client: string;
  brand: string;
  campaignName: string;
  country: string;
  city: string;
  objective: string;
  platforms: Platform[];
  campaignType: CampaignType;
  budget: string;
  budgetType: BudgetType;
  targetInfluencerCount: string;
  targetPostingCoverageCount: string;
  startDate: string;
  endDate: string;
  requiredDeliverables: string;
  contentBrief: string;
  mandatoryTags: string;
  visitRequired: boolean;
  productDetails: string;
  approvalFlow: string;
  reportingCadence: string;
  restrictions: string;
  targetGender: TargetGender;
  niche: string;
  category: string;
  followerRange: string;
  accountManager: string;
  opsLead: string;
  community: string;
  coordination: string;
  coverage: string;
  quality: string;
  clientOwners: string;
}

const EMPTY_FORM: FormData = {
  client: '', brand: '', campaignName: '', country: '', city: '', objective: '',
  platforms: [], campaignType: 'Visit', budget: '', budgetType: 'Paid',
  targetInfluencerCount: '', targetPostingCoverageCount: '',
  startDate: '', endDate: '', requiredDeliverables: '', contentBrief: '',
  mandatoryTags: '', visitRequired: false, productDetails: '', approvalFlow: '',
  reportingCadence: 'Weekly', restrictions: '', targetGender: 'Mix',
  niche: '', category: '', followerRange: '',
  accountManager: '', opsLead: 'Ahmed Hassan', community: '', coordination: '', coverage: '', quality: '',
  clientOwners: '',
};

const STEPS = ['Campaign Info', 'Brief & Content', 'Influencer Criteria', 'Team & Owners'];

export default function NewCampaignModal() {
  const { addCampaign, setNewCampaignOpen } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (field: keyof FormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
  };

  const togglePlatform = (p: Platform) => {
    set('platforms', form.platforms.includes(p) ? form.platforms.filter(x => x !== p) : [...form.platforms, p]);
  };

  const getMissingCritical = () => {
    return CRITICAL_FIELDS.filter((f) => {
      const val = form[f as keyof FormData];
      return !val || (typeof val === 'string' && val.trim() === '') || (Array.isArray(val) && val.length === 0);
    });
  };

  const validateStep = (s: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (s === 0) {
      if (!form.client) newErrors.client = 'Required';
      if (!form.brand) newErrors.brand = 'Required';
      if (!form.campaignName) newErrors.campaignName = 'Required';
      if (!form.country) newErrors.country = 'Required';
      if (!form.city) newErrors.city = 'Required';
      if (!form.objective) newErrors.objective = 'Required';
      if (!form.startDate) newErrors.startDate = 'Required';
      if (!form.endDate) newErrors.endDate = 'Required';
      if (!form.targetInfluencerCount) newErrors.targetInfluencerCount = 'Required';
      if (!form.targetPostingCoverageCount) newErrors.targetPostingCoverageCount = 'Required';
      if (form.platforms.length === 0) newErrors.platforms = 'Select at least one platform';
    }
    if (s === 1) {
      if (!form.contentBrief) newErrors.contentBrief = 'Required';
      if (!form.approvalFlow) newErrors.approvalFlow = 'Required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleSubmit = () => {
    const missing = getMissingCritical();
    const stage: CampaignStage = missing.length > 0 ? 'Blocked – Missing Inputs' : 'Campaign Creation / Intake';

    const campaign: Campaign = {
      id: `cam-${Date.now()}`,
      client: form.client,
      brand: form.brand,
      campaignName: form.campaignName,
      country: form.country,
      city: form.city,
      objective: form.objective,
      platforms: form.platforms,
      campaignType: form.campaignType,
      budget: parseFloat(form.budget) || 0,
      budgetType: form.budgetType,
      targetInfluencerCount: parseInt(form.targetInfluencerCount) || 0,
      targetPostingCoverageCount: parseInt(form.targetPostingCoverageCount) || 0,
      startDate: form.startDate,
      endDate: form.endDate,
      stage,
      requiredDeliverables: form.requiredDeliverables.split(',').map(s => s.trim()).filter(Boolean),
      contentBrief: form.contentBrief,
      mandatoryTags: form.mandatoryTags.split(',').map(s => s.trim()).filter(Boolean),
      visitRequired: form.visitRequired,
      productDetails: form.productDetails,
      approvalFlow: form.approvalFlow,
      reportingCadence: form.reportingCadence,
      restrictions: form.restrictions,
      targetGender: form.targetGender,
      influencerCriteria: { niche: form.niche, category: form.category, followerRange: form.followerRange },
      owners: {
        accountManager: form.accountManager,
        opsLead: form.opsLead,
        community: form.community,
        coordination: form.coordination,
        coverage: form.coverage,
        quality: form.quality,
      },
      clientOwners: form.clientOwners.split(',').map(s => s.trim()).filter(Boolean),
      metrics: { invited: 0, reminder1: 0, reminder2: 0, confirmed: 0, visitScheduled: 0, actualVisits: 0, coverageReceived: 0, missingCoverage: 0 },
      nextAction: missing.length > 0 ? `Resolve missing inputs: ${missing.join(', ')}` : 'Proceed to Campaign Validation',
      deadline: form.endDate,
      blockers: missing.length > 0 ? [{
        id: `blk-${Date.now()}`,
        campaignId: `cam-${Date.now()}`,
        summary: `Missing ${missing.length} critical field(s)`,
        impact: 'Campaign cannot proceed to next stage',
        status: 'open',
        actionTaken: 'Campaign auto-blocked on creation',
        decisionNeeded: `Provide: ${missing.join(', ')}`,
        owner: form.accountManager || 'Unassigned',
        deadline: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      }] : [],
      slaBreaches: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addCampaign(campaign);
    setNewCampaignOpen(false);
    setForm(EMPTY_FORM);
    setStep(0);
  };

  const missing = getMissingCritical();
  const willBeBlocked = missing.length > 0;

  const Field = ({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: React.ReactNode }) => (
    <div>
      <label className="block text-xs font-medium text-zinc-700 mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <div className="text-xs text-red-600 mt-0.5">{error}</div>}
    </div>
  );

  const input = (field: keyof FormData, placeholder?: string, type = 'text') => (
    <input
      type={type}
      value={form[field] as string}
      onChange={(e) => set(field, e.target.value)}
      placeholder={placeholder}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors[field] ? 'border-red-400' : 'border-zinc-300'}`}
    />
  );

  const select = (field: keyof FormData, options: string[]) => (
    <select
      value={form[field] as string}
      onChange={(e) => set(field, e.target.value)}
      className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">Select…</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-200">
          <div>
            <h2 className="font-semibold text-lg">New Campaign</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Step {step + 1} of {STEPS.length} · {STEPS[step]}
            </p>
          </div>
          <button onClick={() => setNewCampaignOpen(false)} className="p-1.5 hover:bg-zinc-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step tabs */}
        <div className="flex border-b border-zinc-200 px-5">
          {STEPS.map((s, i) => (
            <button
              key={s}
              onClick={() => i < step && setStep(i)}
              className={`py-2.5 px-3 text-xs border-b-2 mr-2 transition-colors ${
                i === step ? 'border-blue-600 text-blue-600 font-medium'
                : i < step ? 'border-transparent text-zinc-600 hover:text-zinc-900'
                : 'border-transparent text-zinc-400 cursor-not-allowed'
              }`}
            >
              {i < step ? '✓ ' : ''}{s}
            </button>
          ))}
        </div>

        {/* Blocked warning */}
        {step === 3 && willBeBlocked && (
          <div className="mx-5 mt-4 p-3 bg-orange-50 border border-orange-200 rounded flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-medium text-orange-800">Campaign will be auto-blocked</div>
              <div className="text-xs text-orange-700 mt-0.5">
                {missing.length} required field(s) missing: {missing.slice(0, 3).join(', ')}{missing.length > 3 ? ` +${missing.length - 3} more` : ''}.
                Campaign will be placed in Stage 3: Blocked – Missing Inputs.
              </div>
            </div>
          </div>
        )}
        {step === 3 && !willBeBlocked && (
          <div className="mx-5 mt-4 p-3 bg-green-50 border border-green-200 rounded flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <div className="text-xs text-green-800 font-medium">All required fields complete. Campaign will start at Stage 1: Campaign Creation / Intake.</div>
          </div>
        )}

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 0 && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Client / Company" error={errors.client} required>
                {input('client', 'e.g. Luxury Hospitality Group')}
              </Field>
              <Field label="Brand" error={errors.brand} required>
                {input('brand', 'e.g. Grand Hotel Riyadh')}
              </Field>
              <div className="col-span-2">
                <Field label="Campaign Name" error={errors.campaignName} required>
                  {input('campaignName', 'e.g. Ramadan Experience 2026')}
                </Field>
              </div>
              <Field label="Country" error={errors.country} required>
                {input('country', 'e.g. Saudi Arabia')}
              </Field>
              <Field label="City / Area" error={errors.city} required>
                {input('city', 'e.g. Riyadh')}
              </Field>
              <div className="col-span-2">
                <Field label="Campaign Objective" error={errors.objective} required>
                  <textarea
                    value={form.objective}
                    onChange={(e) => set('objective', e.target.value)}
                    placeholder="What is the primary goal of this campaign?"
                    rows={2}
                    className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${errors.objective ? 'border-red-400' : 'border-zinc-300'}`}
                  />
                </Field>
              </div>
              <Field label="Campaign Type" required>
                {select('campaignType', ['Visit', 'Delivery', 'Mix'])}
              </Field>
              <Field label="Budget Type" required>
                {select('budgetType', ['Paid', 'Gifted', 'Hybrid'])}
              </Field>
              <Field label="Budget (SAR)">
                {input('budget', 'e.g. 150000', 'number')}
              </Field>
              <Field label="Target Gender" required>
                {select('targetGender', ['M', 'F', 'Mix'])}
              </Field>
              <Field label="Target Influencer Count" error={errors.targetInfluencerCount} required>
                {input('targetInfluencerCount', 'e.g. 30', 'number')}
              </Field>
              <Field label="Target Posting Coverage Count" error={errors.targetPostingCoverageCount} required>
                {input('targetPostingCoverageCount', 'e.g. 45', 'number')}
              </Field>
              <Field label="Start Date" error={errors.startDate} required>
                {input('startDate', '', 'date')}
              </Field>
              <Field label="End Date" error={errors.endDate} required>
                {input('endDate', '', 'date')}
              </Field>
              <div className="col-span-2">
                <Field label="Platform(s)" error={errors.platforms} required>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {PLATFORMS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`px-3 py-1 rounded text-xs border transition-colors ${
                          form.platforms.includes(p)
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-zinc-700 border-zinc-300 hover:border-blue-400'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  {errors.platforms && <div className="text-xs text-red-600 mt-1">{errors.platforms}</div>}
                </Field>
              </div>
              <div className="col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="visitRequired"
                  checked={form.visitRequired}
                  onChange={(e) => set('visitRequired', e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="visitRequired" className="text-sm text-zinc-700">Visit Required</label>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Field label="Content Brief / Guidelines" error={errors.contentBrief} required>
                <textarea
                  value={form.contentBrief}
                  onChange={(e) => set('contentBrief', e.target.value)}
                  placeholder="Describe what influencers should create, key messages, and tone of voice"
                  rows={4}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </Field>
              <Field label="Required Deliverables" >
                {input('requiredDeliverables', 'e.g. Reels, Stories, In-feed posts (comma separated)')}
              </Field>
              <Field label="Mandatory Tags / Mentions / Links">
                {input('mandatoryTags', 'e.g. #BrandTag, @BrandHandle (comma separated)')}
              </Field>
              <Field label="Product / Gifting / Experience Details">
                <textarea
                  value={form.productDetails}
                  onChange={(e) => set('productDetails', e.target.value)}
                  placeholder="What will the influencer receive or experience?"
                  rows={2}
                  className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Approval Flow" error={errors.approvalFlow} required>
                  {input('approvalFlow', 'e.g. AM approval required for all content')}
                </Field>
                <Field label="Reporting Cadence">
                  {select('reportingCadence', ['Daily', 'Weekly', 'Bi-weekly', 'End-of-campaign only'])}
                </Field>
              </div>
              <Field label="Special Restrictions">
                {input('restrictions', 'e.g. No competitor mentions, no price discussion')}
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200 rounded p-3">
                Define the influencer criteria for list building. Community team will use this to source and qualify influencers.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Niche">
                  {input('niche', 'e.g. Luxury Lifestyle')}
                </Field>
                <Field label="Category">
                  {input('category', 'e.g. Travel & Hospitality')}
                </Field>
                <div className="col-span-2">
                  <Field label="Follower Range">
                    {select('followerRange', ['1K-10K', '10K-50K', '50K-200K', '100K-500K', '200K-1M', '500K-5M', '1M+', 'Any'])}
                  </Field>
                </div>
              </div>

              <div className="mt-4 bg-zinc-50 border border-zinc-200 rounded p-4">
                <h3 className="text-xs font-medium text-zinc-700 mb-2">Influencer Tracking Will Cover:</h3>
                <div className="grid grid-cols-2 gap-1 text-xs text-zinc-600">
                  {['Invited', 'Reminder 1', 'Reminder 2', 'Confirmed', 'Visit with Date', 'Actual Visit', 'Posting Coverage Received', 'Missing Coverage'].map(item => (
                    <div key={item} className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200 rounded p-3">
                Assign internal team owners and client contacts. All fields must be assigned before launch.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Account Manager" required>
                  {select('accountManager', TEAM_MEMBERS)}
                </Field>
                <Field label="Ops Lead" required>
                  {select('opsLead', TEAM_MEMBERS)}
                </Field>
                <Field label="Community">
                  {select('community', TEAM_MEMBERS)}
                </Field>
                <Field label="Coordination">
                  {select('coordination', TEAM_MEMBERS)}
                </Field>
                <Field label="Coverage">
                  {select('coverage', TEAM_MEMBERS)}
                </Field>
                <Field label="Quality">
                  {select('quality', TEAM_MEMBERS)}
                </Field>
                <div className="col-span-2">
                  <Field label="Client Owners (with actual names)">
                    {input('clientOwners', 'e.g. Mohammed Al-Saud, Rania Boutros (comma separated)')}
                  </Field>
                </div>
              </div>

              <div className="mt-4 bg-zinc-50 border border-zinc-200 rounded p-4">
                <h3 className="text-xs font-medium text-zinc-700 mb-2">Folder Structure to Create:</h3>
                <pre className="text-xs text-zinc-600 font-mono leading-relaxed">
{`Grand Community/
└── ${form.client || '[Client]'}/
    └── ${form.brand || '[Brand]'} - ${form.country || '[Country]'}/
        └── ${new Date().getFullYear()}/
            └── ${form.startDate?.substring(0,7)?.replace('-', '_') || 'MM_YYYY'}_${form.campaignType}_${form.campaignName?.replace(/ /g, '_') || '[Name]'}/
                ├── 01_Brief
                ├── 02_MOM
                ├── 03_Influencer_List
                ├── 04_Confirmations
                ├── 05_Delivery_Logistics
                ├── 06_Coverage
                ├── 07_QA
                └── 08_Reports`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-zinc-200 bg-zinc-50">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : setNewCampaignOpen(false)}
            className="px-4 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-100 transition-colors"
          >
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          <div className="flex items-center gap-3">
            {step < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className={`px-6 py-2 rounded text-sm transition-colors text-white ${
                  willBeBlocked ? 'bg-orange-600 hover:bg-orange-700' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {willBeBlocked ? 'Create (Blocked)' : 'Create Campaign'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
