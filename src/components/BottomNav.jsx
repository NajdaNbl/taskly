import { NavLink } from 'react-router-dom';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';

function BerandaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M12.5 17.5V10.8333C12.5 10.3731 12.1269 10 11.6667 10H8.33333C7.8731 10 7.5 10.3731 7.5 10.8333V17.5"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 8.33333C2.49988 7.84261 2.71603 7.37676 3.09083 7.06L8.92417 2.06C9.54532 1.53502 10.4547 1.53502 11.0758 2.06L16.9092 7.06C17.284 7.37676 17.5001 7.84261 17.5 8.33333V15.8333C17.5 16.7538 16.7538 17.5 15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V8.33333"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function JadwalIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M6.66667 1.66667V4.16667"
        stroke="currentColor"
        strokeWidth="1.83333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3333 1.66667V4.16667"
        stroke="currentColor"
        strokeWidth="1.83333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.16667 2.5H15.8333C16.7538 2.5 17.5 3.24619 17.5 4.16667V15.8333C17.5 16.7538 16.7538 17.5 15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V4.16667C2.5 3.24619 3.24619 2.5 4.16667 2.5V2.5"
        stroke="currentColor"
        strokeWidth="1.83333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 7.5H17.5"
        stroke="currentColor"
        strokeWidth="1.83333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function KalenderIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2.5 2.5H17.5C17.9602 2.5 18.3333 2.8731 18.3333 3.33333V5.83333C18.3333 6.29357 17.9602 6.66667 17.5 6.66667H2.5C2.03976 6.66667 1.66667 6.29357 1.66667 5.83333V3.33333C1.66667 2.8731 2.03976 2.5 2.5 2.5V2.5"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.33333 6.66667V15.8333C3.33333 16.7538 4.07953 17.5 5 17.5H15C15.9205 17.5 16.6667 16.7538 16.6667 15.8333V6.66667"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.33333 10H11.6667"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProfilIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M15.8333 17.5V15.8333C15.8333 13.9924 14.3409 12.5 12.5 12.5H7.5C5.65905 12.5 4.16667 13.9924 4.16667 15.8333V17.5"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66667 5.83333C6.66667 7.67305 8.16028 9.16667 10 9.16667C11.8397 9.16667 13.3333 7.67305 13.3333 5.83333C13.3333 3.99362 11.8397 2.5 10 2.5C8.16028 2.5 6.66667 3.99362 6.66667 5.83333V5.83333"
        stroke="currentColor"
        strokeWidth="1.66667"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavIconLink({ to, label, IconComponent }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      aria-label={label}
      title={label}
      className="flex flex-col items-center justify-center p-[8px] transition-transform active:scale-95"
    >
      {({ isActive }) => (
        <div
          className={`flex flex-col items-center justify-center gap-[5px] ${
            isActive ? 'text-[#0fa968]' : 'text-[#94a3b8]'
          }`}
        >
          <IconComponent />
          {isActive && (
            <span className="size-[6px] rounded-full bg-[#0fa968]" aria-hidden="true" />
          )}
        </div>
      )}
    </NavLink>
  );
}

export default function BottomNav() {
  const { openAddTask } = useTasks();
  const { t } = useT();

  return (
    <nav
      aria-label={t('nav.mainAria')}
      className="fixed bottom-0 left-1/2 z-30 flex min-h-[80px] w-full max-w-[393px] -translate-x-1/2 items-center justify-between border-t border-[#f1f5f9] bg-[rgba(255,255,255,0.95)] px-[20px] pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-[12px]"
    >
      <NavIconLink to="/" label={t('nav.home')} IconComponent={BerandaIcon} />
      <NavIconLink to="/jadwal" label={t('nav.schedule')} IconComponent={JadwalIcon} />

      <button
        type="button"
        onClick={openAddTask}
        aria-label={t('nav.addTaskAria')}
        className="flex h-[42.26px] shrink-0 cursor-pointer items-center rounded-full bg-[#0fa968] px-[14.79px] drop-shadow-[0px_4.226px_8.451px_rgba(15,169,104,0.4)] transition-transform hover:brightness-105 active:scale-95"
      >
        <span className="font-montserrat text-[11.621px] font-semibold leading-[17.431px] tracking-[-0.2905px] whitespace-nowrap text-white">
          {t('nav.addTaskButton')}
        </span>
        <span className="ml-[6.338px] flex size-[21.128px] items-center justify-center rounded-full bg-white pb-[1px]">
          <span className="font-montserrat text-[12.677px] font-bold leading-[16.903px] text-[#0fa968]">
            +
          </span>
        </span>
      </button>

      <NavIconLink to="/kalender" label={t('nav.calendar')} IconComponent={KalenderIcon} />
      <NavIconLink to="/profil" label={t('nav.profile')} IconComponent={ProfilIcon} />
    </nav>
  );
}
