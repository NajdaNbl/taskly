import iconProgressAlert from '../assets/icon-progress-alert.svg';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import iconProgressClock from '../assets/icon-progress-clock.svg';
import { useT } from '../i18n';

const STATUS_STYLE = {
  in_progress: {
    bg: 'bg-[#f97316]',
    icon: iconProgressClock,
  },
  overdue: {
    bg: 'bg-[#dc2626]',
    icon: iconProgressAlert,
  },
  completed: {
    bg: 'bg-[#94a3b8]',
    icon: iconProgressCheck,
  },
};

export default function ProgressTimeline({ items = [], onToggleItem }) {
  const { t } = useT();

  const getLocalizedNote = (item) => {
    if (item.status === 'completed') return t('timeline.noteCompleted');
    if (item.status === 'overdue') return t('timeline.noteOverdue');
    return t('timeline.noteInProgress');
  };

  return (
    <section
      aria-label={t('timeline.ariaLabel')}
      className="flex w-full flex-col gap-[12px]"
    >
      <h2 className="font-montserrat text-[20px] font-bold leading-[28px] tracking-[-0.5px] text-[#0f172a]">
        {t('timeline.title')}
      </h2>

      {items.length === 0 ? (
        <div className="flex w-full flex-col gap-[10px] rounded-[16px] border border-[#e2e8f0]/80 bg-[#f8fafc] p-[16px]">
          <div className="flex items-center justify-between">
            <span className="font-montserrat text-[12px] font-semibold text-[#1e293b]">
              {t('timeline.todayProgress')}
            </span>
            <span className="font-montserrat text-[12px] font-bold text-[#0fa968]">
              0%
            </span>
          </div>
          <div
            className="h-[6px] w-full overflow-hidden rounded-full bg-[#e2e8f0]/80"
            role="progressbar"
            aria-valuenow={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('timeline.overallProgressAria')}
          />
          <p className="font-jakarta text-[11px] text-[#64748b]">
            {t('timeline.emptyActivity')}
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
            const style = STATUS_STYLE[item.status] || STATUS_STYLE.in_progress;
            const isLast = idx === items.length - 1;

            return (
              <div
                key={item.id}
                onClick={() => onToggleItem?.(item.id)}
                className={`relative flex w-full cursor-pointer items-center justify-between transition-opacity hover:opacity-90 ${
                  isLast ? '' : 'pb-[24px]'
                }`}
              >
                <div className="flex min-w-0 items-center">
                  <div
                    className={`relative z-10 flex size-[40px] shrink-0 items-center justify-center rounded-full shadow-[0px_0px_0px_4px_#fdfdfe,0px_1px_2px_0px_rgba(0,0,0,0.05)] ${style.bg}`}
                  >
                    <img
                      src={style.icon}
                      alt=""
                      className="block size-[16px] shrink-0"
                    />
                  </div>
                  <div className="min-w-0 pl-[14px]">
                    <div className="flex flex-col gap-[2px]">
                      <h4 className="truncate font-montserrat text-[13px] font-bold leading-[16.25px] text-[#1e293b]">
                        {item.title}
                      </h4>
                      <p className="truncate font-montserrat text-[11px] font-medium leading-[16.5px] text-[#94a3b8]">
                        {getLocalizedNote(item)}
                      </p>
                    </div>
                  </div>
                </div>

                <span className="ml-[8px] shrink-0 font-montserrat text-[11px] font-medium leading-[16.5px] whitespace-nowrap text-[#94a3b8]">
                  {item.timeLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
