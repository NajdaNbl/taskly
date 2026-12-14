export const TASK_STATUS = Object.freeze({
  COMPLETED: 'selesai',
  OVERDUE: 'terlambat',
  ONGOING: 'sedang berlangsung',
  UPCOMING: 'mendatang',
});

const ISO_DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOCAL_ISO_DATETIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

let devClockOverride = null;

function pad(num, len = 2) {
  return String(Math.max(0, Math.trunc(Number(num) || 0))).padStart(len, '0');
}

export function toIsoDateKeyFromDate(dt) {
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

export function toLocalIsoTimestamp(dt) {
  return `${toIsoDateKeyFromDate(dt)}T${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(
    dt.getSeconds(),
  )}.${pad(dt.getMilliseconds(), 3)}`;
}

export function parseIsoLikeDate(input) {
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : new Date(input.getTime());
  }
  if (typeof input === 'number') {
    const dt = new Date(input);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  if (typeof input !== 'string') return null;

  const trimmed = input.trim();
  if (!trimmed) return null;

  const dateOnlyMatch = trimmed.match(ISO_DATE_ONLY_RE);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const monthIndex = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    const dt = new Date(year, monthIndex, day, 0, 0, 0, 0);
    if (
      dt.getFullYear() === year &&
      dt.getMonth() === monthIndex &&
      dt.getDate() === day
    ) {
      return dt;
    }
    return null;
  }

  // Local ISO without Z or +-HH:mm offset: parse explicitly in local device timezone
  const hasExplicitTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  if (!hasExplicitTz) {
    const localMatch = trimmed.match(LOCAL_ISO_DATETIME_RE);
    if (localMatch) {
      const year = Number(localMatch[1]);
      const monthIndex = Number(localMatch[2]) - 1;
      const day = Number(localMatch[3]);
      const hour = Number(localMatch[4]);
      const minute = Number(localMatch[5]);
      const second = localMatch[6] ? Number(localMatch[6]) : 0;
      const ms = localMatch[7] ? Number(localMatch[7].padEnd(3, '0')) : 0;
      if (hour <= 23 && minute <= 59 && second <= 59) {
        const dt = new Date(year, monthIndex, day, hour, minute, second, ms);
        if (
          dt.getFullYear() === year &&
          dt.getMonth() === monthIndex &&
          dt.getDate() === day
        ) {
          return dt;
        }
      }
      return null;
    }
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function resetDevNowOverride() {
  if (import.meta.env.DEV) {
    devClockOverride = null;
  }
}

export function getNow(overrideNow) {
  if (overrideNow !== undefined && overrideNow !== null) {
    const explicit = parseIsoLikeDate(overrideNow);
    if (explicit) return explicit;
  }

  if (import.meta.env.DEV && typeof window !== 'undefined' && window.location) {
    const params = new URLSearchParams(window.location.search || '');
    const rawNow = params.get('now');
    if (rawNow === 'reset') {
      devClockOverride = null;
    } else if (rawNow) {
      if (!devClockOverride || devClockOverride.raw !== rawNow) {
        const parsed = parseIsoLikeDate(rawNow);
        if (parsed) {
          devClockOverride = {
            raw: rawNow,
            baseMs: parsed.getTime(),
            startedAtMs: Date.now(),
          };
        }
      }
    }

    if (devClockOverride) {
      const elapsed = Math.max(0, Date.now() - devClockOverride.startedAtMs);
      return new Date(devClockOverride.baseMs + elapsed);
    }
  }

  return new Date();
}

export function extractTimeTokens(timeLabel = '') {
  if (typeof timeLabel !== 'string' || !timeLabel.trim()) return [];
  const matches = timeLabel.match(/\b(\d{1,2})[:.](\d{2})\b/g) || [];
  const tokens = [];
  for (const raw of matches) {
    const [hStr, mStr] = raw.replace('.', ':').split(':');
    const hour = Number(hStr);
    const minute = Number(mStr);
    if (
      Number.isInteger(hour) &&
      Number.isInteger(minute) &&
      hour >= 0 &&
      hour <= 23 &&
      minute >= 0 &&
      minute <= 59
    ) {
      tokens.push({
        hour,
        minute,
        minutesOfDay: hour * 60 + minute,
        formatted: `${pad(hour)}:${pad(minute)}`,
      });
    }
  }
  return tokens;
}

export function resolveTaskDateParts(task, referenceNow) {
  const refDate = getNow(referenceNow);

  if (typeof task?.fullDate === 'string') {
    const match = task.fullDate.trim().match(ISO_DATE_ONLY_RE);
    if (match) {
      const year = Number(match[1]);
      const monthIndex = Number(match[2]) - 1;
      const rawDay = Number(match[3]);
      const maxDay = new Date(year, monthIndex + 1, 0).getDate();
      if (monthIndex >= 0 && monthIndex <= 11 && rawDay >= 1) {
        const day = Math.min(rawDay, maxDay);
        return {
          year,
          monthIndex,
          day,
          isoDate: `${year}-${pad(monthIndex + 1)}-${pad(day)}`,
        };
      }
    }
  }

  if (task?.startIso) {
    const parsedStart = parseIsoLikeDate(task.startIso);
    if (parsedStart) {
      return {
        year: parsedStart.getFullYear(),
        monthIndex: parsedStart.getMonth(),
        day: parsedStart.getDate(),
        isoDate: toIsoDateKeyFromDate(parsedStart),
      };
    }
  }

  const year = refDate.getFullYear();
  const monthIndex = refDate.getMonth();
  const maxDay = new Date(year, monthIndex + 1, 0).getDate();
  const parsedDay = Number(task?.dayDate);
  const day =
    Number.isFinite(parsedDay) && parsedDay >= 1
      ? Math.min(Math.trunc(parsedDay), maxDay)
      : refDate.getDate();

  return {
    year,
    monthIndex,
    day,
    isoDate: `${year}-${pad(monthIndex + 1)}-${pad(day)}`,
  };
}

export function getTaskBounds(task, referenceNow) {
  const { year, monthIndex, day, isoDate } = resolveTaskDateParts(task, referenceNow);
  const tokens =
    task?.hasTime === false ? [] : extractTimeTokens(task?.timeLabel || '');

  if (tokens.length >= 2) {
    const startToken = tokens[0];
    const endToken = tokens[1];
    const startAt = new Date(
      year,
      monthIndex,
      day,
      startToken.hour,
      startToken.minute,
      0,
      0,
    );
    const crossesMidnight = endToken.minutesOfDay < startToken.minutesOfDay;
    const endAt = new Date(
      year,
      monthIndex,
      crossesMidnight ? day + 1 : day,
      endToken.hour,
      endToken.minute,
      0,
      0,
    );

    return {
      isoDate,
      endIsoDate: toIsoDateKeyFromDate(endAt),
      startAt,
      endAt,
      startLocalIso: toLocalIsoTimestamp(startAt),
      endLocalIso: toLocalIsoTimestamp(endAt),
      hasTime: true,
      hasRange: endAt.getTime() > startAt.getTime(),
      crossesMidnight,
      startMinutes: startToken.minutesOfDay,
      endMinutes: endToken.minutesOfDay,
      startFormatted: startToken.formatted,
      endFormatted: endToken.formatted,
    };
  }

  if (tokens.length === 1) {
    const only = tokens[0];
    const startAt = new Date(year, monthIndex, day, only.hour, only.minute, 0, 0);
    const endAt = new Date(year, monthIndex, day, only.hour, only.minute, 59, 999);
    return {
      isoDate,
      endIsoDate: isoDate,
      startAt,
      endAt,
      startLocalIso: toLocalIsoTimestamp(startAt),
      endLocalIso: toLocalIsoTimestamp(endAt),
      hasTime: true,
      hasRange: false,
      crossesMidnight: false,
      startMinutes: only.minutesOfDay,
      endMinutes: only.minutesOfDay,
      startFormatted: only.formatted,
      endFormatted: only.formatted,
    };
  }

  // Fallback to explicit startIso / endIso when timeLabel has no HH:mm tokens
  if (task?.hasTime !== false && (task?.startIso || task?.endIso)) {
    const parsedStart = parseIsoLikeDate(task.startIso);
    const parsedEnd = parseIsoLikeDate(task.endIso);
    if (parsedStart || parsedEnd) {
      const startAt = parsedStart || parsedEnd;
      let endAt = parsedEnd || new Date(startAt.getTime());
      let crossesMidnight = false;
      if (endAt.getTime() < startAt.getTime()) {
        endAt = new Date(endAt.getTime() + 24 * 60 * 60 * 1000);
        crossesMidnight = true;
      } else if (toIsoDateKeyFromDate(endAt) !== toIsoDateKeyFromDate(startAt)) {
        crossesMidnight = true;
      }
      const startFormatted = `${pad(startAt.getHours())}:${pad(startAt.getMinutes())}`;
      const endFormatted = `${pad(endAt.getHours())}:${pad(endAt.getMinutes())}`;
      return {
        isoDate: toIsoDateKeyFromDate(startAt),
        endIsoDate: toIsoDateKeyFromDate(endAt),
        startAt,
        endAt,
        startLocalIso: toLocalIsoTimestamp(startAt),
        endLocalIso: toLocalIsoTimestamp(endAt),
        hasTime: true,
        hasRange: endAt.getTime() > startAt.getTime(),
        crossesMidnight,
        startMinutes: startAt.getHours() * 60 + startAt.getMinutes(),
        endMinutes: endAt.getHours() * 60 + endAt.getMinutes(),
        startFormatted,
        endFormatted,
      };
    }
  }

  // Task without time: active across the full scheduled calendar day (00:00:00.000 - 23:59:59.999)
  const startAt = new Date(year, monthIndex, day, 0, 0, 0, 0);
  const endAt = new Date(year, monthIndex, day, 23, 59, 59, 999);
  return {
    isoDate,
    endIsoDate: isoDate,
    startAt,
    endAt,
    startLocalIso: toLocalIsoTimestamp(startAt),
    endLocalIso: toLocalIsoTimestamp(endAt),
    hasTime: false,
    hasRange: false,
    crossesMidnight: false,
    startMinutes: 0,
    endMinutes: 23 * 60 + 59,
    startFormatted: '',
    endFormatted: '',
  };
}

export function isTaskMarkedCompleted(task) {
  if (!task || typeof task !== 'object') return false;
  if (typeof task.completed === 'boolean') return task.completed;
  return task.status === 'completed' || task.status === TASK_STATUS.COMPLETED;
}

/**
 * Single source of truth for task status across the entire app.
 * Priority rules:
 * (a) task.completed = true -> "selesai" (regardless of date; never active, never overdue)
 * (b) not completed and end time (full ISO date + time) has passed -> "terlambat"
 * (c) start time <= now <= end time (full ISO date + time) -> "sedang berlangsung"
 * (d) otherwise -> "mendatang"
 */
export function getTaskStatus(task, now) {
  if (!task || typeof task !== 'object') return TASK_STATUS.UPCOMING;

  // (a) Completed always takes highest priority regardless of past/present/future date
  if (isTaskMarkedCompleted(task)) {
    return TASK_STATUS.COMPLETED;
  }

  const nowDate = getNow(now);
  const nowLocalIso = toLocalIsoTimestamp(nowDate);
  const { startLocalIso, endLocalIso } = getTaskBounds(task, nowDate);

  // (b) End timestamp has passed (full ISO comparison YYYY-MM-DDTHH:mm:ss.sss)
  if (nowLocalIso > endLocalIso) {
    return TASK_STATUS.OVERDUE;
  }

  // (c) Start timestamp <= now <= end timestamp
  if (startLocalIso <= nowLocalIso && nowLocalIso <= endLocalIso) {
    return TASK_STATUS.ONGOING;
  }

  // (d) Future / not yet started
  return TASK_STATUS.UPCOMING;
}

export function isTaskActiveToday(task, now) {
  const nowDate = getNow(now);
  const status = getTaskStatus(task, nowDate);
  if (status === TASK_STATUS.COMPLETED) return false;

  const todayIso = toIsoDateKeyFromDate(nowDate);
  const bounds = getTaskBounds(task, nowDate);
  return bounds.isoDate === todayIso || status === TASK_STATUS.ONGOING;
}

export function getTaskDurationHours(task, referenceNow) {
  const bounds = getTaskBounds(task, referenceNow);
  if (bounds.hasTime && bounds.hasRange) {
    const rawHours = (bounds.endAt.getTime() - bounds.startAt.getTime()) / 3_600_000;
    return Math.max(0.1, Math.round(rawHours * 10) / 10);
  }
  return 1.0;
}

export function getMondaySundayWeek(referenceNow) {
  const nowDate = getNow(referenceNow);
  const anchor = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    0,
    0,
    0,
    0,
  );
  const mondayOffset = (anchor.getDay() + 6) % 7;
  const monday = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() - mondayOffset,
    0,
    0,
    0,
    0,
  );

  const dayIds = ['sen', 'sel', 'rab', 'kam', 'jum', 'sab', 'min'];
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i,
      0,
      0,
      0,
      0,
    );
    days.push({
      id: dayIds[i],
      index: i,
      dayOfWeek: dt.getDay(),
      dayNumber: dt.getDate(),
      monthIndex: dt.getMonth(),
      year: dt.getFullYear(),
      isoKey: toIsoDateKeyFromDate(dt),
    });
  }

  return {
    mondayIso: days[0].isoKey,
    sundayIso: days[6].isoKey,
    days,
  };
}

