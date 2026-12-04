import ProfileAvatar from './ProfileAvatar';

function getTimeOfDayGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Pagi';
  if (hour >= 11 && hour < 15) return 'Siang';
  if (hour >= 15 && hour < 18) return 'Sore';
  return 'Malam';
}

export default function GreetingHeader({
  name = '',
  avatar = '',
  avatarSeed = '',
  avatarStyle = 'fun-emoji',
  activeTaskCount = 0,
}) {
  const firstName = name.trim().split(/\s+/)[0] || '';
  const timeGreeting = getTimeOfDayGreeting();
  const greetingText = firstName
    ? `Semangat ${timeGreeting}, ${firstName}! ✨`
    : `Semangat ${timeGreeting}! ✨`;

  return (
    <section
      className="flex w-full items-center gap-[8px] pt-[4px]"
      aria-label="Sapaan pengguna"
    >
      <div className="size-[44px] shrink-0 overflow-hidden rounded-[16px] shadow-[0px_0px_0px_2px_white,0px_1px_2px_0px_rgba(0,0,0,0.05)]">
        <ProfileAvatar
          src={avatar}
          avatarSeed={avatarSeed}
          avatarStyle={avatarStyle}
          name={name}
        />
      </div>
      <div className="flex flex-col gap-[2px]">
        <h1 className="font-jakarta text-[16px] font-bold leading-[20px] tracking-[-0.4px] text-[#0f172a]">
          {greetingText}
        </h1>
        <p className="font-jakarta text-[12px] font-normal leading-[16px] text-[#64748b]">
          Kamu punya {activeTaskCount} tugas aktif hari ini
        </p>
      </div>
    </section>
  );
}
