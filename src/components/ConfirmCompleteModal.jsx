export default function ConfirmCompleteModal({ taskTitle, onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-y-0 left-1/2 z-50 flex w-full max-w-[393px] -translate-x-1/2 items-center justify-center px-[24px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-complete-title"
    >
      <div
        className="absolute inset-0 bg-[rgba(15,23,42,0.5)]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-[345px] overflow-hidden rounded-[28px] bg-white shadow-[0px_-10px_40px_-10px_rgba(15,23,42,0.18)]"
      >
        <div className="flex flex-col gap-[8px] px-[24px] pt-[24px] pb-[20px]">
          <div className="inline-flex self-start items-center rounded-full bg-[#ecfdf5] px-[10px] py-[2px]">
            <span className="size-[6px] rounded-full bg-[#0fa968]" />
            <span className="pl-[6px] font-jakarta text-[11px] font-semibold leading-[16.5px] text-[#0b8752]">
              Konfirmasi
            </span>
          </div>
          <h2
            id="confirm-complete-title"
            className="font-jakarta text-[20px] font-bold leading-[28px] tracking-[-0.45px] text-[#0f172a]"
          >
            Selesaikan Tugas?
          </h2>
          <p className="font-jakarta text-[12px] font-normal leading-[19px] text-[#64748b]">
            Tugas <span className="font-semibold text-[#1e293b]">{taskTitle}</span>{' '}
            akan ditandai selesai dan seluruh subtugasnya dicentang.
          </p>
        </div>

        <div className="grid h-[54px] w-full grid-cols-2 border-t border-[rgba(226,232,240,0.8)] bg-[rgba(248,250,252,0.6)]">
          <button
            type="button"
            onClick={onCancel}
            className="flex h-full cursor-pointer items-center justify-center font-jakarta text-[12px] font-semibold text-[#64748b] transition-colors hover:bg-[#f1f5f9]/70"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex h-full cursor-pointer items-center justify-center border-l border-[rgba(226,232,240,0.8)] font-jakarta text-[12px] font-bold text-[#059669] transition-colors hover:bg-[#ecfdf5]/70"
          >
            Selesaikan
          </button>
        </div>
      </div>
    </div>
  );
}
