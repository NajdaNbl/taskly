import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import iconArrowLeft from '../assets/icon-arrow-left.svg';
import iconAttachmentImg from '../assets/icon-attachment-img.svg';
import iconCheckWhite from '../assets/icon-check-white.svg';
import iconCircleUnchecked from '../assets/icon-circle-unchecked.svg';
import iconClockRed from '../assets/icon-clock-red.svg';
import iconClockSlate from '../assets/icon-clock-slate.svg';
import iconProgressCheck from '../assets/icon-progress-check.svg';
import ConfirmCompleteModal from '../components/ConfirmCompleteModal';
import SchedulePickerModal from '../components/SchedulePickerModal';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import { getAttachmentBlob, saveAttachmentBlob } from '../lib/storage';
import {
  ATTACHMENT_ACCEPT,
  formatFileSize,
  getDocumentBadge,
  MAX_ATTACHMENTS_PER_TASK,
  processAttachmentFiles,
} from '../utils/attachments';
import {
  formatScheduleDateLabel,
  getDefaultSchedule,
  resolveTaskPriority,
} from '../utils/calendarDates';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  POPUP_TRANSITION,
} from '../utils/figmaMotion';
import {
  extractTimeTokens,
  getTaskStatus,
  resolveTaskDateParts,
  TASK_STATUS,
} from '../utils/taskStatus';
import { useModalBackHandler } from '../utils/useModalBackHandler';

function parseTaskSchedule(task, now) {
  const def = getDefaultSchedule(now);
  const dateParts = resolveTaskDateParts(task, now);
  const tokens = task?.hasTime === false ? [] : extractTimeTokens(task?.timeLabel || '');

  return {
    year: dateParts.year,
    monthIndex: dateParts.monthIndex,
    day: dateParts.day,
    hasTime: task?.hasTime !== false && (tokens.length > 0 || !('hasTime' in (task || {}))),
    startHour: tokens[0] ? tokens[0].hour : def.startHour,
    startMinute: tokens[0] ? tokens[0].minute : def.startMinute,
    endHour: tokens[1] ? tokens[1].hour : tokens[0] ? tokens[0].hour : def.endHour,
    endMinute: tokens[1] ? tokens[1].minute : tokens[0] ? tokens[0].minute : def.endMinute,
  };
}

function TaskAttachmentCard({ attachment, previewUrl, onOpen, onDelete, t }) {
  const badge = getDocumentBadge(attachment.name, attachment.type);

  return (
    <div className="relative flex h-[118px] min-w-0 flex-col justify-between overflow-hidden rounded-[16px] border border-[rgba(253,230,138,0.5)] bg-[rgba(254,215,102,0.25)] p-[10px] shadow-[0px_4px_20px_-2px_rgba(15,23,42,0.04),0px_2px_6px_-1px_rgba(15,23,42,0.02)]">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(attachment.id);
        }}
        aria-label={t('taskDetail.removeAttachmentAria', { name: attachment.name })}
        className="absolute top-[6px] right-[6px] z-10 flex size-[22px] cursor-pointer items-center justify-center rounded-full bg-white/95 font-jakarta text-[12px] font-bold text-[#64748b] shadow-sm hover:text-[#dc2626]"
      >
        ×
      </button>

      <button
        type="button"
        onClick={() => onOpen(attachment)}
        className="flex min-h-0 flex-1 cursor-pointer flex-col items-start justify-between gap-[6px] text-left"
      >
        <div className="flex h-[64px] w-full items-center justify-center overflow-hidden rounded-[10px] border border-[#f1f5f9] bg-white">
          {attachment.isImage && previewUrl ? (
            <img
              src={previewUrl}
              alt={attachment.name}
              className="block size-full object-cover"
            />
          ) : attachment.isImage ? (
            <img src={iconAttachmentImg} alt="" className="block size-[20px]" />
          ) : (
            <span
              className={`rounded-[6px] px-[10px] py-[4px] font-jakarta text-[11px] font-bold ${badge.bgClass} ${badge.textClass}`}
            >
              {badge.label}
            </span>
          )}
        </div>
        <div className="w-full">
          <p className="truncate font-jakarta text-[11.5px] font-semibold leading-[15px] text-[#1e293b]">
            {attachment.name}
          </p>
          <p className="font-jakarta text-[10px] leading-[13px] text-[#64748b]">
            {formatFileSize(attachment.size)}
          </p>
        </div>
      </button>
    </div>
  );
}

