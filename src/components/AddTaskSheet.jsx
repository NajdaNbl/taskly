import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import iconFieldCalendarEdit from '../assets/icon-field-calendar-edit.svg';
import iconFieldCalendar from '../assets/icon-field-calendar.svg';
import iconFieldTitle from '../assets/icon-field-title.svg';
import iconPlusSmall from '../assets/icon-plus-small.svg';
import modalCloseX from '../assets/modal-close-x.svg';
import modalSheetBg from '../assets/modal-sheet-bg.svg';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { saveAttachmentBlob } from '../lib/storage';
import {
  ATTACHMENT_ACCEPT,
  formatFileSize,
  getDocumentBadge,
  MAX_ATTACHMENTS_PER_TASK,
  processAttachmentFiles,
} from '../utils/attachments';
import {
  formatScheduleDateLabel,
  formatTimeRangeLabel,
  getDefaultSchedule,
  toIsoDateKey,
  toScheduleIso,
} from '../utils/calendarDates';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  SHEET_DRAG_CLOSE_OFFSET,
  SHEET_DRAG_CLOSE_VELOCITY,
  SHEET_TRANSITION,
} from '../utils/figmaMotion';
import { useModalBackHandler } from '../utils/useModalBackHandler';
import AddSubtaskModal from './AddSubtaskModal';
import SchedulePickerModal from './SchedulePickerModal';

const PRIORITY_OPTIONS = [
  { id: 'rendah', labelKey: 'priority.low', activeClass: 'bg-[#2b87ff]' },
  { id: 'sedang', labelKey: 'priority.medium', activeClass: 'bg-[#0fa968]' },
  { id: 'tinggi', labelKey: 'priority.high', activeClass: 'bg-[#f97316]' },
];

