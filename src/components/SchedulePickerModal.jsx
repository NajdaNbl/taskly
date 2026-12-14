import { motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import iconScheduleHeaderCal from '../assets/icon-schedule-header-cal.svg';
import iconStepperLeft from '../assets/icon-stepper-left.svg';
import iconStepperRight from '../assets/icon-stepper-right.svg';
import { useT } from '../i18n';
import {
  formatScheduleDateLabel,
  formatTimeRangeLabel,
  getDefaultSchedule,
  getDeviceTimezoneLabel,
  getMondayFirstIndex,
  getMonthName,
  getWeekdayNarrowMondayFirst,
  pad2,
  toIsoDateKey,
  toScheduleIso,
} from '../utils/calendarDates';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  POPUP_TRANSITION,
} from '../utils/figmaMotion';
import { useModalBackHandler } from '../utils/useModalBackHandler';

function TimeDigitBox({ value, max, label, onChange }) {
  const { t } = useT();
  const [draft, setDraft] = useState(null);

  const displayValue = draft !== null ? draft : pad2(value);

  const commitValue = (raw) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setDraft(null);
      return;
    }
    const clamped = Math.max(0, Math.min(max, parsed));
    onChange(clamped);
    setDraft(null);
  };

  const step = (delta) => {
    setDraft(null);
    const next = (value + delta + (max + 1)) % (max + 1);
    onChange(next);
  };

  return (
    <div className="relative flex h-[62px] w-[80px] flex-col items-center justify-center rounded-[12px] border border-[rgba(226,232,240,0.8)] bg-white">
      <button
        type="button"
        onClick={() => step(1)}
        aria-label={t('schedulePicker.incrementAria', { label })}
        className="absolute top-[2px] right-[4px] cursor-pointer px-[3px] text-[8px] leading-none text-[#94a3b8] hover:text-[#059669]"
      >
        ▲
      </button>
      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        aria-label={label}
        value={displayValue}
        onFocus={(e) => {
          setDraft(pad2(value));
          e.target.select();
        }}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
          setDraft(digits);
          if (digits !== '') {
            const parsed = parseInt(digits, 10);
            if (!Number.isNaN(parsed) && parsed <= max) {
              onChange(parsed);
            }
          }
        }}
        onBlur={(e) => commitValue(e.target.value)}
        className="w-[46px] bg-transparent text-center font-jakarta text-[22px] font-bold leading-[28px] text-[#1e293b] outline-none"
      />
      <span className="font-jakarta text-[9px] font-normal leading-[14px] text-[#64748b]">
        {label}
      </span>
      <button
        type="button"
        onClick={() => step(-1)}
        aria-label={t('schedulePicker.decrementAria', { label })}
        className="absolute right-[4px] bottom-[2px] cursor-pointer px-[3px] text-[8px] leading-none text-[#94a3b8] hover:text-[#059669]"
      >
        ▼
      </button>
    </div>
  );
}

