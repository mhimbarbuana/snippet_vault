export interface Snippet {
  id: string;
  title: string;
  description?: string;
  language: string;
  code: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export enum ProgrammingLanguage {
  JavaScript = 'javascript',
  TypeScript = 'typescript',
  Python = 'python',
  HTML = 'html',
  CSS = 'css',
  SQL = 'sql',
  JSON = 'json',
  Bash = 'bash',
  Java = 'java',
  Go = 'go',
  Rust = 'rust',
  CPP = 'cpp',
  CSharp = 'csharp',
  PHP = 'php',
  Swift = 'swift',
  Kotlin = 'kotlin',
  Ruby = 'ruby',
  Dart = 'dart',
  Markdown = 'markdown',
  Lua = 'lua',
  Perl = 'perl',
  R = 'r',
  Scala = 'scala',
  Elixir = 'elixir',
  Haskell = 'haskell',
  ObjectiveC = 'objectivec',
  Powershell = 'powershell',
  Yaml = 'yaml',
  Solidity = 'solidity',
  Other = 'plaintext'
}

export interface AIResponse {
  text: string;
  error?: string;
}

export type AIRequestType = 'explain' | 'generate' | 'refactor' | 'translate' | 'document';

export type SortOption = 'created-desc' | 'created-asc' | 'updated-desc' | 'updated-asc' | 'title-asc' | 'title-desc';

export interface UserSettings {
  defaultLanguage: string;
  defaultSortOrder: SortOption;
}

declare global {
  var hljs: any;
  
  interface AIStudio {
    openSelectKey: () => Promise<void>;
    hasSelectedApiKey: () => Promise<boolean>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}