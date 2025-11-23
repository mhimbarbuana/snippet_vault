import { UserSettings, ProgrammingLanguage } from '../types';

const STORAGE_KEY = 'snippet_vault_settings';

const DEFAULT_SETTINGS: UserSettings = {
  defaultLanguage: ProgrammingLanguage.JavaScript,
  defaultSortOrder: 'created-desc',
};

export const getSettings = (): UserSettings => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(data);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: UserSettings): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};