function AttachmentPreviewModal({ modal, onClose, t }) {
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const isClosingRef = useRef(false);

  const handleRequestClose = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onClose?.();
  };

  useModalBackHandler(isPresent, handleRequestClose);

  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;
  const popupTransition = shouldReduceMotion ? INSTANT_TRANSITION : POPUP_TRANSITION;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-4 ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t('taskDetail.previewAria', { name: modal.name })}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-black/75"
        onClick={handleRequestClose}
        aria-hidden="true"
      />
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        transition={popupTransition}
        className="relative z-10 flex max-h-[85dvh] w-full max-w-[360px] flex-col overflow-hidden rounded-[20px] bg-white p-3 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <p className="truncate font-jakarta text-[13px] font-bold text-[#0f172a]">
            {modal.name}
          </p>
          <button
            type="button"
            disabled={!isPresent}
            onClick={handleRequestClose}
            className="cursor-pointer rounded-full bg-[#f1f5f9] px-2.5 py-1 font-jakarta text-[12px] font-bold text-[#475569]"
          >
            {t('common.close')}
          </button>
        </div>
        <img
          src={modal.url}
          alt={modal.name}
          className="max-h-[70dvh] w-full rounded-[12px] bg-[#f8fafc] object-contain"
        />
      </motion.div>
    </div>
  );
}

const UPCOMING_BADGE_BY_PRIORITY = {
  tinggi: 'bg-[#ffedd5] text-[#ea580c]',
  sedang: 'bg-[#ecfdf5] text-[#0fa968]',
  rendah: 'bg-[#ebf5ff] text-[#2b87ff]',
};

