import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Check,
  Droplets,
  Smile,
  Moon,
  Cigarette,
  Brain,
  NotebookPen,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  X,
  Pencil,
} from "lucide-react";
import BottomNav from "../components/BottomNav";

import Logo from "../components/Logo";

import CreateHabitModal from "../components/CreateHabitModal";
import MoodTrackerModal from "../components/MoodTrackerModal";
import SleepTrackerModal from "../components/SleepTrackerModal";

// Auth
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000";

// can be used later 
const QUICK_HABITS = [
  { name: "Drink water", icon: Droplets, color: "#A8DADC" },
  { name: "Mood check", icon: Smile, color: "#FAD2DA" },
  { name: "Sleep early", icon: Moon, color: "#C6D8FF" },
  { name: "No smoking", icon: Cigarette, color: "#E8C4A8" },
  { name: "Focus session", icon: Brain, color: "#D7C8F7" },
  { name: "Journal", icon: NotebookPen, color: "#F4D9B8" },
];

// mood options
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

// HELPER FUNCTIONS ===============
const formatLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// for calendar calcualtions
const isHabitActiveOnDate = (habit, dateKey) => {
  if (!habit?.startDate) return true;
  
  const habitStartKey = formatLocalDateKey(new Date(habit.startDate));
  return dateKey >= habitStartKey;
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

// HABIT CARD ==============
function HabitCard({ habit, completed, onToggle, onEdit, onDelete }) {
  const Icon = habit.icon || Check;

  return (
    <div className="rounded-[28px] bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: habit.color || "#FAD2DA" }}
          >
            <Icon size={20} className="text-[#6A3C47]" />
          </div>

          <div>
            <h3 className="text-base font-extrabold text-[#111111]">{habit.name}</h3>
            <p className="text-sm text-[#8E7F84]">
              {habit.category || "other"} • {habit.frequency || "daily"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(habit)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6A3C47] hover:bg-[#F9F7F7]"
          >
            <Pencil size={18} />
          </button>
          
          <button
            onClick={() => onDelete(habit._id)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-red-500 hover:bg-[#F9F7F7]"
          >
            <X size={18} />
          </button>

          <button
            onClick={() => onToggle(habit)}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
              completed
                ? "border-[#E75A84] bg-[#E75A84] text-white"
                : "border-[#E7DADF] bg-white text-[#8E7F84]"
            }`}
          >
            <Check size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

function HabitsPage() {
  // USER ===
  const { user } = useAuth();
  const userId = user?.id;
  // const userId = "69fe3c04ddffea7eb8d1c693";

  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitName, setHabitName] = useState("");
  const [habitCategory, setHabitCategory] = useState("health");
  const [habitColor, setHabitColor] = useState("#FAD2DA");
  const [habitFrequency, setHabitFrequency] = useState("daily");

  const [habitStartDate, setHabitStartDate] = useState(formatLocalDateKey());

  const [showSleepModal, setShowSleepModal] = useState(false);
  const [sleepTime, setSleepTime] = useState("");
  const [wakeTime, setWakeTime] = useState("");

  const [showMoodModal, setShowMoodModal] = useState(false);
 
  const [showIntakeCard, setShowIntakeCard] = useState(false);
  const [intakeType, setIntakeType] = useState("cigarettes");

  const [dailyEntries, setDailyEntries] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedEmotion, setSelectedEmotion] = useState("");
  const [moodNote, setMoodNote] = useState("");

  const [selectedDate, setSelectedDate] = useState(formatLocalDateKey());

  const [todos, setTodos] = useState([]);
  const [todoText, setTodoText] = useState("");

  const selectedDateLabel = useMemo(() => {
    const d = parseDateKey(selectedDate);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [selectedDate]);

  const completionMap = useMemo(() => {
      const map = {};
      completions.forEach((item) => {
        const dateKey = formatLocalDateKey(new Date(item.date));
        if (dateKey === selectedDate) {
          map[String(item.habitId)] = item.completed !== false;
        }
      });
      return map;
    }, [completions, selectedDate]);

    // = stats =
    const stats = useMemo(() => {
      const activeHabitsToday = habits.filter((habit) => 
        isHabitActiveOnDate(habit, selectedDate)
      );

      const completedToday = activeHabitsToday.filter((habit) => 
        completionMap[String(habit._id)] === true
      ).length;

      const totalCompletionsAllTime = completions.filter(c => c.completed !== false).length;

      return {
        total: activeHabitsToday.length,           // тільки активні сьогодні
        completed: completedToday,
        totalCompletions: totalCompletionsAllTime,
        completionRate: activeHabitsToday.length 
          ? Math.round((completedToday / activeHabitsToday.length) * 100) 
          : 0
      };
    }, [habits, completionMap, selectedDate, completions]);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [habitsRes, completionsRes] = await Promise.all([
        fetch(`${API_BASE}/api/habits/${userId}`),
        fetch(`${API_BASE}/api/habits/${userId}/completions`),
      ]);

      if (!habitsRes.ok) throw new Error("Failed to load habits");
      if (!completionsRes.ok) throw new Error("Failed to load completions");

      const habitsData = await habitsRes.json();
      const completionsData = await completionsRes.json();

      setHabits(habitsData);
      setCompletions(completionsData);
    } catch (e) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyEntries = async () => {
  try {
    const res = await fetch(`${API_BASE}/api/daily-entries/${userId}`);
    if (!res.ok) throw new Error("Failed to load daily entries");
    const data = await res.json();
    setDailyEntries(data);
  } catch (e) {
    setError(e.message || "Failed to load daily entries");
  }
  };

  const fetchTodos = async () => {
    try {
      const res = await fetch(
        `${API_BASE}/api/todos/${userId}?date=${selectedDate}`
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to load todos: ${res.status} ${text}`);
      }

      const data = await res.json();
      setTodos(data);
    } catch (e) {
      setError(e.message || "Failed to load todos");
    }
  };

  const getCurrentDailyEntry = () =>
    dailyEntries.find(
      (entry) => formatLocalDateKey(new Date(entry.date)) === selectedDate
  );

  // RESET DAILY LOGIC
  const currentDailyEntry = getCurrentDailyEntry();
  const hasIntakeData =
    (currentDailyEntry?.cigarettes ?? 0) > 0 ||
    (currentDailyEntry?.coffee ?? 0) > 0;

  const isIntakeActive = showIntakeCard || hasIntakeData;

  const getLatestDailyEntry = () => {
    if (!dailyEntries.length) return null;
    return [...dailyEntries].sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  };

  const latestEntry = getCurrentDailyEntry() || getLatestDailyEntry();

  // SAVE MOOD
  const saveMood = async () => {
    if (!selectedMood) return;

    await saveDailyEntryPatch({
      moodRating: selectedMood.rating,
      moodLabel: selectedEmotion || selectedMood.label,
      moodNote,
    });

    setShowMoodModal(false);
    setSelectedMood(null);
    setSelectedEmotion("");
    setMoodNote("");
  };

  // SAVE ENTRY
  const saveDailyEntryPatch = async (patch) => {
    try {
      const current = getCurrentDailyEntry() || {};

      const payload = {
        userId,
        date: selectedDate,
        moodRating: patch.moodRating ?? current.moodRating ?? null,
        moodLabel: patch.moodLabel ?? current.moodLabel ?? "",
        moodNote: patch.moodNote ?? current.moodNote ?? "",
        cigarettes:
          patch.cigarettes ?? current.cigarettes ?? 0,
        coffee:
          patch.coffee ?? current.coffee ?? 0,
        sleepHours: patch.sleepHours ?? current.sleepHours ?? null,
        calories: patch.calories ?? current.calories ?? null,
        waterMl: patch.waterMl ?? current.waterMl ?? null,
        energy: patch.energy ?? current.energy ?? null,
        focus: patch.focus ?? current.focus ?? null,
        notes: patch.notes ?? current.notes ?? "",
      };

      const res = await fetch(`${API_BASE}/api/daily-entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save daily entry");

      await fetchDailyEntries();
    } catch (e) {
      setError(e.message || "Failed to save daily entry");
    }
  };

  const incrementCounter = async () => {
    const current = getCurrentDailyEntry() || {};
    const nextValue =
      intakeType === "coffee"
        ? (current.coffee ?? 0) + 1
        : (current.cigarettes ?? 0) + 1;

    await saveDailyEntryPatch(
      intakeType === "coffee"
        ? { coffee: nextValue }
        : { cigarettes: nextValue }
    );
  };

  const decrementCounter = async () => {
    const current = getCurrentDailyEntry() || {};
    const nextValue =
      intakeType === "coffee"
        ? Math.max(0, (current.coffee ?? 0) - 1)
        : Math.max(0, (current.cigarettes ?? 0) - 1);

    await saveDailyEntryPatch(
      intakeType === "coffee"
        ? { coffee: nextValue }
        : { cigarettes: nextValue }
    );
  };

  // ========= USE FETCH ====
  useEffect(() => {
    fetchData();
    fetchDailyEntries();
    fetchTodos();
  }, [userId, selectedDate]);

  // ==== HABITS FUNCTIONS ==========
  // CREATE HABIT ==========
  const createHabit = async () => {
    if (!habitName.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/api/habits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          name: habitName.trim(),
          category: habitCategory,
          color: habitColor,
          frequency: habitFrequency,
          startDate: habitStartDate,
          icon: "circle",
          targetPerDay: 1,
          isActive: true,
        }),
      });

      if (!res.ok) throw new Error("Failed to create habit");

      resetHabitForm();
      setShowModal(false);
      fetchData();
    } catch (e) {
      setError(e.message || "Failed to create habit");
    }
  };

  // EDIT HABIT
  const openEditModal = (habit) => {
    setHabitName(habit.name);
    setHabitCategory(habit.category || "health");
    setHabitColor(habit.color || "#FAD2DA");
    setHabitFrequency(habit.frequency || "daily");
    setHabitStartDate(formatLocalDateKey(new Date(habit.startDate)));
    
    setEditingHabit(habit);
    setIsEditing(true);
    setShowModal(true);
  };

  const updateHabit = async () => {
    if (!editingHabit || !habitName.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/api/habits/${editingHabit._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: habitName.trim(),
          category: habitCategory,
          color: habitColor,
          frequency: habitFrequency,
          startDate: habitStartDate,
        }),
      });

      if (!res.ok) throw new Error("Failed to update habit");

      resetHabitForm();
      setShowModal(false);
      setIsEditing(false);
      setEditingHabit(null);
      fetchData();
    } catch (e) {
      setError(e.message || "Failed to update habit");
    }
  };

  // DELETE HABIT 
  const deleteHabit = async (habitId) => {
    if (!confirm("Are you sure you want to delete this habit?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/habits/${habitId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete habit");

      fetchData();
    } catch (e) {
      setError(e.message || "Failed to delete habit");
    }
  };

  // RESET HABIT
  const resetHabitForm = () => {
    setHabitName("");
    setHabitCategory("health");
    setHabitColor("#FAD2DA");
    setHabitFrequency("daily");
    setHabitStartDate(formatLocalDateKey()); // сьогодні за замовчуванням
  };

  const habitsForDate = useMemo(() => {
    return habits.filter((habit) => isHabitActiveOnDate(habit, selectedDate));
  }, [habits, selectedDate]);

  const activeHabitsForSelectedDate = useMemo(() => {
    return habits.filter((habit) => isHabitActiveOnDate(habit, selectedDate));
  }, [habits, selectedDate]);

  const toggleHabit = async (habit) => {
    const exists = completions.find((item) => {
      const dateKey = formatLocalDateKey(new Date(item.date));
      return String(item.habitId) === String(habit._id) && dateKey === selectedDate;
    });

    try {
      const res = await fetch(`${API_BASE}/api/habits/${habit._id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: selectedDate,
          completed: !exists,
          value: 1,
          notes: "",
        }),
      });

      if (!res.ok) throw new Error("Failed to update completion");

      fetchData();
    } catch (e) {
      setError(e.message || "Failed to update completion");
    }
  };

  // TO-DO HANDLERS
  const addTodo = async () => {
    if (!todoText.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: selectedDate,
          text: todoText.trim(),
          completed: false,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to add todo: ${res.status} ${text}`);
      }

      setTodoText("");
      fetchTodos();
    } catch (e) {
      setError(e.message || "Failed to add todo");
    }
  };

  const toggleTodo = async (todo) => {
    try {
      const res = await fetch(`${API_BASE}/api/todos/${todo._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: !todo.completed,
        }),
      });

      if (!res.ok) throw new Error("Failed to update todo");

      fetchTodos();
    } catch (e) {
      setError(e.message || "Failed to update todo");
    }
  };

  const deleteTodo = async (todoId) => {
    try {
      const res = await fetch(`${API_BASE}/api/todos/${todoId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete todo");

      fetchTodos();
    } catch (e) {
      setError(e.message || "Failed to delete todo");
    }
  };
  // end to-do handlers

  // SLEEP
  const calculateSleepDuration = (sleepTime, wakeTime) => {
    if (!sleepTime || !wakeTime) return null;

    const [sleepHour, sleepMinute] = sleepTime.split(":").map(Number);
    const [wakeHour, wakeMinute] = wakeTime.split(":").map(Number);

    const sleepTotal = sleepHour * 60 + sleepMinute;
    const wakeTotal = wakeHour * 60 + wakeMinute;

    let diff = wakeTotal - sleepTotal;
    if (diff < 0) diff += 24 * 60;

    return +(diff / 60).toFixed(1);
  };

  // SAVE SLEEP
  const saveSleep = async () => {
    const duration = calculateSleepDuration(sleepTime, wakeTime);
    if (duration === null) return;

    try {
      await saveDailyEntryPatch({
        sleepHours: duration,
      });

      setShowSleepModal(false);
      setSleepTime("");
      setWakeTime("");
    } catch (e) {
      setError(e.message || "Failed to save sleep");
    }
  };

  // ======== DESING N ALLAT ========
  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        {/* HEADER */}
        <header className="flex items-center justify-between">
          <Logo />
        </header>
        <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="mt-1 text-3xl font-extrabold">Habits</h1>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47] transition hover:scale-105"
            >
              <Plus size={20} />
            </button>
          </div>

            {/* MINI STATS GRID */}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[24px] bg-[#F9F7F7] p-4">
              <p className="text-sm text-[#8E7F84]">Active on this day</p>
              <p className="mt-1 text-3xl font-extrabold">{stats.total}</p>
            </div>
            <div className="rounded-[24px] bg-[#F9F7F7] p-4">
              <p className="text-sm text-[#8E7F84]">Completed today</p>
              <p className="mt-1 text-3xl font-extrabold">{stats.completed}</p>
            </div>
            <div className="rounded-[24px] bg-[#F9F7F7] p-4">
              <p className="text-sm text-[#8E7F84]">Completion rate</p>
              <p className="mt-1 text-3xl font-extrabold">{stats.completionRate}%</p>
            </div>
          </div>
        </div>

        <main className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
          <section className="space-y-5">
            {/* Mini calendar box */}
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                {/* MINI CALENDAR */}
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-extrabold">Calendar</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F9F7F7] text-[#6A3C47]"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    onClick={() => setSelectedDate(formatLocalDateKey())}
                    className="flex items-center gap-2 rounded-full bg-[#FAD2DA] px-4 py-2 text-sm font-semibold text-[#6A3C47]"
                  >
                    <CalendarDays size={16} />
                    Today
                  </button>

                  <button
                    onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F9F7F7] text-[#6A3C47]"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="rounded-[28px] bg-[#F9F7F7] p-4">
                <p className="text-sm text-[#8E7F84]">Selected date</p>
                <p className="mt-1 text-2xl font-extrabold">{selectedDateLabel}</p>
                <p className="mt-1 text-sm text-[#8E7F84]">{selectedDate}</p>
              </div>
            </div>

            {/* HABITS BOX */}
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-extrabold">Habits for this day</h2>
                <button
                  onClick={() => setShowModal(true)}
                  className="text-sm font-semibold text-[#C4838F]"
                >
                  Add new
                </button>
              </div>

              {error ? (
                <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              ) : null}

              {loading ? (
                <p className="text-sm text-[#8E7F84]">Loading habits...</p>
              ) : habits.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-[#E3D7DA] p-6 text-center">
                  <p className="text-sm text-[#8E7F84]">
                    No habits yet. Create your first cozy habit.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {habits.map((habit) => (
                    <HabitCard
                      key={habit._id}
                      habit={habit}
                      completed={!!completionMap[String(habit._id)]}
                      onToggle={toggleHabit}
                      onEdit={openEditModal}
                      onDelete={deleteHabit}
                    />
                  ))}
                </div>
              )}
            </div>
            {/* LATEST MOOD */}
                  <div className="rounded-[32px] bg-white mb-3 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                    <h3 className="text-xl font-extrabold">Latest mood / note</h3>

                    {latestEntry ? (
                      <div className="mt-4 space-y-3">
                        <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                          <p className="text-sm text-[#8E7F84]">Mood</p>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-2xl">
                              {latestEntry.moodRating === 1
                                ? "😢"
                                : latestEntry.moodRating === 2
                                ? "😕"
                                : latestEntry.moodRating === 3
                                ? "😐"
                                : latestEntry.moodRating === 4
                                ? "🙂"
                                : latestEntry.moodRating === 5
                                ? "😄"
                                : "—"}
                            </span>
                            <p className="text-base font-bold text-[#111111]">
                              {latestEntry.moodLabel || "No mood yet"}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                          <p className="text-sm text-[#8E7F84]">Latest note</p>
                          <p className="mt-1 text-sm leading-6 text-[#111111]">
                            {latestEntry.moodNote || latestEntry.notes || "No note yet"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-[#8E7F84]">No mood or note yet.</p>
                    )}
                  </div>
          </section>

          {/* RIGHT SIDE ======================================== */}
          <aside className="space-y-5">
              {/* MOOD TRACKER */}
                <div>
                  <div className="grid gap-3 sm:grid-rows-1 mb-3"> 
                    <button
                      onClick={() => setShowMoodModal(true)}
                      className="rounded-[28px] bg-white p-5 text-left shadow-sm transition hover:shadow-md"
                    >
                      <p className="text-sm text-[#8E7F84]">Mood</p>
                      <h3 className="mt-1 text-xl font-extrabold">Track mood</h3>
                    </button>
                  </div>

  
                  

                {/* INTAKE COUNTER */}
                  <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                    <h3 className="text-xl font-extrabold">Quick intake tracker</h3>

                    {!isIntakeActive ? (
                      <button
                        onClick={() => setShowIntakeCard(true)}
                        className="mt-4 w-full rounded-full bg-[#E75A84] px-5 py-4 font-bold text-white transition hover:opacity-95"
                      >
                        Start Tracking Cigarettes
                      </button>
                    ) : (
                      <div className="mt-4 rounded-[28px] bg-[#F9F7F7] p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm text-[#8E7F84]">Current tracker</p>
                            <h4 className="text-lg font-extrabold">
                              {intakeType === "cigarettes" ? "Cigarettes" : "Coffee"}
                            </h4>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => setIntakeType("cigarettes")}
                              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                                intakeType === "cigarettes"
                                  ? "bg-[#E75A84] text-white"
                                  : "bg-white text-[#6A3C47]"
                              }`}
                            >
                              Cigarettes
                            </button>
                            <button
                              onClick={() => setIntakeType("coffee")}
                              className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                                intakeType === "coffee"
                                  ? "bg-[#E75A84] text-white"
                                  : "bg-white text-[#6A3C47]"
                              }`}
                            >
                              Coffee
                            </button>
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-center gap-5">
                          <button
                            onClick={decrementCounter}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl font-bold text-[#6A3C47] shadow-sm"
                          >
                            −
                          </button>

                          <div className="min-w-[80px] text-center text-4xl font-extrabold text-[#111111]">
                            {getCurrentDailyEntry()?.[intakeType] ?? 0}
                          </div>

                          <button
                            onClick={incrementCounter}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E75A84] text-2xl font-bold text-white shadow-sm"
                          >
                            +
                          </button>
                        </div>

                        <p className="mt-4 text-center text-sm text-[#8E7F84]">
                          Saved for {selectedDate}.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

              {/* TO-D- BLOCK */}
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h3 className="text-xl font-extrabold">Today’s to-do</h3>

              <div className="mt-4 flex gap-2">
                <input
                  value={todoText}
                  onChange={(e) => setTodoText(e.target.value)}
                  placeholder="Add a task..."
                  className="flex-1 rounded-full border border-[#E7DADF] bg-white px-4 py-3 text-sm outline-none"
                />
                <button
                  onClick={addTodo}
                  className="rounded-full bg-[#E75A84] px-4 py-3 font-bold text-white"
                >
                  +
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {todos.length === 0 ? (
                  <p className="text-sm text-[#8E7F84]">No tasks yet.</p>
                ) : (
                  todos.map((todo) => (
                    <div
                      key={todo._id}
                      className="flex items-center justify-between rounded-[22px] bg-[#F9F7F7] px-4 py-3"
                    >
                      <button
                        onClick={() => toggleTodo(todo)}
                        className={`mr-3 flex h-7 w-7 items-center justify-center rounded-full border ${
                          todo.completed
                            ? "border-[#E75A84] bg-[#E75A84] text-white"
                            : "border-[#D8D0D3] bg-white"
                        }`}
                      >
                        <Check size={14} />
                      </button>

                      <p
                        className={`flex-1 text-sm ${
                          todo.completed ? "text-[#8E7F84] line-through" : "text-[#111111]"
                        }`}
                      >
                        {todo.text}
                      </p>

                      <button
                        onClick={() => deleteTodo(todo._id)}
                        className="ml-3 text-xs font-semibold text-[#C4838F]"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

                {/* SLEEP TRACKER */}
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h3 className="text-xl font-extrabold">Sleep tracker</h3>

              <button
                onClick={() => setShowSleepModal(true)}
                className="mt-4 w-full rounded-full bg-[#C6D8FF] px-5 py-4 font-bold text-[#2F3A5A] transition hover:opacity-95"
              >
                Track sleep
              </button>

              <div className="mt-4 rounded-[24px] bg-[#F9F7F7] p-4">
                <p className="text-sm text-[#8E7F84]">Today’s sleep</p>
                <p className="mt-1 text-3xl font-extrabold">
                  {getCurrentDailyEntry()?.sleepHours ?? "—"} h
                </p>
              </div>
            </div>

            {/* end right side */}
          </aside>
        </main>
      </div>

{/* =========== CREATE HABIT MODAL */}
      <CreateHabitModal
        open={showModal}
        onClose={() => {
          setShowModal(false);
          setIsEditing(false);
          setEditingHabit(null);
          resetHabitForm();
        }}
        habitName={habitName}
        setHabitName={setHabitName}
        habitCategory={habitCategory}
        setHabitCategory={setHabitCategory}
        habitFrequency={habitFrequency}
        setHabitFrequency={setHabitFrequency}
        habitColor={habitColor}
        setHabitColor={setHabitColor}
        habitStartDate={habitStartDate}
        setHabitStartDate={setHabitStartDate}
        onSave={isEditing ? updateHabit : createHabit}
        isEditing={isEditing}
        editingHabit={editingHabit}
      />

      {/* MOOD MODAL =========== */}
      <MoodTrackerModal
        open={showMoodModal}
        onClose={() => setShowMoodModal(false)}
        selectedMood={selectedMood}
        setSelectedMood={setSelectedMood}
        selectedEmotion={selectedEmotion}
        setSelectedEmotion={setSelectedEmotion}
        moodNote={moodNote}
        setMoodNote={setMoodNote}
        onSave={saveMood}
      />

      {/* SLEEP MODAL */}
      <SleepTrackerModal
        open={showSleepModal}
        onClose={() => setShowSleepModal(false)}
        sleepTime={sleepTime}
        setSleepTime={setSleepTime}
        wakeTime={wakeTime}
        setWakeTime={setWakeTime}
        onSave={saveSleep}
        calculateSleepDuration={calculateSleepDuration}
      />

      <BottomNav active="habits" onOpenAdd={() => setShowModal(true)} />
    </div>
  );
}

export default HabitsPage;