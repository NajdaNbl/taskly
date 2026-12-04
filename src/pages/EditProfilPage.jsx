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
import {
  DEFAULT_AVATAR_STYLE,
  generateAvatarDataUri,
  generateAvatarSeedBatch,
} from '../utils/avatar';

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

export default function EditProfilPage() {
  const { profile, updateProfile, showToast } = useTasks();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(profile.name || '');
  const [role, setRole] = useState(profile.role || '');
  const [email, setEmail] = useState(profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [avatar, setAvatar] = useState(profile.avatar || '');
  const [avatarSeed, setAvatarSeed] = useState(profile.avatarSeed || '');
  const [avatarStyle, setAvatarStyle] = useState(profile.avatarStyle || DEFAULT_AVATAR_STYLE);
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isAvatarGridOpen, setIsAvatarGridOpen] = useState(false);
  const [avatarBatchIndex, setAvatarBatchIndex] = useState(0);
  const [error, setError] = useState('');

  const avatarOptions = useMemo(() => {
    const seeds = generateAvatarSeedBatch(12, avatarBatchIndex);
    return seeds.map((seed) => ({
      seed,
      uri: generateAvatarDataUri(seed, DEFAULT_AVATAR_STYLE),
    }));
  }, [avatarBatchIndex]);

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
    setIsAvatarMenuOpen(false);
  };

  const handleSelectCuteAvatar = (seed) => {
    setAvatar('');
    setAvatarSeed(seed);
    setAvatarStyle(DEFAULT_AVATAR_STYLE);
    setIsAvatarGridOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama lengkap wajib diisi.');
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
    });
    showToast('Profil Diperbarui');
    navigate('/profil');
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex shrink-0 items-center justify-between bg-white px-[24px] py-[10px]">
        <button
          type="button"
          onClick={() => navigate('/profil')}
          aria-label="Kembali"
          className="flex h-[36px] w-[28px] shrink-0 cursor-pointer items-center justify-start"
        >
          <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]">
            <img src={iconArrowLeft} alt="" className="block size-[20px]" />
          </span>
        </button>

        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          Edit Profil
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
                  name={name}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
              aria-label="Ubah foto atau avatar profil"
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
            Ubah Foto Profil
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
                aria-label="Opsi foto profil"
                className="absolute top-[138px] z-40 w-[236px] rounded-[18px] border border-[#e2e8f0] bg-white p-[8px] shadow-[0px_12px_32px_rgba(15,23,42,0.14)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsAvatarMenuOpen(false);
                    setIsAvatarGridOpen(true);
                  }}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#1e293b] transition-colors hover:bg-[#ecfdf5] hover:text-[#0fa968]"
                >
                  Pilih avatar lucu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAvatarMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#1e293b] transition-colors hover:bg-[#f8fafc]"
                >
                  Unggah foto dari galeri
                </button>
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="flex w-full cursor-pointer items-center rounded-[12px] px-[12px] py-[10px] text-left font-jakarta text-[13px] font-semibold text-[#dc2626] transition-colors hover:bg-red-50"
                >
                  Hapus foto/avatar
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
            <span>Simpan Perubahan</span>
            <img src={iconArrowRightWhite} alt="" className="block size-[20px]" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/profil')}
            className="flex w-full cursor-pointer items-center justify-center rounded-[16px] py-[12px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#64748b] transition-colors hover:bg-[#f8fafc]"
          >
            Batalkan
          </button>
        </div>

        {/* Form Fields */}
        <div className="flex w-full flex-col gap-[16px]">
          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-name"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              Nama Lengkap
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
                placeholder="cth. Sarah Az-Zahra"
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
              Pekerjaan / Peran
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
                placeholder="cth. Mahasiswa"
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[17px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="edit-profile-email"
              className="font-jakarta text-[12px] font-semibold leading-[16px] text-[#64748b]"
            >
              Alamat Email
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
                placeholder="cth. sarah@taskly.id"
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[45px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
              {isValidEmail(email) && (
                <img
                  src={iconVerifiedCheck}
                  alt="Email valid"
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
              Nomor Telepon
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
                placeholder="cth. 0812 3456 7890"
                className="w-full rounded-[16px] border border-[rgba(226,232,240,0.8)] bg-white py-[15px] pr-[17px] pl-[45px] font-jakarta text-[14px] font-semibold leading-[20px] text-[#1e293b] placeholder:font-normal placeholder:text-[#94a3b8] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline-none focus:border-[#0fa968]"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Cute Avatar Grid Modal */}
      {isAvatarGridOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5"
          role="dialog"
          aria-modal="true"
          aria-label="Pilih avatar lucu"
        >
          <div className="w-full max-w-[353px] rounded-[24px] bg-white p-[20px] shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-jakarta text-[16px] font-bold text-[#0f172a]">
                Pilih Avatar Lucu
              </h2>
              <button
                type="button"
                onClick={() => setAvatarBatchIndex((prev) => prev + 1)}
                className="cursor-pointer rounded-full bg-[#ecfdf5] px-3 py-1 font-jakarta text-[12px] font-semibold text-[#0fa968] transition-colors hover:bg-[#d1fae5]"
              >
                Acak
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {avatarOptions.map(({ seed, uri }) => {
                const isSelected = !avatar && avatarSeed === seed;
                return (
                  <button
                    key={seed}
                    type="button"
                    onClick={() => handleSelectCuteAvatar(seed)}
                    className={`aspect-square cursor-pointer overflow-hidden rounded-full border-2 bg-[#ecfdf5] p-1 transition-transform active:scale-95 ${
                      isSelected ? 'border-[#0fa968]' : 'border-transparent hover:border-[#6ee7b7]'
                    }`}
                  >
                    <img src={uri} alt="" className="block size-full object-cover" />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsAvatarGridOpen(false)}
              className="mt-4 w-full cursor-pointer rounded-[12px] bg-[#f1f5f9] py-2.5 font-jakarta text-[13px] font-semibold text-[#475569] transition-colors hover:bg-[#e2e8f0]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
