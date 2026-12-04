import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import iconArrowLeft from '../assets/icon-arrow-left.svg';
import iconAttachmentImg from '../assets/icon-attachment-img.svg';
import iconCheckWhite from '../assets/icon-check-white.svg';
import iconCircleUnchecked from '../assets/icon-circle-unchecked.svg';
import iconClockRed from '../assets/icon-clock-red.svg';
import iconClockSlate from '../assets/icon-clock-slate.svg';
import ConfirmCompleteModal from '../components/ConfirmCompleteModal';
import SchedulePickerModal from '../components/SchedulePickerModal';
import { useTasks } from '../context/useTasks';
import {
  formatScheduleDateLabel,
  getDefaultSchedule,
  isPastCalendarDate,
} from '../utils/calendarDates';

function getEffectiveStatus(task) {
  if (!task) return 'in_progress';
  if (task.status === 'completed') return 'completed';
  if (task.fullDate) {
    const [y, m, d] = task.fullDate.split('-').map(Number);
    if (y && m && d && isPastCalendarDate(y, m - 1, d)) return 'overdue';
  }
  if (task.status === 'overdue') return 'overdue';
  return 'in_progress';
}

function parseTaskSchedule(task) {
  const def = getDefaultSchedule();
  let year = def.year;
  let monthIndex = def.monthIndex;
  let day = Number(task?.dayDate) || def.day;

  if (task?.fullDate) {
    const [y, m, d] = task.fullDate.split('-').map(Number);
    if (y && m && d) {
      year = y;
      monthIndex = m - 1;
      day = d;
    }
  }

  const matches = String(task?.timeLabel || '').match(/\d{2}[:.]\d{2}/g) || [];
  const [sH, sM] = (matches[0] || '').replace('.', ':').split(':').map(Number);
  const [eH, eM] = (matches[1] || '').replace('.', ':').split(':').map(Number);

  return {
    year,
    monthIndex,
    day,
    startHour: Number.isNaN(sH) ? def.startHour : sH,
    startMinute: Number.isNaN(sM) ? def.startMinute : sM,
    endHour: Number.isNaN(eH) ? def.endHour : eH,
    endMinute: Number.isNaN(eM) ? def.endMinute : eM,
  };
}

function AttachmentPreviewCard() {
  return (
    <div className="flex h-[112px] min-w-0 flex-1 items-center justify-center gap-[3.5px] overflow-hidden rounded-[16px] border border-[rgba(253,230,138,0.5)] bg-[rgba(254,215,102,0.25)] px-[14px] py-[11px] shadow-[0px_4px_20px_-2px_rgba(15,23,42,0.04),0px_2px_6px_-1px_rgba(15,23,42,0.02)]">
      <div className="flex h-[96px] w-[64px] shrink-0 -rotate-1 flex-col items-start rounded-[8px] border border-[#f1f5f9] bg-white p-[5px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
        <div className="flex h-[32px] w-full items-center justify-center rounded-[4px] bg-[#f1f5f9]">
          <img src={iconAttachmentImg} alt="" className="block size-[16px]" />
        </div>
        <div className="mt-[4px] h-[6px] w-[40px] rounded-full bg-[#e2e8f0]" />
        <div className="mt-[4px] h-[4px] w-[27px] rounded-full bg-[#f1f5f9]" />
        <div className="mt-[4px] h-[12px] w-full rounded-[2px] bg-[rgba(251,191,36,0.8)]" />
      </div>

      <div className="flex h-[96px] w-[64px] shrink-0 rotate-2 flex-col items-start rounded-[8px] border border-[#f1f5f9] bg-white p-[5px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
        <div className="h-[12px] w-full rounded-[2px] bg-[#f1f5f9]" />
        <div className="mt-[4px] flex w-full gap-[4px]">
          <div className="h-[16px] flex-1 rounded-[4px] bg-[#d1fae5]" />
          <div className="h-[16px] flex-1 rounded-[4px] bg-[#ffe4e6]" />
        </div>
        <div className="mt-[4px] h-[4px] w-full rounded-full bg-[#f1f5f9]" />
        <div className="mt-[4px] h-[4px] w-[36px] rounded-full bg-[#f1f5f9]" />
      </div>
    </div>
  );
}

