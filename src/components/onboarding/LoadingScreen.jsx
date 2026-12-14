import { useEffect, useState } from 'react';
import spinnerWebp from '../../assets/spinner.webp';
import { useT } from '../../i18n';

export default function LoadingScreen({ onComplete }) {
  const { t } = useT();
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 1700);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`animate-screen-fade flex min-h-dvh w-full flex-col items-center justify-center bg-white px-8 text-center transition-opacity duration-300 ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src={spinnerWebp}
        alt={t('loading.alt')}
        className="animate-spinner mb-7 h-[112px] w-[112px] select-none"
      />
      <h1 className="font-jakarta text-[26px] font-bold leading-[1.28] tracking-[-0.02em] text-[#1d1c17]">
        {t('loading.titleLine1')}
        <br />
        {t('loading.titleLine2')}
      </h1>
      <p className="font-jakarta mt-3 text-[14px] font-normal leading-[1.5] text-[#45483e]">
        {t('loading.subtitleLine1')}
        <br />
        {t('loading.subtitleLine2')}
      </p>
    </div>
  );
}
