// Shared brand green & slate-muted theme tokens (backed by @theme in src/index.css)
// Used by the "Tambah tugas" button, date strips (Beranda & Jadwal), and Kalender.
export const BRAND_GREEN_BG = 'bg-emerald-brand';
export const BRAND_GREEN_TEXT = 'text-emerald-brand';
export const BRAND_GREEN_BORDER = 'border-emerald-brand';

export const SELECTED_DATE_STRIP_CLASS =
  'bg-emerald-brand shadow-[var(--shadow-emerald-selected)]';

export const SELECTED_PAST_DATE_STRIP_CLASS =
  'bg-slate-muted shadow-[var(--shadow-slate-selected)]';

export const SELECTED_DATE_CIRCLE_CLASS =
  'bg-emerald-brand shadow-[var(--shadow-emerald-circle)]';

export const SELECTED_PAST_DATE_CIRCLE_CLASS =
  'bg-slate-muted shadow-[var(--shadow-slate-circle)]';

export const UNSELECTED_TODAY_STRIP_CLASS =
  'border-2 border-emerald-brand bg-[#ecfdf5] shadow-[0px_6px_16px_-4px_rgba(15,169,104,0.22)]';

export const UNSELECTED_TODAY_CALENDAR_CLASS =
  'border border-emerald-brand bg-[#ecfdf5]';
