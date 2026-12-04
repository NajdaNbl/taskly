import { useRef, useState } from 'react';
import iconFieldCalendarEdit from '../assets/icon-field-calendar-edit.svg';
import iconFieldCalendar from '../assets/icon-field-calendar.svg';
import iconFieldTitle from '../assets/icon-field-title.svg';
import iconPlusSmall from '../assets/icon-plus-small.svg';
import modalCloseX from '../assets/modal-close-x.svg';
import modalSheetBg from '../assets/modal-sheet-bg.svg';
import { useTasks } from '../context/useTasks';
import {
  formatScheduleDateLabel,
  formatTimeRangeLabel,
  getDefaultSchedule,
  toIsoDateKey,
  toScheduleIso,
} from '../utils/calendarDates';
import AddSubtaskModal from './AddSubtaskModal';
import SchedulePickerModal from './SchedulePickerModal';

const PRIORITY_OPTIONS = [
  { id: 'rendah', label: 'Rendah', activeClass: 'bg-[#2b87ff]' },
  { id: 'sedang', label: 'Sedang', activeClass: 'bg-[#0fa968]' },
  { id: 'tinggi', label: 'Tinggi', activeClass: 'bg-[#f97316]' },
];

export default function AddTaskSheet() {
  const { addTask, closeAddTask, showToast } = useTasks();

  const [title, setTitle] = useState('');
  const [schedule, setSchedule] = useState(() => {
    const def = getDefaultSchedule();
    return {
      ...def,
      dayDate: String(def.day),
      fullDate: toIsoDateKey(def.year, def.monthIndex, def.day),
      timeLabel: formatTimeRangeLabel(
        def.startHour,
        def.startMinute,
        def.endHour,
        def.endMinute,
      ),
      startIso: toScheduleIso(
        def.year,
        def.monthIndex,
        def.day,
        def.startHour,
        def.startMinute,
      ),
      endIso: toScheduleIso(
        def.year,
        def.monthIndex,
        def.day,
        def.endHour,
        def.endMinute,
      ),
    };
  });
  const [isSchedulePickerOpen, setIsSchedulePickerOpen] = useState(false);
  const [priority, setPriority] = useState('tinggi');
  const [description, setDescription] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [isSubtaskOpen, setIsSubtaskOpen] = useState(false);
  const [titleError, setTitleError] = useState('');

  const titleInputRef = useRef(null);

  const handleAddSubtask = (subtaskTitle) => {
    setSubtasks((prev) => [
      ...prev,
      { id: `sub-${Date.now()}-${prev.length}`, title: subtaskTitle },
    ]);
    setIsSubtaskOpen(false);
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Judul tugas wajib diisi.');
      titleInputRef.current?.focus();
      return;
    }

    addTask({
      title,
      priority,
      dayDate: schedule.dayDate,
      fullDate: schedule.fullDate,
      timeLabel: schedule.timeLabel,
      startIso: schedule.startIso,
      endIso: schedule.endIso,
      description,
      subtasks,
    });
    closeAddTask();
    showToast('Tugas Ditambahkan');
  };

  const deadlineText = `${formatScheduleDateLabel(
    schedule.year,
    schedule.monthIndex,
    schedule.day,
  )}  |  ${schedule.timeLabel}`;

  return (
    <div
      className="fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[393px] -translate-x-1/2 flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-sheet-title"
    >
      <div
        className="absolute inset-0 bg-[rgba(15,23,42,0.52)] transition-opacity"
        onClick={closeAddTask}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[90dvh] w-full flex-col animate-[slideUpSheet_0.24s_ease-out]"
      >
        <button
          type="button"
          onClick={closeAddTask}
          aria-label="Tutup popup tambah tugas"
          className="absolute top-0 left-1/2 z-20 size-[62px] -translate-x-1/2 cursor-pointer transition-transform active:scale-95"
        >
          <img src={modalCloseX} alt="" className="block size-full" />
        </button>

        <div className="relative mt-[37px] flex min-h-0 flex-1 flex-col">
          <img
            src={modalSheetBg}
            alt=""
            className="pointer-events-none absolute top-0 right-0 left-0 block h-auto w-full"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-[36px] bottom-0 bg-white"
            aria-hidden="true"
          />

          <form
            onSubmit={handleSubmit}
            className="relative z-10 flex min-h-0 flex-1 flex-col"
          >
            <div className="shrink-0 px-[26px] pt-[48px] pb-[12px]">
              <h1
                id="add-task-sheet-title"
                className="font-jakarta text-[18px] font-bold leading-[27px] tracking-[-0.45px] text-[#16202b]"
              >
                Tambah Tugas Baru
              </h1>
              <p className="mt-[2px] max-w-[247px] font-jakarta text-[12px] font-normal leading-[18px] text-[#94a3b8]">
                Kelola tugas terpenting Kamu dengan lebih baik dan tenang.
              </p>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto px-[26px] pb-[12px] no-scrollbar">
              {/* Judul Tugas */}
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="sheet-task-title"
                  className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]"
                >
                  judul tugas
                </label>
                <div className="flex w-full items-center gap-[10px] rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[11px] focus-within:border-[#00a86b]">
                  <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] border border-[rgba(226,232,240,0.9)] bg-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                    <img
                      src={iconFieldTitle}
                      alt=""
                      className="block h-[14px] w-[16px]"
                    />
                  </div>
                  <input
                    ref={titleInputRef}
                    id="sheet-task-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (titleError) setTitleError('');
                    }}
                    placeholder="Pemrograman Web"
                    className="min-w-0 flex-1 bg-transparent font-jakarta text-[14px] font-normal leading-[19.25px] tracking-[-0.35px] text-[#151d24] outline-none placeholder:text-[#94a3b8]"
                  />
                </div>
                {titleError && (
                  <p className="font-jakarta text-[11px] text-[#dc2626]">
                    {titleError}
                  </p>
                )}
              </div>

              {/* Tenggat Waktu */}
              <div className="flex flex-col gap-[6px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  Tenggat waktu (deadline)
                </span>
                <div className="flex w-full items-center justify-between gap-[8px] rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[13px]">
                  <div className="flex min-w-0 items-center gap-[10px]">
                    <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] border border-[rgba(226,232,240,0.9)] bg-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                      <img
                        src={iconFieldCalendar}
                        alt=""
                        className="block h-[15px] w-[13.5px]"
                      />
                    </div>
                    <span className="truncate font-jakarta text-[12px] font-semibold leading-[18px] text-[#1e293b]">
                      {deadlineText}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsSchedulePickerOpen(true)}
                    className="flex shrink-0 cursor-pointer items-center gap-[4px] rounded-[8px] border border-[rgba(209,250,229,0.6)] bg-[#ecfdf5] px-[11px] py-[5px] font-jakarta text-[11px] leading-[16.5px] text-[#047857] transition-colors hover:bg-[#d1fae5]/70"
                  >
                    <img
                      src={iconFieldCalendarEdit}
                      alt=""
                      className="block size-[10.833px]"
                    />
                    <span>Atur</span>
                  </button>
                </div>
              </div>

              {/* Tingkat Prioritas */}
              <div className="flex flex-col gap-[6px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  tingkat prioritas
                </span>
                <div className="grid w-full grid-cols-3 gap-[8px] rounded-[12px] bg-[#f1f5f9] p-[4px]">
                  {PRIORITY_OPTIONS.map((opt) => {
                    const isActive = priority === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPriority(opt.id)}
                        aria-pressed={isActive}
                        className={`cursor-pointer rounded-[8px] py-[6px] text-center font-jakarta text-[12px] leading-[18px] transition-all ${
                          isActive
                            ? `${opt.activeClass} font-bold text-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]`
                            : 'font-normal text-[#475569] hover:text-[#0f172a]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deskripsi */}
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="sheet-task-description"
                  className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]"
                >
                  Deskripsi
                </label>
                <textarea
                  id="sheet-task-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tulis detail atau catatan tugas di sini..."
                  className="h-[88px] w-full resize-none rounded-[12px] border border-[rgba(226,232,240,0.9)] bg-[#f8fafc] p-[13px] font-jakarta text-[12px] font-normal leading-[18px] text-[#151d24] outline-none placeholder:text-[#94a3b8] focus:border-[#00a86b]"
                />
              </div>

              {/* Subtugas */}
              <div className="flex flex-col gap-[8px]">
                <span className="font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#8e9aa8]">
                  Subtugas
                </span>
                <div className="flex flex-col gap-[6px]">
                  {subtasks.map((sub, index) => (
                    <div
                      key={sub.id}
                      className="flex w-full items-center justify-between gap-[8px] rounded-[12px] border border-[rgba(209,250,229,0.6)] bg-white p-[9px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]"
                    >
                      <div className="flex min-w-0 items-center gap-[8px]">
                        <span className="flex size-[20px] shrink-0 items-center justify-center rounded-[6px] border border-[#cbd5e1] bg-white font-jakarta text-[10px] font-bold leading-[15px] text-[#94a3b8]">
                          {index + 1}
                        </span>
                        <span className="truncate font-jakarta text-[12px] font-normal leading-[18px] text-[#151d24]">
                          {sub.title}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(sub.id)}
                        aria-label={`Hapus subtugas ${sub.title}`}
                        className="shrink-0 cursor-pointer px-[4px] font-jakarta text-[12px] text-[#94a3b8] hover:text-[#dc2626]"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => setIsSubtaskOpen(true)}
                    className="flex w-full cursor-pointer items-center gap-[8px] rounded-[12px] border border-dashed border-[#e2e8f0] p-[9px] transition-colors hover:border-[#00a86b] hover:bg-[#f8fafc]"
                  >
                    <img
                      src={iconPlusSmall}
                      alt=""
                      className="ml-[4px] block size-[9.333px] shrink-0"
                    />
                    <span className="flex-1 pr-[13px] text-center font-jakarta text-[12px] font-normal leading-[18px] text-[#64748b]">
                      Tambah subtugas
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="shrink-0 bg-white px-[26px] pt-[8px] pb-[16px]">
              <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-[12px]">
                <button
                  type="button"
                  onClick={closeAddTask}
                  className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#f1f5f9] font-jakarta text-[13px] font-bold leading-[19.5px] text-[#334155] transition-colors hover:bg-[#e2e8f0]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#00a86b] font-jakarta text-[13px] font-bold leading-[19.5px] tracking-[0.325px] text-white shadow-[0px_8px_20px_-4px_rgba(0,168,107,0.4)] transition-transform active:scale-[0.98]"
                >
                  Simpan Tugas
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {isSchedulePickerOpen && (
        <SchedulePickerModal
          initialSchedule={schedule}
          onClose={() => setIsSchedulePickerOpen(false)}
          onSave={(nextSchedule) => {
            setSchedule(nextSchedule);
            setIsSchedulePickerOpen(false);
          }}
        />
      )}

      {isSubtaskOpen && (
        <AddSubtaskModal
          nextIndex={subtasks.length + 1}
          onClose={() => setIsSubtaskOpen(false)}
          onSave={handleAddSubtask}
        />
      )}
    </div>
  );
}
