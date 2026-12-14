const STORAGE_KEYS = {
  TASKS: 'taskly_tasks_v1',
  SELECTED_DAY: 'taskly_selected_day_v1',
  SELECTED_DATE: 'taskly_selected_date_v2',
  PROFILE: 'taskly_profile_v1',
  LANGUAGE: 'taskly_language_v1',
  ACCOUNTS: 'taskly_accounts_v1',
  AUTH_SESSION: 'taskly_auth_session_v1',
};

export function detectInitialLanguage() {
  if (typeof navigator !== 'undefined') {
    const raw =
      navigator.language ||
      (Array.isArray(navigator.languages) ? navigator.languages[0] : '') ||
      '';
    const lower = raw.toLowerCase();
    if (lower.startsWith('en')) return 'English';
    if (lower.startsWith('id')) return 'Indonesia';
  }
  return 'Indonesia';
}

export function getStoredLanguage(fallback = detectInitialLanguage()) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    if (raw === 'English' || raw === 'Indonesia') return raw;
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredLanguage(language) {
  if (language !== 'English' && language !== 'Indonesia') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
  } catch {
    // Ignore storage errors
  }
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getStoredTasks(fallback = []) {
  const parsed = readJson(STORAGE_KEYS.TASKS, null);
  return Array.isArray(parsed) ? parsed : fallback;
}

export function saveStoredTasks(tasks) {
  writeJson(STORAGE_KEYS.TASKS, tasks);
}