export default function SchedulePickerModal({
  initialSchedule,
  onClose,
  onSave,
}) {
  const { t, locale } = useT();
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const isClosingRef = useRef(false);
  const defaults = useMemo(
    () => initialSchedule || getDefaultSchedule(),
    [initialSchedule],
  );

  const [year, setYear] = useState(defaults.year);
  const [monthIndex, setMonthIndex] = useState(defaults.monthIndex);
  const [day, setDay] = useState(defaults.day);
  const [hasTime, setHasTime] = useState(defaults.hasTime !== false);
  const [startHour, setStartHour] = useState(defaults.startHour);
  const [startMinute, setStartMinute] = useState(defaults.startMinute);
  const [endHour, setEndHour] = useState(defaults.endHour);
  const [endMinute, setEndMinute] = useState(defaults.endMinute);

  const [showMiniCalendar, setShowMiniCalendar] = useState(false);
  const [calYear, setCalYear] = useState(defaults.year);
  const [calMonth, setCalMonth] = useState(defaults.monthIndex);

  const timezoneLabel = useMemo(() => getDeviceTimezoneLabel(), []);

  const startTotal = startHour * 60 + startMinute;
  const endTotal = endHour * 60 + endMinute;
  const isCrossMidnight = hasTime && endTotal < startTotal;
  const isTimeValid = !hasTime || startTotal !== endTotal;

  const stepDay = (delta) => {
    const dt = new Date(year, monthIndex, day + delta);
    setYear(dt.getFullYear());
    setMonthIndex(dt.getMonth());
    setDay(dt.getDate());
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  const stepCalMonth = (delta) => {
    const dt = new Date(calYear, calMonth + delta, 1);
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  const miniWeekdays = useMemo(() => getWeekdayNarrowMondayFirst(locale), [locale]);

  const miniCells = useMemo(() => {
    const firstDow = getMondayFirstIndex(new Date(calYear, calMonth, 1).getDay());
    const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) cells.push(d);
    return cells;
  }, [calYear, calMonth]);

  const handleRequestClose = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onClose?.();
  };

  useModalBackHandler(isPresent, handleRequestClose);

  const handleConfirm = () => {
    if (!isTimeValid || !isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onSave({
      year,
      monthIndex,
      day,
      dayDate: String(day),
      fullDate: toIsoDateKey(year, monthIndex, day),
      hasTime,
      startHour,
      startMinute,
      endHour,
      endMinute,
      timeLabel: hasTime
        ? formatTimeRangeLabel(startHour, startMinute, endHour, endMinute)
        : '',
      startIso: hasTime
        ? toScheduleIso(year, monthIndex, day, startHour, startMinute)
        : new Date(year, monthIndex, day, 0, 0, 0, 0).toISOString(),
      endIso: hasTime
        ? toScheduleIso(
            year,
            monthIndex,
            isCrossMidnight ? day + 1 : day,
            endHour,
            endMinute,
          )
        : new Date(year, monthIndex, day, 23, 59, 59, 999).toISOString(),
    });
  };

  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;
  const popupTransition = shouldReduceMotion ? INSTANT_TRANSITION : POPUP_TRANSITION;

  return (
    <div
      className={`fixed inset-y-0 left-1/2 z-50 flex w-full max-w-[393px] -translate-x-1/2 items-center justify-center px-[20px] ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="atur-jadwal-title"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-[rgba(15,23,42,0.5)]"
        onClick={handleRequestClose}
        aria-hidden="true"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        transition={popupTransition}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex w-full max-w-[328px] flex-col overflow-hidden rounded-[28px] border border-white/60 bg-[rgba(255,255,255,0.96)] shadow-[0px_20px_45px_-10px_rgba(0,0,0,0.22),0px_0px_1px_1px_rgba(0,0,0,0.05)] backdrop-blur-[24px]"
      >
        {/* Dialog Header */}
        <div className="flex flex-col items-center gap-[2px] px-[20px] pt-[20px] pb-[12px]">
          <div className="flex size-[36px] items-center justify-center rounded-full bg-[#ecfdf5]">
            <img
              src={iconScheduleHeaderCal}
              alt=""
              className="block size-[16px]"
            />
          </div>
          <h2
            id="atur-jadwal-title"
            className="pt-[6px] text-center font-jakarta text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]"
          >
            {t('schedulePicker.title')}
          </h2>
          <p className="text-center font-jakarta text-[12px] font-medium leading-[16px] text-[#94a3b8]">
            {t('schedulePicker.subtitle')}
          </p>
        </div>

        {/* Dialog Body */}
        <div className="flex max-h-[65dvh] flex-col gap-[12px] overflow-y-auto px-[20px] pb-[16px] no-scrollbar">
          {/* 1. Tanggal Picker Card */}
          <div className="flex flex-col gap-[8px] rounded-[16px] border border-[#f1f5f9] bg-[#f8fafc] p-[13px]">
            <div className="flex items-center justify-between">
              <span className="font-jakarta text-[10px] font-bold leading-[15px] tracking-[0.5px] uppercase text-[#94a3b8]">
                {t('schedulePicker.dateLabel')}
              </span>
              <span className="font-jakarta text-[11px] font-bold leading-[16.5px] text-[#059669]">
                {getMonthName(monthIndex, locale)} {year}
              </span>
            </div>

            <div className="flex items-center justify-between gap-[8px] rounded-[12px] border border-[rgba(226,232,240,0.8)] bg-white p-[11px]">
              <button
                type="button"
                onClick={() => {
                  setCalYear(year);
                  setCalMonth(monthIndex);
                  setShowMiniCalendar((prev) => !prev);
                }}
                aria-expanded={showMiniCalendar}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-[10px] text-left"
              >
                <span className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] bg-[#ecfdf5] font-jakarta text-[12px] font-bold leading-[16px] text-[#059669]">
                  {day}
                </span>
                <span className="truncate font-jakarta text-[12px] font-bold leading-[15px] text-[#1e293b]">
                  {formatScheduleDateLabel(year, monthIndex, day, locale)}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-[4px]">
                <button
                  type="button"
                  onClick={() => stepDay(-1)}
                  aria-label={t('schedulePicker.prevDateAria')}
                  className="flex size-[28px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#f1f5f9]"
                >
                  <img src={iconStepperLeft} alt="" className="block size-[14px]" />
                </button>
                <button
                  type="button"
                  onClick={() => stepDay(1)}
                  aria-label={t('schedulePicker.nextDateAria')}
                  className="flex size-[28px] cursor-pointer items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] hover:bg-[#f1f5f9]"
                >
                  <img src={iconStepperRight} alt="" className="block size-[14px]" />
                </button>
              </div>
            </div>

            {showMiniCalendar && (
              <div className="mt-[2px] flex flex-col gap-[8px] rounded-[12px] border border-[#e2e8f0] bg-white p-[10px]">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => stepCalMonth(-1)}
                    aria-label={t('schedulePicker.prevCalMonthAria')}
                    className="flex size-[24px] cursor-pointer items-center justify-center rounded-[6px] hover:bg-[#f1f5f9]"
                  >
                    <img src={iconStepperLeft} alt="" className="block size-[12px]" />
                  </button>
                  <span className="font-jakarta text-[11px] font-bold text-[#0f172a]">
                    {getMonthName(calMonth, locale)} {calYear}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepCalMonth(1)}
                    aria-label={t('schedulePicker.nextCalMonthAria')}
                    className="flex size-[24px] cursor-pointer items-center justify-center rounded-[6px] hover:bg-[#f1f5f9]"
                  >
                    <img src={iconStepperRight} alt="" className="block size-[12px]" />
                  </button>
                </div>

                <div className="grid grid-cols-7 text-center">
                  {miniWeekdays.map((w, idx) => (
                    <span
                      key={idx}
                      className="font-jakarta text-[10px] font-semibold text-[#94a3b8]"
                    >
                      {w}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-y-[2px]">
                  {miniCells.map((cellDay, idx) => {
                    if (!cellDay) return <div key={`e-${idx}`} className="h-[26px]" />;
                    const selected =
                      cellDay === day && calMonth === monthIndex && calYear === year;
                    return (
                      <button
                        key={cellDay}
                        type="button"
                        onClick={() => {
                          setYear(calYear);
                          setMonthIndex(calMonth);
                          setDay(cellDay);
                          setShowMiniCalendar(false);
                        }}
                        className={`mx-auto flex size-[26px] cursor-pointer items-center justify-center rounded-full font-jakarta text-[11px] font-semibold ${
                          selected
                            ? 'bg-[#0fa968] text-white'
                            : 'text-[#334155] hover:bg-[#ecfdf5]'
                        }`}
                      >
                        {cellDay}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Opsi Tanpa Jam */}
          <label className="flex cursor-pointer items-center justify-between rounded-[14px] border border-[#f1f5f9] bg-[#f8fafc] px-[12px] py-[9px]">
            <span className="font-jakarta text-[11.5px] font-semibold text-[#334155]">
              {t('schedulePicker.allDayLabel')}
            </span>
            <input
              type="checkbox"
              checked={!hasTime}
              onChange={(e) => setHasTime(!e.target.checked)}
              className="size-[16px] cursor-pointer accent-[#0fa968]"
            />
          </label>

          {hasTime && (
            <>
              {/* 2. Mulai Tugas */}
              <div className="flex flex-col gap-[10px] rounded-[16px] bg-[#f8fafc] p-[12px]">
                <span className="font-jakarta text-[12px] font-bold leading-[15px] text-[#1e293b]">
                  {t('schedulePicker.startTask')}
                </span>
                <div className="flex items-center justify-center gap-[8px]">
                  <TimeDigitBox
                    value={startHour}
                    max={23}
                    label={t('schedulePicker.hourLabel')}
                    onChange={setStartHour}
                  />
                  <span className="font-jakarta text-[22px] font-normal leading-[28px] text-[#64748b]">
                    :
                  </span>
                  <TimeDigitBox
                    value={startMinute}
                    max={59}
                    label={t('schedulePicker.minuteLabel')}
                    onChange={setStartMinute}
                  />
                </div>
              </div>

              {/* 3. Batas Akhir */}
              <div className="flex flex-col gap-[10px] rounded-[16px] bg-[#f8fafc] p-[12px]">
                <span className="font-jakarta text-[12px] font-bold leading-[15px] text-[#1e293b]">
                  {t('schedulePicker.dueTime')}
                </span>
                <div className="flex items-center justify-center gap-[8px]">
                  <TimeDigitBox
                    value={endHour}
                    max={23}
                    label={t('schedulePicker.hourLabel')}
                    onChange={setEndHour}
                  />
                  <span className="font-jakarta text-[22px] font-normal leading-[28px] text-[#64748b]">
                    :
                  </span>
                  <TimeDigitBox
                    value={endMinute}
                    max={59}
                    label={t('schedulePicker.minuteLabel')}
                    onChange={setEndMinute}
                  />
                </div>
              </div>
            </>
          )}

          {!isTimeValid ? (
            <p className="font-jakarta text-[11px] font-medium leading-[16px] text-[#dc2626]">
              {t('schedulePicker.sameTimeError')}
            </p>
          ) : isCrossMidnight ? (
            <p className="font-jakarta text-[10px] font-semibold leading-[16px] text-[#d97706]">
              {t('schedulePicker.crossMidnightNote', { tz: timezoneLabel })}
            </p>
          ) : (
            <p className="font-jakarta text-[10px] font-normal leading-[16px] text-[#64748b]">
              {t('schedulePicker.timezoneNote', { tz: timezoneLabel })}
            </p>
          )}
        </div>

        {/* Two-Button Footer */}
        <div className="grid h-[55px] w-full grid-cols-2 border-t border-[rgba(226,232,240,0.8)] bg-[rgba(248,250,252,0.5)]">
          <button
            type="button"
            disabled={!isPresent}
            onClick={handleRequestClose}
            className="flex h-full cursor-pointer items-center justify-center font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b] transition-colors hover:bg-[#f1f5f9]/60"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={!isTimeValid || !isPresent}
            onClick={handleConfirm}
            className={`flex h-full items-center justify-center border-l border-[rgba(226,232,240,0.8)] font-jakarta text-[12px] font-bold leading-[16px] text-[#059669] transition-colors ${
              isTimeValid
                ? 'cursor-pointer hover:bg-[#ecfdf5]/60'
                : 'cursor-not-allowed opacity-40'
            }`}
          >
            {t('schedulePicker.saveSchedule')}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
