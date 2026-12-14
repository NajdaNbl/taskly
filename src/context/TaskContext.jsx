import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_TASKS } from '../data/initialTasks';
import {
  deleteAttachmentBlob,
  deleteAttachmentBlobs,
  detectInitialLanguage,
  getStoredLanguage,
  getStoredProfile,
  getStoredSelectedDate,
  getStoredTasks,
  loginOfflineAccount,
  logoutOfflineAccount,
  registerOfflineAccount,
  saveStoredLanguage,
  saveStoredProfile,
  saveStoredSelectedDate,
  saveStoredTasks,
  shouldAutoLogin,
} from '../lib/storage';
import { getTodayParts, toIsoDateKey } from '../utils/calendarDates';
import {
  getNow,
  getTaskStatus,
  isTaskActiveToday,
  migrateStoredTask,
  migrateStoredTasks,
  TASK_STATUS,
  toIsoDateKeyFromDate,
} from '../utils/taskStatus';
import { TaskContext } from './taskContextObject';

const DEFAULT_PROFILE = {
  name: '',
  role: '',
  email: '',
  phone: '',
  avatar: '',
  avatarSeed: '',
  avatarStyle: 'fun-emoji',
  avatarBg: '',
  language: getStoredLanguage(detectInitialLanguage()),
  reminderEnabled: false,
  notificationsEnabled: false,
};

const PRIORITY_TO_ACCENT = {
  tinggi: 'orange',
  sedang: 'emerald',
  rendah: 'blue',
};

function toLegacyStatusField(canonicalStatus) {
  if (canonicalStatus === TASK_STATUS.COMPLETED) return 'completed';
  if (canonicalStatus === TASK_STATUS.OVERDUE) return 'overdue';
  return 'in_progress';
}

