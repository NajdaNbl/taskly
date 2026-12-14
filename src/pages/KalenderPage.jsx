import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import iconCheckWhite from '../assets/icon-check-white.svg';
import iconChevronLeft from '../assets/icon-chevron-left.svg';
import iconChevronRight from '../assets/icon-chevron-right.svg';
import iconClockAmber from '../assets/icon-clock-amber.svg';
import iconClockRed from '../assets/icon-clock-red.svg';
import TaskPriorityDots from '../components/TaskPriorityDots';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  doesTaskMatchDate,
  getMondayFirstIndex,
  getMonthName,
  getMonthShortName,
  getTodayParts,
  getWeekdayNarrowMondayFirst,
  getWeekdayShort,
  isPastCalendarDate,
  resolveTaskPriority,
  toIsoDateKey,
} from '../utils/calendarDates';
import {
  getTaskBounds,
  getTaskStatus,
  resolveTaskDateParts,
  TASK_STATUS,
  toIsoDateKeyFromDate,
} from '../utils/taskStatus';
import {
  BRAND_GREEN_TEXT,
  SELECTED_DATE_CIRCLE_CLASS,
  SELECTED_DATE_STRIP_CLASS,
  SELECTED_PAST_DATE_CIRCLE_CLASS,
  SELECTED_PAST_DATE_STRIP_CLASS,
  UNSELECTED_TODAY_CALENDAR_CLASS,
} from '../utils/themeTokens';

const PRIORITY_BAR_COLOR = {
  tinggi: 'bg-[#f97316]',
  sedang: 'bg-[#0fa968]',
  rendah: 'bg-[#2b87ff]',
};

function buildMonthGrid(year, monthIndex) {
  const firstDayOfWeek = getMondayFirstIndex(new Date(year, monthIndex, 1).getDay());
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d);
  }
  return cells;
}

function getWeekDates(year, monthIndex, anchorDay, locale) {
  const anchorDate = new Date(year, monthIndex, anchorDay);
  const mondayOffset = getMondayFirstIndex(anchorDate.getDay());
  const monday = new Date(anchorDate);
  monday.setDate(anchorDate.getDate() - mondayOffset);

  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    days.push({
      dayNumber: dt.getDate(),
      monthIndex: dt.getMonth(),
      year: dt.getFullYear(),
      isoKey: toIsoDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate()),
      label: getWeekdayShort(dt.getDay(), locale),
    });
  }

  const firstOffset = getMondayFirstIndex(new Date(year, monthIndex, 1).getDay());
  const weekNumber = Math.ceil((anchorDay + firstOffset) / 7);
  return { days, weekNumber };
}

