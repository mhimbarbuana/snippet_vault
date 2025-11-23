import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Code, Calendar, Tag, ArrowUpDown } from 'lucide-react';
import { Snippet } from '../types';

interface Props {
  snippets: Snippet[];
  onToggleFavorite: (id: string) => void;
}

type SortOption = 'created-desc' | 'created-asc' | 'updated-desc' | 'updated-asc' | 'title-asc' | 'title-desc';

export const SnippetList: React.FC<Props> = ({ snippets, onToggleFavorite }) => {
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState('all');
  const [sortOrder, setSortOrder] = useState<SortOption>('created-desc');

  const filteredSnippets = useMemo(() => {
    const filtered = snippets.filter(s => {
      const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase()) || 
                            s.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchesLang = filterLang === 'all' || s.language === filterLang;
      return matchesSearch && matchesLang;
    });

    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'created-desc':
          return b.createdAt - a.createdAt;
        case 'created-asc':
          return a.createdAt - b.createdAt;
        case 'updated-desc':
          return b.updatedAt - a.updatedAt;
        case 'updated-asc':
          return a.updatedAt - b.updatedAt;
        default:
          return 0;
      }
    });
  }, [snippets, search, filterLang, sortOrder]);

  const languages = Array.from(new Set(snippets.map(s => s.language)));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Snippets</h1>
          <p className="text-slate-400">Manage and organize your code collection</p>
        </div>
        <Link 
          to="/snippets/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-lg shadow-indigo-500/20"
        >
          Create Snippet
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 backdrop-blur-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Search by title or tag..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-4 flex-col sm:flex-row">
          <select
            className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 min-w-[150px]"
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value)}
          >
            <option value="all">All Languages</option>
            {languages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>

          <div className="relative">
            <select
              className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 min-w-[180px] appearance-none"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOption)}
            >
              <option value="created-desc">Newest Created</option>
              <option value="created-asc">Oldest Created</option>
              <option value="updated-desc">Recently Updated</option>
              <option value="updated-asc">Oldest Updated</option>
              <option value="title-asc">Title (A-Z)</option>
              <option value="title-desc">Title (Z-A)</option>
            </select>
            <ArrowUpDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSnippets.length > 0 ? (
          filteredSnippets.map(snippet => (
            <div 
              key={snippet.id}
              className="group bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 rounded-xl p-5 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 text-xs font-mono rounded bg-slate-700/50 text-indigo-300 border border-slate-600/50 uppercase">
                    {snippet.language}
                  </span>
                </div>
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleFavorite(snippet.id);
                  }}
                  className={`p-1.5 rounded-full transition-colors ${snippet.isFavorite ? 'text-yellow-400 bg-yellow-400/10' : 'text-slate-600 hover:text-slate-400 hover:bg-slate-700'}`}
                >
                  <Star size={16} fill={snippet.isFavorite ? "currentColor" : "none"} />
                </button>
              </div>

              <Link to={`/snippets/${snippet.id}`} className="block flex-1 group-hover:no-underline">
                <h3 className="text-lg font-semibold text-slate-100 mb-2 group-hover:text-indigo-400 transition-colors line-clamp-1">
                  {snippet.title}
                </h3>
                <p className="text-slate-400 text-sm mb-4 line-clamp-2 min-h-[40px]">
                  {snippet.description || 'No description provided.'}
                </p>
                
                {/* Truncated Code Preview */}
                <div className="bg-slate-950/50 rounded-lg p-3 mb-4 font-mono text-xs text-slate-400 overflow-hidden h-32 border border-slate-700/30 relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-slate-900/90 pointer-events-none"></div>
                    <pre className="whitespace-pre-wrap break-words opacity-70">
                      {snippet.code.slice(0, 300)}
                      {snippet.code.length > 300 && '...'}
                    </pre>
                </div>
              </Link>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-700/50 text-xs text-slate-500">
                <div className="flex items-center gap-2 overflow-hidden mr-2">
                  <Tag size={12} />
                  <div className="flex gap-1 overflow-hidden">
                    {snippet.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="truncate">#{tag}</span>
                    ))}
                    {snippet.tags.length > 3 && <span>+{snippet.tags.length - 3}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 whitespace-nowrap">
                   <Calendar size={12} />
                   {new Date(snippet.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-slate-800/30 rounded-2xl border border-dashed border-slate-700">
             <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600">
                <Code size={32} />
             </div>
             <h3 className="text-xl font-medium text-slate-300 mb-2">No snippets found</h3>
             <p className="text-slate-500 max-w-sm mx-auto mb-6">Try adjusting your search terms or create a new snippet to get started.</p>
             <Link 
                to="/snippets/new"
                className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Create new snippet &rarr;
              </Link>
          </div>
        )}
      </div>
    </div>
  );
};
