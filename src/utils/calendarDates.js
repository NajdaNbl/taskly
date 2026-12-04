export const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const MONTH_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const WEEKDAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function getDeviceTimezoneLabel() {
  const offsetMinutes = -new Date().getTimezoneOffset();
  if (offsetMinutes === 420) return 'WIB';
  if (offsetMinutes === 480) return 'WITA';
  if (offsetMinutes === 540) return 'WIT';
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const absHours = Math.floor(Math.abs(offsetMinutes) / 60);
  return `UTC${sign}${absHours}`;
}

export function getDefaultSchedule() {
  const now = new Date();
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
  };
}

export function pad2(num) {
  return String(Math.max(0, Number(num) || 0)).padStart(2, '0');
}

export function formatScheduleDateLabel(year, monthIndex, day) {
  const dt = new Date(year, monthIndex, day);
  return `${WEEKDAY_LONG_ID[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT_ID[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatTimeRangeLabel(startHour, startMinute, endHour, endMinute) {
  return `${pad2(startHour)}:${pad2(startMinute)} - ${pad2(endHour)}:${pad2(endMinute)}`;
}

export function toScheduleIso(year, monthIndex, day, hour, minute) {
  return new Date(year, monthIndex, day, hour, minute, 0, 0).toISOString();
}
export const WEEKDAY_LONG_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export function getTodayParts() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    monthIndex: now.getMonth(),
    day: now.getDate(),
    isoKey: toIsoDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
    nowLabel: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    nowMinutes: now.getHours() * 60 + now.getMinutes(),
  };
}

export function toIsoDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function isPastCalendarDate(year, monthIndex, day) {
  const today = getTodayParts();
  const target = new Date(year, monthIndex, day).getTime();
  const todayMidnight = new Date(today.year, today.monthIndex, today.day).getTime();
  return target < todayMidnight;
}

export function getDeviceWeekStrip(count = 5) {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const days = [];
  for (let i = 0; i < count; i += 1) {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days.push({
      date: String(dt.getDate()),
      dayNumber: dt.getDate(),
      monthIndex: dt.getMonth(),
      year: dt.getFullYear(),
      label: WEEKDAY_SHORT_ID[dt.getDay()],
      longLabel: WEEKDAY_LONG_ID[dt.getDay()],
      isoKey: toIsoDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate()),
    });
  }
  return days;
}

export function doesTaskMatchDate(task, year, monthIndex, dayNumber) {
  if (!task) return false;
  if (task.fullDate) {
    return task.fullDate === toIsoDateKey(year, monthIndex, dayNumber);
  }
  const today = getTodayParts();
  if (year === today.year && monthIndex === today.monthIndex) {
    return Number(task.dayDate) === Number(dayNumber);
  }
  return false;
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

export function getTopPriorityDots(tasksForDate = [], maxDots = 3) {
  if (!Array.isArray(tasksForDate) || tasksForDate.length === 0) return [];
  return [...tasksForDate]
    .sort((a, b) => {
      const wa = PRIORITY_META[resolveTaskPriority(a)].weight;
      const wb = PRIORITY_META[resolveTaskPriority(b)].weight;
      return wb - wa;
    })
    .slice(0, maxDots)
    .map((task) => {
      const priority = resolveTaskPriority(task);
      return {
        id: task.id,
        priority,
        ...PRIORITY_META[priority],
      };
    });
}
