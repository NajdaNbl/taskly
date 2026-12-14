import iconProgressAlert from '../assets/icon-progress-alert.svg';
import iconTaskFlame from '../assets/icon-task-flame.svg';
import iconTaskLeaf from '../assets/icon-task-leaf.svg';
import iconTaskTarget from '../assets/icon-task-target.svg';
import { useT } from '../i18n';

const LIST_ACCENT_MAP = {
  orange: {
    iconBg: 'bg-[#ff8833]',
    barColor: 'bg-[#f59e0b]',
    icon: iconTaskFlame,
    iconSize: 'size-[24px]',
    defaultSubtasks: 4,
  },
  emerald: {
    iconBg: 'bg-[#0fa968]',
    barColor: 'bg-[#0fa968]',
    icon: iconTaskTarget,
    iconSize: 'size-[24px]',
    defaultSubtasks: 3,
  },
  blue: {
    iconBg: 'bg-[#2b87ff]',
    barColor: 'bg-[#2b87ff]',
    icon: iconTaskLeaf,
    iconSize: 'size-[24px]',
    defaultSubtasks: 2,
  },
  red: {
    iconBg: 'bg-[#dc2626]',
    barColor: 'bg-[#dc2626]',
    icon: iconProgressAlert,
    iconSize: 'size-[20px]',
    defaultSubtasks: 3,
  },
};

export default function TaskListCard({ task, onAdvanceSubtask }) {
  const { t } = useT();
  const theme = LIST_ACCENT_MAP[task.accent] || LIST_ACCENT_MAP.emerald;
  const totalSubtasks = task.subtasksTotal || theme.defaultSubtasks;
  const clampedProgress = Math.max(0, Math.min(100, Number(task.progress) || 0));
  const doneSubtasks =
    typeof task.subtasksDone === 'number'
      ? task.subtasksDone
      : Math.round((clampedProgress / 100) * totalSubtasks);
  const fillPercent =
    totalSubtasks > 0 ? Math.round((doneSubtasks / totalSubtasks) * 100) : clampedProgress;

  return (
    <article
      onClick={() => onAdvanceSubtask?.(task, totalSubtasks, doneSubtasks)}
      className="relative flex w-full cursor-pointer flex-col gap-[14px] rounded-[16px] border border-[rgba(241,245,249,0.8)] bg-white p-[17px] shadow-[0px_6px_24px_-4px_rgba(15,23,42,0.04)] transition-transform active:scale-[0.99]"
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
            <h3 className="truncate font-montserrat text-[14px] font-bold leading-[19.25px] text-[#0f172a]">
              {task.title}
            </h3>
            <p className="font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
              {t('common.subtasksCount', { count: totalSubtasks })}
            </p>
          </div>
        </div>

        <span className="shrink-0 font-montserrat text-[12px] font-semibold leading-[16px] whitespace-nowrap text-[#94a3b8]">
          {task.timeLabel}
        </span>
      </div>

      <div className="flex w-full items-center gap-[12px] border-t border-[#f8fafc] pt-[9px]">
        <div
          className="h-[6px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#f1f5f9]"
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
          {t('common.ofTotal', { done: doneSubtasks, total: totalSubtasks })}
        </span>
      </div>
    </article>
  );
}
