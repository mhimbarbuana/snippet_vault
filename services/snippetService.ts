import { Snippet } from '../types';

const STORAGE_KEY = 'snippet_vault_data';

// Seed data to show on first load if empty
const SEED_DATA: Snippet[] = [
  {
    id: '1',
    title: 'React Functional Component',
    language: 'typescript',
    description: 'A basic template for a React functional component with typed props.',
    code: `import React from 'react';\n\ninterface Props {\n  title: string;\n}\n\nexport const MyComponent: React.FC<Props> = ({ title }) => {\n  return <div>{title}</div>;\n};`,
    tags: ['react', 'component', 'template'],
    isFavorite: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: '2',
    title: 'Array Deduplication',
    language: 'javascript',
    description: 'Remove duplicates from an array using Set.',
    code: `const unique = (arr) => [...new Set(arr)];\n\nconsole.log(unique([1, 2, 2, 3])); // [1, 2, 3]`,
    tags: ['array', 'utils', 'es6'],
    isFavorite: false,
    createdAt: Date.now() - 100000,
    updatedAt: Date.now() - 100000,
  }
];

export const getSnippets = (): Snippet[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  }
  return JSON.parse(data);
};

export const getSnippetById = (id: string): Snippet | undefined => {
  const snippets = getSnippets();
  return snippets.find(s => s.id === id);
};

export const saveSnippet = (snippet: Snippet): void => {
  const snippets = getSnippets();
  const index = snippets.findIndex(s => s.id === snippet.id);
  
  if (index >= 0) {
    snippets[index] = { ...snippet, updatedAt: Date.now() };
  } else {
    snippets.push({ ...snippet, createdAt: Date.now(), updatedAt: Date.now() });
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
};

export const deleteSnippet = (id: string): void => {
  const snippets = getSnippets();
  const filtered = snippets.filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const toggleFavorite = (id: string): void => {
  const snippets = getSnippets();
  const index = snippets.findIndex(s => s.id === id);
  if (index >= 0) {
    snippets[index].isFavorite = !snippets[index].isFavorite;
    snippets[index].updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
  }
};
