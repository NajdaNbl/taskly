import {
  getNow,
  getTaskStatus,
  resolveTaskDateParts,
  TASK_STATUS,
} from './taskStatus';

export function getMonthName(monthIndex, locale = 'id-ID') {
  const dt = new Date(2026, monthIndex, 1);
  return new Intl.DateTimeFormat(locale, { month: 'long' }).format(dt);
}

export function getMonthShortName(monthIndex, locale = 'id-ID') {
  const dt = new Date(2026, monthIndex, 1);
  return new Intl.DateTimeFormat(locale, { month: 'short' }).format(dt);
}

export function getWeekdayShort(dayOfWeek, locale = 'id-ID') {
  // 2026-01-04 is Sunday (0) .. 2026-01-10 is Saturday (6)
  const dt = new Date(2026, 0, 4 + dayOfWeek);
  return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(dt);
}

export function getWeekdayLong(dayOfWeek, locale = 'id-ID') {
  const dt = new Date(2026, 0, 4 + dayOfWeek);
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(dt);
}

export function getWeekdayNarrowMondayFirst(locale = 'id-ID') {
  // 2026-01-05 is Monday .. 2026-01-11 is Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(2026, 0, 5 + i);
    return new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(dt);
  });
}

export function getMondayFirstIndex(jsDay) {
  return (jsDay + 6) % 7;
}

export function getDeviceTimezoneLabel(referenceNow) {
  const offsetMinutes = -getNow(referenceNow).getTimezoneOffset();
  if (offsetMinutes === 420) return 'WIB';
  if (offsetMinutes === 480) return 'WITA';
  if (offsetMinutes === 540) return 'WIT';
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absHours = Math.floor(Math.abs(offsetMinutes) / 60);
  return `UTC${sign}${absHours}`;
}

export function getDefaultSchedule(referenceNow) {
  const now = getNow(referenceNow);
  const roundedHour = now.getMinutes() > 0 ? now.getHours() + 1 : now.getHours();
  const startHour = roundedHour >= 24 ? 23 : roundedHour;
  const startMinute = 0;
  const endHour = startHour === 23 ? 23 : startHour + 1;
  const endMinute = startHour === 23 ? 59 : 0;

  return {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    day: now.getDate(),
    startHour,
    startMinute,
    endHour,
    endMinute,
    hasTime: true,
  };
}

export function pad2(num) {
  return String(Math.max(0, Number(num) || 0)).padStart(2, '0');
}

export function formatScheduleDateLabel(year, monthIndex, day, locale = 'id-ID') {
  const dt = new Date(year, monthIndex, day);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatFullDateHeading(year, monthIndex, day, locale = 'id-ID') {
  const dt = new Date(year, monthIndex, day);
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatTimeRangeLabel(startHour, startMinute, endHour, endMinute) {
  return `${pad2(startHour)}:${pad2(startMinute)} - ${pad2(endHour)}:${pad2(endMinute)}`;
}

export function toScheduleIso(year, monthIndex, day, hour, minute) {
  return new Date(year, monthIndex, day, hour, minute, 0, 0).toISOString();
}

export function toIsoDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function getTodayParts(referenceNow) {
  const now = getNow(referenceNow);
  return {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    day: now.getDate(),
    isoKey: toIsoDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
    nowLabel: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0',
    )}`,
    nowMinutes: now.getHours() * 60 + now.getMinutes(),
  };
}

export function isPastCalendarDate(year, monthIndex, day, referenceNow) {
  const now = getNow(referenceNow);
  const targetMidnight = new Date(year, monthIndex, day, 0, 0, 0, 0).getTime();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  ).getTime();
  return targetMidnight < todayMidnight;
}

export function getDeviceWeekStrip(count = 5, locale = 'id-ID', referenceNow) {
  const today = getNow(referenceNow);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const days = [];
  for (let i = 0; i < count; i += 1) {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days.push({
      date: String(dt.getDate()),
      dayNumber: dt.getDate(),
      monthIndex: dt.getMonth(),
      year: dt.getFullYear(),
      label: getWeekdayShort(dt.getDay(), locale),
      longLabel: getWeekdayLong(dt.getDay(), locale),
      isoKey: toIsoDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate()),
    });
  }
  return days;
}

export function doesTaskMatchDate(task, year, monthIndex, dayNumber, referenceNow) {
  if (!task) return false;
  const targetIso = toIsoDateKey(year, monthIndex, dayNumber);
  const taskIso = resolveTaskDateParts(task, referenceNow).isoDate;
  return taskIso === targetIso;
}

const PRIORITY_META = {
  tinggi: {
    weight: 3,
    lightBgColor: '#f97316',
    darkBgColor: '#f97316',
  },
  sedang: {
    weight: 2,
    lightBgColor: '#0fa968',
    darkBgColor: '#79ff8d',
  },
  rendah: {
    weight: 1,
    lightBgColor: '#2b87ff',
    darkBgColor: '#2b87ff',
  },
};

export function resolveTaskPriority(task) {
  if (task?.priority && PRIORITY_META[task.priority]) {
    return task.priority;
  }
  if (task?.accent === 'orange' || task?.accent === 'red') return 'tinggi';
  if (task?.accent === 'blue') return 'rendah';
  return 'sedang';
}

function resolveDotVisual(task, referenceNow) {
  const status = getTaskStatus(task, referenceNow);
  const priority = resolveTaskPriority(task);

  if (status === TASK_STATUS.COMPLETED) {
    return {
      status,
      priority,
      weight: 0,
      lightBgColor: '#94a3b8',
      darkBgColor: '#cbd5e1',
    };
  }

  if (status === TASK_STATUS.OVERDUE) {
    return {
      status,
      priority,
      weight: 10 + PRIORITY_META[priority].weight,
      lightBgColor: '#dc2626',
      darkBgColor: '#fecaca',
    };
  }

  if (status === TASK_STATUS.ONGOING) {
    return {
      status,
      priority,
      weight: 6 + PRIORITY_META[priority].weight,
      lightBgColor: '#f97316',
      darkBgColor: '#fdba74',
    };
  }

  return {
    status,
    priority,
    ...PRIORITY_META[priority],
  };
}

export function getTopPriorityDots(tasksForDate = [], maxDots = 3, referenceNow) {
  if (!Array.isArray(tasksForDate) || tasksForDate.length === 0) return [];
  const now = getNow(referenceNow);
  return tasksForDate
    .map((task) => ({
      id: task.id,
      ...resolveDotVisual(task, now),
    }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, maxDots);
}
