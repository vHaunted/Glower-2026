import { Check, X } from "lucide-react";

const MOOD_OPTIONS = [
  { rating: 1, emoji: "😢", label: "very bad" },
  { rating: 2, emoji: "😕", label: "bad" },
  { rating: 3, emoji: "😐", label: "neutral" },
  { rating: 4, emoji: "🙂", label: "good" },
  { rating: 5, emoji: "😄", label: "great" },
];

const MOOD_EMOTIONS = {
  1: ["angry", "anxious", "scared", "worried", "drained", "frustrated"],
  2: ["sad", "overwhelmed", "irritated", "lonely", "tired"],
  3: ["calm", "indifferent", "tired", "okay", "restless"],
  4: ["happy", "relieved", "motivated", "peaceful", "focused"],
  5: ["excited", "energized", "grateful", "confident", "peaceful"],
};

function MoodTrackerModal({
  open,
  onClose,
  selectedMood,
  setSelectedMood,
  selectedEmotion,
  setSelectedEmotion,
  moodNote,
  setMoodNote,
  onSave,
}) {
  if (!open) return null;

  const handleSave = () => {
    onSave();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-lg rounded-[28px] bg-[#F4F4F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
              Mood check
            </p>
            <h2 className="text-xl font-extrabold">How do you feel right now?</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="grid grid-cols-5 gap-2">
            {MOOD_OPTIONS.map((item) => (
              <button
                key={item.rating}
                onClick={() => {
                  setSelectedMood(item);
                  setSelectedEmotion("");
                }}
                className={`rounded-2xl border px-2 py-4 text-center transition ${
                  selectedMood?.rating === item.rating
                    ? "border-[#E75A84] bg-[#FDEAF0]"
                    : "border-[#E7DADF] bg-white"
                }`}
              >
                <div className="text-2xl">{item.emoji}</div>
                <div className="mt-1 text-[11px] font-semibold text-[#6A3C47]">
                  {item.label}
                </div>
              </button>
            ))}
          </div>

          {selectedMood && (
            <div className="rounded-[24px] bg-white p-4">
              <p className="text-sm font-semibold text-[#6A3C47]">
                What best describes this feeling?
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {MOOD_EMOTIONS[selectedMood.rating].map((emotion) => (
                  <button
                    key={emotion}
                    onClick={() => setSelectedEmotion(emotion)}
                    className={`rounded-full px-3 py-2 text-sm transition ${
                      selectedEmotion === emotion
                        ? "bg-[#E75A84] text-white"
                        : "bg-[#F9F7F7] text-[#6A3C47]"
                    }`}
                  >
                    {emotion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Optional note
            </label>
            <textarea
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              placeholder="What happened today?"
              className="min-h-[100px] w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
            />
          </div>

          <button
            onClick={handleSave}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E75A84] px-5 py-4 font-bold text-white transition hover:opacity-95"
          >
            <Check size={18} />
            Save mood
          </button>
        </div>
      </div>
    </div>
  );
}

export default MoodTrackerModal;