export function getStoredSelectedDay(fallback = 1) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SELECTED_DAY);
    return raw ? Number(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredSelectedDay(day) {
  try {
    window.localStorage.setItem(STORAGE_KEYS.SELECTED_DAY, String(day));
  } catch {
    // Ignore storage errors
  }
}

export function getStoredSelectedDate(todayIso) {
  const parsed = readJson(STORAGE_KEYS.SELECTED_DATE, null);
  if (
    parsed &&
    typeof parsed === 'object' &&
    typeof parsed.selectedDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(parsed.selectedDate) &&
    parsed.savedOnToday === todayIso
  ) {
    return parsed.selectedDate;
  }
  return todayIso;
}

export function saveStoredSelectedDate(selectedDate, todayIso) {
  if (typeof selectedDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
    return;
  }
  writeJson(STORAGE_KEYS.SELECTED_DATE, {
    selectedDate,
    savedOnToday: todayIso,
  });
  const dayPart = Number(selectedDate.split('-')[2]);
  if (Number.isFinite(dayPart) && dayPart >= 1) {
    saveStoredSelectedDay(dayPart);
  }
}

export function getStoredProfile(fallback) {
  const parsed = readJson(STORAGE_KEYS.PROFILE, null);
  const storedLang = getStoredLanguage(fallback?.language || detectInitialLanguage());
  if (parsed && typeof parsed === 'object') {
    return {
      ...fallback,
      ...parsed,
      language: parsed.language || storedLang,
    };
  }
  return { ...fallback, language: storedLang };
}

export function saveStoredProfile(profile) {
  writeJson(STORAGE_KEYS.PROFILE, profile);
  if (profile?.language) {
    saveStoredLanguage(profile.language);
  }
}

export function getStoredAccounts() {
  const parsed = readJson(STORAGE_KEYS.ACCOUNTS, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveStoredAccounts(accounts) {
  writeJson(STORAGE_KEYS.ACCOUNTS, accounts);
}

export function getStoredAuthSession() {
  const parsed = readJson(STORAGE_KEYS.AUTH_SESSION, null);
  if (!parsed || typeof parsed !== 'object') {
    return { isAuthenticated: false, rememberMe: false, currentUserId: null };
  }
  return {
    isAuthenticated: Boolean(parsed.isAuthenticated),
    rememberMe: Boolean(parsed.rememberMe),
    currentUserId: parsed.currentUserId || null,
  };
}

export function saveStoredAuthSession(session) {
  writeJson(STORAGE_KEYS.AUTH_SESSION, {
    isAuthenticated: Boolean(session?.isAuthenticated),
    rememberMe: Boolean(session?.rememberMe),
    currentUserId: session?.currentUserId || null,
  });
}

export function registerOfflineAccount({ name, identifier, password, rememberMe = true }) {
  const trimmedName = name.trim();
  const trimmedIdentifier = identifier.trim();
  const accounts = getStoredAccounts();

  const existingIndex = accounts.findIndex(
    (acc) => acc.identifier.toLowerCase() === trimmedIdentifier.toLowerCase()
  );

  const account = {
    id: existingIndex >= 0 ? accounts[existingIndex].id : `user-${Date.now()}`,
    name: trimmedName,
    identifier: trimmedIdentifier,
    password,
    createdAt: existingIndex >= 0 ? accounts[existingIndex].createdAt : new Date().toISOString(),
  };

  const nextAccounts =
    existingIndex >= 0
      ? accounts.map((acc, idx) => (idx === existingIndex ? account : acc))
      : [...accounts, account];

  saveStoredAccounts(nextAccounts);
  saveStoredAuthSession({
    isAuthenticated: true,
    rememberMe: Boolean(rememberMe),
    currentUserId: account.id,
  });

  return { ok: true, account };
}

export function loginOfflineAccount({ identifier, password, rememberMe = false }) {
  const accounts = getStoredAccounts();
  if (accounts.length === 0) {
    return {
      ok: false,
      code: 'NO_ACCOUNT',
      message: 'Akun belum terdaftar, silakan daftar dulu',
    };
  }

  const normalized = identifier.trim().toLowerCase();
  const matched = accounts.find(
    (acc) =>
      acc.identifier.toLowerCase() === normalized ||
      acc.name.toLowerCase() === normalized
  );

  if (!matched) {
    return {
      ok: false,
      code: 'NOT_FOUND',
      message: 'Akun belum terdaftar, silakan daftar dulu',
    };
  }

  if (matched.password !== password) {
    return {
      ok: false,
      code: 'WRONG_PASSWORD',
      message: 'Kata sandi tidak sesuai',
    };
  }

  saveStoredAuthSession({
    isAuthenticated: true,
    rememberMe: Boolean(rememberMe),
    currentUserId: matched.id,
  });

  return { ok: true, account: matched };
}

export function logoutOfflineAccount() {
  saveStoredAuthSession({
    isAuthenticated: false,
    rememberMe: false,
    currentUserId: null,
  });
}

export function shouldAutoLogin() {
  const session = getStoredAuthSession();
  if (!session.isAuthenticated || !session.rememberMe || !session.currentUserId) {
    return false;
  }
  const accounts = getStoredAccounts();
  return accounts.some((acc) => acc.id === session.currentUserId);
}

const ATTACHMENT_DB_NAME = 'taskly_attachments_db';
const ATTACHMENT_STORE_NAME = 'attachments';

function openAttachmentDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const request = window.indexedDB.open(ATTACHMENT_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ATTACHMENT_STORE_NAME)) {
        db.createObjectStore(ATTACHMENT_STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Gagal membuka IndexedDB'));
  });
}

export async function saveAttachmentBlob(id, blob) {
  const db = await openAttachmentDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTACHMENT_STORE_NAME, 'readwrite');
    tx.objectStore(ATTACHMENT_STORE_NAME).put({
      id,
      blob,
      mimeType: blob.type || 'application/octet-stream',
      updatedAt: Date.now(),
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Gagal menyimpan lampiran'));
    };
  });
}

export async function getAttachmentBlob(id) {
  if (!id) return null;
  const db = await openAttachmentDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTACHMENT_STORE_NAME, 'readonly');
    const req = tx.objectStore(ATTACHMENT_STORE_NAME).get(id);
    req.onsuccess = () => {
      db.close();
      resolve(req.result?.blob || null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error('Gagal membaca lampiran'));
    };
  });
}

export async function deleteAttachmentBlob(id) {
  if (!id) return;
  const db = await openAttachmentDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTACHMENT_STORE_NAME, 'readwrite');
    tx.objectStore(ATTACHMENT_STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Gagal menghapus lampiran'));
    };
  });
}

export async function deleteAttachmentBlobs(ids = []) {
  const validIds = (ids || []).filter(Boolean);
  if (validIds.length === 0) return;
  const db = await openAttachmentDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ATTACHMENT_STORE_NAME, 'readwrite');
    const store = tx.objectStore(ATTACHMENT_STORE_NAME);
    validIds.forEach((id) => store.delete(id));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Gagal menghapus lampiran'));
    };
  });
}
