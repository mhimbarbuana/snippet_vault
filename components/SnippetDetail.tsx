import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, Edit2, Trash2, Calendar, Tag, Copy, Check, Sparkles, Languages, Wand2, FileText } from 'lucide-react';
import { Snippet, AIRequestType } from '../types';
import { AIAssistantModal } from './AIAssistantModal';

interface Props {
  snippets: Snippet[];
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const SnippetDetail: React.FC<Props> = ({ snippets, onDelete, onToggleFavorite }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const snippet = snippets.find(s => s.id === id);
  const [copied, setCopied] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [activeAITab, setActiveAITab] = useState<AIRequestType>('explain');
  const codeBlockRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (codeBlockRef.current && window.hljs) {
      // Remove any previous highlighting attributes to re-highlight correctly if content changes
      codeBlockRef.current.removeAttribute('data-highlighted');
      window.hljs.highlightElement(codeBlockRef.current);
    }
  }, [snippet?.code, snippet?.language]);

  if (!snippet) {
    return <div className="text-center py-20 text-slate-500">Snippet not found</div>;
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this snippet?')) {
      onDelete(snippet.id);
      navigate('/snippets');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openAIModal = (tab: AIRequestType) => {
    setActiveAITab(tab);
    setIsAIModalOpen(true);
  };

  // Map custom language names to hljs if needed
  const getHljsClass = (lang: string) => {
    if (lang === 'html') return 'language-xml';
    return `language-${lang}`;
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-6">
        <button 
          onClick={() => navigate('/snippets')} 
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Library
        </button>
        
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 uppercase tracking-wider">
                {snippet.language}
              </span>
              <span className="text-slate-500 text-xs flex items-center gap-1">
                <Calendar size={12} />
                Updated {new Date(snippet.updatedAt).toLocaleDateString()}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-slate-100 mb-3">{snippet.title}</h1>
            <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">
              {snippet.description}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => openAIModal('explain')}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-colors"
            >
              <Sparkles size={18} />
              <span className="text-sm font-medium">Explain</span>
            </button>
            
            <button
              onClick={() => openAIModal('refactor')}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-colors"
            >
              <Wand2 size={18} />
              <span className="text-sm font-medium">Refactor</span>
            </button>

            <button
              onClick={() => openAIModal('document')}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-colors"
            >
              <FileText size={18} />
              <span className="text-sm font-medium">Add Docs</span>
            </button>

            <button
              onClick={() => openAIModal('translate')}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-colors mr-2"
            >
              <Languages size={18} />
              <span className="text-sm font-medium">Translate</span>
            </button>

            <button 
              onClick={() => onToggleFavorite(snippet.id)}
              className={`p-2 rounded-lg transition-colors border ${snippet.isFavorite ? 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'}`}
              title="Toggle Favorite"
            >
              <Star size={20} fill={snippet.isFavorite ? "currentColor" : "none"} />
            </button>
            <Link 
              to={`/snippets/${snippet.id}/edit`}
              className="p-2 bg-slate-800 border border-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors"
              title="Edit Snippet"
            >
              <Edit2 size={20} />
            </Link>
            <button 
              onClick={handleDelete}
              className="p-2 bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-400/30 rounded-lg transition-colors"
              title="Delete Snippet"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-6">
          {snippet.tags.map(tag => (
            <span key={tag} className="flex items-center gap-1 text-sm text-slate-400 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
              <Tag size={12} />
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Code Block */}
      <div className="relative group">
        <div className="absolute right-4 top-4 flex gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
           <button 
             onClick={() => openAIModal('explain')}
             className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-medium rounded shadow-lg backdrop-blur-sm transition-colors"
           >
             <Sparkles size={14} />
             Explain
           </button>
           <button 
             onClick={() => openAIModal('refactor')}
             className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-medium rounded shadow-lg backdrop-blur-sm transition-colors"
           >
             <Wand2 size={14} />
             Refactor
           </button>
           <button 
             onClick={() => openAIModal('document')}
             className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-medium rounded shadow-lg backdrop-blur-sm transition-colors"
           >
             <FileText size={14} />
             Add Docs
           </button>
           <button 
             onClick={() => openAIModal('translate')}
             className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white text-xs font-medium rounded shadow-lg backdrop-blur-sm transition-colors"
           >
             <Languages size={14} />
             Translate
           </button>
           <button 
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/80 hover:bg-slate-600 text-white text-xs font-medium rounded shadow-lg backdrop-blur-sm transition-colors"
          >
            {copied ? <Check size={14} className="text-emerald-400"/> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        
        <div className="rounded-xl overflow-hidden border border-slate-700/50 shadow-2xl bg-[#282c34]">
          <div className="flex items-center px-4 py-2 bg-slate-800/30 border-b border-slate-800">
             <div className="flex gap-1.5">
               <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
               <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
             </div>
          </div>
          <div className="p-0 overflow-x-auto">
            <pre className="m-0 p-6">
              <code 
                ref={codeBlockRef}
                className={`font-mono text-sm leading-relaxed tab-4 ${getHljsClass(snippet.language)}`}
              >
                {snippet.code}
              </code>
            </pre>
          </div>
        </div>
      </div>
      
      <AIAssistantModal 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        snippetCode={snippet.code}
        snippetLang={snippet.language}
        initialTab={activeAITab}
      />
    </div>
  );
};