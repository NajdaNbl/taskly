import iconProgressAlert from '../assets/icon-progress-alert.svg';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import iconProgressClock from '../assets/icon-progress-clock.svg';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { resolveTaskPriority } from '../utils/calendarDates';
import { getTaskStatus, TASK_STATUS } from '../utils/taskStatus';

const PRIORITY_BG = {
  tinggi: 'bg-[#f97316]',
  sedang: 'bg-[#0fa968]',
  rendah: 'bg-[#2b87ff]',
};

function resolveTimelineVisual(item, status, t) {
  if (status === TASK_STATUS.COMPLETED) {
    return {
      bg: 'bg-[#94a3b8]',
      icon: iconProgressCheck,
      titleClass: 'text-[#64748b]',
      noteClass: 'font-medium text-[#94a3b8]',
      note: t('timeline.noteCompleted'),
    };
  }
  if (status === TASK_STATUS.OVERDUE) {
    return {
      bg: 'bg-[#dc2626]',
      icon: iconProgressAlert,
      titleClass: 'text-[#1e293b]',
      noteClass: 'font-semibold text-[#dc2626]',
      note: t('status.overdueLabel'),
    };
  }
  if (status === TASK_STATUS.ONGOING) {
    return {
      bg: 'bg-[#f97316]',
      icon: iconProgressClock,
      titleClass: 'text-[#1e293b]',
      noteClass: 'font-semibold text-[#f97316]',
      note: t('timeline.noteInProgress'),
    };
  }
  const priority = resolveTaskPriority(item);
  return {
    bg: PRIORITY_BG[priority] || 'bg-[#0fa968]',
    icon: iconProgressClock,
    titleClass: 'text-[#1e293b]',
    noteClass: 'font-medium text-[#94a3b8]',
    note: t('timeline.noteUpcoming'),
  };
}

export default function ProgressTimeline({
  items = [],
  onOpenItem,
  now: nowProp,
}) {
  const { now: contextNow } = useTasks();
  const { t } = useT();
  const resolvedNow = nowProp ?? contextNow;

  return (
    <section
      aria-label={t('timeline.ariaLabel')}
      className="flex w-full flex-col gap-[12px]"
    >
      <h2 className="font-montserrat text-[20px] font-bold leading-[28px] tracking-[-0.5px] text-[#0f172a]">
        {t('timeline.title')}
      </h2>

      {items.length === 0 ? (
        <div className="flex w-full flex-col items-center gap-[6px] rounded-[20px] border border-[#d1fae5] bg-[#ecfdf5]/60 p-[20px] text-center">
          <p className="font-montserrat text-[14px] font-bold text-[#0f172a]">
            {t('timeline.emptyDateTitle')}
          </p>
          <p className="font-jakarta text-[12px] text-[#64748b]">
            {t('timeline.emptyDateSubtitle')}
          </p>
        </div>
      ) : (
        <div className="relative flex w-full flex-col pl-[4px]">
          {items.length > 1 && (
            <div
              className="absolute top-[24px] bottom-[28px] left-[23px] w-[1.5px] bg-[#e2e8f0]"
              aria-hidden="true"
            />
          )}

          {items.map((item, idx) => {
            const status = getTaskStatus(item, resolvedNow);
            const visual = resolveTimelineVisual(item, status, t);
            const isLast = idx === items.length - 1;

            return (
              <button
                key={item.id}
                type="button"
                data-task-status={status}
                onClick={() => onOpenItem?.(item.id)}
                className={`relative flex w-full cursor-pointer items-center justify-between text-left transition-opacity hover:opacity-90 ${
                  isLast ? '' : 'pb-[24px]'
                }`}
              >
                <div className="flex min-w-0 items-center">
                  <div
                    className={`relative z-10 flex size-[40px] shrink-0 items-center justify-center rounded-full shadow-[0px_0px_0px_4px_#fdfdfe,0px_1px_2px_0px_rgba(0,0,0,0.05)] ${visual.bg}`}
                  >
                    <img
                      src={visual.icon}
                      alt=""
                      className="block size-[16px] shrink-0"
                    />
                  </div>
                  <div className="min-w-0 pl-[14px]">
                    <div className="flex flex-col gap-[2px]">
                      <h4
                        className={`truncate font-montserrat text-[13px] font-bold leading-[16.25px] ${visual.titleClass}`}
                      >
                        {item.title}
                      </h4>
                      <p
                        className={`truncate font-montserrat text-[11px] leading-[16.5px] ${visual.noteClass}`}
                      >
                        {visual.note}
                      </p>
                    </div>
                  </div>
                </div>

                <span className="ml-[8px] shrink-0 font-montserrat text-[11px] font-medium leading-[16.5px] whitespace-nowrap text-[#94a3b8]">
                  {item.timeLabel || t('common.noTime')}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
