import { useT } from '../i18n';
import { getNow } from '../utils/taskStatus';
import ProfileAvatar from './ProfileAvatar';

function getTimeOfDayKey(referenceNow) {
  const hour = getNow(referenceNow).getHours();
  if (hour >= 4 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 15) return 'afternoon';
  if (hour >= 15 && hour < 18) return 'evening';
  return 'night';
}

export default function GreetingHeader({
  name = '',
  avatar = '',
  avatarSeed = '',
  avatarStyle = 'fun-emoji',
  avatarBg = '',
  activeTaskCount = 0,
  now,
}) {
  const { t } = useT();
  const firstName = name.trim().split(/\s+/)[0] || '';
  const timeWord = t(`home.${getTimeOfDayKey(now)}`);
  const greetingText = firstName
    ? t('home.greetingWithName', { time: timeWord, name: firstName })
    : t('home.greetingNoName', { time: timeWord });

  return (
    <section
      className="flex w-full items-center gap-[8px] pt-[4px]"
      aria-label={t('home.greetingAria')}
    >
      <div className="size-[44px] shrink-0 overflow-hidden rounded-[16px] shadow-[0px_0px_0px_2px_white,0px_1px_2px_0px_rgba(0,0,0,0.05)]">
        <ProfileAvatar
          src={avatar}
          avatarSeed={avatarSeed}
          avatarStyle={avatarStyle}
          avatarBg={avatarBg}
          name={name}
        />
      </div>
      <div className="flex flex-col gap-[2px]">
        <h1 className="font-jakarta text-[16px] font-bold leading-[20px] tracking-[-0.4px] text-[#0f172a]">
          {greetingText}
        </h1>
        <p className="font-jakarta text-[12px] font-normal leading-[16px] text-[#64748b]">
          {t('home.activeTasksCount', { count: activeTaskCount })}
        </p>
      </div>
    </section>
  );
}
