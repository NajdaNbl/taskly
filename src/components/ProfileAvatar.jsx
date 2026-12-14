import { useMemo } from 'react';
import { useT } from '../i18n';
import {
  DEFAULT_AVATAR_STYLE,
  generateAvatarDataUri,
  resolveAvatarBgHex,
  resolveAvatarStyle,
} from '../utils/avatar';

export default function ProfileAvatar({
  src = '',
  avatarSeed = '',
  avatarStyle = DEFAULT_AVATAR_STYLE,
  avatarBg = '',
  name = '',
}) {
  const { t } = useT();
  const effectiveSeed = avatarSeed || name?.trim() || 'Taskly';
  const effectiveStyle = resolveAvatarStyle(avatarStyle);
  const effectiveBgHex = resolveAvatarBgHex(avatarBg, effectiveSeed);

  const generatedUri = useMemo(() => {
    if (src) return '';
    return generateAvatarDataUri(effectiveSeed, effectiveStyle, effectiveBgHex);
  }, [src, effectiveSeed, effectiveStyle, effectiveBgHex]);

  if (src) {
    return (
      <img
        src={src}
        alt={name ? t('avatar.photoAlt', { name }) : t('avatar.photoAltDefault')}
        className="block size-full object-cover"
      />
    );
  }

  return (
    <div
      className="flex size-full items-center justify-center"
      style={{ backgroundColor: `#${effectiveBgHex}` }}
    >
      <img
        src={generatedUri}
        alt={name ? t('avatar.avatarAlt', { name }) : t('avatar.avatarAltDefault')}
        className="block size-full object-cover"
      />
    </div>
  );
}
