import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import countrysideFullWebp from '../../assets/countryside-full.webp';
import { useTasks } from '../../context/useTasks';
import { useT } from '../../i18n';
import {
  EASE_SMOOTH,
  FIGMA_EASE_OUT,
  FIGMA_SPRING_QUICK,
  FIGMA_SPRING_SLOW_1250,
} from '../../utils/figmaMotion';

export default function OnboardingFlow({ stage, onCompleteSplash, onGoToLogin }) {
  const { loginUser, registerUser } = useTasks();
  const { t } = useT();

  const [cardLayoutTransition, setCardLayoutTransition] = useState(FIGMA_SPRING_SLOW_1250);

  // Login / Register state
  const [authTab, setAuthTab] = useState('masuk'); // 'masuk' | 'daftar'
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Splash auto-advance (Figma AFTER_TIMEOUT: 3000ms)
  useEffect(() => {
    if (stage !== 'splash') return undefined;
    const timer = setTimeout(() => {
      onCompleteSplash();
    }, 3000);
    return () => clearTimeout(timer);
  }, [stage, onCompleteSplash]);

  const handleContinueFromWelcome = () => {
    setCardLayoutTransition(FIGMA_SPRING_SLOW_1250);
    onGoToLogin();
  };

  const handleSwitchTab = (nextTab) => {
    if (nextTab === authTab) return;
    setCardLayoutTransition(FIGMA_SPRING_QUICK);
    setAuthTab(nextTab);
    setErrors({});
    setFormError('');
    setInfoMessage('');
  };

  const handleForgotPassword = () => {
    setFormError('');
    setInfoMessage(t('onboarding.forgotPasswordOffline'));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    setInfoMessage('');

    const nextErrors = {};
    if (authTab === 'daftar' && !name.trim()) {
      nextErrors.name = t('onboarding.errors.nameRequired');
    }
    if (!identifier.trim()) {
      nextErrors.identifier = t('onboarding.errors.identifierRequired');
    }
    if (!password) {
      nextErrors.password = t('onboarding.errors.passwordRequired');
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    if (authTab === 'daftar') {
      registerUser({
        name: name.trim(),
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      return;
    }

    const result = loginUser({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });
    if (!result.ok) {
      if (result.code === 'WRONG_PASSWORD') {
        setFormError(t('onboarding.errors.wrongPassword'));
      } else {
        setFormError(t('onboarding.errors.noAccount'));
      }
    }
  };

  const isSplash = stage === 'splash';

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-white">
      {/* Single full-screen illustration: fills 100dvh on Splash, slides up smoothly to Welcome/Login position (600ms EASE_OUT) and stays fixed between Welcome & Login */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-dvh w-full"
        initial={false}
        animate={{ y: isSplash ? '0%' : '-42.3%' }}
        transition={{ duration: 0.6, ease: FIGMA_EASE_OUT }}
      >
        <img
          src={countrysideFullWebp}
          alt=""
          className="h-full w-full object-cover object-center"
        />
      </motion.div>

      {/* Floating Splash Logo & Tagline over the sky area */}
      <AnimatePresence>
        {isSplash && (
          <motion.div
            key="splash-branding"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6, ease: FIGMA_EASE_OUT } }}
            className="pointer-events-none absolute inset-x-0 top-[17.5%] z-10 flex flex-col items-center px-6 text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: FIGMA_EASE_OUT }}
              className="flex flex-col items-center"
            >
              <div className="relative mb-3.5 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  className="absolute -top-4 -right-5 h-7 w-7 text-white"
                  viewBox="0 0 28 28"
                  fill="none"
                >
                  <path
                    d="M6 9L9 3M13 13L21 7M15 20L24 19"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="flex h-[64px] w-[64px] items-center justify-center rounded-[18px] bg-white shadow-[0_12px_28px_rgba(12,74,142,0.22)]">
                  <svg
                    aria-hidden="true"
                    className="h-9 w-9 text-[#168bf0]"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path
                      d="M5 12.5L9.8 17.2L19 7.5"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <h1 className="font-jakarta text-[42px] font-extrabold leading-none tracking-[-0.03em] text-white drop-shadow-[0_2px_10px_rgba(12,74,142,0.18)]">
                {t('common.appName')}
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: FIGMA_EASE_OUT }}
              className="font-jakarta mt-2.5 text-[14px] font-medium tracking-[0.01em] text-white/95"
            >
              {t('onboarding.tagline')}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single bottom-anchored white card for Welcome & Login */}
      <AnimatePresence>
        {!isSplash && (
          <motion.div
            key="onboarding-card"
            layout
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: '0%' }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{
              y: { duration: 0.6, ease: FIGMA_EASE_OUT },
              opacity: { duration: 0.6, ease: FIGMA_EASE_OUT },
              layout: cardLayoutTransition,
            }}
            className="no-scrollbar absolute inset-x-0 bottom-0 z-20 max-h-[85dvh] overflow-y-auto rounded-tl-[38px] rounded-tr-[38px] bg-white px-[32px] pt-[28px] pb-[max(28px,env(safe-area-inset-bottom))] drop-shadow-[0px_-12px_16px_rgba(0,0,0,0.08)]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {stage === 'welcome' ? (
                <motion.div
                  key="welcome-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.35, ease: EASE_SMOOTH } }}
                  exit={{ opacity: 0, transition: { duration: 0.22, ease: EASE_SMOOTH } }}
                  className="flex flex-col gap-[18px]"
                >
                  <div className="flex flex-col gap-[10px]">
                    <h1 className="font-manrope text-[26px] font-extrabold leading-[31.2px] tracking-[-0.65px] text-[#0f172a]">
                      {t('onboarding.welcomeTitleLine1')}
                      <br />
                      {t('onboarding.welcomeTitleLine2')}
                    </h1>
                    <p className="font-manrope pr-2 text-[13.5px] font-normal leading-[21.94px] text-[#64748b]">
                      {t('onboarding.welcomeSubtitle')}
                    </p>
                  </div>

                  {/* Inner Progress Card */}
                  <div className="rounded-[16px] border border-[rgba(241,245,249,0.9)] bg-white p-[17px] shadow-[0px_20px_40px_-15px_rgba(0,0,0,0.04),0px_0px_1px_1px_rgba(0,0,0,0.02)]">
                    <div className="mb-3 flex items-center gap-[8px]">
                      <span className="font-jakarta text-[14px] font-bold leading-[21px] tracking-[-0.35px] text-[#121926]">
                        {t('onboarding.weeklyTarget')}
                      </span>
                      <span className="font-jakarta rounded-full border border-[rgba(15,169,104,0.2)] bg-[rgba(15,169,104,0.1)] px-[11px] py-[2px] text-[12px] font-extrabold leading-[18px] text-[#0fa968]">
                        78%
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="h-[8px] w-full overflow-hidden rounded-full bg-[#f1f5f9] p-[2px]">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{ width: '78%' }}
                          transition={{ duration: 0.9, delay: 0.25, ease: EASE_SMOOTH }}
                          className="h-full rounded-full bg-[#0fa968]"
                        />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between px-[2px]">
                        <span className="font-jakarta text-[11px] font-medium text-[#475569]">
                          {t('onboarding.ongoingProgress')}
                        </span>
                        <span className="font-jakarta text-[13px] font-bold tracking-[-0.325px]">
                          <span className="text-[#0fa968]">18</span>
                          <span className="text-[#121926]"> / 23</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-[8px]">
                      <div className="flex items-center justify-between rounded-[12px] border border-[rgba(241,245,249,0.7)] bg-[#f8fafc] p-[9px]">
                        <div className="flex items-center gap-[8px]">
                          <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full bg-[#0fa968] text-white">
                            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                              <path
                                d="M2.5 6.2L4.9 8.6L9.5 3.6"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                          <span className="font-jakarta text-[12px] font-medium text-[#121926] line-through">
                            {t('onboarding.sampleDoneTask')}
                          </span>
                        </div>
                        <span className="font-jakarta rounded-full bg-[rgba(15,169,104,0.1)] px-[8px] py-[2px] text-[10px] font-semibold text-[#0fa968]">
                          {t('onboarding.sampleDoneBadge')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-[12px] border border-[rgba(226,232,240,0.8)] bg-white p-[9px]">
                        <div className="flex items-center gap-[8px]">
                          <span className="flex h-[20px] w-[20px] items-center justify-center rounded-full border-2 border-[#0fa968]">
                            <span className="h-[6px] w-[6px] rounded-full bg-[#0fa968]" />
                          </span>
                          <span className="font-jakarta text-[12px] font-medium text-[#121926]">
                            {t('onboarding.sampleProcessTask')}
                          </span>
                        </div>
                        <span className="font-jakarta rounded-full bg-[#fffbeb] px-[8px] py-[2px] text-[10px] font-semibold text-[#d97706]">
                          {t('onboarding.sampleProcessBadge')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-end pt-[8px]">
                    <button
                      type="button"
                      onClick={handleContinueFromWelcome}
                      aria-label={t('onboarding.continueToLoginAria')}
                      className="flex h-[44px] w-[96px] cursor-pointer items-center justify-center rounded-full bg-[#0fa968] text-white shadow-[0px_10px_24px_-4px_rgba(15,169,104,0.45)] transition-transform active:scale-95"
                    >
                      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 12H19M19 12L13 6M19 12L13 18"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="login-content"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: { duration: 0.42, delay: 0.15, ease: EASE_SMOOTH },
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.2, ease: EASE_SMOOTH } }}
                  className="flex flex-col"
                >
                  {/* Greetings Header */}
                  <div className="mb-[18px] px-[2px]">
                    <h1 className="font-jakarta text-[24px] font-extrabold leading-[30px] tracking-[-0.6px] text-[#121926]">
                      {t('onboarding.loginGreeting')}
                    </h1>
                    <p className="font-jakarta mt-1 text-[13px] font-normal leading-[21.13px] text-[#94a3b8]">
                      {t('onboarding.loginSubtitle')}
                    </p>
                  </div>

                  {/* Segmented Tab Switcher (Masuk / Daftar) */}
                  <div className="relative mb-[18px] grid grid-cols-2 rounded-[16px] bg-[#f1f5f9] p-[4px]">
                    <button
                      type="button"
                      onClick={() => handleSwitchTab('masuk')}
                      className={`font-jakarta relative z-10 cursor-pointer rounded-[12px] py-[8px] text-[13px] transition-colors ${
                        authTab === 'masuk' ? 'font-bold text-[#121926]' : 'font-semibold text-[#64748b]'
                      }`}
                    >
                      {authTab === 'masuk' && (
                        <motion.span
                          layoutId="authTabPill"
                          transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                          className="absolute inset-0 -z-10 rounded-[12px] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]"
                        />
                      )}
                      {t('onboarding.tabLogin')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchTab('daftar')}
                      className={`font-jakarta relative z-10 cursor-pointer rounded-[12px] py-[8px] text-[13px] transition-colors ${
                        authTab === 'daftar' ? 'font-bold text-[#121926]' : 'font-semibold text-[#64748b]'
                      }`}
                    >
                      {authTab === 'daftar' && (
                        <motion.span
                          layoutId="authTabPill"
                          transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                          className="absolute inset-0 -z-10 rounded-[12px] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]"
                        />
                      )}
                      {t('onboarding.tabRegister')}
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[14px]">
                    <AnimatePresence initial={false}>
                      {authTab === 'daftar' && (
                        <motion.div
                          key="field-name"
                          initial={{ opacity: 0, y: -8, height: 0 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            height: 'auto',
                            transition: { duration: 0.35, ease: EASE_SMOOTH },
                          }}
                          exit={{
                            opacity: 0,
                            y: -8,
                            height: 0,
                            transition: { duration: 0.25, ease: EASE_SMOOTH },
                          }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-col gap-[6px]">
                            <label
                              htmlFor="auth-name"
                              className="font-jakarta pl-[2px] text-[12px] font-semibold leading-[18px] text-[#121926]"
                            >
                              {t('onboarding.fullNameLabel')}
                            </label>
                            <div className="relative flex items-center">
                              <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute left-[15px] h-4 w-4 text-[#94a3b8]"
                                viewBox="0 0 24 24"
                                fill="none"
                              >
                                <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
                                <path
                                  d="M5 20C5 16.6863 8.13401 14 12 14C15.866 14 19 16.6863 19 20"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                />
                              </svg>
                              <input
                                id="auth-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                  setName(e.target.value);
                                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                                }}
                                placeholder={t('onboarding.fullNamePlaceholder')}
                                className={`font-jakarta w-full rounded-[12px] border bg-[rgba(248,250,252,0.6)] py-[11px] pr-[16px] pl-[41px] text-[13px] text-[#121926] placeholder:text-[#94a3b8] focus:outline-none ${
                                  errors.name
                                    ? 'border-[#dc2626] focus:border-[#dc2626]'
                                    : 'border-[rgba(226,232,240,0.9)] focus:border-[#0fa968]'
                                }`}
                              />
                            </div>
                            {errors.name && (
                              <p className="font-jakarta pl-[2px] text-[11px] font-medium text-[#dc2626]">
                                {errors.name}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex flex-col gap-[6px]">
                      <label
                        htmlFor="auth-identifier"
                        className="font-jakarta pl-[2px] text-[12px] font-semibold leading-[18px] text-[#121926]"
                      >
                        {t('onboarding.identifierLabel')}
                      </label>
                      <div className="relative flex items-center">
                        <svg
                          aria-hidden="true"
                          className="pointer-events-none absolute left-[15px] h-4 w-4 text-[#94a3b8]"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <rect
                            x="3"
                            y="5"
                            width="18"
                            height="14"
                            rx="2.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <path
                            d="M4 7L12 13L20 7"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <input
                          id="auth-identifier"
                          type="text"
                          value={identifier}
                          onChange={(e) => {
                            setIdentifier(e.target.value);
                            if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }));
                            if (formError) setFormError('');
                          }}
                          placeholder={
                            authTab === 'masuk'
                              ? t('onboarding.identifierLoginPlaceholder')
                              : t('onboarding.identifierRegisterPlaceholder')
                          }
                          className={`font-jakarta w-full rounded-[12px] border bg-[rgba(248,250,252,0.6)] py-[11px] pr-[16px] pl-[41px] text-[13px] text-[#121926] placeholder:text-[#94a3b8] focus:outline-none ${
                            errors.identifier
                              ? 'border-[#dc2626] focus:border-[#dc2626]'
                              : 'border-[rgba(226,232,240,0.9)] focus:border-[#0fa968]'
                          }`}
                        />
                      </div>
                      {errors.identifier && (
                        <p className="font-jakarta pl-[2px] text-[11px] font-medium text-[#dc2626]">
                          {errors.identifier}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <label
                        htmlFor="auth-password"
                        className="font-jakarta pl-[2px] text-[12px] font-semibold leading-[18px] text-[#121926]"
                      >
                        {t('onboarding.passwordLabel')}
                      </label>
                      <div className="relative flex items-center">
                        <svg
                          aria-hidden="true"
                          className="pointer-events-none absolute left-[16px] h-4 w-4 text-[#94a3b8]"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <rect
                            x="5"
                            y="11"
                            width="14"
                            height="10"
                            rx="2.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <path
                            d="M8 11V7.5C8 5.29086 9.79086 3.5 12 3.5C14.2091 3.5 16 5.29086 16 7.5V11"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                            if (formError) setFormError('');
                          }}
                          placeholder={
                            authTab === 'masuk'
                              ? t('onboarding.passwordLoginPlaceholder')
                              : t('onboarding.passwordRegisterPlaceholder')
                          }
                          className={`font-jakarta w-full rounded-[12px] border bg-[rgba(248,250,252,0.6)] py-[11px] pr-[42px] pl-[41px] text-[13px] text-[#121926] placeholder:text-[#94a3b8] focus:outline-none ${
                            errors.password
                              ? 'border-[#dc2626] focus:border-[#dc2626]'
                              : 'border-[rgba(226,232,240,0.9)] focus:border-[#0fa968]'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? t('onboarding.hidePasswordAria')
                              : t('onboarding.showPasswordAria')
                          }
                          className="absolute right-[12px] flex h-7 w-7 cursor-pointer items-center justify-center text-[#94a3b8] hover:text-[#475569]"
                        >
                          {showPassword ? (
                            <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none">
                              <path
                                d="M3 3L21 21M10.58 10.58A2 2 0 0013.42 13.42M9.88 5.09A9.77 9.77 0 0112 4.86C16.5 4.86 20.27 8.11 21.5 12C20.94 13.77 19.91 15.32 18.56 16.52M6.61 6.61C4.62 7.96 3.16 9.83 2.5 12C3.73 15.89 7.5 19.14 12 19.14C13.69 19.14 15.27 18.74 16.66 18.02"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          ) : (
                            <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none">
                              <path
                                d="M2.5 12C3.73 8.11 7.5 4.86 12 4.86C16.5 4.86 20.27 8.11 21.5 12C20.27 15.89 16.5 19.14 12 19.14C7.5 19.14 3.73 15.89 2.5 12Z"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              />
                              <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.8" />
                            </svg>
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="font-jakarta pl-[2px] text-[11px] font-medium text-[#dc2626]">
                          {errors.password}
                        </p>
                      )}
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between pt-[2px]">
                      <label className="flex cursor-pointer items-center gap-[7px]">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="sr-only"
                        />
                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border transition-colors ${
                            rememberMe
                              ? 'border-[#0fa968] bg-[#0fa968] text-white'
                              : 'border-[#cbd5e1] bg-white text-transparent'
                          }`}
                        >
                          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                            <path
                              d="M2.5 6.2L4.9 8.6L9.5 3.6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                        <span className="font-jakarta text-[12px] font-medium text-[#475569]">
                          {t('onboarding.rememberMe')}
                        </span>
                      </label>

                      {authTab === 'masuk' && (
                        <button
                          type="button"
                          onClick={handleForgotPassword}
                          className="font-jakarta cursor-pointer text-[12px] font-semibold text-[#0fa968] hover:underline"
                        >
                          {t('onboarding.forgotPassword')}
                        </button>
                      )}
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="font-jakarta rounded-[10px] bg-red-50 px-3 py-2 text-[12px] font-medium text-[#dc2626]"
                      >
                        {formError}
                      </p>
                    )}

                    {infoMessage && (
                      <p
                        role="status"
                        className="font-jakarta rounded-[10px] bg-slate-100 px-3 py-2 text-[12px] font-medium text-[#475569]"
                      >
                        {infoMessage}
                      </p>
                    )}

                    <div className="pt-[10px]">
                      <button
                        type="submit"
                        className="font-jakarta flex w-full cursor-pointer items-center justify-center gap-[8px] rounded-[12px] bg-[#05a864] py-[13px] text-[14px] font-bold text-white shadow-[0px_10px_25px_-4px_rgba(5,168,100,0.45)] transition-transform active:scale-[0.98]"
                      >
                        <span>
                          {authTab === 'masuk'
                            ? t('onboarding.submitLogin')
                            : t('onboarding.submitRegister')}
                        </span>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                          <path
                            d="M3 8H13M13 8L9 4M13 8L9 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
