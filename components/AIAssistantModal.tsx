import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, Copy, Check, ArrowRight, Languages, Code2, FileText, Lightbulb } from 'lucide-react';
import * as GeminiService from '../services/geminiService';
import { ProgrammingLanguage, AIRequestType } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  snippetCode: string;
  snippetLang: string;
  onApplyCode?: (code: string) => void;
  initialTab?: AIRequestType;
}

export const AIAssistantModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  snippetCode, 
  snippetLang, 
  onApplyCode,
  initialTab = 'explain'
}) => {
  const [activeTab, setActiveTab] = useState<AIRequestType>(initialTab);
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [targetLang, setTargetLang] = useState<ProgrammingLanguage>(ProgrammingLanguage.Python);
  const [customPrompt, setCustomPrompt] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setResult('');
      setCustomPrompt('');
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleAction = async () => {
    setIsLoading(true);
    setResult('');
    try {
      let output = '';
      switch (activeTab) {
        case 'explain':
          output = await GeminiService.explainCode(snippetCode);
          break;
        case 'refactor':
          output = await GeminiService.refactorCode(snippetCode);
          break;
        case 'document':
          output = await GeminiService.generateDocs(snippetCode);
          break;
        case 'translate':
          output = await GeminiService.translateCode(snippetCode, targetLang);
          break;
        case 'generate':
           // For generate, we use the custom prompt.
           if(!customPrompt.trim()) {
             output = "Please enter a prompt describing the code you want to generate.";
           } else {
             output = await GeminiService.generateCode(customPrompt, snippetLang);
           }
           break;
      }
      setResult(output);
    } catch (err) {
      setResult("Error processing request. Please check your API Key or try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyToEditor = () => {
    if (onApplyCode) {
      onApplyCode(result);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
          <div className="flex items-center gap-2 text-indigo-400">
            <Sparkles size={20} />
            <h2 className="font-semibold text-lg text-slate-100">AI Assistant</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/50 overflow-x-auto">
          {(['explain', 'refactor', 'document', 'translate', 'generate'] as AIRequestType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setResult(''); }}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab 
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' 
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-900">
          
          {/* Controls based on Tab */}
          <div className="mb-6 space-y-4">
            {activeTab === 'translate' && (
               <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                 <label className="block text-slate-400 text-sm mb-2">Select Target Language:</label>
                 <select 
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value as ProgrammingLanguage)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                 >
                   {Object.values(ProgrammingLanguage).map(l => (
                     <option key={l} value={l}>{l}</option>
                   ))}
                 </select>
               </div>
            )}

            {activeTab === 'generate' && (
              <div className="space-y-4">
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                  <label className="block text-slate-400 text-sm mb-2">Describe what you need:</label>
                  <textarea 
                    className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-indigo-500 text-sm resize-none placeholder:text-slate-600"
                    placeholder="E.g., Create a React hook for fetching data with error handling..."
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                  />
                </div>
                
                <div className="bg-indigo-900/10 border border-indigo-500/20 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2 text-indigo-400">
                    <Lightbulb size={16} />
                    <h4 className="text-xs font-semibold uppercase tracking-wider">Tips for better results</h4>
                  </div>
                  <ul className="text-xs text-indigo-200/70 space-y-1.5 list-disc list-inside ml-1">
                    <li>Specify the <strong>language</strong> and <strong>libraries</strong> (e.g., "React with Tailwind").</li>
                    <li>Describe <strong>inputs</strong> and <strong>outputs</strong> clearly.</li>
                    <li>Mention <strong>constraints</strong> (e.g., "using async/await", "no external deps").</li>
                  </ul>
                  <div className="mt-3 pt-3 border-t border-indigo-500/20">
                     <span className="text-xs text-indigo-300 font-medium block mb-1">Try these examples:</span>
                     <div className="space-y-1">
                        <button 
                          onClick={() => setCustomPrompt("Create a Python function to parse a CSV file and return a list of dictionaries.")}
                          className="text-xs text-indigo-400 hover:text-indigo-300 block text-left truncate w-full transition-colors"
                        >
                          &bull; "Create a Python function to parse a CSV file..."
                        </button>
                        <button 
                          onClick={() => setCustomPrompt("Write a TypeScript utility type to extract the return type of a Promise function.")}
                          className="text-xs text-indigo-400 hover:text-indigo-300 block text-left truncate w-full transition-colors"
                        >
                          &bull; "Write a TypeScript utility type to extract..."
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'explain' && (
               <p className="text-slate-400 text-sm bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                 Analyze the current snippet and get a concise explanation of how it works.
               </p>
            )}
            {activeTab === 'refactor' && (
               <p className="text-slate-400 text-sm bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                 Rewrite the current snippet to be cleaner, more efficient, and follow best practices.
               </p>
            )}
            {activeTab === 'document' && (
               <p className="text-slate-400 text-sm bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                 Generate comprehensive documentation comments (docstrings) for the current snippet.
               </p>
            )}
            
            <button
              onClick={handleAction}
              disabled={isLoading || (activeTab === 'generate' && !customPrompt.trim())}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-lg font-medium transition-colors w-full sm:w-auto shadow-lg shadow-indigo-500/20"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : (
                activeTab === 'translate' ? <Languages size={18} /> : 
                activeTab === 'generate' ? <Code2 size={18} /> : 
                activeTab === 'document' ? <FileText size={18} /> :
                <Sparkles size={18} />
              )}
              {
                activeTab === 'generate' ? 'Generate Code' : 
                activeTab === 'translate' ? 'Translate Code' : 
                activeTab === 'refactor' ? 'Refactor Code' : 
                activeTab === 'document' ? 'Generate Docs' :
                'Explain Code'
              }
            </button>
          </div>

          {/* Result Area */}
          {result && (
            <div className="animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-300">AI Result:</h3>
                <div className="flex gap-2">
                   <button 
                     onClick={copyToClipboard}
                     className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs text-slate-300 transition-colors border border-slate-700"
                   >
                     {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                     {copied ? 'Copied' : 'Copy'}
                   </button>
                   {activeTab !== 'explain' && onApplyCode && (
                     <button 
                       onClick={applyToEditor}
                       className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded text-xs transition-colors"
                     >
                       <ArrowRight size={14} />
                       Apply to Editor
                     </button>
                   )}
                </div>
              </div>
              <div className="bg-[#282c34] rounded-lg border border-slate-700 p-4 overflow-x-auto shadow-inner">
                 <pre className="text-sm font-mono text-slate-300 whitespace-pre-wrap break-words">{result}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};