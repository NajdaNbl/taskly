import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import iconChevronRightMuted from '../assets/icon-chevron-right-muted.svg';
import ProfileAvatar from '../components/ProfileAvatar';
import iconLogout from '../assets/icon-logout.svg';
import iconMenuHelp from '../assets/icon-menu-help.svg';
import iconMenuInfo from '../assets/icon-menu-info.svg';
import iconMenuLock from '../assets/icon-menu-lock.svg';
import iconMoreVertical from '../assets/icon-more-vertical.svg';
import iconSettingAlarm from '../assets/icon-setting-alarm.svg';
import iconSettingBell from '../assets/icon-setting-bell.svg';
import iconSettingEdit from '../assets/icon-setting-edit.svg';
import iconSettingGlobe from '../assets/icon-setting-globe.svg';
import iconStatBriefcase from '../assets/icon-stat-briefcase.svg';
import iconStatCube from '../assets/icon-stat-cube.svg';
import { useTasks } from '../context/useTasks';

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-[28px] w-[48px] shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? 'bg-[#0fa968]' : 'bg-[#dfe9ef]'
      }`}
    >
      <span
        className={`absolute top-[2px] size-[24px] rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'left-[22px]' : 'left-[2px]'
        }`}
      />
    </button>
  );
}

export default function ProfilPage() {
  const {
    tasks,
    activeTaskCount,
    profile,
    updateProfile,
    logoutUser,
    showToast,
  } = useTasks();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const handleLanguageToggle = () => {
    const nextLang = profile.language === 'Indonesia' ? 'English' : 'Indonesia';
    updateProfile({ language: nextLang });
    showToast(`Bahasa diubah ke ${nextLang}`);
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/', { replace: true });
  };

  return (
    <div className="relative flex w-full flex-col bg-white">
      {/* Top Curved Emerald Header */}
      <div className="relative flex w-full flex-col rounded-br-[114.5px] rounded-bl-[114.5px] bg-[#0fa968] px-[20px] pt-[max(14px,env(safe-area-inset-top))] pb-[64px]">
        <div className="relative flex w-full items-center justify-between">
          <div className="size-[40px] shrink-0" aria-hidden="true" />
          <h1 className="font-jakarta text-[20px] font-bold leading-[24px] tracking-[0.4px] text-white">
            Profil
          </h1>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Menu opsi profil"
            aria-expanded={isMenuOpen}
            className="flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[16px] bg-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-transform active:scale-95"
          >
            <img src={iconMoreVertical} alt="" className="block size-[20px]" />
          </button>

          {/* Option Bar Popover (166:971) */}
          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="menu"
                className="absolute top-[52px] right-0 z-40 w-[240px] rounded-[22px] border border-[rgba(0,0,0,0.04)] bg-white p-[9px] shadow-[0px_10px_30px_-4px_rgba(0,0,0,0.12),0px_4px_12px_-2px_rgba(0,0,0,0.08)]"
              >
                <div
                  className="pointer-events-none absolute top-[-10px] right-[14px] size-[20px] rotate-45 rounded-tl-[3px] border-t border-l border-[rgba(0,0,0,0.03)] bg-white"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-[2px]">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false);
                      showToast('Privasi & Keamanan aktif');
                    }}
                    className="flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] px-[14px] py-[10px] text-left transition-colors hover:bg-[#f8fafc]"
                  >
                    <img src={iconMenuLock} alt="" className="block size-[20px] shrink-0" />
                    <span className="font-jakarta text-[14px] font-medium leading-[21px] tracking-[-0.35px] text-[#1e293b]">
                      Privasi &amp; Keamanan
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false);
                      showToast('Pusat Bantuan Taskly');
                    }}
                    className="flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] px-[14px] py-[10px] text-left transition-colors hover:bg-[#f8fafc]"
                  >
                    <img src={iconMenuHelp} alt="" className="block size-[20px] shrink-0" />
                    <span className="font-jakarta text-[14px] font-medium leading-[21px] tracking-[-0.35px] text-[#1e293b]">
                      Pusat Bantuan
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsAboutOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-[12px] rounded-[12px] px-[14px] py-[10px] text-left transition-colors hover:bg-[#f8fafc]"
                  >
                    <img src={iconMenuInfo} alt="" className="block size-[20px] shrink-0" />
                    <span className="font-jakarta text-[14px] font-medium leading-[21px] tracking-[-0.35px] text-[#1e293b]">
                      Tentang Aplikasi
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Overlapping Avatar & Profile Details */}
      <div className="-mt-[48px] flex flex-col items-center px-[24px]">
        <div className="size-[96px] overflow-hidden rounded-full bg-white p-[4px] drop-shadow-[0px_8px_10px_rgba(0,0,0,0.08)]">
          <div className="size-full overflow-hidden rounded-full">
            <ProfileAvatar
              src={profile.avatar}
              avatarSeed={profile.avatarSeed}
              avatarStyle={profile.avatarStyle}
              name={profile.name}
            />
          </div>
        </div>
        <h2 className="pt-[12px] text-center font-jakarta text-[20px] font-bold leading-[30px] tracking-[-0.5px] text-[#1a1a1a]">
          {profile.name || 'Pengguna Taskly'}
        </h2>
        {profile.role ? (
          <p className="pt-[2px] text-center font-jakarta text-[13px] font-medium leading-[19.5px] text-[#6b7280]">
            {profile.role}
          </p>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/profil/edit')}
            className="cursor-pointer pt-[2px] text-center font-jakarta text-[13px] font-medium leading-[19.5px] text-[#94a3b8] transition-colors hover:text-[#0fa968]"
          >
            Tambahkan peran
          </button>
        )}
      </div>

      {/* Stats & Settings Section */}
      <div className="flex w-full flex-col gap-[12px] px-[24px] pt-[18px] pb-[24px]">
        {/* Real-data Stat Cards */}
        <div className="grid w-full grid-cols-2 gap-[14px]">
          <div className="flex items-center rounded-[16px] border border-[#f1f5f9] bg-white px-[15px] py-[19.75px] shadow-[0px_10px_25px_-4px_rgba(0,0,0,0.04),0px_2px_8px_-2px_rgba(0,0,0,0.02)]">
            <div className="flex size-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[#f97316] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
              <img src={iconStatCube} alt="" className="block size-[20px]" />
            </div>
            <div className="min-w-0 pl-[12px]">
              <p className="font-jakarta text-[11px] font-medium leading-[13.75px] text-[#6b7280]">
                Tugas selesai
              </p>
              <p className="mt-[2px] font-jakarta text-[16px] font-bold leading-[24px] text-[#1a1a1a]">
                {completedCount}
              </p>
            </div>
          </div>

          <div className="flex items-center rounded-[16px] border border-[#f1f5f9] bg-white px-[15px] py-[19.75px] shadow-[0px_10px_25px_-4px_rgba(0,0,0,0.04),0px_2px_8px_-2px_rgba(0,0,0,0.02)]">
            <div className="flex size-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[#0fa968] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
              <img src={iconStatBriefcase} alt="" className="block size-[20px]" />
            </div>
            <div className="min-w-0 pl-[12px]">
              <p className="font-jakarta text-[11px] font-medium leading-[13.75px] text-[#6b7280]">
                Tugas berjalan
              </p>
              <p className="mt-[2px] font-jakarta text-[16px] font-bold leading-[24px] text-[#1a1a1a]">
                {activeTaskCount}
              </p>
            </div>
          </div>
        </div>

        {/* Pengaturan Heading */}
        <h3 className="pt-[2px] font-jakarta text-[16px] font-bold leading-[24px] text-[#1a1a1a]">
          Pengaturan
        </h3>

        {/* Settings Card */}
        <div className="flex w-full flex-col rounded-[16px] border border-[#f1f5f9] bg-white p-[7px] shadow-[0px_10px_25px_-4px_rgba(0,0,0,0.04),0px_2px_8px_-2px_rgba(0,0,0,0.02)]">
          <button
            type="button"
            onClick={() => navigate('/profil/edit')}
            className="flex w-full cursor-pointer items-center justify-between rounded-[12px] p-[12px] transition-colors hover:bg-[#f8fafc]"
          >
            <div className="flex items-center">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[#f1f5f9]">
                <img src={iconSettingEdit} alt="" className="block size-[20px]" />
              </span>
              <span className="pl-[14px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1a1a1a]">
                Edit Profil
              </span>
            </div>
            <img src={iconChevronRightMuted} alt="" className="block size-[16px]" />
          </button>

          <button
            type="button"
            onClick={handleLanguageToggle}
            className="flex w-full cursor-pointer items-center justify-between rounded-[12px] border-t border-[rgba(241,245,249,0.8)] px-[12px] pt-[13px] pb-[12px] transition-colors hover:bg-[#f8fafc]"
          >
            <div className="flex items-center">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[#ecfdf5]">
                <img src={iconSettingGlobe} alt="" className="block size-[20px]" />
              </span>
              <span className="pl-[14px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1a1a1a]">
                Bahasa
              </span>
            </div>
            <div className="flex items-center">
              <span className="font-jakarta text-[12px] font-medium leading-[16px] text-[#6b7280]">
                {profile.language}
              </span>
              <img
                src={iconChevronRightMuted}
                alt=""
                className="ml-[6px] block size-[16px]"
              />
            </div>
          </button>

          <div className="flex w-full items-center justify-between border-t border-[rgba(241,245,249,0.8)] px-[12px] pt-[13px] pb-[12px]">
            <div className="flex items-center">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[rgba(239,246,255,0.8)]">
                <img src={iconSettingAlarm} alt="" className="block size-[20px]" />
              </span>
              <span className="pl-[14px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1a1a1a]">
                Pengingat
              </span>
            </div>
            <ToggleSwitch
              checked={Boolean(profile.reminderEnabled)}
              onChange={() =>
                updateProfile({ reminderEnabled: !profile.reminderEnabled })
              }
              label="Aktifkan pengingat"
            />
          </div>

          <div className="flex w-full items-center justify-between border-t border-[rgba(241,245,249,0.8)] px-[12px] pt-[13px] pb-[12px]">
            <div className="flex items-center">
              <span className="flex size-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[#ecfdf5]">
                <img src={iconSettingBell} alt="" className="block size-[20px]" />
              </span>
              <span className="pl-[14px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1a1a1a]">
                Notifikasi
              </span>
            </div>
            <ToggleSwitch
              checked={Boolean(profile.notificationsEnabled)}
              onChange={() =>
                updateProfile({
                  notificationsEnabled: !profile.notificationsEnabled,
                })
              }
              label="Aktifkan notifikasi"
            />
          </div>
        </div>

        {/* Keluar Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-[8px] rounded-[16px] border border-[#cc000b] bg-white px-[17px] py-[13px] transition-colors hover:bg-[#fef2f2]"
        >
          <img src={iconLogout} alt="" className="block size-[20px]" />
          <span className="font-jakarta text-[14px] font-bold leading-[20px] text-[#1a1d1f]">
            Keluar
          </span>
        </button>
      </div>

      {/* Tentang Aplikasi Modal */}
      {isAboutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Tentang Aplikasi"
        >
          <div className="w-full max-w-[340px] rounded-[24px] bg-white p-[22px] shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
            <h2 className="font-jakarta text-[17px] font-bold text-[#0f172a]">
              Tentang Aplikasi
            </h2>
            <p className="font-jakarta mt-2 text-[13px] font-medium text-[#475569]">
              Taskly v1.0 — Manajemen Tugas Cerdas
            </p>
            <p className="font-jakarta mt-3 rounded-[12px] bg-[#f8fafc] p-3 text-[11.5px] leading-[18px] text-[#64748b]">
              Avatar karakter menggunakan gaya Fun Emoji Set oleh Davis Uche (via DiceBear), berlisensi CC BY 4.0.
            </p>
            <button
              type="button"
              onClick={() => setIsAboutOpen(false)}
              className="mt-4 w-full cursor-pointer rounded-[12px] bg-[#0fa968] py-2.5 font-jakarta text-[13px] font-bold text-white transition-transform active:scale-98"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
