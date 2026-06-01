import { Check, X, Pencil } from "lucide-react";

function CreateHabitModal({
  open,
  onClose,
  habitName,
  setHabitName,
  habitCategory,
  setHabitCategory,
  habitFrequency,
  setHabitFrequency,
  habitColor,
  setHabitColor,
  habitStartDate,
  setHabitStartDate,
  onSave,
  isEditing = false,     // нове
  editingHabit = null,   // нове
}) {
  if (!open) return null;

  const title = isEditing ? "Edit habit" : "Create habit";
  const buttonText = isEditing ? "Save changes" : "Save habit";
  const icon = isEditing ? Pencil : Check;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-[28px] bg-[#F4F4F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
              {isEditing ? "Edit" : "New"} habit
            </p>
            <h2 className="text-xl font-extrabold">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSave(); }} className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Habit name
            </label>
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Drink water"
              className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                Category
              </label>
              <select
                value={habitCategory}
                onChange={(e) => setHabitCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
              >
                <option value="health">Health</option>
                <option value="mood">Mood</option>
                <option value="productivity">Productivity</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                Frequency
              </label>
              <select
                value={habitFrequency}
                onChange={(e) => setHabitFrequency(e.target.value)}
                className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Color
            </label>
            <input
              type="color"
              value={habitColor}
              onChange={(e) => setHabitColor(e.target.value)}
              className="h-12 w-full cursor-pointer rounded-2xl border border-[#E7DADF] bg-white px-2 py-2"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Start date
            </label>
            <input
              type="date"
              value={habitStartDate}
              onChange={(e) => setHabitStartDate(e.target.value)}
              className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E75A84] px-5 py-4 font-bold text-white transition hover:opacity-95"
          >
            <icon size={18} />
            {buttonText}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateHabitModal;