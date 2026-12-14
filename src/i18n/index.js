import { useCallback } from 'react';
import { useTasks } from '../context/useTasks';
import en from './en';
import id from './id';

export const DICTIONARIES = {
  Indonesia: id,
  English: en,
};

export function normalizeLanguage(language) {
  if (language === 'English' || language === 'en') return 'English';
  return 'Indonesia';
}

export function getLocale(language) {
  return normalizeLanguage(language) === 'English' ? 'en-US' : 'id-ID';
}

function getByPath(obj, path) {
  const parts = String(path || '').split('.');
  let current = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return undefined;
    }
  }
  return current;
}

export function translate(language, key, params = {}) {
  const lang = normalizeLanguage(language);
  const dict = DICTIONARIES[lang] || id;
  let template = getByPath(dict, key);
  if (template === undefined) {
    template = getByPath(id, key);
  }
  if (typeof template !== 'string') {
    return key;
  }
  return template.replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined && params[token] !== null ? String(params[token]) : `{${token}}`,
  );
}

export function useT() {
  const { profile } = useTasks();
  const language = normalizeLanguage(profile?.language);
  const locale = getLocale(language);

  const t = useCallback(
    (key, params) => translate(language, key, params),
    [language],
  );

  return {
    t,
    language,
    locale,
    isEnglish: language === 'English',
  };
}