export default function AddTaskSheet() {
  const { now, addTask, closeAddTask } = useTasks();
  const { t, locale } = useT();
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const dragY = useMotionValue(0);
  const isClosingRef = useRef(false);
  const scrollBodyRef = useRef(null);
  const dragSessionCleanupRef = useRef(null);

  const [title, setTitle] = useState('');
  const [schedule, setSchedule] = useState(() => {
    const def = getDefaultSchedule(now);
    return {
      ...def,
      hasTime: true,
      dayDate: String(def.day),
      fullDate: toIsoDateKey(def.year, def.monthIndex, def.day),
      timeLabel: formatTimeRangeLabel(
        def.startHour,
        def.startMinute,
        def.endHour,
        def.endMinute,
      ),
      startIso: toScheduleIso(
        def.year,
        def.monthIndex,
        def.day,
        def.startHour,
        def.startMinute,
      ),
      endIso: toScheduleIso(
        def.year,
        def.monthIndex,
        def.day,
        def.endHour,
        def.endMinute,
      ),
    };
  });
  const [isSchedulePickerOpen, setIsSchedulePickerOpen] = useState(false);
  const [priority, setPriority] = useState('tinggi');
  const [description, setDescription] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [titleError, setTitleError] = useState('');

  const titleInputRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const previewUrlsRef = useRef([]);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      dragSessionCleanupRef.current?.();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleRequestClose = (afterToast) => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    dragSessionCleanupRef.current?.();
    closeAddTask(typeof afterToast === 'string' ? afterToast : undefined);
  };

  useModalBackHandler(isPresent, () => handleRequestClose());

  const handleSheetPointerDown = (e, fromHeader = false) => {
    if (
      !isPresent ||
      isClosingRef.current ||
      isSchedulePickerOpen ||
      isSubtaskOpen
    ) {
      return;
    }
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button, input, textarea, select, a, label')) return;
    if (!fromHeader && (scrollBodyRef.current?.scrollTop ?? 0) > 0) return;

    dragSessionCleanupRef.current?.();

    const startX = e.clientX;
    const startY = e.clientY;
    let sampleY = startY;
    let sampleTime = performance.now();
    let velocityY = 0;
    let dragging = false;
    let aborted = false;

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      if (dragSessionCleanupRef.current === cleanup) {
        dragSessionCleanupRef.current = null;
      }
    };

    const onPointerMove = (moveEvent) => {
      if (aborted || !isPresent || isClosingRef.current) return;
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      if (!dragging) {
        if (!fromHeader && dy < -6) {
          aborted = true;
          cleanup();
          return;
        }
        const threshold = fromHeader ? 4 : 8;
        if (dy > threshold && dy > Math.abs(dx)) {
          dragging = true;
          sampleY = moveEvent.clientY;
          sampleTime = performance.now();
        } else {
          return;
        }
      }

      const now = performance.now();
      const dt = now - sampleTime;
      if (dt >= 16) {
        velocityY = ((moveEvent.clientY - sampleY) / dt) * 1000;
        sampleY = moveEvent.clientY;
        sampleTime = now;
      }

      dragY.set(Math.max(0, dy));
    };

    const onPointerEnd = () => {
      cleanup();
      if (!dragging || !isPresent || isClosingRef.current) return;

      const finalOffset = dragY.get();
      if (
        finalOffset >= SHEET_DRAG_CLOSE_OFFSET ||
        (finalOffset > 25 && velocityY >= SHEET_DRAG_CLOSE_VELOCITY)
      ) {
        handleRequestClose();
      } else {
        animate(
          dragY,
          0,
          shouldReduceMotion ? INSTANT_TRANSITION : SHEET_TRANSITION,
        );
      }
    };

    dragSessionCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
  };

  const handleAddSubtask = (subtaskTitle) => {
    setSubtasks((prev) => [
      ...prev,
      { id: `sub-${Date.now()}-${prev.length}`, title: subtaskTitle },
    ]);
    setIsSubtaskOpen(false);
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAttachmentPick = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const { items, error } = await processAttachmentFiles(files, attachments.length, {
      maxCountMessage: t('attachments.maxCount', { max: MAX_ATTACHMENTS_PER_TASK }),
      maxSizeMessage: t('attachments.maxSize'),
      fallbackPrefix: t('common.fileAttachmentFallback', { index: '' }).replace(/-$/, ''),
    });
    setAttachmentError(error);

    if (items.length > 0) {
      const prepared = items.map((item) => {
        const previewUrl = item.meta.isImage ? URL.createObjectURL(item.blob) : '';
        if (previewUrl) previewUrlsRef.current.push(previewUrl);
        return { ...item, previewUrl };
      });
      setAttachments((prev) => [...prev, ...prepared].slice(0, MAX_ATTACHMENTS_PER_TASK));
    }

    e.target.value = '';
  };

  const handleRemoveAttachment = (id) => {
    setAttachmentError('');
    setAttachments((prev) => {
      const target = prev.find((item) => item.meta.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.meta.id !== id);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving || !isPresent || isClosingRef.current) return;
    if (!title.trim()) {
      setTitleError(t('addTask.taskTitleRequired'));
      titleInputRef.current?.focus();
      return;
    }

    setIsSaving(true);
    try {
      for (const item of attachments) {
        await saveAttachmentBlob(item.meta.id, item.blob);
      }

      addTask({
        title,
        category: t('addTask.defaultCategory'),
        priority,
        dayDate: schedule.dayDate,
        fullDate: schedule.fullDate,
        hasTime: schedule.hasTime !== false,
        timeLabel: schedule.hasTime === false ? '' : schedule.timeLabel,
        startIso: schedule.startIso,
        endIso: schedule.endIso,
        description,
        subtasks,
        attachments: attachments.map((item) => item.meta),
      });
      handleRequestClose(t('addTask.toastAdded'));
    } catch {
      setAttachmentError(t('addTask.attachmentSaveError'));
      setIsSaving(false);
    }
  };

  const deadlineText = `${formatScheduleDateLabel(
    schedule.year,
    schedule.monthIndex,
    schedule.day,
    locale,
  )}  |  ${schedule.hasTime === false || !schedule.timeLabel ? t('common.noTime') : schedule.timeLabel}`;

  const sheetTransition = shouldReduceMotion ? INSTANT_TRANSITION : SHEET_TRANSITION;
  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;

  return (
    <div
      className={`fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[393px] -translate-x-1/2 flex-col justify-end ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-sheet-title"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-[rgba(15,23,42,0.52)]"
        onClick={() => handleRequestClose()}
        aria-hidden="true"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { y: '100%' }}
        animate={{ y: '0%' }}
        exit={shouldReduceMotion ? { opacity: 0 } : { y: '100%' }}
        transition={sheetTransition}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[90dvh] w-full flex-col"
      >
        <motion.div
          style={{ y: dragY }}
          className="relative flex max-h-[90dvh] w-full flex-col"
        >
          <button
            type="button"
            disabled={!isPresent}
            onClick={() => handleRequestClose()}
            aria-label={t('addTask.closeAria')}
            className="absolute top-0 left-1/2 z-20 size-[62px] -translate-x-1/2 cursor-pointer transition-transform active:scale-95"
          >
            <img src={modalCloseX} alt="" className="block size-full" />
          </button>

          <div
            onPointerDown={(e) => handleSheetPointerDown(e, true)}
            className="relative mt-[37px] flex min-h-0 flex-1 flex-col"
          >
            <img
              src={modalSheetBg}
              alt=""
              className="pointer-events-none absolute top-0 right-0 left-0 block h-auto w-full"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-[36px] bottom-0 bg-white"
              aria-hidden="true"
            />

            <form
              onSubmit={handleSubmit}
              className="relative z-10 flex min-h-0 flex-1 flex-col"
            >
              <div
                data-sheet-drag-handle="true"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  handleSheetPointerDown(e, true);
                }}
                style={{ touchAction: 'none' }}
                className="shrink-0 cursor-grab select-none px-[26px] pt-[48px] pb-[12px] active:cursor-grabbing"
              >
                <h1
                  id="add-task-sheet-title"
                  className="font-jakarta text-[18px] font-bold leading-[27px] tracking-[-0.45px] text-[#16202b]"
                >
                  {t('addTask.title')}
                </h1>
                <p className="mt-[2px] max-w-[247px] font-jakarta text-[12px] font-normal leading-[18px] text-[#94a3b8]">
                  {t('addTask.subtitle')}
                </p>
              </div>

              <div
                ref={scrollBodyRef}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  handleSheetPointerDown(e, false);
                }}
                className="flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto px-[26px] pb-[12px] no-scrollbar"
              >
              {/* Judul Tugas */}
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="sheet-task-title"
                  className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]"
                >
                  {t('addTask.taskTitleLabel')}
                </label>
                <div className="flex w-full items-center gap-[10px] rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[11px] focus-within:border-[#00a86b]">
                  <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] border border-[rgba(226,232,240,0.9)] bg-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                    <img
                      src={iconFieldTitle}
                      alt=""
                      className="block h-[14px] w-[16px]"
                    />
                  </div>
                  <input
                    ref={titleInputRef}
                    id="sheet-task-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (titleError) setTitleError('');
                    }}
                    placeholder={t('addTask.taskTitlePlaceholder')}
                    className="min-w-0 flex-1 bg-transparent font-jakarta text-[14px] font-normal leading-[19.25px] tracking-[-0.35px] text-[#151d24] outline-none placeholder:text-[#94a3b8]"
                  />
                </div>
                {titleError && (
                  <p className="font-jakarta text-[11px] text-[#dc2626]">
                    {titleError}
                  </p>
                )}
              </div>

              {/* Tenggat Waktu */}
              <div className="flex flex-col gap-[6px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  {t('addTask.deadlineLabel')}
                </span>
                <div className="flex w-full items-center justify-between gap-[8px] rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[13px]">
                  <div className="flex min-w-0 items-center gap-[10px]">
                    <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] border border-[rgba(226,232,240,0.9)] bg-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                      <img
                        src={iconFieldCalendar}
                        alt=""
                        className="block h-[15px] w-[13.5px]"
                      />
                    </div>
                    <span className="truncate font-jakarta text-[12px] font-semibold leading-[18px] text-[#1e293b]">
                      {deadlineText}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSchedulePickerOpen(true)}
                    className="flex shrink-0 cursor-pointer items-center gap-[4px] rounded-[8px] border border-[rgba(209,250,229,0.6)] bg-[#ecfdf5] px-[11px] py-[5px] font-jakarta text-[11px] leading-[16.5px] text-[#047857] transition-colors hover:bg-[#d1fae5]/70"
                  >
                    <img
                      src={iconFieldCalendarEdit}
                      alt=""
                      className="block size-[10.833px]"
                    />
                    <span>{t('addTask.setSchedule')}</span>
                  </button>
                </div>
              </div>

              {/* Tingkat Prioritas */}
              <div className="flex flex-col gap-[6px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  {t('addTask.priorityLabel')}
                </span>
                <div className="grid w-full grid-cols-3 gap-[8px] rounded-[12px] bg-[#f1f5f9] p-[4px]">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const isActive = priority === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriority(opt.id)}
                        aria-pressed={isActive}
                        className={`cursor-pointer rounded-[8px] py-[6px] text-center font-jakarta text-[12px] leading-[18px] transition-all ${
                          isActive
                            ? `${opt.activeClass} font-bold text-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]`
                            : 'font-normal text-[#475569] hover:text-[#0f172a]'
                        }`}
                      >
                        {t(opt.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deskripsi */}
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="sheet-task-description"
                  className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]"
                >
                  {t('addTask.descriptionLabel')}
                </label>
                <textarea
                  id="sheet-task-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('addTask.descriptionPlaceholder')}
                  className="h-[88px] w-full resize-none rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[13px] font-jakarta text-[12px] font-normal leading-[18px] text-[#151d24] outline-none placeholder:text-[#94a3b8] focus:border-[#00a86b]"
                />
              </div>

              {/* Subtugas */}
              <div className="flex flex-col gap-[8px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  {t('addTask.subtasksLabel')}
                </span>
                <div className="flex flex-col gap-[6px]">
                  {subtasks.map((sub, index) => (
                    <div
                      key={sub.id}
                      className="flex w-full items-center justify-between gap-[8px] rounded-[12px] border border-[rgba(209,250,229,0.6)] bg-white p-[9px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]"
                    >
                      <div className="flex min-w-0 items-center gap-[8px]">
                        <span className="flex size-[20px] shrink-0 items-center justify-center rounded-[6px] border border-[#cbd5e1] bg-white font-jakarta text-[10px] font-bold leading-[15px] text-[#94a3b8]">
                          {index + 1}
                        </span>
                        <span className="truncate font-jakarta text-[12px] font-normal leading-[18px] text-[#151d24]">
                          {sub.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(sub.id)}
                        aria-label={t('addTask.removeSubtaskAria', { title: sub.title })}
                        className="shrink-0 cursor-pointer px-[4px] font-jakarta text-[12px] text-[#94a3b8] hover:text-[#dc2626]"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setIsSubtaskOpen(true)}
                    className="flex w-full cursor-pointer items-center gap-[8px] rounded-[12px] border border-dashed border-[#e2e8f0] p-[9px] transition-colors hover:border-[#00a86b] hover:bg-[#f8fafc]"
                  >
                    <img
                      src={iconPlusSmall}
                      alt=""
                      className="ml-[4px] block size-[9.333px] shrink-0"
                    />
                    <span className="flex-1 pr-[13px] text-center font-jakarta text-[12px] font-normal leading-[18px] text-[#64748b]">
                      {t('addTask.addSubtask')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Lampiran */}
              <div className="flex flex-col gap-[6px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  {t('addTask.attachmentsLabel')}
                </span>
                <input
                  ref={attachmentInputRef}
                  type="file"
                  multiple
                  accept={ATTACHMENT_ACCEPT}
                  onChange={handleAttachmentPick}
                  className="hidden"
                />
                <div className="flex w-full items-start gap-[10px] overflow-x-auto no-scrollbar">
                  {attachments.map(({ meta, previewUrl }) => {
                    const badge = getDocumentBadge(meta.name, meta.type);
                    return (
                      <div
                        key={meta.id}
                        className="relative flex h-[94px] w-[112px] shrink-0 flex-col justify-between overflow-hidden rounded-[10px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[7px]"
                      >
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(meta.id)}
                          aria-label={t('addTask.removeAttachmentAria', { name: meta.name })}
                          className="absolute top-[4px] right-[4px] z-10 flex size-[18px] cursor-pointer items-center justify-center rounded-full bg-white/95 font-jakarta text-[11px] font-bold text-[#64748b] shadow-sm hover:text-[#dc2626]"
                        >
                          ×
                        </button>
                        <div className="flex h-[49px] w-full items-center justify-center overflow-hidden rounded-[4px] border border-[rgba(226,232,240,0.9)] bg-white">
                          {meta.isImage && previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={meta.name}
                              className="block size-full object-cover"
                            />
                          ) : (
                            <span
                              className={`rounded-[4px] px-[7px] py-[2px] font-jakarta text-[10px] font-bold ${badge.bgClass} ${badge.textClass}`}
                            >
                              {badge.label}
                            </span>
                          )}
                        </div>
                        <div className="w-full">
                          <p className="truncate font-jakarta text-[10.5px] font-medium leading-[14px] text-[#151d24]">
                            {meta.name}
                          </p>
                          <p className="font-jakarta text-[9px] leading-[12px] text-[#64748b]">
                            {formatFileSize(meta.size)}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {attachments.length < MAX_ATTACHMENTS_PER_TASK && (
                    <button
                      type="button"
                      onClick={() => attachmentInputRef.current?.click()}
                      className="flex h-[94px] w-[98px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[4px] rounded-[10px] border border-dashed border-[rgba(226,232,240,0.9)] text-[#047857] transition-colors hover:border-[#00a86b] hover:bg-[#ecfdf5]/40"
                    >
                      <span className="font-jakarta text-[24px] leading-[22px]">+</span>
                      <span className="font-jakarta text-[11px] leading-[16px]">
                        {t('common.add')}
                      </span>
                    </button>
                  )}
                </div>
                {attachmentError && (
                  <p className="font-jakarta text-[11px] font-medium text-[#dc2626]">
                    {attachmentError}
                  </p>
                )}
              </div>
            </div>

              <div className="shrink-0 bg-white px-[26px] pt-[8px] pb-[16px]">
                <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-[12px]">
                  <button
                    type="button"
                    disabled={!isPresent}
                    onClick={() => handleRequestClose()}
                    className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#f1f5f9] font-jakarta text-[13px] font-bold leading-[19.5px] text-[#334155] transition-colors hover:bg-[#e2e8f0]"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={!isPresent || isSaving}
                    className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#00a86b] font-jakarta text-[13px] font-bold leading-[19.5px] tracking-[0.325px] text-white shadow-[0px_8px_20px_-4px_rgba(0,168,107,0.4)] transition-transform active:scale-[0.98]"
                  >
                    {t('addTask.saveTask')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {isSchedulePickerOpen && (
          <SchedulePickerModal
            key="add-task-schedule-picker"
            initialSchedule={schedule}
            onClose={() => setIsSchedulePickerOpen(false)}
            onSave={(nextSchedule) => {
              setSchedule(nextSchedule);
              setIsSchedulePickerOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSubtaskOpen && (
          <AddSubtaskModal
            key="add-task-subtask-modal"
            nextIndex={subtasks.length + 1}
            onClose={() => setIsSubtaskOpen(false)}
            onSave={handleAddSubtask}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
