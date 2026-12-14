import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import iconSubtasksSlate from '../assets/icon-subtasks-slate.svg';
import iconSubtasksWhite from '../assets/icon-subtasks-white.svg';
import WeeklyCalendarStrip from '../components/WeeklyCalendarStrip';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  doesTaskMatchDate,
  formatFullDateHeading,
  getDeviceWeekStrip,
  getTodayParts,
  isPastCalendarDate,
  resolveTaskPriority,
} from '../utils/calendarDates';
import { getTaskBounds, getTaskStatus, TASK_STATUS } from '../utils/taskStatus';

const PRIORITY_LEFT_BAR = {
  tinggi: 'bg-[#f97316]',
  sedang: 'bg-[#0fa968]',
  rendah: 'bg-[#2b87ff]',
};

export default function JadwalPage() {
  const { tasks, now, selectedDate, setSelectedDate, openAddTask } = useTasks();
  const { t, locale } = useT();
  const navigate = useNavigate();

  const weekDays = useMemo(() => getDeviceWeekStrip(5, locale, now), [locale, now]);
  const today = useMemo(() => getTodayParts(now), [now]);

  const selectedDayInfo = useMemo(() => {
    const matched = weekDays.find((d) => d.isoKey === selectedDate);
    if (matched) return matched;
    if (typeof selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      const [y, m, d] = selectedDate.split('-').map(Number);
      return {
        date: String(d),
        dayNumber: d,
        monthIndex: m - 1,
        year: y,
        isoKey: selectedDate,
      };
    }
    return weekDays.find((d) => d.isoKey === today.isoKey) || weekDays[1];
  }, [weekDays, selectedDate, today.isoKey]);

  const isSelectedPast = isPastCalendarDate(
    selectedDayInfo.year,
    selectedDayInfo.monthIndex,
    selectedDayInfo.dayNumber,
    now,
  );

  const { nowLabel } = today;

  const sortedTasksForDay = useMemo(() => {
    return tasks
      .filter((task) =>
        doesTaskMatchDate(
          task,
          selectedDayInfo.year,
          selectedDayInfo.monthIndex,
          selectedDayInfo.dayNumber,
          now,
        ),
      )
      .sort(
        (a, b) => getTaskBounds(a, now).startMinutes - getTaskBounds(b, now).startMinutes,
      );
  }, [tasks, selectedDayInfo, now]);

  const dateHeading = formatFullDateHeading(
    selectedDayInfo.year,
    selectedDayInfo.monthIndex,
    selectedDayInfo.dayNumber,
    locale,
  );

  return (
    <div className="flex w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex w-full items-center justify-center bg-white px-[24px] py-[10px]">
        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          {t('schedule.title')}
        </h1>
      </div>

      <div className="flex w-full flex-col gap-[24px] px-[24px] pt-[8px] pb-[24px]">
        {/* Date Header */}
        <h2 className="pt-[6px] font-montserrat text-[17px] font-bold leading-[25.5px] tracking-[-0.425px] text-[#0f172a]">
          {dateHeading}
        </h2>

        {/* 5-Day Strip */}
        <WeeklyCalendarStrip
          days={weekDays}
          selectedDate={selectedDayInfo.isoKey}
          onSelectDay={setSelectedDate}
          showHariIniLabel
        />

        {/* Schedule Timeline View */}
        <section
          aria-label={t('schedule.timelineAria')}
          className="flex w-full flex-col gap-[20px] pt-[4px] pb-[16px]"
        >
          {/* Current Time Marker Line */}
          <div className="flex w-full items-center">
            <span className="w-[44px] shrink-0 font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
              {nowLabel}
            </span>
            <div className="flex flex-1 items-center">
              <span
                className={`z-10 size-[10px] shrink-0 rounded-full ${
                  isSelectedPast
                    ? 'bg-[#64748b] shadow-[0px_0px_0px_4px_rgba(100,116,139,0.2)]'
                    : 'bg-[#0fa968] shadow-[0px_0px_0px_4px_rgba(15,169,104,0.2)]'
                }`}
              />
              <div
                className={`h-[1.5px] flex-1 ${
                  isSelectedPast ? 'bg-[#64748b]' : 'bg-[rgba(15,169,104,0.6)]'
                }`}
              />
            </div>
          </div>

          {sortedTasksForDay.length === 0 ? (
            <div className="flex flex-col items-center gap-[10px] rounded-[20px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[24px] text-center">
              <p className="font-montserrat text-[14px] font-bold text-[#0f172a]">
                {t('schedule.emptyTitle')}
              </p>
              <p className="font-jakarta text-[12px] text-[#64748b]">
                {t('schedule.emptySubtitle')}
              </p>
              <button
                type="button"
                onClick={openAddTask}
                className="mt-[2px] cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[9px] font-montserrat text-[12px] font-semibold text-white shadow-[0px_4px_12px_rgba(15,169,104,0.3)] transition-transform active:scale-95"
              >
                {t('schedule.addTask')}
              </button>
            </div>
          ) : (
            sortedTasksForDay.map((task) => {
              const bounds = getTaskBounds(task, now);
              const startStr = bounds.hasTime ? bounds.startFormatted : '—';
              const subtaskCount = Array.isArray(task.subtasks)
                ? task.subtasks.length
                : task.subtasksTotal || 0;
              const status = getTaskStatus(task, now);
              const isCompleted = status === TASK_STATUS.COMPLETED;
              const isOngoing = status === TASK_STATUS.ONGOING;
              const isOverdue = status === TASK_STATUS.OVERDUE;

              if (isOngoing || isCompleted) {
                return (
                  <div
                    key={task.id}
                    data-task-status={status}
                    className="flex w-full items-start gap-[8px]"
                  >
                    <span className="w-[44px] shrink-0 pt-[4px] font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                      {startStr}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/tugas/${task.id}`)}
                      className={`flex min-w-0 flex-1 cursor-pointer flex-col rounded-[16px] p-[20px] text-left transition-transform active:scale-[0.99] ${
                        isOngoing
                          ? 'bg-[#f97316] shadow-[0px_10px_15px_-3px_rgba(249,115,22,0.25),0px_4px_6px_-4px_rgba(249,115,22,0.25)]'
                          : 'bg-[#94a3b8] shadow-[0px_10px_15px_-3px_rgba(100,116,139,0.2),0px_4px_6px_-4px_rgba(100,116,139,0.2)]'
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-[8px]">
                        <h3 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-white">
                          {task.title}
                        </h3>
                        {isCompleted && (
                          <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-white/25">
                            <img
                              src={iconProgressCheck}
                              alt=""
                              className="block size-[14px]"
                            />
                          </span>
                        )}
                      </div>
                      <p className="mt-[4px] font-montserrat text-[12px] font-medium leading-[16px] text-white/90">
                        {task.timeLabel || t('common.noTime')}
                      </p>
                      <div className="mt-[8px] flex w-full items-center justify-end gap-[6px]">
                        <img
                          src={iconSubtasksWhite}
                          alt=""
                          className="block size-[16px] shrink-0"
                        />
                        <span className="font-montserrat text-[12px] font-medium leading-[16px] text-white/90">
                          {t('common.subtasksCount', { count: subtaskCount })}
                        </span>
                      </div>
                    </button>
                  </div>
                );
              }

              const priority = resolveTaskPriority(task);
              const barColor = isOverdue
                ? 'bg-[#dc2626]'
                : PRIORITY_LEFT_BAR[priority] || 'bg-[#0fa968]';

              return (
                <div
                  key={task.id}
                  data-task-status={status}
                  className="flex w-full items-start gap-[8px]"
                >
                  <span className="w-[44px] shrink-0 pt-[4px] font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                    {startStr}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/tugas/${task.id}`)}
                    className="flex min-w-0 flex-1 cursor-pointer items-stretch overflow-hidden rounded-[16px] border border-[#f5f5f5] bg-white text-left shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.03),0px_2px_6px_-1px_rgba(0,0,0,0.02)] transition-transform active:scale-[0.99]"
                  >
                    <span
                      className={`w-[8px] shrink-0 self-stretch ${barColor}`}
                      aria-hidden="true"
                    />
                    <div className="flex min-w-0 flex-1 flex-col p-[20px]">
                      <h3 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
                        {task.title}
                      </h3>
                      <p className="mt-[4px] font-montserrat text-[12px] font-medium leading-[16px] text-[#94a3b8]">
                        {task.timeLabel || t('common.noTime')}
                      </p>
                      {isOverdue && (
                        <span className="mt-[8px] inline-flex self-start rounded-full bg-[#ffe4e6] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#dc2626] shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)]">
                          {t('status.overdue')}
                        </span>
                      )}
                      <div className="mt-[8px] flex w-full items-center justify-end gap-[6px]">
                        <img
                          src={iconSubtasksSlate}
                          alt=""
                          className="block size-[16px] shrink-0"
                        />
                        <span className="font-montserrat text-[12px] font-medium leading-[16px] text-[#64748b]">
                          {t('common.subtasksCount', { count: subtaskCount })}
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
