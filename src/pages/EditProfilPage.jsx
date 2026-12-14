import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import iconArrowLeft from '../assets/icon-arrow-left.svg';
import iconArrowRightWhite from '../assets/icon-arrow-right-white.svg';
import iconCameraWhite from '../assets/icon-camera-white.svg';
import iconInputBriefcase from '../assets/icon-input-briefcase.svg';
import iconInputMail from '../assets/icon-input-mail.svg';
import iconInputPhone from '../assets/icon-input-phone.svg';
import iconInputUser from '../assets/icon-input-user.svg';
import iconVerifiedCheck from '../assets/icon-verified-check.svg';
import ProfileAvatar from '../components/ProfileAvatar';
import { useTasks } from '../context/useTasks';
import { useT } from '../i18n';
import {
  AVATAR_CATEGORIES,
  DEFAULT_AVATAR_STYLE,
  generateAvatarCategoryBatch,
  generateAvatarDataUri,
  resolveAvatarBgHex,
  resolveAvatarCategory,
  resolveAvatarStyle,
} from '../utils/avatar';
import {
  INSTANT_TRANSITION,
  OVERLAY_TRANSITION,
  POPUP_TRANSITION,
} from '../utils/figmaMotion';
import { useModalBackHandler } from '../utils/useModalBackHandler';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function compressImageToDataUrl(file, maxSize = 320, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const webpUrl = canvas.toDataURL('image/webp', quality);
      if (webpUrl.startsWith('data:image/webp')) {
        resolve(webpUrl);
      } else {
        resolve(canvas.toDataURL('image/jpeg', quality));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    img.src = objectUrl;
  });
}