export default function KalenderPage() {
  const { tasks, now, selectedDate, setSelectedDate, openAddTask } = useTasks();
  const { t, locale } = useT();
  const navigate = useNavigate();

  const today = useMemo(() => getTodayParts(now), [now]);
  const parsedSelected = useMemo(() => {
    if (typeof selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      const [y, m, d] = selectedDate.split('-').map(Number);
      return { year: y, monthIndex: m - 1, day: d, isoKey: selectedDate };
    }
    return {
      year: today.year,
      monthIndex: today.monthIndex,
      day: today.day,
      isoKey: today.isoKey,
    };
  }, [selectedDate, today]);

  const [viewMode, setViewMode] = useState('month');
  const [cursorState, setCursorState] = useState(() => ({
    syncedIso: parsedSelected.isoKey,
    year: parsedSelected.year,
    monthIndex: parsedSelected.monthIndex,
    weekAnchorDay: parsedSelected.day,
  }));

  const activeCursor =
    cursorState.syncedIso === parsedSelected.isoKey
      ? cursorState
      : {
          syncedIso: parsedSelected.isoKey,
          year: parsedSelected.year,
          monthIndex: parsedSelected.monthIndex,
          weekAnchorDay: parsedSelected.day,
        };
  const { year, monthIndex, weekAnchorDay } = activeCursor;

  const agendaTasks = useMemo(() => {
    return tasks
      .filter((taskItem) =>
        doesTaskMatchDate(
          taskItem,
          parsedSelected.year,
          parsedSelected.monthIndex,
          parsedSelected.day,
          now,
        ),
      )
      .sort(
        (a, b) => getTaskBounds(a, now).startMinutes - getTaskBounds(b, now).startMinutes,
      );
  }, [tasks, parsedSelected.year, parsedSelected.monthIndex, parsedSelected.day, now]);

  const nearestInfo = useMemo(() => {
    const activeCandidates = tasks
      .map((taskItem) => {
        const status = getTaskStatus(taskItem, now);
        if (status === TASK_STATUS.COMPLETED) return null;
        const bounds = getTaskBounds(taskItem, now);
        const dateParts = resolveTaskDateParts(taskItem, now);
        return {
          task: taskItem,
          status,
          bounds,
          dateParts,
        };
      })
      .filter(Boolean);

    if (activeCandidates.length === 0) return null;

    const upcomingOrOngoing = activeCandidates
      .filter((item) => item.status !== TASK_STATUS.OVERDUE)
      .sort((a, b) => a.bounds.endAt.getTime() - b.bounds.endAt.getTime());

    if (upcomingOrOngoing.length > 0) {
      return upcomingOrOngoing[0];
    }

    const overdueSorted = [...activeCandidates].sort(
      (a, b) => a.bounds.endAt.getTime() - b.bounds.endAt.getTime(),
    );
    return overdueSorted[0];
  }, [tasks, now]);

  const weekdayInitials = useMemo(() => getWeekdayNarrowMondayFirst(locale), [locale]);
  const monthCells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);
  const weekInfo = useMemo(
    () => getWeekDates(year, monthIndex, weekAnchorDay, locale),
    [year, monthIndex, weekAnchorDay, locale],
  );

  const handleSelectDay = (dayNum, cellMonth = monthIndex, cellYear = year) => {
    const nextIso = toIsoDateKey(cellYear, cellMonth, dayNum);
    setCursorState({
      syncedIso: nextIso,
      year: cellYear,
      monthIndex: cellMonth,
      weekAnchorDay: dayNum,
    });
    setSelectedDate(nextIso);
  };

  const handleGoToday = () => {
    const current = getTodayParts(now);
    setCursorState({
      syncedIso: current.isoKey,
      year: current.year,
      monthIndex: current.monthIndex,
      weekAnchorDay: current.day,
    });
    setSelectedDate(current.isoKey);
  };

  const handlePrev = () => {
    if (viewMode === 'month') {
      const nextMonth = monthIndex === 0 ? 11 : monthIndex - 1;
      const nextYear = monthIndex === 0 ? year - 1 : year;
      setCursorState({
        syncedIso: parsedSelected.isoKey,
        year: nextYear,
        monthIndex: nextMonth,
        weekAnchorDay: 1,
      });
      return;
    }

    const nextDate = new Date(year, monthIndex, weekAnchorDay - 7);
    setCursorState({
      syncedIso: parsedSelected.isoKey,
      year: nextDate.getFullYear(),
      monthIndex: nextDate.getMonth(),
      weekAnchorDay: nextDate.getDate(),
    });
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      const nextMonth = monthIndex === 11 ? 0 : monthIndex + 1;
      const nextYear = monthIndex === 11 ? year + 1 : year;
      setCursorState({
        syncedIso: parsedSelected.isoKey,
        year: nextYear,
        monthIndex: nextMonth,
        weekAnchorDay: 1,
      });
      return;
    }

    const nextDate = new Date(year, monthIndex, weekAnchorDay + 7);
    setCursorState({
      syncedIso: parsedSelected.isoKey,
      year: nextDate.getFullYear(),
      monthIndex: nextDate.getMonth(),
      weekAnchorDay: nextDate.getDate(),
    });
  };

  const firstWeekDay = weekInfo.days[0];
  const lastWeekDay = weekInfo.days[6];
  const activeMonthName = getMonthName(monthIndex, locale);
  const selectedAgendaMonthName = getMonthName(parsedSelected.monthIndex, locale);
  const weekRangeTitle = `${firstWeekDay.dayNumber} - ${lastWeekDay.dayNumber} ${getMonthName(
    lastWeekDay.monthIndex,
    locale,
  )} ${lastWeekDay.year}`;

  const tomorrowIso = useMemo(() => {
    const tmr = new Date(today.year, today.monthIndex, today.day + 1);
    return toIsoDateKeyFromDate(tmr);
  }, [today.year, today.monthIndex, today.day]);

  const nearestTask = nearestInfo?.task || null;
  const isNearestOverdue = nearestInfo?.status === TASK_STATUS.OVERDUE;
  const nearestBadgeText = nearestInfo
    ? isNearestOverdue
      ? t('status.overdueLabel')
      : nearestInfo.dateParts.isoDate === today.isoKey
        ? t('common.today')
        : nearestInfo.dateParts.isoDate === tomorrowIso
          ? t('common.tomorrow')
          : `${nearestInfo.dateParts.day} ${getMonthShortName(
              nearestInfo.dateParts.monthIndex,
              locale,
            )}`
    : '';

  return (
    <div className="flex w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex w-full items-center justify-center bg-white px-[24px] py-[10px]">
        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          {t('calendar.title')}
        </h1>
      </div>

      <div className="flex w-full flex-col px-[22px] pt-[11px] pb-[24px]">
        {/* Mode Switch & Hari Ini */}
        <div className="flex w-full items-center justify-between px-[4px] pb-[14px]">
          <div
            role="tablist"
            aria-label={t('calendar.viewModeAria')}
            className="flex items-center rounded-full bg-[rgba(226,232,240,0.6)] p-[2px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'month'}
              onClick={() => setViewMode('month')}
              className={`cursor-pointer rounded-full px-[12px] py-[4px] font-manrope text-[12px] font-semibold leading-[18px] transition-all ${
                viewMode === 'month'
                  ? 'bg-white text-[#1a1a1a] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]'
                  : 'text-[#64748b] hover:text-[#1a1a1a]'
              }`}
            >
              {t('calendar.month')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'week'}
              onClick={() => setViewMode('week')}
              className={`cursor-pointer rounded-full px-[12px] py-[4px] font-manrope text-[12px] font-semibold leading-[18px] transition-all ${
                viewMode === 'week'
                  ? 'bg-white text-[#0f172a] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]'
                  : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              {t('calendar.week')}
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoToday}
            className="cursor-pointer rounded-full bg-[rgba(15,169,104,0.1)] px-[12px] py-[4px] font-manrope text-[12px] font-bold leading-[18px] text-[#0fa968] transition-colors hover:bg-[rgba(15,169,104,0.18)]"
          >
            {t('common.today')}
          </button>
        </div>

        {/* Calendar Card */}
        <div className="pb-[20px]">
          <section
            aria-label={
              viewMode === 'month' ? t('calendar.monthlyAria') : t('calendar.weeklyAria')
            }
            className="flex w-full flex-col gap-[12px] rounded-[24px] bg-white p-[20px] shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)]"
          >
            {/* Navigation Header */}
            <div className="flex w-full items-center justify-between px-[4px]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={
                  viewMode === 'month'
                    ? t('calendar.prevMonthAria')
                    : t('calendar.prevWeekAria')
                }
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]"
              >
                <img src={iconChevronLeft} alt="" className="block size-[16px]" />
              </button>

              {viewMode === 'month' ? (
                <span className="font-manrope text-[15px] font-bold leading-[22.5px] tracking-[-0.375px] text-[#1a1a1a]">
                  {activeMonthName} {year}
                </span>
              ) : (
                <div className="flex flex-col items-center">
                  <span className="font-manrope text-[15px] font-bold leading-[22.5px] tracking-[-0.375px] text-[#1a1a1a]">
                    {weekRangeTitle}
                  </span>
                  <span className="font-manrope text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                    {t('calendar.weekNumber', { week: weekInfo.weekNumber })}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleNext}
                aria-label={
                  viewMode === 'month'
                    ? t('calendar.nextMonthAria')
                    : t('calendar.nextWeekAria')
                }
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]"
              >
                <img src={iconChevronRight} alt="" className="block size-[16px]" />
              </button>
            </div>

            {viewMode === 'month' ? (
              <>
                <div className="grid w-full grid-cols-7 pt-[4px]">
                  {weekdayInitials.map((label, idx) => (
                    <span
                      key={idx}
                      className="text-center font-manrope text-[12px] font-semibold leading-[18px] text-[#94a3b8]"
                    >
                      {label}
                    </span>
                  ))}
                </div>

                <div className="grid w-full grid-cols-7 gap-y-[6px]">
                  {monthCells.map((dayNum, idx) => {
                    if (!dayNum) {
                      return <div key={`empty-${idx}`} className="h-[38px]" />;
                    }
                    const cellIso = toIsoDateKey(year, monthIndex, dayNum);
                    const isToday = cellIso === today.isoKey;
                    const isSelected = cellIso === parsedSelected.isoKey;
                    const isPast = isPastCalendarDate(year, monthIndex, dayNum, now);
                    const dayTasks = tasks.filter((taskItem) =>
                      doesTaskMatchDate(taskItem, year, monthIndex, dayNum, now),
                    );

                    return (
                      <button
                        key={cellIso}
                        type="button"
                        onClick={() => handleSelectDay(dayNum)}
                        aria-pressed={isSelected}
                        className="relative flex h-[38px] cursor-pointer flex-col items-center justify-center rounded-[12px] focus:outline-none"
                      >
                        {isSelected ? (
                          <div
                            className={`flex size-[34px] flex-col items-center justify-center rounded-full ${
                              isPast
                                ? SELECTED_PAST_DATE_CIRCLE_CLASS
                                : SELECTED_DATE_CIRCLE_CLASS
                            }`}
                          >
                            <TaskPriorityDots
                              tasks={dayTasks}
                              onDarkBg
                              dotSizeClass="size-[4px]"
                              className="mb-[1px]"
                              now={now}
                            />
                            <span className="font-manrope text-[13px] font-bold leading-[13px] text-white">
                              {dayNum}
                            </span>
                          </div>
                        ) : (
                          <div
                            className={`flex size-[34px] flex-col items-center justify-center rounded-full ${
                              isToday ? UNSELECTED_TODAY_CALENDAR_CLASS : ''
                            }`}
                          >
                            <div className="flex h-[6px] items-center justify-center">
                              <TaskPriorityDots
                                tasks={dayTasks}
                                onDarkBg={false}
                                dotSizeClass="size-[4px]"
                                now={now}
                              />
                            </div>
                            <span
                              className={`font-manrope text-[13px] leading-[18px] ${
                                isToday
                                  ? `font-bold ${BRAND_GREEN_TEXT}`
                                  : isPast
                                    ? 'font-medium text-[#94a3b8]'
                                    : 'font-medium text-[#334155]'
                              }`}
                            >
                              {dayNum}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex w-full items-center justify-between gap-[6px] pt-[4px]">
                {weekInfo.days.map((day) => {
                  const isToday = day.isoKey === today.isoKey;
                  const isSelected = day.isoKey === parsedSelected.isoKey;
                  const isPast = isPastCalendarDate(
                    day.year,
                    day.monthIndex,
                    day.dayNumber,
                    now,
                  );
                  const dayTasks = tasks.filter((taskItem) =>
                    doesTaskMatchDate(
                      taskItem,
                      day.year,
                      day.monthIndex,
                      day.dayNumber,
                      now,
                    ),
                  );

                  return (
                    <button
                      key={day.isoKey}
                      type="button"
                      onClick={() =>
                        handleSelectDay(day.dayNumber, day.monthIndex, day.year)
                      }
                      aria-pressed={isSelected}
                      className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-[16px] px-[4px] py-[8px] transition-all ${
                        isSelected
                          ? isPast
                            ? SELECTED_PAST_DATE_STRIP_CLASS
                            : SELECTED_DATE_STRIP_CLASS
                          : isToday
                            ? UNSELECTED_TODAY_CALENDAR_CLASS
                            : 'hover:bg-[#f8fafc]'
                      }`}
                    >
                      <span
                        className={`font-manrope text-[11px] leading-[16.5px] ${
                          isSelected
                            ? 'font-semibold text-white opacity-90'
                            : isToday
                              ? `font-semibold ${BRAND_GREEN_TEXT}`
                              : 'font-medium text-[#94a3b8]'
                        }`}
                      >
                        {day.label}
                      </span>

                      <div className="mt-[2px] flex h-[6px] items-center justify-center">
                        <TaskPriorityDots
                          tasks={dayTasks}
                          onDarkBg={isSelected}
                          dotSizeClass="size-[4px]"
                          now={now}
                        />
                      </div>

                      <span
                        className={`pt-[1px] font-manrope text-[15px] leading-[22.5px] ${
                          isSelected
                            ? 'font-bold text-white'
                            : isToday
                              ? `font-bold ${BRAND_GREEN_TEXT}`
                              : isPast
                                ? 'font-semibold text-[#94a3b8]'
                                : 'font-semibold text-[#1a1a1a]'
                        }`}
                      >
                        {day.dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Agenda Header */}
        <div className="px-[4px] pb-[12px]">
          <h2 className="font-manrope text-[17px] font-bold leading-[25.5px] tracking-[-0.425px] text-[#1a1a1a]">
            {t('calendar.agendaTitle', {
              day: parsedSelected.day,
              month: selectedAgendaMonthName,
            })}
          </h2>
        </div>

        {/* Agenda List or Empty State */}
        {agendaTasks.length === 0 ? (
          <div className="flex flex-col items-center gap-[10px] rounded-[24px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[20px] text-center">
            <p className="font-manrope text-[14px] font-bold text-[#1a1a1a]">
              {t('calendar.emptyAgendaTitle', {
                day: parsedSelected.day,
                month: selectedAgendaMonthName,
              })}
            </p>
            <p className="font-jakarta text-[12px] text-[#64748b]">
              {t('calendar.emptyAgendaSubtitle')}
            </p>
            <button
              type="button"
              onClick={openAddTask}
              className="mt-[2px] cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[8px] font-manrope text-[12px] font-semibold text-white shadow-[0px_4px_12px_rgba(15,169,104,0.3)] transition-transform active:scale-95"
            >
              {t('calendar.addTask')}
            </button>
          </div>
        ) : (
          <div className="flex w-full flex-col rounded-[24px] bg-white p-[20px] shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)]">
            {agendaTasks.map((task, idx) => {
              const status = getTaskStatus(task, now);
              const bounds = getTaskBounds(task, now);
              const isCompleted = status === TASK_STATUS.COMPLETED;
              const isOverdue = status === TASK_STATUS.OVERDUE;
              const isOngoing = status === TASK_STATUS.ONGOING;
              const priority = resolveTaskPriority(task);
              const barColor = isCompleted
                ? 'bg-[#94a3b8]'
                : isOverdue
                  ? 'bg-[#dc2626]'
                  : isOngoing
                    ? 'bg-[#f97316]'
                    : PRIORITY_BAR_COLOR[priority] || 'bg-[#0fa968]';
              const subtaskCount = Array.isArray(task.subtasks)
                ? task.subtasks.length
                : task.subtasksTotal || 0;
              const isLast = idx === agendaTasks.length - 1;

              return (
                <div key={task.id} data-task-status={status}>
                  <button
                    type="button"
                    onClick={() => navigate(`/tugas/${task.id}`)}
                    className="flex w-full cursor-pointer items-center justify-between gap-[8px] py-[2px] text-left transition-opacity hover:opacity-80"
                  >
                    <div className="flex min-w-0 flex-1 items-center">
                      <span className="w-[48px] shrink-0 font-manrope text-[14px] font-semibold leading-[21px] tracking-[0.35px] text-[#64748b]">
                        {bounds.hasTime ? bounds.startFormatted : '—'}
                      </span>
                      <span
                        className={`ml-[14px] h-[16px] w-[4px] shrink-0 rounded-full ${barColor}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`min-w-0 flex-1 truncate pl-[14px] font-manrope text-[14px] font-semibold leading-[19.25px] ${
                          isCompleted ? 'text-[#64748b]' : 'text-[#1a1a1a]'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-[6px]">
                      {isCompleted && (
                        <span className="flex size-[18px] items-center justify-center rounded-full bg-[#94a3b8]">
                          <img src={iconCheckWhite} alt="" className="block size-[10px]" />
                        </span>
                      )}
                      {isOverdue && (
                        <span className="rounded-full bg-[#ffe4e6] px-[8px] py-[2px] font-jakarta text-[10px] font-bold leading-[15px] text-[#dc2626]">
                          {t('status.overdueLabel')}
                        </span>
                      )}
                      <span className="shrink-0 rounded-full bg-[#f1f5f9] px-[8px] py-[2px] font-manrope text-[12px] font-medium leading-[18px] text-[#94a3b8]">
                        {t('common.subtasksCountLower', { count: subtaskCount })}
                      </span>
                    </div>
                  </button>

                  {!isLast && <div className="my-[16px] h-px w-full bg-[#f1f5f9]" />}
                </div>
              );
            })}
          </div>
        )}

        {/* Deadline Terdekat */}
        {nearestTask && (
          <div className="pt-[14px]">
            <button
              type="button"
              onClick={() => navigate(`/tugas/${nearestTask.id}`)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[16px] border bg-white p-[15px] text-left shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)] transition-transform active:scale-[0.99] ${
                isNearestOverdue
                  ? 'border-[#fecdd3]'
                  : 'border-[rgba(254,243,199,0.8)]'
              }`}
            >
              <div className="flex min-w-0 items-center">
                <span
                  className={`flex size-[32px] shrink-0 items-center justify-center rounded-[12px] ${
                    isNearestOverdue ? 'bg-[#ffe4e6]' : 'bg-[#fffbeb]'
                  }`}
                >
                  <img
                    src={isNearestOverdue ? iconClockRed : iconClockAmber}
                    alt=""
                    className="block size-[15px]"
                  />
                </span>
                <div className="min-w-0 pl-[10px]">
                  <p className="font-manrope text-[11px] font-medium leading-[13.75px] text-[#94a3b8]">
                    {t('calendar.nearestDeadline')}
                  </p>
                  <p className="truncate font-manrope text-[13px] font-bold leading-[19.5px] text-[#1a1a1a]">
                    {nearestTask.title}
                  </p>
                </div>
              </div>

              <span
                className={`ml-[8px] shrink-0 rounded-full px-[8px] py-[2px] font-manrope text-[11px] font-bold leading-[16.5px] ${
                  isNearestOverdue
                    ? 'bg-[#ffe4e6] text-[#dc2626]'
                    : 'bg-[#fffbeb] text-[#d97706]'
                }`}
              >
                {nearestBadgeText}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
