import iconProgressAlert from '../assets/icon-progress-alert.svg';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import iconTaskFlame from '../assets/icon-task-flame.svg';
import iconTaskLeaf from '../assets/icon-task-leaf.svg';
import iconTaskTarget from '../assets/icon-task-target.svg';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { resolveTaskPriority } from '../utils/calendarDates';
import { getTaskStatus, TASK_STATUS } from '../utils/taskStatus';

const PRIORITY_THEME = {
  tinggi: {
    bg: 'bg-[#f97316]',
    bar: 'bg-[#f97316]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(255,136,51,0.3)]',
    icon: iconTaskFlame,
    iconSize: 'size-[24px]',
  },
  sedang: {
    bg: 'bg-[#0fa968]',
    bar: 'bg-[#0fa968]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(15,169,104,0.3)]',
    icon: iconTaskTarget,
    iconSize: 'size-[24px]',
  },
  rendah: {
    bg: 'bg-[#2b87ff]',
    bar: 'bg-[#2b87ff]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(43,135,255,0.3)]',
    icon: iconTaskLeaf,
    iconSize: 'size-[24px]',
  },
};

function resolveCardTheme(task, status) {
  if (status === TASK_STATUS.COMPLETED) {
    return {
      cardBg: 'border border-[#e2e8f0] bg-[#f8fafc]',
      titleColor: 'text-[#64748b]',
      bg: 'bg-[#94a3b8]',
      bar: 'bg-[#94a3b8]',
      shadow: 'drop-shadow-[0px_6px_8px_rgba(148,163,184,0.28)]',
      icon: iconProgressCheck,
      iconSize: 'size-[20px]',
    };
  }

  if (status === TASK_STATUS.OVERDUE) {
    return {
      cardBg: 'bg-white',
      titleColor: 'text-[#1e293b]',
      bg: 'bg-[#dc2626]',
      bar: 'bg-[#dc2626]',
      shadow: 'drop-shadow-[0px_8px_8px_rgba(220,38,38,0.25)]',
      icon: iconProgressAlert,
      iconSize: 'size-[20px]',
    };
  }

  if (status === TASK_STATUS.ONGOING) {
    return {
      cardBg: 'bg-white',
      titleColor: 'text-[#1e293b]',
      ...PRIORITY_THEME.tinggi,
    };
  }

  const priority = resolveTaskPriority(task);
  return {
    cardBg: 'bg-white',
    titleColor: 'text-[#1e293b]',
    ...(PRIORITY_THEME[priority] || PRIORITY_THEME.sedang),
  };
}

export default function TaskCard({ task, onClick, now: nowProp }) {
  const { now: contextNow } = useTasks();
  const { t } = useT();
  const status = getTaskStatus(task, nowProp ?? contextNow);
  const theme = resolveCardTheme(task, status);
  const isCompleted = status === TASK_STATUS.COMPLETED;
  const isOverdue = status === TASK_STATUS.OVERDUE;
  const clampedProgress = isCompleted
    ? 100
    : Math.max(0, Math.min(100, Number(task.progress) || 0));

  return (
    <article
      onClick={() => onClick?.(task)}
      data-task-status={status}
      className={`relative flex h-[164.25px] w-[132px] shrink-0 cursor-pointer flex-col justify-between rounded-[24px] px-[16px] pt-[16px] pb-[14px] shadow-[0px_10px_25px_-5px_rgba(0,0,0,0.04),0px_8px_10px_-6px_rgba(0,0,0,0.02)] transition-transform active:scale-[0.98] ${theme.cardBg}`}
    >
      <div className="flex w-full flex-col gap-[4px]">
        <div className="flex items-start justify-between gap-[6px]">
          <div
            className={`flex h-[40px] w-[41px] shrink-0 items-center justify-center rounded-[16px] ${theme.bg} ${theme.shadow}`}
          >
            <img
              src={theme.icon}
              alt=""
              className={`block shrink-0 ${theme.iconSize}`}
            />
          </div>
          {isOverdue && (
            <span className="rounded-full bg-[#ffe4e6] px-[6px] py-[2px] font-jakarta text-[9px] font-bold leading-[13px] text-[#dc2626]">
              {t('status.overdueLabel')}
            </span>
          )}
        </div>
        <div className="pt-[10.94px]">
          <h3
            className={`line-clamp-2 w-[100px] font-montserrat text-[13px] font-bold leading-[17.88px] tracking-[-0.015em] ${theme.titleColor}`}
          >
            {task.title}
          </h3>
        </div>
      </div>

      <div className="mt-auto w-full pt-[12px]">
        <div
          className="h-[4px] w-full overflow-hidden rounded-full bg-[#e2e8f0]/70"
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t('common.progressAria', { title: task.title })}
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${theme.bar}`}
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      </div>
    </article>
  );
}
