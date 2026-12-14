import { useMemo } from 'react';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  doesTaskMatchDate,
  getDeviceWeekStrip,
  getTodayParts,
  isPastCalendarDate,
} from '../utils/calendarDates';
import {
  BRAND_GREEN_TEXT,
  SELECTED_DATE_STRIP_CLASS,
  SELECTED_PAST_DATE_STRIP_CLASS,
  UNSELECTED_TODAY_STRIP_CLASS,
} from '../utils/themeTokens';
import TaskPriorityDots from './TaskPriorityDots';

export default function WeeklyCalendarStrip({
  days: daysProp,
  selectedDate,
  selectedDay,
  onSelectDay,
  showHariIniLabel = true,
}) {
  const { tasks, now, selectedDate: contextSelectedDate } = useTasks();
  const { t, locale } = useT();
  const days = useMemo(
    () => daysProp || getDeviceWeekStrip(5, locale, now),
    [daysProp, locale, now],
  );
  const today = useMemo(() => getTodayParts(now), [now]);
  const activeIso =
    selectedDate ||
    (typeof selectedDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(selectedDay)
      ? selectedDay
      : contextSelectedDate);

  return (
    <section
      aria-label={t('calendarStrip.ariaLabel')}
      className="flex w-full items-center gap-[8px]"
    >
      {days.map((day) => {
        const isToday = day.isoKey === today.isoKey;
        const isActive = activeIso
          ? activeIso === day.isoKey
          : String(selectedDay) === String(day.date);
        const isPast = isPastCalendarDate(day.year, day.monthIndex, day.dayNumber, now);
        const dayTasks = tasks.filter((taskItem) =>
          doesTaskMatchDate(taskItem, day.year, day.monthIndex, day.dayNumber, now),
        );

        let cardClass =
          'bg-white shadow-[0px_8px_24px_-4px_rgba(149,157,165,0.12),0px_2px_6px_-1px_rgba(0,0,0,0.04)]';
        let dateClass = isPast
          ? 'text-[17px] leading-[21.25px] text-[#94a3b8]'
          : 'text-[17px] leading-[21.25px] text-[#1e293b]';
        let labelClass = 'font-medium text-[#94a3b8]';

        if (isActive) {
          cardClass = isPast ? SELECTED_PAST_DATE_STRIP_CLASS : SELECTED_DATE_STRIP_CLASS;
          dateClass = 'text-[18px] leading-[22.5px] text-white';
          labelClass = isToday
            ? 'font-semibold text-white/95'
            : 'font-semibold text-white/90';
        } else if (isToday) {
          cardClass = UNSELECTED_TODAY_STRIP_CLASS;
          dateClass = `text-[17px] leading-[21.25px] ${BRAND_GREEN_TEXT}`;
          labelClass = `font-semibold ${BRAND_GREEN_TEXT}`;
        }

        return (
          <button
            key={day.isoKey || day.date}
            type="button"
            onClick={() => onSelectDay?.(day.isoKey)}
            aria-pressed={isActive}
            data-today={isToday ? 'true' : undefined}
            className={`relative flex h-[80px] min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-[16px] transition-all active:scale-95 ${cardClass}`}
          >
            <div className="flex h-[8px] items-center justify-center">
              <TaskPriorityDots
                tasks={dayTasks}
                onDarkBg={isActive}
                dotSizeClass="size-[5px]"
                now={now}
              />
            </div>

            <span className={`pt-[3px] font-montserrat text-center font-bold ${dateClass}`}>
              {day.date}
            </span>
            <span
              className={`pt-[4px] font-montserrat text-center text-[11px] leading-[16.5px] ${labelClass}`}
            >
              {showHariIniLabel && isToday ? t('common.today') : day.label}
            </span>
          </button>
        );
      })}
    </section>
  );
}
