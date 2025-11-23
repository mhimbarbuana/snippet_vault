import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SnippetList } from './components/SnippetList';
import { SnippetForm } from './components/SnippetForm';
import { SnippetDetail } from './components/SnippetDetail';
import { Settings } from './components/Settings';
import { Snippet } from './types';
import { getSnippets, saveSnippet, deleteSnippet, toggleFavorite } from './services/snippetService';

const AppContent: React.FC = () => {
  // Global State for Snippets
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    setSnippets(getSnippets());
  }, [refreshTrigger]);

  const handleSave = (snippet: Snippet) => {
    saveSnippet(snippet);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDelete = (id: string) => {
    deleteSnippet(id);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleToggleFavorite = (id: string) => {
    toggleFavorite(id);
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/snippets" replace />} />
        <Route 
          path="snippets" 
          element={
            <SnippetList 
              snippets={snippets} 
              onToggleFavorite={handleToggleFavorite} 
            />
          } 
        />
        <Route 
          path="snippets/new" 
          element={<SnippetForm onSave={handleSave} />} 
        />
        <Route 
          path="snippets/:id" 
          element={
            <SnippetDetail 
              snippets={snippets} 
              onDelete={handleDelete} 
              onToggleFavorite={handleToggleFavorite}
            />
          } 
        />
        <Route 
          path="snippets/:id/edit" 
          element={<SnippetForm onSave={handleSave} snippets={snippets} />} 
        />
        <Route 
          path="settings" 
          element={<Settings />} 
        />
      </Route>
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;