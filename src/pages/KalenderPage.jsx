import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import iconChevronLeft from '../assets/icon-chevron-left.svg';
import iconChevronRight from '../assets/icon-chevron-right.svg';
import iconClockAmber from '../assets/icon-clock-amber.svg';
import TaskPriorityDots from '../components/TaskPriorityDots';
import { useTasks } from '../context/useTasks';
import {
  doesTaskMatchDate,
  getTodayParts,
  isPastCalendarDate,
  MONTH_NAMES_ID,
  WEEKDAY_SHORT_ID,
} from '../utils/calendarDates';

const WEEKDAY_INITIALS = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];

const ACCENT_BAR_COLOR = {
  orange: 'bg-[#f97316]',
  emerald: 'bg-[#0fa968]',
  blue: 'bg-[#3b82f6]',
  red: 'bg-[#dc2626]',
};

function getStartTime(timeLabel = '') {
  const match = String(timeLabel).match(/\d{2}:\d{2}/);
  return match ? match[0] : timeLabel || '09:00';
}

function buildMonthGrid(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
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

function getWeekDates(year, monthIndex, anchorDay) {
  const anchorDate = new Date(year, monthIndex, anchorDay);
  const sundayOffset = anchorDate.getDay();
  const sunday = new Date(anchorDate);
  sunday.setDate(anchorDate.getDate() - sundayOffset);

  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(sunday);
    dt.setDate(sunday.getDate() + i);
    days.push({
      dayNumber: dt.getDate(),
      monthIndex: dt.getMonth(),
      year: dt.getFullYear(),
      label: WEEKDAY_SHORT_ID[i],
    });
  }

  const weekNumber = Math.ceil((anchorDay + new Date(year, monthIndex, 1).getDay()) / 7);
  return { days, weekNumber };
}

