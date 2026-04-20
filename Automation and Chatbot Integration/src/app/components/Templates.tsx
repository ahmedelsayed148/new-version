import { useState } from 'react';
import { Copy, Check, Send } from 'lucide-react';
import { mockMessageTemplates } from '../data/mockData';
import { MessageTemplate } from '../types';

const CATEGORIES = ['all', 'influencer', 'client', 'internal'] as const;
type CategoryFilter = typeof CATEGORIES[number];

export default function Templates() {
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | null>(null);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});

  const filtered = mockMessageTemplates.filter(t =>
    categoryFilter === 'all' ? true : t.category === categoryFilter
  );

  const resolveTemplate = (content: string, vars: Record<string, string>) => {
    return content.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] || `{{${key}}}`);
  };

  const hasUnresolvedVars = (content: string) => /\{\{[^}]+\}\}/.test(content);

  const handleCopy = (template: MessageTemplate) => {
    const content = language === 'en' ? template.contentEn : template.contentAr;
    const resolved = resolveTemplate(content, variableValues);
    if (hasUnresolvedVars(resolved)) {
      alert('Please fill in all variables before copying.');
      return;
    }
    navigator.clipboard.writeText(resolved);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectTemplate = (t: MessageTemplate) => {
    setSelectedTemplate(t);
    const initVars: Record<string, string> = {};
    t.variables.forEach(v => { initVars[v] = variableValues[v] || ''; });
    setVariableValues(initVars);
  };

  const categoryColor = (cat: string) => {
    if (cat === 'influencer') return 'bg-blue-100 text-blue-700';
    if (cat === 'client') return 'bg-green-100 text-green-700';
    return 'bg-zinc-100 text-zinc-700';
  };

  const currentContent = selectedTemplate
    ? (language === 'en' ? selectedTemplate.contentEn : selectedTemplate.contentAr)
    : '';
  const resolvedContent = resolveTemplate(currentContent, variableValues);
  const isReadyToSend = selectedTemplate && !hasUnresolvedVars(resolvedContent);

  return (
    <div className="p-6 max-w-[1600px] h-full">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">Message Templates</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Bilingual (EN/AR) · KSA dialect for Arabic templates</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-180px)] min-h-0">
        {/* Template list */}
        <div className="w-72 shrink-0 flex flex-col bg-white border border-zinc-200 rounded overflow-hidden">
          {/* Category filter */}
          <div className="p-3 border-b border-zinc-200 space-y-2">
            <div className="flex gap-1 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors capitalize ${
                    categoryFilter === cat ? 'bg-blue-600 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
            {filtered.map(template => (
              <button
                key={template.id}
                onClick={() => handleSelectTemplate(template)}
                className={`w-full text-left p-3 hover:bg-zinc-50 transition-colors ${selectedTemplate?.id === template.id ? 'bg-blue-50 border-l-2 border-blue-600' : ''}`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="font-medium text-sm leading-tight">{template.titleEn}</div>
                  <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${categoryColor(template.category)}`}>
                    {template.category}
                  </span>
                </div>
                <div className="text-xs text-zinc-500">{template.titleAr}</div>
                <div className="text-xs text-zinc-400 mt-1">{template.variables.length} variables</div>
              </button>
            ))}
          </div>
        </div>

        {/* Template editor / preview */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {!selectedTemplate ? (
            <div className="flex-1 bg-white border border-zinc-200 rounded flex items-center justify-center">
              <div className="text-center text-zinc-400">
                <Send className="w-8 h-8 mx-auto mb-2" />
                <div className="text-sm">Select a template to view and fill in variables</div>
              </div>
            </div>
          ) : (
            <>
              {/* Template header */}
              <div className="bg-white border border-zinc-200 rounded p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">{language === 'en' ? selectedTemplate.titleEn : selectedTemplate.titleAr}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded ${categoryColor(selectedTemplate.category)}`}>
                        {selectedTemplate.category}
                      </span>
                      <span className="text-xs text-zinc-500">{selectedTemplate.variables.length} variables required</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex border border-zinc-200 rounded overflow-hidden">
                      <button
                        onClick={() => setLanguage('en')}
                        className={`px-3 py-1.5 text-xs ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-white text-zinc-600 hover:bg-zinc-50'}`}
                      >EN</button>
                      <button
                        onClick={() => setLanguage('ar')}
                        className={`px-3 py-1.5 text-xs ${language === 'ar' ? 'bg-blue-600 text-white' : 'bg-white text-zinc-600 hover:bg-zinc-50'}`}
                      >عربي</button>
                    </div>
                    <button
                      onClick={() => handleCopy(selectedTemplate)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs transition-colors ${
                        isReadyToSend
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {copiedId === selectedTemplate.id ? (
                        <><Check className="w-3.5 h-3.5" />Copied!</>
                      ) : (
                        <><Copy className="w-3.5 h-3.5" />Copy to Send</>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 flex-1 min-h-0">
                {/* Variables panel */}
                <div className="w-64 shrink-0 bg-white border border-zinc-200 rounded flex flex-col">
                  <div className="px-4 py-3 border-b border-zinc-200">
                    <h3 className="font-medium text-sm">Fill Variables</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">All must be filled before sending</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {selectedTemplate.variables.map(v => {
                      const isFilled = !!variableValues[v];
                      return (
                        <div key={v}>
                          <label className="flex items-center gap-1 text-xs font-medium text-zinc-700 mb-1">
                            <span className={`w-1.5 h-1.5 rounded-full ${isFilled ? 'bg-green-500' : 'bg-red-400'}`} />
                            {v.replace(/_/g, ' ')}
                          </label>
                          <input
                            type="text"
                            value={variableValues[v] || ''}
                            onChange={(e) => setVariableValues(prev => ({ ...prev, [v]: e.target.value }))}
                            placeholder={`Enter ${v.replace(/_/g, ' ')}`}
                            className="w-full px-2 py-1.5 border border-zinc-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className={`px-3 py-2 border-t text-xs text-center ${isReadyToSend ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                    {isReadyToSend ? '✓ Ready to send' : '⚠ Fill all variables first'}
                  </div>
                </div>

                {/* Preview */}
                <div className="flex-1 bg-white border border-zinc-200 rounded flex flex-col min-h-0">
                  <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
                    <h3 className="font-medium text-sm">Preview</h3>
                    {!isReadyToSend && (
                      <span className="text-xs text-orange-600">Unfilled variables shown in brackets</span>
                    )}
                  </div>
                  <div className={`flex-1 overflow-y-auto p-4 ${language === 'ar' ? 'text-right' : ''}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
                    <pre className="text-sm text-zinc-800 whitespace-pre-wrap font-sans leading-relaxed">{resolvedContent}</pre>
                  </div>
                </div>
              </div>

              {/* Log warning */}
              <div className="bg-zinc-50 border border-zinc-200 rounded px-4 py-2 text-xs text-zinc-600">
                <strong>SLA Rule:</strong> Every sent message must be logged with timestamp within 5 minutes. Never send with unresolved variables.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