export default function DetailTugasPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, toggleSubtask, completeTask, rescheduleTask, showToast } =
    useTasks();

  const task = tasks.find((t) => t.id === id);

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);

  if (!task) {
    return (
      <div className="flex h-full flex-col bg-white">
        <div className="flex items-center justify-between px-[24px] py-[10px]">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Kembali"
            className="flex h-[36px] w-[28px] cursor-pointer items-center justify-start"
          >
            <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full hover:bg-[#f8fafc]">
              <img src={iconArrowLeft} alt="" className="block size-[20px]" />
            </span>
          </button>
          <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
            Detail Tugas
          </h1>
          <div className="h-[36px] w-[28px]" aria-hidden="true" />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-[12px] px-[24px] text-center">
          <p className="font-jakarta text-[14px] font-semibold text-[#0f172a]">
            Tugas tidak ditemukan
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cursor-pointer rounded-full bg-[#0fa968] px-[18px] py-[9px] font-jakarta text-[12px] font-semibold text-white"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const effectiveStatus = getEffectiveStatus(task);
  const isCompleted = effectiveStatus === 'completed';
  const isOverdue = effectiveStatus === 'overdue';

  const initialSchedule = parseTaskSchedule(task);
  const dayText = formatScheduleDateLabel(
    initialSchedule.year,
    initialSchedule.monthIndex,
    initialSchedule.day,
  );
  const dueDateDisplay = `${dayText} | ${task.timeLabel}`;
  const subtasks = task.subtasks || [];

  const handleConfirmComplete = () => {
    completeTask(task.id);
    setIsConfirmOpen(false);
    showToast('Tugas Selesai');
  };

  const handleSaveReschedule = (nextSchedule) => {
    rescheduleTask(task.id, nextSchedule);
    setIsRescheduleOpen(false);
    showToast('Jadwal Diperbarui');
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* Header Bar */}
      <div className="flex shrink-0 items-center justify-between bg-white px-[24px] py-[10px]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-[36px] w-[28px] shrink-0 cursor-pointer items-center justify-start"
        >
          <span className="flex size-[36px] -translate-x-[8px] items-center justify-center rounded-full transition-colors hover:bg-[#f8fafc]">
            <img src={iconArrowLeft} alt="" className="block size-[20px]" />
          </span>
        </button>

        <h1 className="font-montserrat text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#0f172a]">
          Detail Tugas
        </h1>

        <div className="h-[36px] w-[28px] shrink-0" aria-hidden="true" />
      </div>

      {/* Scrollable Main Content */}
      <div className="flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto px-[24px] pt-[16px] pb-[20px] no-scrollbar">
        <h2 className="font-jakarta text-[24px] font-bold leading-[33px] tracking-[-0.6px] text-[#0f172a]">
          {task.title}
        </h2>

        {/* Batas Waktu */}
        <section aria-label="Batas Waktu" className="flex flex-col gap-[6px]">
          <span className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
            BATAS WAKTU
          </span>
          <div className="flex items-center justify-between gap-[8px]">
            <div className="flex min-w-0 items-center">
              <img
                src={isOverdue ? iconClockRed : iconClockSlate}
                alt=""
                className="block size-[16px] shrink-0"
              />
              <span
                className={`truncate pl-[8px] font-jakarta text-[14px] font-bold leading-[20px] ${
                  isOverdue ? 'text-[#dc2626]' : 'text-[#1e293b]'
                }`}
              >
                {dueDateDisplay}
              </span>
            </div>

            {isOverdue ? (
              <span className="shrink-0 rounded-full bg-[#ffe4e6] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#dc2626] shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)]">
                TERLAMBAT
              </span>
            ) : isCompleted ? (
              <span className="shrink-0 rounded-full bg-[#ebf5ff] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#94a3b8] shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)]">
                SELESAI
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-[#ebf5ff] px-[12px] py-[4px] font-jakarta text-[11px] font-bold leading-[16.5px] tracking-[0.55px] uppercase text-[#0284c7] shadow-[0px_2px_8px_-1px_rgba(2,132,199,0.08)]">
                DIKERJAKAN
              </span>
            )}
          </div>
        </section>

        {/* Deskripsi */}
        <section aria-label="Deskripsi" className="flex flex-col gap-[6px]">
          <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
            DESKRIPSI
          </h3>
          <p className="font-jakarta text-[13.5px] font-normal leading-[21.94px] text-[#475569]">
            {task.description || 'Belum ada deskripsi untuk tugas ini.'}
          </p>
        </section>

        {/* Subtugas */}
        <section aria-label="Subtugas" className="flex flex-col gap-[10px]">
          <div className="flex items-center justify-between">
            <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
              SUBTUGAS
            </h3>
            <span className="font-jakarta text-[11px] font-semibold text-[#0fa968]">
              {task.progress}%
            </span>
          </div>

          {subtasks.length === 0 ? (
            <div className="rounded-[16px] border border-[#f1f5f9] bg-[#f8fafc] p-[16px]">
              <p className="font-jakarta text-[12px] text-[#64748b]">
                Tidak ada daftar subtugas pada tugas ini.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {subtasks.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => toggleSubtask(task.id, sub.id)}
                  aria-pressed={Boolean(sub.done)}
                  className="flex w-full cursor-pointer items-center rounded-[16px] border border-[#f1f5f9] bg-white p-[17px] text-left shadow-[0px_4px_20px_-2px_rgba(15,23,42,0.04),0px_2px_6px_-1px_rgba(15,23,42,0.02)] transition-transform active:scale-[0.99]"
                >
                  {sub.done ? (
                    <span className="flex size-[20px] shrink-0 items-center justify-center rounded-full bg-[#0fa968] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
                      <img
                        src={iconCheckWhite}
                        alt=""
                        className="block size-[12px]"
                      />
                    </span>
                  ) : (
                    <img
                      src={iconCircleUnchecked}
                      alt=""
                      className="block size-[20px] shrink-0"
                    />
                  )}
                  <span className="pl-[14px] font-jakarta text-[14px] font-bold leading-[20px] tracking-[-0.35px] text-[#334155]">
                    {sub.title}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Lampiran */}
        <section aria-label="Lampiran" className="flex flex-col gap-[10px]">
          <h3 className="font-jakarta text-[12px] font-bold leading-[16px] tracking-[0.6px] uppercase text-[#94a3b8]">
            LAMPIRAN
          </h3>
          <div className="flex w-full items-start gap-[12px]">
            <AttachmentPreviewCard />
            <AttachmentPreviewCard />
          </div>
        </section>
      </div>

      {/* Bottom Action Footer */}
      <div className="shrink-0 bg-white px-[24px] pt-[8px] pb-[20px]">
        {isCompleted ? (
          <div className="flex w-full items-center justify-center rounded-[16px] bg-[#f1f5f9] py-[16px] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)]">
            <span className="font-jakarta text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-[#64748b]">
              Selesai
            </span>
          </div>
        ) : isOverdue ? (
          <div className="grid w-full grid-cols-2 gap-[12px]">
            <button
              type="button"
              onClick={() => setIsRescheduleOpen((prev) => !prev)}
              className="flex h-[48px] cursor-pointer items-center justify-center rounded-[16px] border-2 border-[#0fa968] bg-white px-[14px] font-jakarta text-[14px] font-bold tracking-[-0.35px] text-[#0fa968] transition-colors hover:bg-[#ecfdf5]"
            >
              Ubah Jadwal
            </button>
            <button
              type="button"
              onClick={() => setIsConfirmOpen(true)}
              className="flex h-[48px] cursor-pointer items-center justify-center rounded-[16px] bg-[#0fa968] px-[12px] font-jakarta text-[14px] font-bold tracking-[-0.35px] text-white shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] transition-transform active:scale-[0.98]"
            >
              Tandai Selesai
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            className="flex w-full cursor-pointer items-center justify-center rounded-[16px] bg-[#0fa968] py-[16px] font-jakarta text-[16px] font-bold leading-[24px] tracking-[-0.4px] text-white drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] transition-transform active:scale-[0.98]"
          >
            Tandai Selesai
          </button>
        )}
      </div>

      {isConfirmOpen && (
        <ConfirmCompleteModal
          taskTitle={task.title}
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmComplete}
        />
      )}

      {isRescheduleOpen && (
        <SchedulePickerModal
          initialSchedule={initialSchedule}
          onClose={() => setIsRescheduleOpen(false)}
          onSave={handleSaveReschedule}
        />
      )}
    </div>
  );
}
