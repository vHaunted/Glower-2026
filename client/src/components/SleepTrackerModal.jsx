import { Check, X } from "lucide-react";

function SleepTrackerModal({
  open,
  onClose,
  sleepTime,
  setSleepTime,
  wakeTime,
  setWakeTime,
  onSave,
  calculateSleepDuration,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-[28px] bg-[#F4F4F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
              Sleep tracker
            </p>
            <h2 className="text-xl font-extrabold">Track sleep</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Fell asleep at
            </label>
            <input
              type="time"
              value={sleepTime}
              onChange={(e) => setSleepTime(e.target.value)}
              className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Woke up at
            </label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
            />
          </div>

          {sleepTime && wakeTime && (
            <div className="rounded-[24px] bg-white p-4">
              <p className="text-sm text-[#8E7F84]">Calculated duration</p>
              <p className="mt-1 text-3xl font-extrabold">
                {calculateSleepDuration(sleepTime, wakeTime)} h
              </p>
            </div>
          )}

          <button
            onClick={onSave}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C6D8FF] px-5 py-4 font-bold text-[#2F3A5A] transition hover:opacity-95"
          >
            <Check size={18} />
            Save sleep
          </button>
        </div>
      </div>
    </div>
  );
}

export default SleepTrackerModal;