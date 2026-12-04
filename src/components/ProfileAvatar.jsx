import { useMemo } from 'react';
import { DEFAULT_AVATAR_STYLE, generateAvatarDataUri } from '../utils/avatar';

export default function ProfileAvatar({
  src = '',
  avatarSeed = '',
  avatarStyle = DEFAULT_AVATAR_STYLE,
  name = '',
}) {
  const effectiveSeed = avatarSeed || name?.trim() || 'Taskly';

  const generatedUri = useMemo(() => {
    if (src) return '';
    return generateAvatarDataUri(effectiveSeed, avatarStyle);
  }, [src, effectiveSeed, avatarStyle]);

  if (src) {
    return (
      <img
        src={src}
        alt={name ? `Foto profil ${name}` : 'Foto profil'}
        className="block size-full object-cover"
      />
    );
  }

  return (
    <div className="flex size-full items-center justify-center bg-[#ecfdf5]">
      <img
        src={generatedUri}
        alt={name ? `Avatar ${name}` : 'Avatar profil'}
        className="block size-full object-cover"
      />
    </div>
  );
}