export default function DetailTugasPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    now,
    tasks,
    toggleSubtask,
    completeTask,
    uncompleteTask,
    rescheduleTask,
    addTaskAttachments,
    removeTaskAttachment,
    showToast,
  } = useTasks();
  const { t, locale } = useT();

  const task = tasks.find((taskItem) => taskItem.id === id);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [previewUrls, setPreviewUrls] = useState({});
  const [previewModal, setPreviewModal] = useState(null);
  const [attachmentError, setAttachmentError] = useState('');
  const attachmentInputRef = useRef(null);
  const pendingCompleteRef = useRef(false);
  const pendingRescheduleToastRef = useRef(false);
  const pendingRevokeUrlRef = useRef('');

  useEffect(() => {
    let cancelled = false;
    const createdUrls = [];
    const attachments = Array.isArray(task?.attachments) ? task.attachments : [];

    async function loadPreviews() {
      const nextMap = {};
      for (const att of attachments) {
        if (!att.isImage) continue;
        try {
          const blob = await getAttachmentBlob(att.id);
          if (blob && !cancelled) {
            const url = URL.createObjectURL(blob);
            createdUrls.push(url);
            nextMap[att.id] = url;
          }
        } catch {
          // Ignore individual preview read failures
        }
      }
      if (!cancelled) {
        setPreviewUrls(nextMap);
      }
    }

    loadPreviews();

    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [task?.attachments]);

  if (!task) {
    return (
      <div className="flex h-full flex-col bg-white">
        <div className="flex items-center justify-between px-[24px] py-[10px]">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('common.back')}
            className="flex h-[36px] w-[28px] cursor-pointer items-center justify-start"
          >
            <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full hover:bg-[#f8fafc]">
              <img src={iconArrowLeft} alt="" className="block size-[20px]" />
            </span>
          </button>
          <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
            {t('taskDetail.title')}
          </h1>
          <div className="h-[36px] w-[28px]" aria-hidden="true" />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-[12px] px-[24px] text-center">
          <p className="font-jakarta text-[14px] font-semibold text-[#0f172a]">
            {t('taskDetail.notFound')}
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[9px] font-jakarta text-[12px] font-semibold text-white"
          >
            {t('taskDetail.backHome')}
          </button>
        </div>
      </div>
    );
  }

  const effectiveStatus = getTaskStatus(task, now);
  const isCompleted = effectiveStatus === TASK_STATUS.COMPLETED;
  const isOverdue = effectiveStatus === TASK_STATUS.OVERDUE;
  const isOngoing = effectiveStatus === TASK_STATUS.ONGOING;
  const priority = resolveTaskPriority(task);
  const upcomingBadgeClass =
    UPCOMING_BADGE_BY_PRIORITY[priority] || UPCOMING_BADGE_BY_PRIORITY.sedang;

  const initialSchedule = parseTaskSchedule(task, now);
  const dayText = formatScheduleDateLabel(
    initialSchedule.year,
    initialSchedule.monthIndex,
    initialSchedule.day,
    locale,
  );
  const dueDateDisplay = `${dayText} | ${task.timeLabel || t('common.noTime')}`;
  const subtasks = task.subtasks || [];
  const displayProgress = isCompleted ? 100 : Number(task.progress) || 0;

  const handleConfirmComplete = () => {
    pendingCompleteRef.current = true;
    setIsConfirmOpen(false);
  };

  const handleUncomplete = () => {
    uncompleteTask(task.id);
    showToast(t('taskDetail.toastUncompleted'));
  };

  const handleSaveReschedule = (nextSchedule) => {
    rescheduleTask(task.id, nextSchedule);
    pendingRescheduleToastRef.current = true;
    setIsRescheduleOpen(false);
  };

  const attachments = Array.isArray(task.attachments) ? task.attachments : [];

  const handleAddAttachments = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const { items, error } = await processAttachmentFiles(files, attachments.length, {
      maxCountMessage: t('attachments.maxCount', { max: MAX_ATTACHMENTS_PER_TASK }),
      maxSizeMessage: t('attachments.maxSize'),
      fallbackPrefix: t('common.fileAttachmentFallback', { index: '' }).replace(/-$/, ''),
    });
    setAttachmentError(error);

    if (items.length > 0) {
      try {
        for (const item of items) {
          await saveAttachmentBlob(item.meta.id, item.blob);
        }
        addTaskAttachments(
          task.id,
          items.map((item) => item.meta),
        );
        showToast(t('taskDetail.toastAttachmentAdded'));
      } catch {
        setAttachmentError(t('taskDetail.attachmentSaveError'));
      }
    }

    e.target.value = '';
  };

  const handleOpenAttachment = async (attachment) => {
    try {
      const blob = await getAttachmentBlob(attachment.id);
      if (!blob) {
        showToast(t('taskDetail.toastAttachmentNotFound'));
        return;
      }
      const url = URL.createObjectURL(blob);
      if (attachment.isImage) {
        setPreviewModal({ url, name: attachment.name });
        return;
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showToast(t('taskDetail.toastAttachmentOpenError'));
    }
  };

  const handleRemoveAttachment = (attachmentId) => {
    setAttachmentError('');
    removeTaskAttachment(task.id, attachmentId);
    showToast(t('taskDetail.toastAttachmentRemoved'));
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white" data-task-status={effectiveStatus}>
      {/* Header Bar */}
      <div className="flex shrink-0 items-center justify-between bg-white px-[24px] py-[10px]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
          className="flex h-[36px] w-[28px] shrink-0 cursor-pointer items-center justify-start"
        >
          <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]">
            <img src={iconArrowLeft} alt="" className="block size-[20px]" />
          </span>
        </button>

        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          {t('taskDetail.title')}
        </h1>

        <div className="h-[36px] w-[28px] shrink-0" aria-hidden="true" />
      </div>

      {/* Scrollable Main Content */}
      <div className="flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto px-[24px] pt-[16px] pb-[20px] no-scrollbar">
        <h2
          className={`font-jakarta text-[24px] font-bold leading-[33px] tracking-[-0.6px] ${
            isCompleted ? 'text-[#64748b]' : 'text-[#0f172a]'
          }`}
        >
          {task.title}
        </h2>

        {/* Batas Waktu */}
        <section aria-label={t('taskDetail.dueDateAria')} className="flex flex-col gap-[6px]">
          <span className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
            {t('taskDetail.dueDateLabel')}
          </span>
          <div className="flex items-center justify-between gap-[8px]">
            <div className="flex min-w-0 items-center">
              <img
                src={isOverdue ? iconClockRed : iconClockSlate}
                alt=""
                className="block size-[16px] shrink-0"
              />
              <span
                className={`truncate pl-[8px] font-jakarta text-[14px] font-bold leading-[20px] ${
                  isOverdue
                    ? 'text-[#dc2626]'
                    : isCompleted
                      ? 'text-[#64748b]'
                      : 'text-[#1e293b]'
                }`}
              >
                {dueDateDisplay}
              </span>
            </div>

            {isOverdue ? (
              <span className="shrink-0 rounded-full bg-[#ffe4e6] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#dc2626] shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)]">
                {t('status.overdue')}
              </span>
            ) : isCompleted ? (
              <span className="inline-flex shrink-0 items-center gap-[5px] rounded-full bg-[#f1f5f9] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#64748b] shadow-[0px_2px_8px_-1px_rgba(100,116,139,0.08)]">
                <span className="flex size-[14px] items-center justify-center rounded-full bg-[#94a3b8]">
                  <img src={iconCheckWhite} alt="" className="block size-[9px]" />
                </span>
                {t('status.completed')}
              </span>
            ) : isOngoing ? (
              <span className="shrink-0 rounded-full bg-[#ffedd5] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#ea580c] shadow-[0px_2px_8px_-1px_rgba(249,115,22,0.1)]">
                {t('status.ongoing')}
              </span>
            ) : (
              <span
                className={`shrink-0 rounded-full px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)] ${upcomingBadgeClass}`}
              >
                {t('status.upcoming')}
              </span>
            )}
          </div>
        </section>

        {/* Deskripsi */}
        <section aria-label={t('taskDetail.descriptionLabel')} className="flex flex-col gap-[6px]">
          <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
            {t('taskDetail.descriptionLabel')}
          </h3>
          <p className="font-jakarta text-[13.5px] font-normal leading-[21.94px] text-[#475569]">
            {task.description || t('taskDetail.emptyDescription')}
          </p>
        </section>

        {/* Subtugas */}
        <section aria-label={t('taskDetail.subtasksLabel')} className="flex flex-col gap-[10px]">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
              {t('taskDetail.subtasksLabel')}
            </h3>
            <span
              className={`font-jakarta text-[11px] font-semibold ${
                isCompleted ? 'text-[#94a3b8]' : 'text-[#0fa968]'
              }`}
            >
              {displayProgress}%
            </span>
          </div>

          {subtasks.length === 0 ? (
            <div className="rounded-[16px] border border-[#f1f5f9] bg-[#f8fafc] p-[16px]">
              <p className="font-jakarta text-[12px] text-[#64748b]">
                {t('taskDetail.emptySubtasks')}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {subtasks.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => toggleSubtask(task.id, sub.id)}
                  aria-pressed={Boolean(sub.done)}
                  className="flex w-full cursor-pointer items-center rounded-[16px] border border-[#f1f5f9] bg-white p-[17px] text-left shadow-[0px_4px_20px_-2px_rgba(15,23,42,0.04),0px_2px_6px_-1px_rgba(15,23,42,0.02)] transition-transform active:scale-[0.99]"
                >
                  {sub.done ? (
                    <span
                      className={`flex size-[20px] shrink-0 items-center justify-center rounded-full drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] ${
                        isCompleted ? 'bg-[#94a3b8]' : 'bg-[#0fa968]'
                      }`}
                    >
                      <img
                        src={iconCheckWhite}
                        alt=""
                        className="block size-[12px]"
                      />
                    </span>
                  ) : (
                    <img
                      src={iconCircleUnchecked}
                      alt=""
                      className="block size-[20px] shrink-0"
                    />
                  )}
                  <span
                    className={`pl-[14px] font-jakarta text-[14px] font-bold leading-[20px] tracking-[-0.35px] ${
                      isCompleted ? 'text-[#64748b]' : 'text-[#334155]'
                    }`}
                  >
                    {sub.title}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <input
          ref={attachmentInputRef}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT}
          onChange={handleAddAttachments}
          className="hidden"
        />

        {/* Lampiran (hanya tampil bila tugas memiliki lampiran) */}
        {attachments.length > 0 ? (
          <section aria-label={t('taskDetail.attachmentsLabel')} className="flex flex-col gap-[10px]">
            <div className="flex items-center justify-between">
              <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
                {t('taskDetail.attachmentsLabel')}
              </h3>
              {attachments.length < MAX_ATTACHMENTS_PER_TASK && (
                <button
                  type="button"
                  onClick={() => attachmentInputRef.current?.click()}
                  className="cursor-pointer font-jakarta text-[11px] font-semibold text-[#0fa968] hover:underline"
                >
                  {t('taskDetail.addMoreAttachment')}
                </button>
              )}
            </div>
            <div className="grid w-full grid-cols-2 gap-[12px]">
              {attachments.map((att) => (
                <TaskAttachmentCard
                  key={att.id}
                  attachment={att}
                  previewUrl={previewUrls[att.id]}
                  onOpen={handleOpenAttachment}
                  onDelete={handleRemoveAttachment}
                  t={t}
                />
              ))}
            </div>
            {attachmentError && (
              <p className="font-jakarta text-[11px] font-medium text-[#dc2626]">
                {attachmentError}
              </p>
            )}
          </section>
        ) : (
          <div className="flex flex-col gap-[6px]">
            <button
              type="button"
              onClick={() => attachmentInputRef.current?.click()}
              className="flex w-full cursor-pointer items-center justify-center gap-[6px] rounded-[14px] border border-dashed border-[#cbd5e1] py-[11px] font-jakarta text-[12px] font-semibold text-[#047857] transition-colors hover:border-[#0fa968] hover:bg-[#ecfdf5]/50"
            >
              <span>{t('taskDetail.addAttachment')}</span>
            </button>
            {attachmentError && (
              <p className="font-jakarta text-[11px] font-medium text-[#dc2626]">
                {attachmentError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action Footer */}
      <div className="shrink-0 bg-white px-[24px] pt-[8px] pb-[20px]">
        {isCompleted ? (
          <div className="grid w-full grid-cols-2 gap-[12px]">
            <div className="flex h-[48px] items-center justify-center gap-[6px] rounded-[16px] bg-[#f1f5f9] px-[12px]">
              <span className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-[#94a3b8]">
                <img src={iconProgressCheck} alt="" className="block size-[12px]" />
              </span>
              <span className="font-jakarta text-[14px] font-bold tracking-[-0.35px] text-[#64748b]">
                {t('taskDetail.completedBtn')}
              </span>
            </div>
            <button
              type="button"
              onClick={handleUncomplete}
              className="flex h-[48px] cursor-pointer items-center justify-center rounded-[16px] border border-[#cbd5e1] bg-white px-[12px] font-jakarta text-[13px] font-bold tracking-[-0.3px] text-[#475569] transition-colors hover:bg-[#f8fafc] active:scale-[0.98]"
            >
              {t('taskDetail.uncompleteBtn')}
            </button>
          </div>
        ) : isOverdue ? (
          <div className="grid w-full grid-cols-2 gap-[12px]">
            <button
              type="button"
              onClick={() => setIsRescheduleOpen((prev) => !prev)}
              className="flex h-[48px] cursor-pointer items-center justify-center rounded-[16px] border-2 border-[#0fa968] bg-white px-[14px] font-jakarta text-[14px] font-bold tracking-[-0.35px] text-[#0fa968] transition-colors hover:bg-[#ecfdf5]"
            >
              {t('taskDetail.reschedule')}
            </button>
            <button
              type="button"
              onClick={() => setIsConfirmOpen(true)}
              className="flex h-[48px] cursor-pointer items-center justify-center rounded-[16px] bg-[#0fa968] px-[12px] font-jakarta text-[14px] font-bold tracking-[-0.35px] text-white shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] transition-transform active:scale-[0.98]"
            >
              {t('taskDetail.markComplete')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            className="flex w-full cursor-pointer items-center justify-center rounded-[16px] bg-[#0fa968] py-[16px] font-jakarta text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-transform active:scale-[0.98]"
          >
            {t('taskDetail.markComplete')}
          </button>
        )}
      </div>

      <AnimatePresence
        onExitComplete={() => {
          if (pendingCompleteRef.current) {
            pendingCompleteRef.current = false;
            completeTask(task.id);
            showToast(t('taskDetail.toastCompleted'));
          }
        }}
      >
        {isConfirmOpen && (
          <ConfirmCompleteModal
            key="confirm-complete-modal"
            taskTitle={task.title}
            onCancel={() => setIsConfirmOpen(false)}
            onConfirm={handleConfirmComplete}
          />
        )}
      </AnimatePresence>

      <AnimatePresence
        onExitComplete={() => {
          if (pendingRescheduleToastRef.current) {
            pendingRescheduleToastRef.current = false;
            showToast(t('taskDetail.toastRescheduled'));
          }
        }}
      >
        {isRescheduleOpen && (
          <SchedulePickerModal
            key="reschedule-picker-modal"
            initialSchedule={initialSchedule}
            onClose={() => setIsRescheduleOpen(false)}
            onSave={handleSaveReschedule}
          />
        )}
      </AnimatePresence>

      <AnimatePresence
        onExitComplete={() => {
          if (pendingRevokeUrlRef.current) {
            URL.revokeObjectURL(pendingRevokeUrlRef.current);
            pendingRevokeUrlRef.current = '';
          }
        }}
      >
        {previewModal && (
          <AttachmentPreviewModal
            key="attachment-preview-modal"
            modal={previewModal}
            t={t}
            onClose={() => {
              pendingRevokeUrlRef.current = previewModal.url;
              setPreviewModal(null);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