export function resolveTaskCompletionIsoDate(task, referenceNow) {
  if (task?.completedAt) {
    const parsed = parseIsoLikeDate(task.completedAt);
    if (parsed) return toIsoDateKeyFromDate(parsed);
  }
  return resolveTaskDateParts(task, referenceNow).isoDate;
}

export function computeWeeklyEvaluation(tasks = [], now) {
  const nowDate = getNow(now);
  const week = getMondaySundayWeek(nowDate);
  const hoursByIso = {};
  for (const day of week.days) {
    hoursByIso[day.isoKey] = 0;
  }

  const weekCompletedTasks = [];
  for (const task of Array.isArray(tasks) ? tasks : []) {
    if (getTaskStatus(task, nowDate) !== TASK_STATUS.COMPLETED) continue;
    const completedIso = resolveTaskCompletionIsoDate(task, nowDate);
    if (hoursByIso[completedIso] !== undefined) {
      weekCompletedTasks.push(task);
      const duration = getTaskDurationHours(task, nowDate);
      hoursByIso[completedIso] = Math.round((hoursByIso[completedIso] + duration) * 10) / 10;
    }
  }

  const values = week.days.map((d) => hoursByIso[d.isoKey] || 0);
  const maxHours = Math.max(...values, 1);
  const totalHours = Math.round(values.reduce((acc, v) => acc + v, 0) * 10) / 10;

  const days = week.days.map((day) => {
    const hours = hoursByIso[day.isoKey] || 0;
    const heightPx =
      hours > 0 ? Math.max(14, Math.round((hours / maxHours) * 65 * 100) / 100) : 6;
    return {
      ...day,
      hours,
      heightPx,
    };
  });

  const topDay = days.reduce(
    (best, curr) => (curr.hours > best.hours ? curr : best),
    days[0],
  );

  return {
    mondayIso: week.mondayIso,
    sundayIso: week.sundayIso,
    days,
    totalHours,
    completedCount: weekCompletedTasks.length,
    completedTasks: weekCompletedTasks,
    maxDayId: topDay?.id || 'sen',
  };
}

