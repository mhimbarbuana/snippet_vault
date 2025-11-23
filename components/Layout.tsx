import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Layout as LayoutIcon, PlusCircle, Github, Settings, Code2 } from 'lucide-react';

export const Layout: React.FC = () => {
  return (
    <div className="flex h-screen bg-background text-slate-300">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-700/50 flex flex-col bg-slate-900/50 backdrop-blur-sm">
        <div className="p-6 border-b border-slate-700/50 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Code2 size={20} />
          </div>
          <span className="text-xl font-bold text-slate-100 tracking-tight">SnippetVault</span>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavLink 
            to="/snippets" 
            end
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20' : 'hover:bg-slate-800/50 hover:text-slate-100'
              }`
            }
          >
            <LayoutIcon size={18} />
            Library
          </NavLink>
          <NavLink 
            to="/snippets/new" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20' : 'hover:bg-slate-800/50 hover:text-slate-100'
              }`
            }
          >
            <PlusCircle size={18} />
            New Snippet
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-700/50 space-y-2">
           <NavLink 
            to="/settings" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 w-full ${
                isActive ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20' : 'hover:bg-slate-800/50 hover:text-slate-100 text-slate-400'
              }`
            }
          >
            <Settings size={18} />
            Settings
          </NavLink>
          <div className="flex items-center gap-3 px-4 py-2 w-full text-xs text-slate-500">
            <Github size={14} />
            v1.1.0
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        <header className="h-16 border-b border-slate-700/50 flex items-center justify-between px-8 bg-background/95 backdrop-blur z-10">
          <h2 className="text-sm font-medium text-slate-500">
            Workspace / My Collection
          </h2>
          <div className="flex items-center gap-4">
             {/* Header Actions could go here */}
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          <Outlet />
        </div>
      </main>
    </div>
  );
};