import { useEffect, useRef, useState } from 'react';
import { INITIAL_TASKS } from '../data/initialTasks';
import {
  deleteAttachmentBlob,
  deleteAttachmentBlobs,
  detectInitialLanguage,
  getStoredLanguage,
  getStoredProfile,
  getStoredSelectedDay,
  getStoredTasks,
  loginOfflineAccount,
  logoutOfflineAccount,
  registerOfflineAccount,
  saveStoredLanguage,
  saveStoredProfile,
  saveStoredSelectedDay,
  saveStoredTasks,
  shouldAutoLogin,
} from '../lib/storage';
import { getTodayParts, isPastCalendarDate, toIsoDateKey } from '../utils/calendarDates';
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

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => getStoredTasks(INITIAL_TASKS));
  const [selectedDay, setSelectedDay] = useState(() =>
    String(getStoredSelectedDay(getTodayParts().day))
  );
  const [profile, setProfile] = useState(() => getStoredProfile(DEFAULT_PROFILE));
  const [onboardingStage, setOnboardingStage] = useState('splash');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);
  const pendingAddTaskToastRef = useRef('');

  useEffect(() => {
    saveStoredTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveStoredSelectedDay(selectedDay);
  }, [selectedDay]);

  useEffect(() => {
    saveStoredProfile(profile);
    if (profile?.language) {
      saveStoredLanguage(profile.language);
      document.documentElement.lang = profile.language === 'English' ? 'en' : 'id';
    }
  }, [profile]);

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

  const activeTaskCount = tasks.filter((task) => task.status !== 'completed').length;

  const addTask = ({
    title,
    category,
    priority = 'tinggi',
    accent,
    dayDate = selectedDay,
    fullDate,
    timeLabel = '10:40 - 12:30',
    startIso,
    endIso,
    description = '',
    subtasks = [],
    attachments = [],
    progress = 0,
  }) => {
    const resolvedAccent = accent || PRIORITY_TO_ACCENT[priority] || 'orange';
    const iconByAccent = {
      orange: 'flame',
      emerald: 'target',
      blue: 'leaf',
      red: 'alert',
    };

    const today = getTodayParts();
    const resolvedFullDate =
      fullDate || toIsoDateKey(today.year, today.monthIndex, Number(dayDate) || today.day);
    const [fYear, fMonth, fDay] = resolvedFullDate.split('-').map(Number);

    const normalizedSubtasks = (Array.isArray(subtasks) ? subtasks : []).map((sub) => ({
      ...sub,
      done: Boolean(sub.done),
    }));
    const subtasksTotal = normalizedSubtasks.length > 0 ? normalizedSubtasks.length : undefined;
    const isPastDay = isPastCalendarDate(fYear, fMonth - 1, fDay);
    const resolvedStatus =
      Number(progress) >= 100 ? 'completed' : isPastDay ? 'overdue' : 'in_progress';

    const newTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      category: category?.trim() || 'Tugas Kuliah',
      priority,
      accent: resolvedAccent,
      iconType: iconByAccent[resolvedAccent] || 'target',
      description: description.trim(),
      subtasks: normalizedSubtasks,
      attachments: Array.isArray(attachments) ? attachments : [],
      ...(subtasksTotal ? { subtasksTotal, subtasksDone: 0 } : {}),
      progress: Number(progress) || 0,
      status: resolvedStatus,
      timelineNote:
        resolvedStatus === 'completed'
          ? 'Selesai hari ini'
          : resolvedStatus === 'overdue'
            ? 'Terlambat Kemarin'
            : 'Sedang dikerjakan hari ini',
      timeLabel: timeLabel || '10:40 - 12:30',
      dayDate: String(dayDate || today.day),
      fullDate: resolvedFullDate,
      ...(startIso ? { startIso } : {}),
      ...(endIso ? { endIso } : {}),
      showInCards: true,
      showInTimeline: true,
    };

    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const updateTaskProgress = (id, nextProgress) => {
    const clamped = Math.max(0, Math.min(100, Number(nextProgress)));
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const isDone = clamped >= 100;
        const nextSubtasksDone =
          typeof task.subtasksTotal === 'number'
            ? Math.round((clamped / 100) * task.subtasksTotal)
            : task.subtasksDone;
        return {
          ...task,
          progress: clamped,
          ...(typeof nextSubtasksDone === 'number' ? { subtasksDone: nextSubtasksDone } : {}),
          status: isDone
            ? 'completed'
            : task.status === 'completed'
              ? Number(task.dayDate) < 17
                ? 'overdue'
                : 'in_progress'
              : task.status,
          timelineNote: isDone ? 'Selesai' : 'Sedang dikerjakan hari ini',
        };
      }),
    );
  };

  const toggleSubtask = (taskId, subtaskId) => {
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
        const fallbackStatus = Number(task.dayDate) < 17 ? 'overdue' : 'in_progress';
        const nextStatus = isAllDone
          ? 'completed'
          : task.status === 'completed'
            ? fallbackStatus
            : task.status;

        return {
          ...task,
          subtasks: nextSubtasks,
          subtasksTotal: total,
          subtasksDone: doneCount,
          progress: nextProgress,
          status: nextStatus,
          timelineNote:
            nextStatus === 'completed'
              ? 'Selesai'
              : nextStatus === 'overdue'
                ? 'Terlambat Kemarin'
                : 'Sedang dikerjakan hari ini',
        };
      }),
    );
  };

  const completeTask = (taskId) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextSubtasks = (task.subtasks || []).map((sub) => ({ ...sub, done: true }));
        const total = nextSubtasks.length || task.subtasksTotal;
        return {
          ...task,
          status: 'completed',
          progress: 100,
          subtasks: nextSubtasks,
          ...(typeof total === 'number' ? { subtasksTotal: total, subtasksDone: total } : {}),
          timelineNote: 'Selesai',
        };
      }),
    );
  };

  const rescheduleTask = (taskId, schedule) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextFullDate = schedule.fullDate || task.fullDate;
        const [fYear, fMonth, fDay] = String(nextFullDate).split('-').map(Number);
        const isPast =
          fYear && fMonth && fDay
            ? isPastCalendarDate(fYear, fMonth - 1, fDay)
            : Number(schedule.dayDate) < getTodayParts().day;
        const nextStatus = isPast ? 'overdue' : 'in_progress';
        return {
          ...task,
          dayDate: String(schedule.dayDate),
          ...(nextFullDate ? { fullDate: nextFullDate } : {}),
          timeLabel: schedule.timeLabel,
          ...(schedule.startIso ? { startIso: schedule.startIso } : {}),
          ...(schedule.endIso ? { endIso: schedule.endIso } : {}),
          status: nextStatus,
          timelineNote: isPast ? 'Terlambat Kemarin' : 'Sedang dikerjakan hari ini',
        };
      }),
    );
  };

  const toggleTaskComplete = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = task.status !== 'completed';
        return {
          ...task,
          status: nextCompleted ? 'completed' : 'in_progress',
          progress: nextCompleted ? 100 : Math.min(task.progress, 60),
          timelineNote: nextCompleted ? 'Selesai' : 'Sedang dikerjakan hari ini',
        };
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
    setTasks(INITIAL_TASKS);
    setSelectedDay(String(getTodayParts().day));
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        activeTaskCount,
        selectedDay,
        setSelectedDay,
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
