import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GreetingHeader from '../components/GreetingHeader';
import ProgressTimeline from '../components/ProgressTimeline';
import TaskCard from '../components/TaskCard';
import WeeklyCalendarStrip from '../components/WeeklyCalendarStrip';
import WeeklyEvaluationCard from '../components/WeeklyEvaluationCard';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { resolveTaskDateParts } from '../utils/taskStatus';

export default function BerandaPage() {
  const {
    now,
    todayIso,
    tasks,
    profile,
    activeTaskCount,
    openAddTask,
  } = useTasks();
  const { t } = useT();
  const navigate = useNavigate();

  const [selectionState, setSelectionState] = useState(() => ({
    selectedDate: todayIso,
    anchorToday: todayIso,
  }));

  const selectedDate =
    selectionState.anchorToday === todayIso ? selectionState.selectedDate : todayIso;

  const handleSelectDate = (nextIsoDate) => {
    setSelectionState({
      selectedDate: nextIsoDate,
      anchorToday: todayIso,
    });
  };

  const tasksForSelectedDate = useMemo(
    () =>
      tasks.filter(
        (taskItem) => resolveTaskDateParts(taskItem, now).isoDate === selectedDate,
      ),
    [tasks, now, selectedDate],
  );

  const cardTasks = tasksForSelectedDate.filter((taskItem) => taskItem.showInCards !== false);
  const timelineTasks = tasksForSelectedDate.filter(
    (taskItem) => taskItem.showInTimeline !== false,
  );

  return (
    <div className="flex w-full flex-col gap-[20px] px-[24px] pt-[6px]">
      <GreetingHeader
        name={profile.name}
        avatar={profile.avatar}
        avatarSeed={profile.avatarSeed}
        avatarStyle={profile.avatarStyle}
        avatarBg={profile.avatarBg}
        activeTaskCount={activeTaskCount}
        now={now}
      />

      <WeeklyEvaluationCard />

      <WeeklyCalendarStrip
        selectedDate={selectedDate}
        onSelectDay={handleSelectDate}
        showHariIniLabel
      />

      <section
        aria-label={t('home.myTasks')}
        className="flex w-full flex-col gap-[12px]"
      >
        <div className="flex w-full items-baseline justify-between">
          <h2 className="font-montserrat text-[20px] font-bold leading-[28px] tracking-[-0.5px] text-[#0f172a]">
            {t('home.myTasks')}
          </h2>
          <Link
            to="/semua-tugas"
            className="font-montserrat text-[12px] font-semibold leading-[16px] text-[#94a3b8] transition-colors hover:text-[#0fa968]"
          >
            {t('home.seeAll')}
          </Link>
        </div>

        {cardTasks.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-[10px] rounded-[20px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[20px] text-center">
            <p className="font-montserrat text-[14px] font-bold text-[#0f172a]">
              {t('home.emptyDateTitle')}
            </p>
            <p className="font-jakarta text-[12px] text-[#64748b]">
              {t('home.emptyDateSubtitle')}
            </p>
            <button
              type="button"
              onClick={openAddTask}
              className="mt-[2px] cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[9px] font-montserrat text-[12px] font-semibold text-white shadow-[0px_4px_12px_rgba(15,169,104,0.3)] transition-transform active:scale-95"
            >
              {t('home.addTask')}
            </button>
          </div>
        ) : (
          <div className="-mx-[24px] flex gap-[14px] overflow-x-auto px-[24px] pt-[2px] pb-[4px] no-scrollbar">
            {cardTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                now={now}
                onClick={() => navigate(`/tugas/${task.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      <ProgressTimeline
        items={timelineTasks}
        now={now}
        onOpenItem={(taskId) => navigate(`/tugas/${taskId}`)}
      />
    </div>
  );
}