function CuteAvatarModal({
  t,
  activeAvatarCategory,
  setActiveAvatarCategory,
  avatarOptions,
  avatar,
  avatarSeed,
  avatarStyle,
  effectiveCurrentBg,
  onRandomize,
  onSelect,
  onClose,
}) {
  const isPresent = useIsPresent();
  const shouldReduceMotion = useReducedMotion();
  const isClosingRef = useRef(false);

  const handleRequestClose = () => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onClose?.();
  };

  const handleRequestSelect = (choice) => {
    if (!isPresent || isClosingRef.current) return;
    isClosingRef.current = true;
    onSelect?.(choice);
  };

  useModalBackHandler(isPresent, handleRequestClose);

  const overlayTransition = shouldReduceMotion ? INSTANT_TRANSITION : OVERLAY_TRANSITION;
  const popupTransition = shouldReduceMotion ? INSTANT_TRANSITION : POPUP_TRANSITION;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-5 ${
        !isPresent ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t('editProfile.avatarModalAria')}
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={overlayTransition}
        className="absolute inset-0 bg-black/40"
        onClick={handleRequestClose}
        aria-hidden="true"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        transition={popupTransition}
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[353px] rounded-[24px] bg-white p-[20px] shadow-[0_20px_50px_rgba(15,23,42,0.25)]"
      >
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="font-jakarta text-[16px] font-bold text-[#0f172a]">
            {t('editProfile.avatarModalTitle')}
          </h2>
          <button
            type="button"
            disabled={!isPresent}
            onClick={onRandomize}
            className="cursor-pointer rounded-full bg-[#ecfdf5] px-3 py-1 font-jakarta text-[12px] font-semibold text-[#0fa968] transition-colors hover:bg-[#d1fae5] active:scale-95"
          >
            {t('editProfile.randomize')}
          </button>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label={t('editProfile.categoryTabsAria')}
          className="mb-3.5 grid grid-cols-4 gap-1 rounded-[14px] bg-[#f1f5f9] p-1"
        >
          {AVATAR_CATEGORIES.map((cat) => {
            const isActive = activeAvatarCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                disabled={!isPresent}
                aria-selected={isActive}
                onClick={() => setActiveAvatarCategory(cat.id)}
                className={`cursor-pointer rounded-[10px] py-1.5 font-jakarta text-[12px] transition-all ${
                  isActive
                    ? 'bg-white font-bold text-[#0fa968] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'font-semibold text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                {t(`editProfile.categories.${cat.id}`)}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {avatarOptions.map(({ seed, style, bgColor, uri }) => {
            const isSelected =
              !avatar &&
              avatarSeed === seed &&
              resolveAvatarStyle(avatarStyle) === style &&
              effectiveCurrentBg === bgColor;
            const categoryLabel = t(`editProfile.categories.${style}`);
            return (
              <button
                key={`${style}-${seed}-${bgColor}`}
                type="button"
                disabled={!isPresent}
                aria-label={t('editProfile.pickAvatarAria', { style: categoryLabel })}
                aria-pressed={isSelected}
                onClick={() => handleRequestSelect({ seed, style, bgColor })}
                style={{ backgroundColor: `#${bgColor}` }}
                className={`aspect-square cursor-pointer overflow-hidden rounded-[18px] border-2 transition-all active:scale-95 ${
                  isSelected
                    ? 'border-[#0fa968] ring-2 ring-[#0fa968]/30'
                    : 'border-white/80 shadow-[0_2px_6px_rgba(15,23,42,0.06)] hover:border-[#6ee7b7]'
                }`}
              >
                <img src={uri} alt="" className="block size-full object-cover" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!isPresent}
          onClick={handleRequestClose}
          className="mt-4 w-full cursor-pointer rounded-[12px] bg-[#f1f5f9] py-2.5 font-jakarta text-[13px] font-semibold text-[#475569] transition-colors hover:bg-[#e2e8f0]"
        >
          {t('common.close')}
        </button>
      </motion.div>
    </div>
  );
}

export default function EditProfilPage() {
  const { profile, updateProfile, showToast } = useTasks();
  const { t } = useT();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(profile.name || '');
  const [role, setRole] = useState(profile.role || '');
  const [email, setEmail] = useState(profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [avatar, setAvatar] = useState(profile.avatar || '');
  const [avatarSeed, setAvatarSeed] = useState(profile.avatarSeed || '');
  const [avatarStyle, setAvatarStyle] = useState(() =>
    resolveAvatarStyle(profile.avatarStyle || DEFAULT_AVATAR_STYLE),
  );
  const [avatarBg, setAvatarBg] = useState(profile.avatarBg || '');
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isAvatarGridOpen, setIsAvatarGridOpen] = useState(false);
  const [activeAvatarCategory, setActiveAvatarCategory] = useState(() =>
    resolveAvatarCategory(profile.avatarStyle),
  );
  const [batchByCategory, setBatchByCategory] = useState({});
  const [error, setError] = useState('');

  const activeBatchIndex = batchByCategory[activeAvatarCategory] || 0;
  const effectiveCurrentBg = resolveAvatarBgHex(
    avatarBg,
    avatarSeed || name.trim() || 'Taskly',
  );

  const avatarOptions = useMemo(() => {
    const batch = generateAvatarCategoryBatch(
      activeAvatarCategory,
      12,
      activeBatchIndex,
    );
    if (
      activeBatchIndex === 0 &&
      !avatar &&
      avatarSeed &&
      resolveAvatarStyle(avatarStyle) === activeAvatarCategory &&
      !batch.some((item) => item.seed === avatarSeed)
    ) {
      const savedBg = resolveAvatarBgHex(avatarBg, avatarSeed);
      return [
        {
          seed: avatarSeed,
          style: activeAvatarCategory,
          bgColor: savedBg,
          uri: generateAvatarDataUri(avatarSeed, activeAvatarCategory, savedBg),
        },
        ...batch.slice(0, 11),
      ];
    }
    return batch;
  }, [
    activeAvatarCategory,
    activeBatchIndex,
    avatar,
    avatarSeed,
    avatarStyle,
    avatarBg,
  ]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setAvatar(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar('');
    setAvatarSeed('');
    setAvatarStyle(DEFAULT_AVATAR_STYLE);
    setAvatarBg('');
    setIsAvatarMenuOpen(false);
  };

  const handleSelectCuteAvatar = ({ seed, style, bgColor }) => {
    setAvatar('');
    setAvatarSeed(seed);
    setAvatarStyle(style);
    setAvatarBg(bgColor);
    setIsAvatarGridOpen(false);
  };

  const handleRandomizeCategory = () => {
    setBatchByCategory((prev) => ({
      ...prev,
      [activeAvatarCategory]:
        (prev[activeAvatarCategory] || 0) + 1 + Math.floor(Math.random() * 997),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t('editProfile.nameRequired'));
      return;
    }

    updateProfile({
      name: name.trim(),
      role: role.trim(),
      email: email.trim(),
      phone: phone.trim(),
      avatar,
      avatarSeed,
      avatarStyle,
      avatarBg,
    });
    showToast(t('editProfile.toastUpdated'));
    navigate('/profil');
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex shrink-0 items-center justify-between bg-white px-[24px] py-[10px]">
        <button
          type="button"
          onClick={() => navigate('/profil')}
          aria-label={t('common.back')}
          className="flex h-[36px] w-[28px] shrink-0 cursor-pointer items-center justify-start"
        >
          <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]">
            <img src={iconArrowLeft} alt="" className="block size-[20px]" />
          </span>
        </button>

        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          {t('editProfile.title')}
        </h1>

        <div className="h-[36px] w-[28px] shrink-0" aria-hidden="true" />
      </div>

      {/* Scrollable Form */}
      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto px-[20px] pt-[8px] pb-[32px] no-scrollbar"
      >
        {/* Avatar Upload Section */}
        <div className="relative flex w-full flex-col items-center pt-[8px]">
          <div className="relative">
            <div className="size-[96px] rounded-full bg-gradient-to-b from-[#d1fae5] to-[#6ee7b7] p-[4px] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]">
              <div className="size-full overflow-hidden rounded-full">
                <ProfileAvatar
                  src={avatar}
                  avatarSeed={avatarSeed}
                  avatarStyle={avatarStyle}
                  avatarBg={avatarBg}
                  name={name}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
              aria-label={t('editProfile.changeAvatarAria')}
              className="absolute right-0 bottom-0 flex size-[32px] cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0fa968] shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]"
            >
              <img src={iconCameraWhite} alt="" className="block size-[16px]" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
            className="pt-[10px] cursor-pointer font-jakarta text-[14px] font-semibold leading-[20px] text-[#0fa968]"
          >
            {t('editProfile.changePhotoBtn')}
          </button>

          {isAvatarMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30 bg-black/20"
                onClick={() => setIsAvatarMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="dialog"
                aria-label={t('editProfile.avatarMenuAria')}
                className="absolute top-[138px] z-40 w-[236px] rounded-[18px] border border-[#e2e8f0] bg-white p-[8px] shadow-[0px_12px_32px_rgba(15,23,42,0.14)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsAvatarMenuOpen(false);
                    setActiveAvatarCategory(resolveAvatarCategory(avatarStyle));
                    setIsAvatarGridOpen(true);
                  }}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#1e293b] transition-colors hover:bg-[#ecfdf5] hover:text-[#0fa968]"
                >
                  {t('editProfile.chooseCuteAvatar')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAvatarMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#1e293b] transition-colors hover:bg-[#f8fafc]"
                >
                  {t('editProfile.uploadGallery')}
                </button>
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#dc2626] transition-colors hover:bg-red-50"
                >
                  {t('editProfile.removeAvatar')}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex w-full flex-col gap-[12px] pt-[4px]">
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-[8px] rounded-[16px] bg-[#0fa968] py-[16px] font-jakarta text-[16px] font-semibold leading-[24px] text-white shadow-[0px_10px_25px_-4px_rgba(15,169,104,0.35)] transition-transform active:scale-[0.98]"
          >
            <span>{t('editProfile.saveChanges')}</span>
            <img src={iconArrowRightWhite} alt="" className="block size-[20px]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/profil')}
            className="flex w-full cursor-pointer items-center justify-center rounded-[16px] py-[12px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#64748b] transition-colors hover:bg-[#f8fafc]"
          >
            {t('common.cancel')}
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex w-full flex-col gap-[16px]">
          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-name"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              {t('editProfile.nameLabel')}
            </label>
            <div className="relative flex w-full items-center">
              <img
                src={iconInputUser}
                alt=""
                className="pointer-events-none absolute left-[16px] size-[20px]"
              />
              <input
                id="edit-profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t('editProfile.namePlaceholder')}
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[17px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
            </div>
            {error && (
              <p className="font-jakarta text-[11px] text-[#dc2626]">{error}</p>
            )}
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-role"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              {t('editProfile.roleLabel')}
            </label>
            <div className="relative flex w-full items-center">
              <img
                src={iconInputBriefcase}
                alt=""
                className="pointer-events-none absolute left-[16px] size-[20px]"
              />
              <input
                id="edit-profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder={t('editProfile.rolePlaceholder')}
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[17px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-email"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              {t('editProfile.emailLabel')}
            </label>
            <div className="relative flex w-full items-center">
              <img
                src={iconInputMail}
                alt=""
                className="pointer-events-none absolute left-[16px] size-[20px]"
              />
              <input
                id="edit-profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('editProfile.emailPlaceholder')}
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[45px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
              {isValidEmail(email) && (
                <img
                  src={iconVerifiedCheck}
                  alt={t('editProfile.emailValidAlt')}
                  className="pointer-events-none absolute right-[16px] size-[20px]"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-phone"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              {t('editProfile.phoneLabel')}
            </label>
            <div className="relative flex w-full items-center">
              <img
                src={iconInputPhone}
                alt=""
                className="pointer-events-none absolute left-[16px] size-[20px]"
              />
              <input
                id="edit-profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('editProfile.phonePlaceholder')}
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[17px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Cute Avatar Grid Modal */}
      <AnimatePresence>
        {isAvatarGridOpen && (
          <CuteAvatarModal
            key="cute-avatar-modal"
            t={t}
            activeAvatarCategory={activeAvatarCategory}
            setActiveAvatarCategory={setActiveAvatarCategory}
            avatarOptions={avatarOptions}
            avatar={avatar}
            avatarSeed={avatarSeed}
            avatarStyle={avatarStyle}
            effectiveCurrentBg={effectiveCurrentBg}
            onRandomize={handleRandomizeCategory}
            onSelect={handleSelectCuteAvatar}
            onClose={() => setIsAvatarGridOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
