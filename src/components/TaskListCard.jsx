import iconProgressAlert from '../assets/icon-progress-alert.svg';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import iconTaskFlame from '../assets/icon-task-flame.svg';
import iconTaskLeaf from '../assets/icon-task-leaf.svg';
import iconTaskTarget from '../assets/icon-task-target.svg';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { resolveTaskPriority } from '../utils/calendarDates';
import { getTaskStatus, TASK_STATUS } from '../utils/taskStatus';

const PRIORITY_LIST_THEME = {
  tinggi: {
    iconBg: 'bg-[#f97316]',
    barColor: 'bg-[#f97316]',
    icon: iconTaskFlame,
    iconSize: 'size-[24px]',
  },
  sedang: {
    iconBg: 'bg-[#0fa968]',
    barColor: 'bg-[#0fa968]',
    icon: iconTaskTarget,
    iconSize: 'size-[24px]',
  },
  rendah: {
    iconBg: 'bg-[#2b87ff]',
    barColor: 'bg-[#2b87ff]',
    icon: iconTaskLeaf,
    iconSize: 'size-[24px]',
  },
};

function resolveListCardTheme(task, status) {
  if (status === TASK_STATUS.COMPLETED) {
    return {
      cardClass: 'border-[#e2e8f0] bg-[#f8fafc]',
      titleClass: 'text-[#64748b]',
      iconBg: 'bg-[#94a3b8]',
      barColor: 'bg-[#94a3b8]',
      icon: iconProgressCheck,
      iconSize: 'size-[20px]',
    };
  }
  if (status === TASK_STATUS.OVERDUE) {
    return {
      cardClass: 'border-[rgba(241,245,249,0.8)] bg-white',
      titleClass: 'text-[#0f172a]',
      iconBg: 'bg-[#dc2626]',
      barColor: 'bg-[#dc2626]',
      icon: iconProgressAlert,
      iconSize: 'size-[20px]',
    };
  }
  if (status === TASK_STATUS.ONGOING) {
    return {
      cardClass: 'border-[rgba(241,245,249,0.8)] bg-white',
      titleClass: 'text-[#0f172a]',
      ...PRIORITY_LIST_THEME.tinggi,
    };
  }
  const priority = resolveTaskPriority(task);
  return {
    cardClass: 'border-[rgba(241,245,249,0.8)] bg-white',
    titleClass: 'text-[#0f172a]',
    ...(PRIORITY_LIST_THEME[priority] || PRIORITY_LIST_THEME.sedang),
  };
}

export default function TaskListCard({ task, onAdvanceSubtask, now: nowProp }) {
  const { now: contextNow } = useTasks();
  const { t } = useT();
  const status = getTaskStatus(task, nowProp ?? contextNow);
  const theme = resolveListCardTheme(task, status);
  const isCompleted = status === TASK_STATUS.COMPLETED;
  const isOverdue = status === TASK_STATUS.OVERDUE;

  const subtasksList = Array.isArray(task.subtasks) ? task.subtasks : [];
  const totalSubtasks =
    subtasksList.length > 0
      ? subtasksList.length
      : typeof task.subtasksTotal === 'number'
        ? task.subtasksTotal
        : 0;
  const clampedProgress = isCompleted
    ? 100
    : Math.max(0, Math.min(100, Number(task.progress) || 0));
  const doneSubtasks = isCompleted
    ? totalSubtasks
    : subtasksList.length > 0
      ? subtasksList.filter((s) => s.done).length
      : typeof task.subtasksDone === 'number'
        ? Math.min(totalSubtasks, Math.max(0, task.subtasksDone))
        : 0;
  const fillPercent = isCompleted
    ? 100
    : totalSubtasks > 0
      ? Math.round((doneSubtasks / totalSubtasks) * 100)
      : clampedProgress;

  return (
    <article
      onClick={() => onAdvanceSubtask?.(task, totalSubtasks, doneSubtasks)}
      data-task-status={status}
      className={`relative flex w-full cursor-pointer flex-col gap-[14px] rounded-[16px] border p-[17px] shadow-[0px_6px_24px_-4px_rgba(15,23,42,0.04)] transition-transform active:scale-[0.99] ${theme.cardClass}`}
    >
      <div className="flex w-full items-start justify-between gap-[12px]">
        <div className="flex min-w-0 items-center gap-[12px]">
          <div
            className={`flex size-[40px] shrink-0 items-center justify-center rounded-[16px] ${theme.iconBg}`}
          >
            <img
              src={theme.icon}
              alt=""
              className={`block shrink-0 ${theme.iconSize}`}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-[2px]">
            <h3
              className={`truncate font-montserrat text-[14px] font-bold leading-[19.25px] ${theme.titleClass}`}
            >
              {task.title}
            </h3>
            <div className="flex flex-wrap items-center gap-[6px]">
              <p className="font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                {t('common.subtasksCount', { count: totalSubtasks })}
              </p>
              {isOverdue && (
                <span className="rounded-full bg-[#ffe4e6] px-[8px] py-[1px] font-jakarta text-[10px] font-bold leading-[14px] text-[#dc2626]">
                  {t('status.overdueLabel')}
                </span>
              )}
            </div>
          </div>
        </div>

        <span className="shrink-0 font-montserrat text-[12px] font-semibold leading-[16px] whitespace-nowrap text-[#94a3b8]">
          {task.timeLabel || t('common.noTime')}
        </span>
      </div>

      <div className="flex w-full items-center gap-[12px] border-t border-[#f1f5f9]/80 pt-[9px]">
        <div
          className="h-[6px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]/75"
          role="progressbar"
          aria-valuenow={fillPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('common.progressAria', { title: task.title })}
        >
          {fillPercent > 0 && (
            <div
              className={`h-full rounded-full transition-all duration-300 ${theme.barColor}`}
              style={{ width: `${fillPercent}%` }}
            />
          )}
        </div>
        <span className="shrink-0 font-montserrat text-[11px] font-medium leading-[16.5px] whitespace-nowrap text-[#94a3b8]">
          {totalSubtasks > 0
            ? t('common.ofTotal', { done: doneSubtasks, total: totalSubtasks })
            : `${fillPercent}%`}
        </span>
      </div>
    </article>
  );
}
