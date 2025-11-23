import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Sparkles, Plus, X, Code2 } from 'lucide-react';
import Editor from 'react-simple-code-editor';
import { Snippet, ProgrammingLanguage, AIRequestType } from '../types';
import { AIAssistantModal } from './AIAssistantModal';
import { getSettings } from '../services/settingsService';

interface Props {
  snippets?: Snippet[];
  onSave: (snippet: Snippet) => void;
}

export const SnippetForm: React.FC<Props> = ({ snippets, onSave }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  // Use default language from settings for new snippets
  const [language, setLanguage] = useState<string>(() => {
    return isEditMode ? ProgrammingLanguage.JavaScript : getSettings().defaultLanguage;
  });
  const [code, setCode] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [activeAITab, setActiveAITab] = useState<AIRequestType>('explain');

  useEffect(() => {
    if (isEditMode && snippets) {
      const snippet = snippets.find(s => s.id === id);
      if (snippet) {
        setTitle(snippet.title);
        setDescription(snippet.description || '');
        setLanguage(snippet.language);
        setCode(snippet.code);
        setTags(snippet.tags);
      }
    }
  }, [id, snippets, isEditMode]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const openAIModal = (tab: AIRequestType) => {
    setActiveAITab(tab);
    setIsAIModalOpen(true);
  };

  const handleAIAssist = () => {
    if (!code.trim()) {
      openAIModal('generate');
    } else {
      openAIModal('refactor');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSnippet: Snippet = {
      id: isEditMode ? id! : crypto.randomUUID(),
      title,
      description,
      language,
      code,
      tags,
      isFavorite: false,
      createdAt: isEditMode && snippets ? snippets.find(s => s.id === id)?.createdAt || Date.now() : Date.now(),
      updatedAt: Date.now(),
    };
    onSave(newSnippet);
    navigate('/snippets');
  };

  const highlightCode = (code: string) => {
    if (!window.hljs) return code;
    // Map language to hljs supported ones if needed
    const hljsLang = language === 'html' ? 'xml' : language;
    const validLang = window.hljs.getLanguage(hljsLang) ? hljsLang : 'plaintext';
    try {
      return window.hljs.highlight(code, { language: validLang }).value;
    } catch (e) {
      return code;
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {isEditMode ? 'Edit Snippet' : 'New Snippet'}
            </h1>
            <p className="text-slate-500 text-sm">
              {isEditMode ? `Updating "${title}"` : 'Create a new reusable code block'}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => openAIModal(code.trim() ? 'refactor' : 'generate')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg font-medium transition-colors border border-indigo-500/20"
          >
            <Sparkles size={18} />
            <span className="hidden sm:inline">AI Assist</span>
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20"
          >
            <Save size={18} />
            <span>Save Snippet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Editor */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 rounded-xl border border-slate-700/50 flex flex-col h-[600px] overflow-hidden shadow-xl relative">
             <div className="flex items-center justify-between px-4 py-2 bg-slate-800/50 border-b border-slate-700/50">
                <span className="text-xs font-mono text-slate-500 font-bold">CODE EDITOR</span>
                <span className="text-xs text-slate-600 font-mono px-2 py-1 bg-slate-800 rounded">{language}</span>
             </div>
             <div className="relative flex-1 overflow-y-auto bg-[#282c34]">
               <Editor
                  value={code}
                  onValueChange={code => setCode(code)}
                  highlight={highlightCode}
                  padding={20}
                  className="font-mono text-sm"
                  style={{
                    fontFamily: '"Fira Code", "Fira Mono", monospace',
                    fontSize: 14,
                    minHeight: '100%',
                  }}
                  textareaClassName="focus:outline-none"
                />
                
                {!code.trim() && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center p-6 pointer-events-auto bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-700/50 shadow-xl max-w-xs transform transition-all hover:scale-105">
                      <Code2 className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                      <h3 className="text-slate-200 font-medium mb-1">Empty Canvas?</h3>
                      <p className="text-slate-500 text-sm mb-4">Use AI to generate code from a simple description.</p>
                      <button 
                        type="button"
                        onClick={() => openAIModal('generate')}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20 w-full justify-center"
                      >
                        <Sparkles size={16} />
                        Generate Code
                      </button>
                    </div>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Sidebar Metadata */}
        <div className="space-y-6">
          <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g., Auth Middleware"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {Object.values(ProgrammingLanguage).map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                placeholder="What does this snippet do?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map(tag => (
                  <span key={tag} className="bg-indigo-500/10 text-indigo-300 px-2 py-1 rounded text-xs flex items-center gap-1 border border-indigo-500/20">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-white"><X size={12} /></button>
                  </span>
                ))}
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Add tag and press Enter"
                />
                <Plus size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>
          
          <div className="bg-indigo-900/10 border border-indigo-500/20 p-4 rounded-xl">
             <div className="flex gap-3">
               <Sparkles className="text-indigo-400 shrink-0 mt-0.5" size={18} />
               <div>
                 <h4 className="text-indigo-300 font-medium text-sm mb-1">AI Tips</h4>
                 <p className="text-xs text-indigo-200/60 leading-relaxed">
                   Use the AI Assist button to generate boilerplate code, refactor messy logic, or translate this snippet to another language automatically.
                 </p>
               </div>
             </div>
          </div>
        </div>
      </div>

      <AIAssistantModal 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        snippetCode={code}
        snippetLang={language}
        onApplyCode={(newCode) => setCode(newCode)}
        initialTab={activeAITab}
      />
    </div>
  );
};