const PRIORITY_TO_ACCENT = {
  tinggi: 'orange',
  sedang: 'emerald',
  rendah: 'blue',
};

export function normalizePriority(task) {
  if (task?.priority === 'tinggi' || task?.priority === 'sedang' || task?.priority === 'rendah') {
    return task.priority;
  }
  if (task?.accent === 'orange' || task?.accent === 'red') return 'tinggi';
  if (task?.accent === 'blue') return 'rendah';
  return 'sedang';
}

/**
 * Safely migrates legacy stored tasks from localStorage without dropping user fields.
 */
export function migrateStoredTask(rawTask, referenceNow, index = 0) {
  if (!rawTask || typeof rawTask !== 'object') return null;
  const refNow = getNow(referenceNow);
  const completed = isTaskMarkedCompleted(rawTask);
  const priority = normalizePriority(rawTask);
  const accent =
    rawTask.accent && ['orange', 'emerald', 'blue'].includes(rawTask.accent)
      ? rawTask.accent
      : PRIORITY_TO_ACCENT[priority] || 'emerald';

  const dateParts = resolveTaskDateParts(rawTask, refNow);
  const rawTimeLabel =
    typeof rawTask.timeLabel === 'string' ? rawTask.timeLabel.trim() : '';
  const hasExplicitNoTime =
    rawTask.hasTime === false ||
    (rawTask.timeLabel !== undefined && rawTimeLabel === '');
  const normalizedTimeLabel = hasExplicitNoTime ? '' : rawTimeLabel;

  const draft = {
    ...rawTask,
    id: rawTask.id ? String(rawTask.id) : `task-migrated-${refNow.getTime()}-${index}`,
    title: typeof rawTask.title === 'string' ? rawTask.title : 'Tugas',
    priority,
    accent,
    completed,
    fullDate: dateParts.isoDate,
    dayDate: String(dateParts.day),
    timeLabel: normalizedTimeLabel,
    hasTime: !hasExplicitNoTime && extractTimeTokens(normalizedTimeLabel).length > 0,
  };

  const bounds = getTaskBounds(draft, refNow);
  const subtasks = Array.isArray(rawTask.subtasks)
    ? rawTask.subtasks.map((sub, sIdx) => ({
        ...sub,
        id: sub?.id ? String(sub.id) : `${draft.id}-sub-${sIdx}`,
        title: typeof sub?.title === 'string' ? sub.title : '',
        done: completed ? true : Boolean(sub?.done),
      }))
    : [];

  const subtasksTotal =
    subtasks.length > 0
      ? subtasks.length
      : typeof rawTask.subtasksTotal === 'number' && rawTask.subtasksTotal > 0
        ? rawTask.subtasksTotal
        : 0;
  const subtasksDone =
    subtasks.length > 0
      ? subtasks.filter((s) => s.done).length
      : completed
        ? subtasksTotal
        : typeof rawTask.subtasksDone === 'number'
          ? Math.max(0, Math.min(subtasksTotal, rawTask.subtasksDone))
          : 0;

  let progress = Number(rawTask.progress);
  if (!Number.isFinite(progress)) progress = 0;
  progress = Math.max(0, Math.min(100, progress));
  if (completed) {
    progress = 100;
  } else if (subtasks.length > 0) {
    progress = Math.round((subtasksDone / subtasks.length) * 100);
  } else if (progress >= 100) {
    progress = 0;
  }

  let completedAt = null;
  if (completed) {
    const parsedCompletedAt = rawTask.completedAt
      ? parseIsoLikeDate(rawTask.completedAt)
      : null;
    completedAt = parsedCompletedAt
      ? parsedCompletedAt.toISOString()
      : bounds.endAt.toISOString();
  }

  const derivedStatus = getTaskStatus(
    {
      ...draft,
      completed,
      startIso: bounds.startAt.toISOString(),
      endIso: bounds.endAt.toISOString(),
    },
    refNow,
  );

  return {
    ...draft,
    hasTime: bounds.hasTime,
    startIso: bounds.startAt.toISOString(),
    endIso: bounds.endAt.toISOString(),
    subtasks,
    subtasksTotal,
    subtasksDone,
    progress,
    completed,
    completedAt,
    status:
      derivedStatus === TASK_STATUS.COMPLETED
        ? 'completed'
        : derivedStatus === TASK_STATUS.OVERDUE
          ? 'overdue'
          : 'in_progress',
    showInCards: rawTask.showInCards !== false,
    showInTimeline: rawTask.showInTimeline !== false,
  };
}

export function migrateStoredTasks(rawTasks, referenceNow) {
  if (!Array.isArray(rawTasks)) return [];
  const refNow = getNow(referenceNow);
  return rawTasks
    .map((item, idx) => migrateStoredTask(item, refNow, idx))
    .filter(Boolean);
}
