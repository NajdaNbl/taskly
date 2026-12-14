import { useMemo } from 'react';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  doesTaskMatchDate,
  getDeviceWeekStrip,
  getTodayParts,
  isPastCalendarDate,
} from '../utils/calendarDates';
import TaskPriorityDots from './TaskPriorityDots';

export default function WeeklyCalendarStrip({
  days: daysProp,
  selectedDay,
  onSelectDay,
  showHariIniLabel = false,
}) {
  const { tasks } = useTasks();
  const { t, locale } = useT();
  const days = useMemo(() => daysProp || getDeviceWeekStrip(5, locale), [daysProp, locale]);
  const today = useMemo(() => getTodayParts(), []);

  return (
    <section
      aria-label={t('calendarStrip.ariaLabel')}
      className="flex w-full items-center gap-[8px]"
    >
      {days.map((day) => {
        const isActive = String(selectedDay) === String(day.date);
        const isPast = isPastCalendarDate(day.year, day.monthIndex, day.dayNumber);
        const dayTasks = tasks.filter((t) =>
          doesTaskMatchDate(t, day.year, day.monthIndex, day.dayNumber),
        );

        return (
          <button
            key={day.isoKey || day.date}
            type="button"
            onClick={() => onSelectDay(day.date)}
            aria-pressed={isActive}
            className={`relative flex h-[80px] min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-[16px] transition-all active:scale-95 ${
              isActive
                ? isPast
                  ? 'bg-[#94a3b8] shadow-[0px_6px_16px_-2px_rgba(148,163,184,0.35)]'
                  : 'bg-[#0fa968] shadow-[0px_6px_16px_-2px_rgba(15,169,104,0.35)]'
                : 'bg-white shadow-[0px_8px_24px_-4px_rgba(149,157,165,0.12),0px_2px_6px_-1px_rgba(0,0,0,0.04)]'
            }`}
          >
            <div className="flex h-[8px] items-center justify-center">
              <TaskPriorityDots
                tasks={dayTasks}
                onDarkBg={isActive}
                dotSizeClass="size-[5px]"
              />
            </div>

            <span
              className={`pt-[3px] font-montserrat text-center font-bold ${
                isActive
                  ? 'text-[18px] leading-[22.5px] text-white'
                  : isPast
                    ? 'text-[17px] leading-[21.25px] text-[#94a3b8]'
                    : 'text-[17px] leading-[21.25px] text-[#1e293b]'
              }`}
            >
              {day.date}
            </span>
            <span
              className={`pt-[4px] font-montserrat text-center text-[11px] leading-[16.5px] ${
                isActive
                  ? 'font-semibold text-white/90'
                  : 'font-medium text-[#94a3b8]'
              }`}
            >
              {showHariIniLabel && day.isoKey === today.isoKey ? t('common.today') : day.label}
            </span>
          </button>
        );
      })}
    </section>
  );
}
