import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from '../utils/calendarDates';

const LEFT_BAR_COLOR = {
  orange: 'bg-[#f97316]',
  emerald: 'bg-[#0fa968]',
  blue: 'bg-[#2b87ff]',
  red: 'bg-[#dc2626]',
};

function parseMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function getTimeRange(timeLabel = '') {
  const matches = String(timeLabel).match(/\d{2}[:.]\d{2}/g) || [];
  const normalized = matches.map((t) => t.replace('.', ':'));
  const startStr = normalized[0] || '09:00';
  const endStr = normalized[1] || startStr;
  const startMin = parseMinutes(startStr) ?? 540;
  const endMin = parseMinutes(endStr) ?? startMin + 60;
  return { startStr, endStr, startMin, endMin };
}

function isTaskOngoingNow(task, nowMinutes) {
  if (!task || task.status === 'completed') return false;
  const { startMin, endMin } = getTimeRange(task.timeLabel);
  if (endMin <= startMin) {
    return nowMinutes >= startMin && nowMinutes <= startMin + 60;
  }
  return nowMinutes >= startMin && nowMinutes <= endMin;
}

export default function JadwalPage() {
  const { tasks, selectedDay, setSelectedDay, openAddTask } = useTasks();
  const { t, locale } = useT();
  const navigate = useNavigate();

  const weekDays = useMemo(() => getDeviceWeekStrip(5, locale), [locale]);
  const today = useMemo(() => getTodayParts(), []);

  const selectedDayInfo = useMemo(() => {
    return (
      weekDays.find((d) => String(d.date) === String(selectedDay)) ||
      weekDays.find((d) => d.isoKey === today.isoKey) ||
      weekDays[1]
    );
  }, [weekDays, selectedDay, today.isoKey]);

  const isSelectedPast = isPastCalendarDate(
    selectedDayInfo.year,
    selectedDayInfo.monthIndex,
    selectedDayInfo.dayNumber,
  );
  const isSelectedToday = selectedDayInfo.isoKey === today.isoKey;

  const { nowLabel, nowMinutes } = today;

  const sortedTasksForDay = useMemo(() => {
    return tasks
      .filter((task) =>
        doesTaskMatchDate(
          task,
          selectedDayInfo.year,
          selectedDayInfo.monthIndex,
          selectedDayInfo.dayNumber,
        ),
      )
      .sort((a, b) => getTimeRange(a.timeLabel).startMin - getTimeRange(b.timeLabel).startMin);
  }, [tasks, selectedDayInfo]);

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
          selectedDay={selectedDayInfo.date}
          onSelectDay={setSelectedDay}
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
              const { startStr } = getTimeRange(task.timeLabel);
              const subtaskCount = task.subtasksTotal ?? (task.subtasks?.length || 0);
              const isOngoing = isSelectedToday && isTaskOngoingNow(task, nowMinutes);
              const isPastCompleted = isSelectedPast && task.status === 'completed';
              const isOverdue =
                (isSelectedPast && task.status !== 'completed') ||
                task.status === 'overdue';

              if (isOngoing || isPastCompleted) {
                return (
                  <div
                    key={task.id}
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
                      <h3 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-white">
                        {task.title}
                      </h3>
                      <p className="mt-[4px] font-montserrat text-[12px] font-medium leading-[16px] text-white/90">
                        {task.timeLabel}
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

              const barColor = isOverdue
                ? 'bg-[#dc2626]'
                : LEFT_BAR_COLOR[task.accent] || 'bg-[#0fa968]';

              return (
                <div
                  key={task.id}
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
                        {task.timeLabel}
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
