import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTasks } from '../context/useTasks';
import AddTaskSheet from './AddTaskSheet';
import BottomNav from './BottomNav';

export default function MobileLayout({ children }) {
  const { pathname } = useLocation();
  const { isAddTaskOpen, flushPendingAddTaskToast, toastMessage } = useTasks();
  const hideBottomNav =
    pathname === '/semua-tugas' ||
    pathname.startsWith('/tugas/') ||
    pathname === '/profil/edit';
  const isEmeraldTop = pathname === '/profil';

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isEmeraldTop ? '#0fa968' : '#ffffff');
    }
  }, [isEmeraldTop]);

  return (
    <div className="flex h-dvh w-full justify-center overflow-hidden bg-[#f1f5f9]">
      <div className="relative flex h-dvh w-full max-w-[393px] flex-col overflow-hidden bg-white shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
        <main
          className={
            hideBottomNav
              ? 'flex min-h-0 flex-1 flex-col overflow-hidden pt-[max(10px,env(safe-area-inset-top))]'
              : `flex-1 overflow-y-auto overflow-x-clip pb-[calc(96px+env(safe-area-inset-bottom))] no-scrollbar ${
                  isEmeraldTop ? '' : 'pt-[max(10px,env(safe-area-inset-top))]'
                }`
          }
        >
          {children}
        </main>
        {!hideBottomNav && <BottomNav />}
        <AnimatePresence onExitComplete={flushPendingAddTaskToast}>
          {isAddTaskOpen && <AddTaskSheet key="add-task-sheet" />}
        </AnimatePresence>

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-[94px] left-1/2 z-50 flex -translate-x-1/2 items-center gap-[8px] rounded-full bg-[#0f172a] px-[16px] py-[9px] font-jakarta text-[12px] font-semibold whitespace-nowrap text-white shadow-[0px_8px_20px_rgba(15,23,42,0.25)] animate-[fadeInToast_0.2s_ease-out]"
          >
            <span className="size-[8px] rounded-full bg-[#0fa968]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
