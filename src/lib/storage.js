const STORAGE_KEYS = {
  TASKS: 'taskly_tasks_v1',
  SELECTED_DAY: 'taskly_selected_day_v1',
  PROFILE: 'taskly_profile_v1',
  ACCOUNTS: 'taskly_accounts_v1',
  AUTH_SESSION: 'taskly_auth_session_v1',
};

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

export function getStoredProfile(fallback) {
  const parsed = readJson(STORAGE_KEYS.PROFILE, null);
  return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
}

export function saveStoredProfile(profile) {
  writeJson(STORAGE_KEYS.PROFILE, profile);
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
