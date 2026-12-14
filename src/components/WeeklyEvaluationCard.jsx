import { useMemo, useState } from 'react';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { getWeekdayNarrowMondayFirst } from '../utils/calendarDates';
import { computeWeeklyEvaluation } from '../utils/taskStatus';

export default function WeeklyEvaluationCard() {
  const { tasks, now } = useTasks();
  const { t, locale } = useT();
  const [selectedBarId, setSelectedBarId] = useState(null);

  const { days, totalHours, completedCount, maxDayId } = useMemo(() => {
    const summary = computeWeeklyEvaluation(tasks, now);
    const narrowLabels = getWeekdayNarrowMondayFirst(locale);
    return {
      ...summary,
      days: summary.days.map((day, idx) => ({
        ...day,
        label: narrowLabels[idx],
      })),
    };
  }, [tasks, now, locale]);

  const activeBarId = selectedBarId || maxDayId;
  const isEmpty = completedCount === 0;

  return (
    <section
      aria-label={t('evaluation.ariaLabel')}
      className="relative flex w-full flex-col gap-[12px] overflow-hidden rounded-[16px] p-[16px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]"
      style={{
        backgroundImage:
          'linear-gradient(149.87deg, rgb(14, 187, 116) 0%, rgb(5, 150, 105) 50%, rgb(4, 120, 87) 100%)',
      }}
    >
      <div
        className="pointer-events-none absolute right-[-24px] bottom-[-23.5px] size-[96px] rounded-full bg-[rgba(255,255,255,0.1)] blur-[24px]"
        aria-hidden="true"
      />

      <div className="flex flex-col gap-[5px]">
        <h2 className="font-jakarta text-[14px] font-bold leading-[17.5px] text-white">
          {t('evaluation.title')}
        </h2>
        <p className="font-jakarta text-[11px] font-normal leading-[16.5px] text-[rgba(255,255,255,0.8)]">
          {isEmpty ? (
            <span>{t('evaluation.zeroHours')}</span>
          ) : (
            <>
              <span>{t('evaluation.hoursUsed', { hours: totalHours })}  </span>
              <span className="font-bold text-[#fde68a]">
                {t('evaluation.tasksDone', { count: completedCount })}
              </span>
            </>
          )}
        </p>
      </div>

      <div className="w-full rounded-[12px] bg-[rgba(0,0,0,0.2)] p-[12px] backdrop-blur-[12px]">
        {isEmpty ? (
          <div className="flex h-[96px] w-full items-center justify-center px-[8px] text-center">
            <p className="font-jakarta text-[12px] font-normal leading-[18px] text-white/90">
              {t('evaluation.emptyData')}
            </p>
          </div>
        ) : (
          <div className="flex h-[96px] w-full items-end gap-[6px] px-[4px]">
            {days.map((day) => {
              const isActive = activeBarId === day.id;
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setSelectedBarId(day.id)}
                  className="flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-[6px] focus:outline-none"
                  aria-label={t('evaluation.barAria', { day: day.label, hours: day.hours })}
                >
                  <span
                    className={`font-jakarta text-[9px] leading-[9px] whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-[#fde68a]'
                        : 'font-normal text-white opacity-80'
                    }`}
                  >
                    {t('evaluation.hourShort', { hours: day.hours })}
                  </span>
                  <div
                    className={`w-full transition-all duration-200 ${
                      isActive
                        ? 'bg-[#fcd34d] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]'
                        : 'bg-white'
                    }`}
                    style={{
                      height: `${day.heightPx}px`,
                      opacity: isActive ? 1 : day.hours > 0 ? 0.45 : 0.2,
                    }}
                  />
                  <span
                    className={`font-jakarta text-[10px] leading-[10px] whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-[#fde68a]'
                        : 'font-normal text-white opacity-80'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
