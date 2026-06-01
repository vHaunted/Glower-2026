import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2, PencilLine, X, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import BottomNav from "../components/BottomNav";

const API_BASE = "http://localhost:5000";

const formatLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const shiftDateKey = (dateKey, diff) => {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + diff);
  return formatLocalDateKey(date);
};

export default function JournalPage() {
  const [userId] = useState("69fe3c04ddffea7eb8d1c693");
  const [selectedDate, setSelectedDate] = useState(formatLocalDateKey());
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const selectedDateLabel = useMemo(() => {
    const d = parseDateKey(selectedDate);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [selectedDate]);

  const fetchEntries = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/journal/${userId}?date=${selectedDate}`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to load journal entries: ${res.status} ${text}`);
      }
      const data = await res.json();
      setEntries(data);
    } catch (e) {
      setError(e.message || "Failed to load journal entries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [userId, selectedDate]);

  const openNewForm = () => {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setShowForm(true);
  };

  const openEditForm = (entry) => {
    setEditingEntry(entry);
    setTitle(entry.title || "");
    setContent(entry.content || "");
    setShowForm(true);
  };

  const saveEntry = async () => {
    if (!content.trim()) return;

    try {
      const payload = {
        userId,
        date: selectedDate,
        title: title.trim(),
        content: content.trim(),
      };

      const url = editingEntry
        ? `${API_BASE}/api/journal/${editingEntry._id}`
        : `${API_BASE}/api/journal`;

      const method = editingEntry ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to save journal entry: ${res.status} ${text}`);
      }

      setShowForm(false);
      setEditingEntry(null);
      setTitle("");
      setContent("");
      fetchEntries();
    } catch (e) {
      setError(e.message || "Failed to save journal entry");
    }
  };

  const deleteEntry = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/journal/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to delete journal entry: ${res.status} ${text}`);
      }

      fetchEntries();
    } catch (e) {
      setError(e.message || "Failed to delete journal entry");
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
                Cozy life insights
              </p>
              <h1 className="mt-1 text-3xl font-extrabold">Journal</h1>
              <p className="mt-2 text-sm text-[#8E7F84]">
                Write, edit and review your daily notes.
              </p>
            </div>

            <button
              onClick={openNewForm}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47] transition hover:scale-105"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-4">
            <p className="text-sm text-[#8E7F84]">Selected date</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <button
                onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#6A3C47]"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="text-center">
                <p className="text-xl font-extrabold">{selectedDateLabel}</p>
                <p className="text-sm text-[#8E7F84]">{selectedDate}</p>
              </div>

              <button
                onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#6A3C47]"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </header>

        <main className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-4">
            {error ? (
              <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
            ) : null}

            {loading ? (
              <p className="text-sm text-[#8E7F84]">Loading journal entries...</p>
            ) : entries.length === 0 ? (
              <div className="rounded-[28px] bg-white p-6 text-center shadow-sm">
                <p className="text-sm text-[#8E7F84]">No notes for this day yet.</p>
              </div>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-[28px] bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C4838F]">
                        {entry.title || "Note"}
                      </p>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#111111]">
                        {entry.content}
                      </p>
                      <p className="mt-3 text-xs text-[#8E7F84]">
                        {entry.moodLabel ? `Mood: ${entry.moodLabel}` : "Mood not set"}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => openEditForm(entry)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F9F7F7] text-[#6A3C47]"
                      >
                        <PencilLine size={16} />
                      </button>
                      <button
                        onClick={() => deleteEntry(entry._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDECEC] text-[#C84E4E]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h3 className="text-xl font-extrabold">Ideas? Manifestation? Idk</h3>
              <p className="mt-2 text-sm text-[#8E7F84]">
                Lorem ipsum dolor sit amet, consectetur adipisicing elit. Odit quia fugit quas aperiam velit cumque, quo ex quisquam autem, praesentium adipisci debitis tenetur amet nisi voluptas minus ut, aut dolor.
              </p>
            </div>
          </aside>
        </main>
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-lg rounded-[28px] bg-[#F4F4F2] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
                  Journal entry
                </p>
                <h2 className="text-xl font-extrabold">
                  {editingEntry ? "Edit note" : "New note"}
                </h2>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Small note"
                  className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write something..."
                  className="min-h-[160px] w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
                />
              </div>

              <button
                onClick={saveEntry}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E75A84] px-5 py-4 font-bold text-white transition hover:opacity-95"
              >
                <Save size={18} />
                Save note
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <BottomNav active="journal" onOpenAdd={openNewForm} />
    </div>
  );
}