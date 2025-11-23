import React, { useState, useEffect } from 'react';
import { Save, Shield, Key, CheckCircle, AlertTriangle } from 'lucide-react';
import { ProgrammingLanguage, SortOption } from '../types';
import { getSettings, saveSettings } from '../services/settingsService';

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState(getSettings());
  const [showSaveMessage, setShowSaveMessage] = useState(false);
  const [hasAIStudio, setHasAIStudio] = useState(false);

  useEffect(() => {
    setHasAIStudio(!!window.aistudio);
  }, []);

  const handleChange = (key: keyof typeof settings, value: string) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveSettings(newSettings);
    
    // Show brief save indicator
    setShowSaveMessage(true);
    setTimeout(() => setShowSaveMessage(false), 2000);
  };

  const handleUpdateKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        // Force a reload might be needed in some environments, but usually the prompt handles state
      } catch (e) {
        console.error("Failed to open key selector", e);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Settings</h1>
        <p className="text-slate-400">Configure your workspace preferences and API access.</p>
      </div>

      <div className="space-y-8">
        {/* API Access Section */}
        <section className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Shield size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">API Access</h2>
              <p className="text-sm text-slate-400">Manage connection to Google Gemini</p>
            </div>
          </div>

          <div className="grid gap-6">
            <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <h3 className="text-slate-200 font-medium">Google Gemini API</h3>
                  <p className="text-xs text-slate-500">Status: Active & Connected</p>
                </div>
              </div>
              <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                Managed by Environment
              </span>
            </div>

            <div className="bg-indigo-900/10 border border-indigo-500/20 p-4 rounded-lg flex items-start gap-3">
              <Key className="text-indigo-400 shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <h4 className="text-indigo-300 font-medium text-sm mb-1">API Key Configuration</h4>
                <p className="text-xs text-indigo-200/70 leading-relaxed mb-3">
                  Your API Key is securely handled by the application runtime environment via <code>process.env.API_KEY</code>. 
                  The application does not store your key in the browser.
                </p>
                {hasAIStudio && (
                  <button 
                    onClick={handleUpdateKey}
                    className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded transition-colors font-medium shadow-sm"
                  >
                    Update API Key
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* General Settings */}
        <section className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 backdrop-blur-sm relative overflow-hidden">
          {showSaveMessage && (
            <div className="absolute top-4 right-4 flex items-center gap-2 text-emerald-400 text-xs font-medium bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 animate-fade-in">
              <CheckCircle size={12} />
              Settings Saved
            </div>
          )}

          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Save size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">General Preferences</h2>
              <p className="text-sm text-slate-400">Customize your default editor experience</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Default Language</label>
              <p className="text-xs text-slate-500 mb-2">Pre-selected language for new snippets.</p>
              <select
                value={settings.defaultLanguage}
                onChange={(e) => handleChange('defaultLanguage', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {Object.values(ProgrammingLanguage).map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Default Sort Order</label>
              <p className="text-xs text-slate-500 mb-2">How your library is sorted by default.</p>
              <select
                value={settings.defaultSortOrder}
                onChange={(e) => handleChange('defaultSortOrder', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="created-desc">Newest Created</option>
                <option value="created-asc">Oldest Created</option>
                <option value="updated-desc">Recently Updated</option>
                <option value="updated-asc">Oldest Updated</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="title-desc">Title (Z-A)</option>
              </select>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
