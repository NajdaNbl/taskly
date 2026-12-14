import { useEffect, useRef } from 'react';

const modalStack = [];
let ignoreNextPopCount = 0;
let listenerAttached = false;
let nextModalSeq = 1;

function handleGlobalPopState() {
  if (ignoreNextPopCount > 0) {
    ignoreNextPopCount -= 1;
    return;
  }
  if (modalStack.length === 0) return;

  const topEntry = modalStack.pop();
  if (topEntry) {
    topEntry.closedByPop = true;
    topEntry.onCloseRef.current?.();
  }
}

function handleGlobalKeyDown(e) {
  if (e.key !== 'Escape' || modalStack.length === 0) return;
  const topEntry = modalStack[modalStack.length - 1];
  if (topEntry) {
    e.stopPropagation();
    topEntry.onCloseRef.current?.();
  }
}

function ensureGlobalListeners() {
  if (listenerAttached || typeof window === 'undefined') return;
  window.addEventListener('popstate', handleGlobalPopState);
  window.addEventListener('keydown', handleGlobalKeyDown);
  listenerAttached = true;
}

/**
 * Intercepts mobile/browser Back button (popstate) and Escape key while a modal or
 * bottom sheet is active (`isActive === true`), triggering `onClose` so AnimatePresence
 * can run the exit animation before unmounting. StrictMode-safe against double-effect runs.
 */
export function useModalBackHandler(isActive, onClose) {
  const onCloseRef = useRef(onClose);
  const activeEntryRef = useRef(null);
  const cleanupTimerRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isActive || typeof window === 'undefined') return undefined;

    ensureGlobalListeners();

    // If React StrictMode just simulated an unmount synchronously on this exact instance,
    // cancel the pending history.back() cleanup and keep the existing history entry intact.
    if (cleanupTimerRef.current !== null && activeEntryRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
      const existingEntry = activeEntryRef.current;
      if (!modalStack.includes(existingEntry)) {
        modalStack.push(existingEntry);
      }
    } else {
      const modalId = `taskly-modal-${nextModalSeq}`;
      nextModalSeq += 1;

      const entry = {
        id: modalId,
        onCloseRef,
        closedByPop: false,
      };

      activeEntryRef.current = entry;
      modalStack.push(entry);

      try {
        const prevState =
          window.history.state && typeof window.history.state === 'object'
            ? window.history.state
            : {};
        window.history.pushState(
          { ...prevState, __tasklyModal: modalId },
          '',
          window.location.href,
        );
      } catch {
        // Ignore history API restrictions if any
      }
    }

    return () => {
      const entryToClean = activeEntryRef.current;
      if (!entryToClean) return;

      cleanupTimerRef.current = setTimeout(() => {
        cleanupTimerRef.current = null;
        if (activeEntryRef.current === entryToClean) {
          activeEntryRef.current = null;
        }

        const idx = modalStack.indexOf(entryToClean);
        if (idx !== -1) {
          modalStack.splice(idx, 1);
        }

        if (
          !entryToClean.closedByPop &&
          window.history.state &&
          window.history.state.__tasklyModal === entryToClean.id
        ) {
          ignoreNextPopCount += 1;
          try {
            window.history.back();
          } catch {
            ignoreNextPopCount = Math.max(0, ignoreNextPopCount - 1);
          }
        }
      }, 0);
    };
  }, [isActive]);
}