export default function KalenderPage() {
  const { tasks, selectedDay, setSelectedDay, openAddTask } = useTasks();
  const navigate = useNavigate();

  const today = useMemo(() => getTodayParts(), []);

  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week'
  const [year, setYear] = useState(today.year);
  const [monthIndex, setMonthIndex] = useState(today.monthIndex);
  const [weekAnchorDay, setWeekAnchorDay] = useState(Number(selectedDay) || today.day);

  const selectedDayNum = Number(selectedDay) || today.day;

  const agendaTasks = useMemo(() => {
    return tasks.filter((t) => doesTaskMatchDate(t, year, monthIndex, selectedDayNum));
  }, [tasks, year, monthIndex, selectedDayNum]);

  const nearestTask = useMemo(() => {
    return tasks.find((t) => t.status !== 'completed') || null;
  }, [tasks]);

  const monthCells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);
  const weekInfo = useMemo(
    () => getWeekDates(year, monthIndex, weekAnchorDay),
    [year, monthIndex, weekAnchorDay],
  );

  const handleSelectDay = (dayNum, cellMonth = monthIndex, cellYear = year) => {
    setYear(cellYear);
    setMonthIndex(cellMonth);
    setWeekAnchorDay(dayNum);
    setSelectedDay(String(dayNum));
  };

  const handleGoToday = () => {
    const now = getTodayParts();
    setYear(now.year);
    setMonthIndex(now.monthIndex);
    setWeekAnchorDay(now.day);
    setSelectedDay(String(now.day));
  };

  const handlePrev = () => {
    if (viewMode === 'month') {
      if (monthIndex === 0) {
        setMonthIndex(11);
        setYear((y) => y - 1);
      } else {
        setMonthIndex((m) => m - 1);
      }
      setWeekAnchorDay(1);
      return;
    }

    const nextDate = new Date(year, monthIndex, weekAnchorDay - 7);
    setYear(nextDate.getFullYear());
    setMonthIndex(nextDate.getMonth());
    setWeekAnchorDay(nextDate.getDate());
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      if (monthIndex === 11) {
        setMonthIndex(0);
        setYear((y) => y + 1);
      } else {
        setMonthIndex((m) => m + 1);
      }
      setWeekAnchorDay(1);
      return;
    }

    const nextDate = new Date(year, monthIndex, weekAnchorDay + 7);
    setYear(nextDate.getFullYear());
    setMonthIndex(nextDate.getMonth());
    setWeekAnchorDay(nextDate.getDate());
  };

  const firstWeekDay = weekInfo.days[0];
  const lastWeekDay = weekInfo.days[6];
  const weekRangeTitle = `${firstWeekDay.dayNumber} - ${lastWeekDay.dayNumber} ${MONTH_NAMES_ID[lastWeekDay.monthIndex]} ${lastWeekDay.year}`;

  const nearestBadgeText = nearestTask
    ? Number(nearestTask.dayDate) === today.day
      ? 'Hari ini'
      : Number(nearestTask.dayDate) === today.day + 1
        ? 'Besok'
        : `Tgl ${nearestTask.dayDate}`
    : '';

  return (
    <div className="flex w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex w-full items-center justify-center bg-white px-[24px] py-[10px]">
        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          Kalender
        </h1>
      </div>

      <div className="flex w-full flex-col px-[22px] pt-[11px] pb-[24px]">
        {/* Mode Switch & Hari Ini */}
        <div className="flex w-full items-center justify-between px-[4px] pb-[14px]">
          <div
            role="tablist"
            aria-label="Mode tampilan kalender"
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
              Bulan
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
              Minggu
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoToday}
            className="cursor-pointer rounded-full bg-[rgba(15,169,104,0.1)] px-[12px] py-[4px] font-manrope text-[12px] font-bold leading-[18px] text-[#0fa968] transition-colors hover:bg-[rgba(15,169,104,0.18)]"
          >
            Hari ini
          </button>
        </div>

        {/* Calendar Card */}
        <div className="pb-[20px]">
          <section
            aria-label={viewMode === 'month' ? 'Kalender Bulanan' : 'Kalender Mingguan'}
            className="flex w-full flex-col gap-[12px] rounded-[24px] bg-white p-[20px] shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)]"
          >
            {/* Navigation Header */}
            <div className="flex w-full items-center justify-between px-[4px]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={viewMode === 'month' ? 'Bulan sebelumnya' : 'Minggu sebelumnya'}
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]"
              >
                <img src={iconChevronLeft} alt="" className="block size-[16px]" />
              </button>

              {viewMode === 'month' ? (
                <span className="font-manrope text-[15px] font-bold leading-[22.5px] tracking-[-0.375px] text-[#1a1a1a]">
                  {MONTH_NAMES_ID[monthIndex]} {year}
                </span>
              ) : (
                <div className="flex flex-col items-center">
                  <span className="font-manrope text-[15px] font-bold leading-[22.5px] tracking-[-0.375px] text-[#1a1a1a]">
                    {weekRangeTitle}
                  </span>
                  <span className="font-manrope text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                    Minggu ke-{weekInfo.weekNumber}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleNext}
                aria-label={viewMode === 'month' ? 'Bulan berikutnya' : 'Minggu berikutnya'}
                className="flex size-[32px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]"
              >
                <img src={iconChevronRight} alt="" className="block size-[16px]" />
              </button>
            </div>

            {viewMode === 'month' ? (
              <>
                <div className="grid w-full grid-cols-7 pt-[4px]">
                  {WEEKDAY_INITIALS.map((label, idx) => (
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
                    const isSelected = dayNum === selectedDayNum;
                    const isPast = isPastCalendarDate(year, monthIndex, dayNum);
                    const dayTasks = tasks.filter((t) =>
                      doesTaskMatchDate(t, year, monthIndex, dayNum),
                    );

                    return (
                      <button
                        key={dayNum}
                        type="button"
                        onClick={() => handleSelectDay(dayNum)}
                        aria-pressed={isSelected}
                        className="relative flex h-[38px] cursor-pointer flex-col items-center justify-center rounded-[12px] focus:outline-none"
                      >
                        {isSelected ? (
                          <div
                            className={`flex size-[34px] flex-col items-center justify-center rounded-full ${
                              isPast
                                ? 'bg-[#94a3b8] drop-shadow-[0px_4px_6px_rgba(148,163,184,0.35)]'
                                : 'bg-[#0fa968] drop-shadow-[0px_4px_6px_rgba(15,169,104,0.35)]'
                            }`}
                          >
                            <TaskPriorityDots
                              tasks={dayTasks}
                              onDarkBg
                              dotSizeClass="size-[4px]"
                              className="mb-[1px]"
                            />
                            <span className="font-manrope text-[13px] font-bold leading-[13px] text-white">
                              {dayNum}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <div className="flex h-[6px] items-center justify-center">
                              <TaskPriorityDots
                                tasks={dayTasks}
                                onDarkBg={false}
                                dotSizeClass="size-[4px]"
                              />
                            </div>
                            <span
                              className={`font-manrope text-[13px] font-medium leading-[18px] ${
                                isPast ? 'text-[#94a3b8]' : 'text-[#334155]'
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
                  const isSelected =
                    day.dayNumber === selectedDayNum &&
                    day.monthIndex === monthIndex &&
                    day.year === year;
                  const isPast = isPastCalendarDate(day.year, day.monthIndex, day.dayNumber);
                  const dayTasks = tasks.filter((t) =>
                    doesTaskMatchDate(t, day.year, day.monthIndex, day.dayNumber),
                  );

                  return (
                    <button
                      key={`${day.year}-${day.monthIndex}-${day.dayNumber}`}
                      type="button"
                      onClick={() =>
                        handleSelectDay(day.dayNumber, day.monthIndex, day.year)
                      }
                      aria-pressed={isSelected}
                      className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-[16px] px-[4px] py-[8px] transition-all ${
                        isSelected
                          ? isPast
                            ? 'bg-[#94a3b8] drop-shadow-[0px_4px_6px_rgba(148,163,184,0.35)]'
                            : 'bg-[#0fa968] drop-shadow-[0px_4px_6px_rgba(15,169,104,0.35)]'
                          : 'hover:bg-[#f8fafc]'
                      }`}
                    >
                      <span
                        className={`font-manrope text-[11px] leading-[16.5px] ${
                          isSelected
                            ? 'font-semibold text-white opacity-90'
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
                        />
                      </div>

                      <span
                        className={`pt-[1px] font-manrope text-[15px] leading-[22.5px] ${
                          isSelected
                            ? 'font-bold text-white'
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
            Agenda {selectedDayNum} {MONTH_NAMES_ID[monthIndex]}
          </h2>
        </div>

        {/* Agenda List or Empty State */}
        {agendaTasks.length === 0 ? (
          <div className="flex flex-col items-center gap-[10px] rounded-[24px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[20px] text-center">
            <p className="font-manrope text-[14px] font-bold text-[#1a1a1a]">
              Belum ada agenda pada {selectedDayNum} {MONTH_NAMES_ID[monthIndex]}
            </p>
            <p className="font-jakarta text-[12px] text-[#64748b]">
              Tambahkan tugas untuk mulai mengisi jadwal di tanggal ini.
            </p>
            <button
              type="button"
              onClick={openAddTask}
              className="mt-[2px] cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[8px] font-manrope text-[12px] font-semibold text-white shadow-[0px_4px_12px_rgba(15,169,104,0.3)] transition-transform active:scale-95"
            >
              Tambah tugas
            </button>
          </div>
        ) : (
          <div className="flex w-full flex-col rounded-[24px] bg-white p-[20px] shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)]">
            {agendaTasks.map((task, idx) => {
              const barColor = ACCENT_BAR_COLOR[task.accent] || 'bg-[#0fa968]';
              const subtaskCount = task.subtasksTotal ?? (task.subtasks?.length || 0);
              const isLast = idx === agendaTasks.length - 1;

              return (
                <div key={task.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/tugas/${task.id}`)}
                    className="flex w-full cursor-pointer items-center justify-between gap-[8px] py-[2px] text-left transition-opacity hover:opacity-80"
                  >
                    <div className="flex min-w-0 flex-1 items-center">
                      <span className="w-[48px] shrink-0 font-manrope text-[14px] font-semibold leading-[21px] tracking-[0.35px] text-[#64748b]">
                        {getStartTime(task.timeLabel)}
                      </span>
                      <span
                        className={`ml-[14px] h-[16px] w-[4px] shrink-0 rounded-full ${barColor}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate pl-[14px] font-manrope text-[14px] font-semibold leading-[19.25px] text-[#1a1a1a]">
                        {task.title}
                      </span>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#f1f5f9] px-[8px] py-[2px] font-manrope text-[12px] font-medium leading-[18px] text-[#94a3b8]">
                      {subtaskCount} subtugas
                    </span>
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
              className="flex w-full cursor-pointer items-center justify-between rounded-[16px] border border-[rgba(254,243,199,0.8)] bg-white p-[15px] text-left shadow-[0px_4px_20px_-2px_rgba(0,0,0,0.04),0px_2px_6px_-1px_rgba(0,0,0,0.02)] transition-transform active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center">
                <span className="flex size-[32px] shrink-0 items-center justify-center rounded-[12px] bg-[#fffbeb]">
                  <img
                    src={iconClockAmber}
                    alt=""
                    className="block size-[15px]"
                  />
                </span>
                <div className="min-w-0 pl-[10px]">
                  <p className="font-manrope text-[11px] font-medium leading-[13.75px] text-[#94a3b8]">
                    Deadline Terdekat
                  </p>
                  <p className="truncate font-manrope text-[13px] font-bold leading-[19.5px] text-[#1a1a1a]">
                    {nearestTask.title}
                  </p>
                </div>
              </div>

              <span className="ml-[8px] shrink-0 rounded-full bg-[#fffbeb] px-[8px] py-[2px] font-manrope text-[11px] font-bold leading-[16.5px] text-[#d97706]">
                {nearestBadgeText}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
