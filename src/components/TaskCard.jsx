import iconTaskFlame from '../assets/icon-task-flame.svg';
import iconTaskLeaf from '../assets/icon-task-leaf.svg';
import iconTaskTarget from '../assets/icon-task-target.svg';
import { useT } from '../i18n';

const ACCENT_MAP = {
  orange: {
    bg: 'bg-[#f97316]',
    bar: 'bg-[#f97316]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(255,136,51,0.3)]',
    icon: iconTaskFlame,
  },
  emerald: {
    bg: 'bg-[#0fa968]',
    bar: 'bg-[#0fa968]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(15,169,104,0.3)]',
    icon: iconTaskTarget,
  },
  blue: {
    bg: 'bg-[#2b87ff]',
    bar: 'bg-[#2b87ff]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(43,135,255,0.3)]',
    icon: iconTaskLeaf,
  },
  red: {
    bg: 'bg-[#dc2626]',
    bar: 'bg-[#dc2626]',
    shadow: 'drop-shadow-[0px_8px_8px_rgba(220,38,38,0.25)]',
    icon: iconTaskFlame,
  },
};

export default function TaskCard({ task, onClick }) {
  const { t } = useT();
  const theme = ACCENT_MAP[task.accent] || ACCENT_MAP.emerald;
  const clampedProgress = Math.max(0, Math.min(100, task.progress));

  return (
    <article
      onClick={() => onClick?.(task)}
      className="relative flex h-[164.25px] w-[132px] shrink-0 cursor-pointer flex-col justify-between rounded-[24px] bg-white px-[16px] pt-[16px] pb-[14px] shadow-[0px_10px_25px_-5px_rgba(0,0,0,0.04),0px_8px_10px_-6px_rgba(0,0,0,0.02)] transition-transform active:scale-[0.98]"
    >
      <div className="flex w-full flex-col gap-[4px]">
        <div
          className={`flex h-[40px] w-[41px] shrink-0 items-center justify-center rounded-[16px] ${theme.bg} ${theme.shadow}`}
        >
          <img
            src={theme.icon}
            alt=""
            className="block size-[24px] shrink-0"
          />
        </div>
        <div className="pt-[10.94px]">
          <h3 className="w-[108px] font-montserrat text-[13px] font-bold leading-[17.88px] tracking-[-0.015em] text-[#1e293b]">
            {task.title}
          </h3>
        </div>
      </div>

      <div className="mt-auto w-full pt-[16px]">
        <div
          className="h-[4px] w-full overflow-hidden rounded-full bg-[#f1f5f9]"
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
