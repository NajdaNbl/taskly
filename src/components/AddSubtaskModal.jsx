import { motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import { useT } from '../i18n';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  POPUP_TRANSITION,
} from '../utils/figmaMotion';
import { useModalBackHandler } from '../utils/useModalBackHandler';

export default function AddSubtaskModal({ nextIndex = 1, onClose, onSave }) {
  const { t } = useT();
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const isClosingRef = useRef(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleRequestClose = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onClose?.();
  };

  useModalBackHandler(isPresent, handleRequestClose);

  const handleSave = (e) => {
    e.preventDefault();
    if (!isPresent || isClosingRef.current) return;
    if (!name.trim()) {
      setError(t('addSubtask.nameRequired'));
      return;
    }
    isClosingRef.current = true;
    onSave(name.trim());
  };

  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;
  const popupTransition = shouldReduceMotion ? INSTANT_TRANSITION : POPUP_TRANSITION;

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center px-[24px] ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="subtask-modal-title"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-[rgba(15,23,42,0.45)]"
        onClick={handleRequestClose}
        aria-hidden="true"
      />

      <motion.form
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        transition={popupTransition}
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[345px] overflow-hidden rounded-[28px] bg-white shadow-[0px_-10px_40px_-10px_rgba(15,23,42,0.18)]"
      >
        <div className="flex flex-col gap-[16px] px-[24px] pt-[24px] pb-[20px]">
          <div className="flex flex-col items-start gap-[4px]">
            <div className="inline-flex items-center rounded-full bg-[#ecfdf5] px-[10px] py-[2px]">
              <span className="size-[6px] rounded-full bg-[#0fa968]" />
              <span className="pl-[6px] font-manrope text-[11px] font-semibold leading-[16.5px] tracking-[0.275px] text-[#0b8752]">
                {t('addSubtask.badge')}
              </span>
            </div>
            <h2
              id="subtask-modal-title"
              className="font-manrope text-[22px] font-extrabold leading-[30.25px] tracking-[-0.55px] text-[#0f172a]"
            >
              {t('addSubtask.title')}
            </h2>
            <p className="font-manrope text-[12px] font-normal leading-[19.5px] text-[#64748b]">
              {t('addSubtask.subtitle')}
            </p>
          </div>

          <div className="flex flex-col gap-[6px] pt-[3px]">
            <label
              htmlFor="subtask-name-input"
              className="font-manrope text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#64748b]"
            >
              {t('addSubtask.nameLabel')} <span className="text-[#059669]">*</span>
            </label>
            <div className="flex w-full items-center rounded-[16px] border border-[#e2e8f0] bg-[#f8fafc] p-px">
              <div className="pr-[4px] pl-[14px]">
                <span className="flex size-[20px] items-center justify-center rounded-[6px] border border-[#cbd5e1] bg-white font-jakarta text-[10px] font-bold leading-[15px] text-[#94a3b8]">
                  {nextIndex}
                </span>
              </div>
              <input
                id="subtask-name-input"
                type="text"
                autoFocus
                disabled={!isPresent}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t('addSubtask.placeholder')}
                className="w-full bg-transparent py-[14px] pr-[16px] pl-[12px] font-manrope text-[12px] font-semibold leading-[18px] text-[#1e293b] outline-none placeholder:font-normal placeholder:text-[#94a3b8]"
              />
            </div>
            {error && (
              <p className="font-manrope text-[11px] text-[#dc2626]">{error}</p>
            )}
          </div>
        </div>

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
            type="submit"
            disabled={!isPresent}
            className="flex h-full cursor-pointer items-center justify-center border-l border-[rgba(226,232,240,0.8)] font-jakarta text-[12px] font-bold leading-[16px] text-[#059669] transition-colors hover:bg-[#ecfdf5]/60"
          >
            {t('addSubtask.save')}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