export function TaskProvider({ children }) {
  const [now, setNow] = useState(() => getNow());
  const todayIso = useMemo(() => toIsoDateKeyFromDate(now), [now]);
  const prevTodayIsoRef = useRef(todayIso);

  const [tasks, setTasks] = useState(() =>
    migrateStoredTasks(getStoredTasks(INITIAL_TASKS), getNow()),
  );
  const [selectedDate, setSelectedDateState] = useState(() =>
    getStoredSelectedDate(toIsoDateKeyFromDate(getNow())),
  );
  const [profile, setProfile] = useState(() => getStoredProfile(DEFAULT_PROFILE));
  const [onboardingStage, setOnboardingStage] = useState('splash');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);
  const pendingAddTaskToastRef = useRef('');

  const refreshNow = useCallback(() => {
    const nextNow = getNow();
    setNow(nextNow);
  }, []);

  // Refresh "now" every 1 minute, on visibilitychange/focus, and right at midnight rollover
  useEffect(() => {
    let minuteIntervalId = null;
    let minuteAlignTimeoutId = null;
    let midnightTimeoutId = null;

    const scheduleMinuteRefresh = () => {
      const current = getNow();
      const msIntoMinute = current.getSeconds() * 1000 + current.getMilliseconds();
      const delayToNextMinute = Math.max(250, 60_000 - msIntoMinute + 25);

      minuteAlignTimeoutId = window.setTimeout(() => {
        refreshNow();
        minuteIntervalId = window.setInterval(() => {
          refreshNow();
        }, 60_000);
      }, delayToNextMinute);
    };

    const scheduleMidnightRefresh = () => {
      const current = getNow();
      const nextMidnight = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1,
        0,
        0,
        0,
        50,
      );
      const delayToMidnight = Math.max(250, nextMidnight.getTime() - current.getTime());

      midnightTimeoutId = window.setTimeout(() => {
        refreshNow();
        scheduleMidnightRefresh();
      }, delayToMidnight);
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        refreshNow();
      }
    };

    scheduleMinuteRefresh();
    scheduleMidnightRefresh();

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pageshow', handleVisibilityOrFocus);

    return () => {
      if (minuteAlignTimeoutId) window.clearTimeout(minuteAlignTimeoutId);
      if (minuteIntervalId) window.clearInterval(minuteIntervalId);
      if (midnightTimeoutId) window.clearTimeout(midnightTimeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pageshow', handleVisibilityOrFocus);
    };
  }, [refreshNow]);

  // Advance selectedDate to new todayIso automatically when calendar day rolls over
  useEffect(() => {
    const prevToday = prevTodayIsoRef.current;
    if (prevToday !== todayIso) {
      prevTodayIsoRef.current = todayIso;
      setSelectedDateState((prevSelected) =>
        prevSelected === prevToday ? todayIso : prevSelected,
      );
    }
  }, [todayIso]);

  useEffect(() => {
    saveStoredTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveStoredSelectedDate(selectedDate, todayIso);
  }, [selectedDate, todayIso]);

  useEffect(() => {
    saveStoredProfile(profile);
    if (profile?.language) {
      saveStoredLanguage(profile.language);
      document.documentElement.lang = profile.language === 'English' ? 'en' : 'id';
    }
  }, [profile]);

  const setSelectedDate = useCallback(
    (value) => {
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        setSelectedDateState(value);
        return;
      }
      const numericDay = Number(value);
      if (Number.isFinite(numericDay) && numericDay >= 1 && numericDay <= 31) {
        const currentToday = getTodayParts(getNow());
        const maxDay = new Date(
          currentToday.year,
          currentToday.monthIndex + 1,
          0,
        ).getDate();
        const clamped = Math.min(Math.trunc(numericDay), maxDay);
        setSelectedDateState(
          toIsoDateKey(currentToday.year, currentToday.monthIndex, clamped),
        );
      }
    },
    [],
  );

  const selectedDay = useMemo(() => {
    const parts = String(selectedDate).split('-');
    return parts.length === 3 ? String(Number(parts[2])) : String(getTodayParts(now).day);
  }, [selectedDate, now]);

  const updateProfile = (patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const completeSplash = () => {
    setOnboardingStage(shouldAutoLogin() ? 'app' : 'welcome');
  };

  const goToLogin = () => {
    setOnboardingStage('login');
  };

  const loginUser = ({ identifier, password, rememberMe }) => {
    const result = loginOfflineAccount({ identifier, password, rememberMe });
    if (!result.ok) return result;
    if (result.account?.name) {
      setProfile((prev) => ({
        ...prev,
        name: result.account.name,
        ...(result.account.identifier.includes('@')
          ? { email: result.account.identifier }
          : {}),
      }));
    }
    setOnboardingStage('loading');
    return result;
  };

  const registerUser = ({ name, identifier, password, rememberMe }) => {
    const result = registerOfflineAccount({ name, identifier, password, rememberMe });
    if (!result.ok) return result;
    setProfile((prev) => ({
      ...prev,
      name: result.account.name,
      ...(result.account.identifier.includes('@')
        ? { email: result.account.identifier }
        : {}),
    }));
    setOnboardingStage('loading');
    return result;
  };

  const completeLoading = () => {
    setOnboardingStage('app');
  };

  const logoutUser = () => {
    logoutOfflineAccount();
    setOnboardingStage('login');
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2600);
  };

  const openAddTask = () => {
    pendingAddTaskToastRef.current = '';
    setIsAddTaskOpen(true);
  };

  const closeAddTask = (afterCloseToast) => {
    if (typeof afterCloseToast === 'string' && afterCloseToast) {
      pendingAddTaskToastRef.current = afterCloseToast;
    }
    setIsAddTaskOpen(false);
  };

  const flushPendingAddTaskToast = () => {
    if (pendingAddTaskToastRef.current) {
      const msg = pendingAddTaskToastRef.current;
      pendingAddTaskToastRef.current = '';
      showToast(msg);
    }
  };

  const activeTaskCount = useMemo(
    () => tasks.filter((task) => isTaskActiveToday(task, now)).length,
    [tasks, now],
  );

  const completedTaskCount = useMemo(
    () => tasks.filter((task) => getTaskStatus(task, now) === TASK_STATUS.COMPLETED).length,
    [tasks, now],
  );

  const unfinishedTaskCount = useMemo(
    () => tasks.filter((task) => getTaskStatus(task, now) !== TASK_STATUS.COMPLETED).length,
    [tasks, now],
  );

  const addTask = ({
    title,
    category,
    priority = 'tinggi',
    accent,
    dayDate,
    fullDate,
    timeLabel,
    hasTime = true,
    startIso,
    endIso,
    description = '',
    subtasks = [],
    attachments = [],
    progress = 0,
    completed = false,
  }) => {
    const currentNow = getNow();
    const resolvedAccent = accent || PRIORITY_TO_ACCENT[priority] || 'orange';
    const iconByAccent = {
      orange: 'flame',
      emerald: 'target',
      blue: 'leaf',
      red: 'alert',
    };

    const today = getTodayParts(currentNow);
    const resolvedFullDate =
      fullDate ||
      selectedDate ||
      toIsoDateKey(today.year, today.monthIndex, Number(dayDate) || today.day);
    const resolvedDayDate = String(
      Number(resolvedFullDate.split('-')[2]) || dayDate || today.day,
    );

    const normalizedSubtasks = (Array.isArray(subtasks) ? subtasks : []).map((sub, idx) => ({
      ...sub,
      id: sub?.id ? String(sub.id) : `sub-${currentNow.getTime()}-${idx}`,
      done: Boolean(sub.done),
    }));

    const isDone = Boolean(completed) || Number(progress) >= 100;
    const resolvedTimeLabel =
      hasTime === false
        ? ''
        : timeLabel !== undefined
          ? String(timeLabel)
          : '10:40 - 12:30';

    const rawNewTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      category: category?.trim() || 'Tugas Kuliah',
      priority,
      accent: resolvedAccent,
      iconType: iconByAccent[resolvedAccent] || 'target',
      description: description.trim(),
      subtasks: normalizedSubtasks,
      attachments: Array.isArray(attachments) ? attachments : [],
      progress: Number(progress) || 0,
      completed: isDone,
      completedAt: isDone ? currentNow.toISOString() : null,
      timeLabel: resolvedTimeLabel,
      hasTime: hasTime !== false && resolvedTimeLabel.trim() !== '',
      dayDate: resolvedDayDate,
      fullDate: resolvedFullDate,
      ...(startIso ? { startIso } : {}),
      ...(endIso ? { endIso } : {}),
      showInCards: true,
      showInTimeline: true,
    };

    const newTask = migrateStoredTask(rawNewTask, currentNow);
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const applyUncompleteState = (task, currentNow) => {
    const existingSubtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
    const allWereDone =
      existingSubtasks.length > 0 && existingSubtasks.every((sub) => Boolean(sub.done));
    const nextSubtasks = allWereDone
      ? existingSubtasks.map((sub) => ({ ...sub, done: false }))
      : existingSubtasks;
    const total =
      nextSubtasks.length > 0
        ? nextSubtasks.length
        : typeof task.subtasksTotal === 'number'
          ? task.subtasksTotal
          : 0;
    const doneCount =
      nextSubtasks.length > 0 ? nextSubtasks.filter((s) => s.done).length : 0;
    const nextProgress =
      nextSubtasks.length > 0
        ? Math.round((doneCount / nextSubtasks.length) * 100)
        : 0;

    const candidate = {
      ...task,
      completed: false,
      completedAt: null,
      subtasks: nextSubtasks,
      subtasksTotal: total,
      subtasksDone: doneCount,
      progress: nextProgress,
    };
    const recalculated = getTaskStatus(candidate, currentNow);
    return {
      ...candidate,
      status: toLegacyStatusField(recalculated),
    };
  };

  const applyCompleteState = (task, currentNow) => {
    const nextSubtasks = (task.subtasks || []).map((sub) => ({ ...sub, done: true }));
    const total =
      nextSubtasks.length > 0
        ? nextSubtasks.length
        : typeof task.subtasksTotal === 'number'
          ? task.subtasksTotal
          : 0;
    return {
      ...task,
      completed: true,
      completedAt: currentNow.toISOString(),
      status: 'completed',
      progress: 100,
      subtasks: nextSubtasks,
      subtasksTotal: total,
      subtasksDone: total,
    };
  };

  const updateTaskProgress = (id, nextProgress) => {
    const currentNow = getNow();
    const clamped = Math.max(0, Math.min(100, Number(nextProgress)));
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        if (clamped >= 100) {
          return applyCompleteState(task, currentNow);
        }
        const total =
          Array.isArray(task.subtasks) && task.subtasks.length > 0
            ? task.subtasks.length
            : typeof task.subtasksTotal === 'number'
              ? task.subtasksTotal
              : 0;
        const nextSubtasksDone =
          total > 0 ? Math.round((clamped / 100) * total) : 0;
        const candidate = {
          ...task,
          completed: false,
          completedAt: null,
          progress: clamped,
          subtasksTotal: total,
          subtasksDone: nextSubtasksDone,
        };
        return {
          ...candidate,
          status: toLegacyStatusField(getTaskStatus(candidate, currentNow)),
        };
      }),
    );
  };

  const toggleSubtask = (taskId, subtaskId) => {
    const currentNow = getNow();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextSubtasks = (task.subtasks || []).map((sub) =>
          sub.id === subtaskId ? { ...sub, done: !sub.done } : sub,
        );
        const total = nextSubtasks.length;
        const doneCount = nextSubtasks.filter((s) => s.done).length;
        const nextProgress = total > 0 ? Math.round((doneCount / total) * 100) : task.progress;
        const isAllDone = total > 0 && doneCount === total;

        const candidate = {
          ...task,
          subtasks: nextSubtasks,
          subtasksTotal: total,
          subtasksDone: doneCount,
          progress: isAllDone ? 100 : nextProgress,
          completed: isAllDone,
          completedAt: isAllDone
            ? task.completedAt || currentNow.toISOString()
            : null,
        };
        const recalculated = getTaskStatus(candidate, currentNow);

        return {
          ...candidate,
          status: toLegacyStatusField(recalculated),
        };
      }),
    );
  };

  const completeTask = (taskId) => {
    const currentNow = getNow();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return applyCompleteState(task, currentNow);
      }),
    );
  };

  const uncompleteTask = (taskId) => {
    const currentNow = getNow();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return applyUncompleteState(task, currentNow);
      }),
    );
  };

  const rescheduleTask = (taskId, schedule) => {
    const currentNow = getNow();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextFullDate = schedule.fullDate || task.fullDate;
        const nextTimeLabel =
          schedule.hasTime === false
            ? ''
            : schedule.timeLabel !== undefined
              ? schedule.timeLabel
              : task.timeLabel;
        const updated = migrateStoredTask(
          {
            ...task,
            dayDate: String(
              schedule.dayDate || Number(String(nextFullDate).split('-')[2]) || task.dayDate,
            ),
            fullDate: nextFullDate,
            timeLabel: nextTimeLabel,
            hasTime: schedule.hasTime !== false && String(nextTimeLabel || '').trim() !== '',
            startIso: schedule.startIso || undefined,
            endIso: schedule.endIso || undefined,
          },
          currentNow,
        );
        return updated;
      }),
    );
  };

  const toggleTaskComplete = (id) => {
    const currentNow = getNow();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const currentlyCompleted =
          getTaskStatus(task, currentNow) === TASK_STATUS.COMPLETED;
        return currentlyCompleted
          ? applyUncompleteState(task, currentNow)
          : applyCompleteState(task, currentNow);
      }),
    );
  };

  const addTaskAttachments = (taskId, newMetas = []) => {
    if (!Array.isArray(newMetas) || newMetas.length === 0) return;
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const current = Array.isArray(task.attachments) ? task.attachments : [];
        return {
          ...task,
          attachments: [...current, ...newMetas].slice(0, 5),
        };
      }),
    );
  };

  const removeTaskAttachment = (taskId, attachmentId) => {
    deleteAttachmentBlob(attachmentId).catch(() => {});
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const current = Array.isArray(task.attachments) ? task.attachments : [];
        return {
          ...task,
          attachments: current.filter((att) => att.id !== attachmentId),
        };
      }),
    );
  };

  const deleteTask = (id) => {
    const target = tasks.find((task) => task.id === id);
    if (target && Array.isArray(target.attachments) && target.attachments.length > 0) {
      deleteAttachmentBlobs(target.attachments.map((att) => att.id)).catch(() => {});
    }
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const resetTasks = () => {
    const currentNow = getNow();
    setTasks(INITIAL_TASKS);
    setSelectedDateState(toIsoDateKeyFromDate(currentNow));
  };

  return (
    <TaskContext.Provider
      value={{
        now,
        todayIso,
        tasks,
        activeTaskCount,
        completedTaskCount,
        unfinishedTaskCount,
        selectedDate,
        setSelectedDate,
        selectedDay,
        setSelectedDay: setSelectedDate,
        profile,
        updateProfile,
        isAddTaskOpen,
        openAddTask,
        closeAddTask,
        flushPendingAddTaskToast,
        toastMessage,
        showToast,
        addTask,
        updateTaskProgress,
        toggleSubtask,
        completeTask,
        uncompleteTask,
        rescheduleTask,
        toggleTaskComplete,
        addTaskAttachments,
        removeTaskAttachment,
        deleteTask,
        resetTasks,
        onboardingStage,
        completeSplash,
        goToLogin,
        loginUser,
        registerUser,
        completeLoading,
        logoutUser,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}
