import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import iconArrowLeft from '../assets/icon-arrow-left.svg';
import TaskListCard from '../components/TaskListCard';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  getMondaySundayWeek,
  getTaskStatus,
  resolveTaskDateParts,
  TASK_STATUS,
} from '../utils/taskStatus';

const FILTER_PILLS = [
  { id: 'all', labelKey: 'allTasks.filters.all' },
  { id: 'today', labelKey: 'allTasks.filters.today' },
  { id: 'week', labelKey: 'allTasks.filters.week' },
  { id: 'overdue', labelKey: 'allTasks.filters.overdue' },
];

export default function SemuaTugasPage() {
  const { tasks, now, todayIso, openAddTask } = useTasks();
  const { t } = useT();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('all');

  const currentWeek = useMemo(() => getMondaySundayWeek(now), [now]);

  const filteredTasks = useMemo(() => {
    if (activeFilter === 'today') {
      return tasks.filter((taskItem) => {
        const isoDate = resolveTaskDateParts(taskItem, now).isoDate;
        if (isoDate === todayIso) return true;
        return getTaskStatus(taskItem, now) === TASK_STATUS.ONGOING;
      });
    }
    if (activeFilter === 'overdue') {
      return tasks.filter(
        (taskItem) => getTaskStatus(taskItem, now) === TASK_STATUS.OVERDUE,
      );
    }
    if (activeFilter === 'week') {
      return tasks.filter((taskItem) => {
        const isoDate = resolveTaskDateParts(taskItem, now).isoDate;
        return isoDate >= currentWeek.mondayIso && isoDate <= currentWeek.sundayIso;
      });
    }
    return tasks;
  }, [tasks, activeFilter, now, todayIso, currentWeek.mondayIso, currentWeek.sundayIso]);

  const sections = useMemo(() => {
    const todayItems = [];
    const upcomingItems = [];
    const pastItems = [];

    for (const taskItem of filteredTasks) {
      const isoDate = resolveTaskDateParts(taskItem, now).isoDate;
      if (isoDate === todayIso) {
        todayItems.push(taskItem);
      } else if (isoDate > todayIso) {
        upcomingItems.push(taskItem);
      } else {
        pastItems.push(taskItem);
      }
    }

    const grouped = [];
    if (todayItems.length > 0) {
      grouped.push({ key: 'today', heading: t('allTasks.sections.today'), items: todayItems });
    }
    if (upcomingItems.length > 0) {
      grouped.push({
        key: 'upcoming',
        heading: t('allTasks.sections.upcoming'),
        items: upcomingItems,
      });
    }
    if (pastItems.length > 0) {
      grouped.push({ key: 'past', heading: t('allTasks.sections.past'), items: pastItems });
    }
    return grouped;
  }, [filteredTasks, now, todayIso, t]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white">
      <div className="shrink-0 bg-white">
        <div className="flex w-full items-center justify-between bg-white px-[24px] py-[10px]">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('common.back')}
            className="relative flex h-[36px] w-[28px] shrink-0 cursor-pointer items-center justify-start"
          >
            <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]">
              <img src={iconArrowLeft} alt="" className="block size-[20px]" />
            </span>
          </button>

          <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
            {t('allTasks.title')}
          </h1>

          <div className="h-[36px] w-[28px] shrink-0" aria-hidden="true" />
        </div>

        <div
          role="tablist"
          aria-label={t('allTasks.filterAria')}
          className="flex h-[54px] w-full items-center gap-[10px] overflow-x-auto bg-white px-[24px] no-scrollbar"
        >
          {FILTER_PILLS.map((pill) => {
            const isActive = activeFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(pill.id)}
                className={`shrink-0 cursor-pointer rounded-full font-montserrat text-[12px] font-semibold leading-[16px] whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#0fa968] px-[20px] py-[8px] text-white shadow-[0px_4px_6px_-1px_rgba(15,169,104,0.2),0px_2px_4px_-2px_rgba(15,169,104,0.2)]'
                    : 'border border-[#f1f5f9] bg-white px-[21px] py-[9px] text-[#64748b] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] hover:text-[#0f172a]'
                }`}
              >
                {t(pill.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto px-[24px] pt-[8px] pb-[24px] no-scrollbar">
        {sections.length === 0 ? (
          <div className="flex flex-col items-center gap-[10px] rounded-[20px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[24px] text-center">
            <p className="font-montserrat text-[14px] font-bold text-[#0f172a]">
              {tasks.length === 0
                ? t('allTasks.emptyNoTasksTitle')
                : t('allTasks.emptyFilteredTitle')}
            </p>
            <p className="font-jakarta text-[12px] text-[#64748b]">
              {tasks.length === 0
                ? t('allTasks.emptyNoTasksSubtitle')
                : t('allTasks.emptyFilteredSubtitle')}
            </p>
            <button
              type="button"
              onClick={openAddTask}
              className="mt-[2px] cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[9px] font-montserrat text-[12px] font-semibold text-white shadow-[0px_4px_12px_rgba(15,169,104,0.3)] transition-transform active:scale-95"
            >
              {tasks.length === 0 ? t('allTasks.addFirstTask') : t('allTasks.addTask')}
            </button>
          </div>
        ) : (
          sections.map((section) => (
            <section
              key={section.key}
              aria-label={section.heading}
              className="flex w-full flex-col gap-[12px]"
            >
              <h2 className="pl-[4px] font-montserrat text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
                {section.heading}
              </h2>
              <div className="flex w-full flex-col gap-[12px]">
                {section.items.map((task) => (
                  <TaskListCard
                    key={task.id}
                    task={task}
                    now={now}
                    onAdvanceSubtask={(taskItem) => navigate(`/tugas/${taskItem.id}`)}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
