import { motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { useT } from '../i18n';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  POPUP_TRANSITION,
} from '../utils/figmaMotion';
import { useModalBackHandler } from '../utils/useModalBackHandler';

export default function ConfirmCompleteModal({ taskTitle, onCancel, onConfirm }) {
  const { t } = useT();
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const isClosingRef = useRef(false);

  const handleRequestCancel = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onCancel?.();
  };

  const handleRequestConfirm = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onConfirm?.();
  };

  useModalBackHandler(isPresent, handleRequestCancel);

  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;
  const popupTransition = shouldReduceMotion ? INSTANT_TRANSITION : POPUP_TRANSITION;

  return (
    <div
      className={`fixed inset-y-0 left-1/2 z-50 flex w-full max-w-[393px] -translate-x-1/2 items-center justify-center px-[24px] ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-complete-title"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-[rgba(15,23,42,0.5)]"
        onClick={handleRequestCancel}
        aria-hidden="true"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        transition={popupTransition}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[345px] overflow-hidden rounded-[28px] bg-white shadow-[0px_-10px_40px_-10px_rgba(15,23,42,0.18)]"
      >
        <div className="flex flex-col gap-[8px] px-[24px] pt-[24px] pb-[20px]">
          <div className="inline-flex self-start items-center rounded-full bg-[#ecfdf5] px-[10px] py-[2px]">
            <span className="size-[6px] rounded-full bg-[#0fa968]" />
            <span className="pl-[6px] font-jakarta text-[11px] font-semibold leading-[16.5px] text-[#0b8752]">
              {t('confirmComplete.badge')}
            </span>
          </div>
          <h2
            id="confirm-complete-title"
            className="font-jakarta text-[20px] font-bold leading-[28px] tracking-[-0.45px] text-[#0f172a]"
          >
            {t('confirmComplete.title')}
          </h2>
          <p className="font-jakarta text-[12px] font-normal leading-[19px] text-[#64748b]">
            {t('confirmComplete.bodyPrefix')}{' '}
            <span className="font-semibold text-[#1e293b]">{taskTitle}</span>{' '}
            {t('confirmComplete.bodySuffix')}
          </p>
        </div>

        <div className="grid h-[54px] w-full grid-cols-2 border-t border-[rgba(226,232,240,0.8)] bg-[rgba(248,250,252,0.6)]">
          <button
            type="button"
            disabled={!isPresent}
            onClick={handleRequestCancel}
            className="flex h-full cursor-pointer items-center justify-center font-jakarta text-[12px] font-semibold text-[#64748b] transition-colors hover:bg-[#f1f5f9]/70"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            disabled={!isPresent}
            onClick={handleRequestConfirm}
            className="flex h-full cursor-pointer items-center justify-center border-l border-[rgba(226,232,240,0.8)] font-jakarta text-[12px] font-bold text-[#059669] transition-colors hover:bg-[#ecfdf5]/70"
          >
            {t('confirmComplete.confirm')}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
