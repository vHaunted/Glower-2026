import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  CalendarDays,
  Activity,
  Target,
  Moon,
} from "lucide-react";
import BottomNav from "../components/BottomNav";

import Logo from "../components/Logo";

const API_BASE = "http://localhost:5000";

// Auth
import { useAuth } from "../context/AuthContext";


const CORRELATION_METRICS = [
  { value: "moodRating", label: "Mood" },
  { value: "cigarettes", label: "Cigarettes" },
  { value: "coffee", label: "Coffee" },
  { value: "sleepHours", label: "Sleep" },
  { value: "completions", label: "Habits completed" },
];

const TREND_OBJECTS = [
  { value: "sleepHours", label: "Sleep" },
  { value: "cigarettes", label: "Cigarettes" },
  { value: "coffee", label: "Coffee" },
  { value: "completions", label: "Habits completed" },
];

const TREND_TYPES = [
  { value: "line", label: "Line" },
  { value: "bar", label: "Bar" },
];

const PERIODS = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function formatLocalDateKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toDayKey(value) {
  return formatLocalDateKey(new Date(value));
}

function safeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function getMonthStartKey(dateKey) {
  const d = parseDateKey(dateKey);
  d.setDate(1);
  return formatLocalDateKey(d);
}

function getMonthEndKey(dateKey) {
  const d = parseDateKey(dateKey);
  d.setMonth(d.getMonth() + 1, 0);
  return formatLocalDateKey(d);
}

function addMonths(dateKey, diff) {
  const d = parseDateKey(dateKey);
  d.setMonth(d.getMonth() + diff);
  d.setDate(1);
  return formatLocalDateKey(d);
}

function getWeekStartKey(dateKey) {
  const d = parseDateKey(dateKey);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return formatLocalDateKey(d);
}

function addDays(dateKey, diff) {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + diff);
  return formatLocalDateKey(d);
}

function rangeDates(startKey, endKey) {
  const dates = [];
  let cur = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  while (cur <= end) {
    dates.push(formatLocalDateKey(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function monthLabel(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function periodLabel(startKey, endKey) {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })}`;
}

function formatAxisDay(dateKey) {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString("uk-UA", { day: "2-digit", month: "short" });
}

function startOfDayKey(dateKey) {
  return formatLocalDateKey(parseDateKey(dateKey));
}

function getValueForMetric(row, metric) {
  return metric === "completions" ? row.completions ?? 0 : safeNumber(row[metric]);
}

// LINEAR GRAPH HELPERS
function formatDateShort(date) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function startOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date) {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

// function addDays(date, days) {
//   const d = new Date(date);
//   d.setDate(d.getDate() + days);
//   return d;
// }

// function addMonths(date, months) {
//   const d = new Date(date);
//   d.setMonth(d.getMonth() + months);
//   return d;
// }

export default function StatsPage() {
  const { user } = useAuth();
  const userId = user?.id;

  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [dailyEntries, setDailyEntries] = useState([]);
  const [selectedHabitId, setSelectedHabitId] = useState("");
  const [monthCursor, setMonthCursor] = useState(getMonthStartKey(formatLocalDateKey(new Date())));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [correlationX, setCorrelationX] = useState("moodRating");
  const [correlationY, setCorrelationY] = useState("cigarettes");

  const [trendType, setTrendType] = useState("line");
  const [trendShowSecond, setTrendShowSecond] = useState(false);
  const [trendObjectA, setTrendObjectA] = useState("sleepHours");
  const [trendObjectB, setTrendObjectB] = useState("cigarettes");
  const [trendPeriod, setTrendPeriod] = useState("month");

  const [rangeMode, setRangeMode] = useState("week");
  const [rangeCursor, setRangeCursor] = useState(new Date());
  const [metric, setMetric] = useState("habits completed")

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const [habitsRes, completionsRes, entriesRes] = await Promise.all([
          fetch(`${API_BASE}/api/habits/${userId}`),
          fetch(`${API_BASE}/api/habits/${userId}/completions`),
          fetch(`${API_BASE}/api/daily-entries/${userId}`),
        ]);

        if (!habitsRes.ok) throw new Error("Failed to load habits");
        if (!completionsRes.ok) throw new Error("Failed to load completions");
        if (!entriesRes.ok) throw new Error("Failed to load daily entries");

        const habitsData = await habitsRes.json();
        const completionsData = await completionsRes.json();
        const entriesData = await entriesRes.json();

        setHabits(habitsData);
        setCompletions(completionsData);
        setDailyEntries(entriesData);

        if (habitsData.length) {
          setSelectedHabitId(String(habitsData[0]._id || habitsData[0].id));
        }
      } catch (e) {
        setError(e.message || "Failed to load stats");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const habitsById = useMemo(() => {
    const map = new Map();
    habits.forEach((habit) => map.set(String(habit._id || habit.id), habit));
    return map;
  }, [habits]);

  const activeHabits = useMemo(() => habits.filter((habit) => habit.isActive !== false), [habits]);

  const completionMap = useMemo(() => {
    const map = new Map();
    completions.forEach((item) => {
      if (!item.completed) return;
      const habitId = String(item.habitId);
      const dateKey = toDayKey(item.date);
      if (!map.has(habitId)) map.set(habitId, new Set());
      map.get(habitId).add(dateKey);
    });
    return map;
  }, [completions]);

  const allCompletedDays = useMemo(() => {
    const set = new Set();
    completionMap.forEach((dates) => {
      dates.forEach((d) => set.add(d));
    });
    return set;
  }, [completionMap]);

  const selectedHabit = useMemo(() => {
    if (!habits.length) return null;
    return habits.find((h) => String(h._id || h.id) === String(selectedHabitId)) || habits[0] || null;
  }, [habits, selectedHabitId]);

  const selectedHabitIdKey = selectedHabit ? String(selectedHabit._id || selectedHabit.id) : "";

  const selectedHabitDates = useMemo(() => {
    if (!selectedHabitIdKey) return new Set();
    return completionMap.get(selectedHabitIdKey) || new Set();
  }, [completionMap, selectedHabitIdKey]);

  const selectedHabitStartDate = useMemo(() => {
    if (!selectedHabit?.startDate) return null;
    return toDayKey(selectedHabit.startDate);
  }, [selectedHabit]);

  const monthGrid = useMemo(() => {
    const start = parseDateKey(monthCursor);
    const end = parseDateKey(getMonthEndKey(monthCursor));
    const days = [];
    let cur = new Date(start);
    while (cur <= end) {
      days.push(formatLocalDateKey(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }, [monthCursor]);

  const streakForDates = (dateSet) => {
    const dates = Array.from(dateSet).sort();
    if (!dates.length) return 0;
    let best = 1;
    let current = 1;
    for (let i = 1; i < dates.length; i += 1) {
      const prev = parseDateKey(dates[i - 1]);
      const curr = parseDateKey(dates[i]);
      const diff = (curr - prev) / 86400000;
      if (diff === 1) current += 1;
      else current = 1;
      best = Math.max(best, current);
    }
    return best;
  };

  const currentStreakForDates = (dateSet) => {
    let streak = 0;
    let cursor = formatLocalDateKey(new Date());
    while (dateSet.has(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  };

  const selectedHabitStats = useMemo(() => {
    if (!selectedHabit) return { done: 0, streak: 0, currentStreak: 0 };
    const id = String(selectedHabit._id || selectedHabit.id);
    const dates = selectedHabitStartDate
      ? new Set(Array.from(completionMap.get(id) || []).filter((d) => d >= selectedHabitStartDate))
      : completionMap.get(id) || new Set();
    return {
      done: dates.size,
      streak: streakForDates(dates),
      currentStreak: currentStreakForDates(dates),
    };
  }, [completionMap, selectedHabit, selectedHabitStartDate]);

  const overallStats = useMemo(() => {
    const doneDays = Array.from(allCompletedDays);
    return {
      done: doneDays.length,
      streak: streakForDates(allCompletedDays),
      currentStreak: currentStreakForDates(allCompletedDays),
    };
  }, [allCompletedDays]);

  const bestHabits = useMemo(() => {
    return [...activeHabits]
      .map((habit) => {
        const id = String(habit._id || habit.id);
        const dates = completionMap.get(id) || new Set();
        const filteredDates = habit.startDate
          ? new Set(Array.from(dates).filter((d) => d >= toDayKey(habit.startDate)))
          : dates;
        return {
          ...habit,
          done: filteredDates.size,
          streak: streakForDates(filteredDates),
          currentStreak: currentStreakForDates(filteredDates),
        };
      })
      .sort((a, b) => b.done - a.done || b.streak - a.streak)
      .slice(0, 3);
  }, [activeHabits, completionMap]);

  const correlationRows = useMemo(() => {
    return dailyEntries
      .map((entry) => {
        const date = toDayKey(entry.date);
        const completionsForDay = activeHabits.reduce((sum, habit) => {
          const id = String(habit._id || habit.id);
          return completionMap.get(id)?.has(date) ? sum + 1 : sum;
        }, 0);

        return {
          date,
          moodRating: safeNumber(entry.moodRating),
          cigarettes: safeNumber(entry.cigarettes),
          coffee: safeNumber(entry.coffee),
          sleepHours: safeNumber(entry.sleepHours),
          energy: safeNumber(entry.energy),
          focus: safeNumber(entry.focus),
          calories: safeNumber(entry.calories),
          waterMl: safeNumber(entry.waterMl),
          completions: completionsForDay,
        };
      })
      .filter((row) => Number.isFinite(row[correlationX]) && Number.isFinite(row[correlationY]));
  }, [activeHabits, completionMap, correlationX, correlationY, dailyEntries]);

  const trendStartDate = useMemo(() => {
    return trendPeriod === "week" ? getWeekStartKey(monthCursor) : getMonthStartKey(monthCursor);
  }, [monthCursor, trendPeriod]);

  const trendEndDate = useMemo(() => {
    return trendPeriod === "week" ? addDays(trendStartDate, 6) : getMonthEndKey(monthCursor);
  }, [monthCursor, trendPeriod, trendStartDate]);

  const trendDates = useMemo(() => rangeDates(trendStartDate, trendEndDate), [trendStartDate, trendEndDate]);


  const trendRows = useMemo(() => {
    const byDate = new Map();
    dailyEntries.forEach((entry) => byDate.set(toDayKey(entry.date), entry));

    return trendDates.map((date) => {
      const entry = byDate.get(date);
      const completionsForDay = activeHabits.reduce((sum, habit) => {
        const id = String(habit._id || habit.id);
        return completionMap.get(id)?.has(date) ? sum + 1 : sum;
      }, 0);

      return {
        date,
        label: formatAxisDay(date),
        sleepHours: safeNumber(entry?.sleepHours),
        cigarettes: safeNumber(entry?.cigarettes) ?? 0,
        coffee: safeNumber(entry?.coffee) ?? 0,
        completions: completionsForDay,
      };
    });
  }, [activeHabits, completionMap, dailyEntries, trendDates]);

  const trendSeriesA = useMemo(
    () => trendRows.map((row) => ({ ...row, value: getValueForMetric(row, trendObjectA) })),
    [trendObjectA, trendRows]
  );

  const trendSeriesB = useMemo(
    () => trendRows.map((row) => ({ ...row, value: getValueForMetric(row, trendObjectB) })),
    [trendObjectB, trendRows]
  );

  const selectedMonthLabel = useMemo(() => monthLabel(monthCursor), [monthCursor]);

  // LINEAR GRAPH CALENDAR
  const entriesByDate = useMemo(() => {
    const map = new Map();
    dailyEntries.forEach((entry) => {
      map.set(formatLocalDateKey(new Date(entry.date)), entry);
    });
    return map;
  }, [dailyEntries]);


  const rangeStart = useMemo(() => {
    return rangeMode === "week" ? startOfWeek(rangeCursor) : startOfMonth(rangeCursor);
  }, [rangeMode, rangeCursor]);

  const rangeEnd = useMemo(() => {
    const d = new Date(rangeStart);
    if (rangeMode === "week") d.setDate(d.getDate() + 6);
    else d.setMonth(d.getMonth() + 1, 0);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [rangeMode, rangeStart]);

  const rangeSeries = useMemo(() => {
    const list = [];
    const cursor = new Date(rangeStart);
    while (cursor <= rangeEnd) {
      const key = formatLocalDateKey(cursor);
      const row = entriesByDate.get(key);
      list.push({
        date: key,
        value: Number(row?.[metric] ?? 0),
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return list;
  }, [rangeStart, rangeEnd, entriesByDate, metric]);

  const shiftRange = (dir) => {
    setRangeCursor((prev) => {
      if (rangeMode === "week") return addDays(prev, dir * 7);
      return addMonths(prev, dir);
    });
  };

  const values = rangeSeries.map((s) => s.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = Math.max(maxValue - minValue, 1);

  const linePoints = rangeSeries
    .map((row, idx) => {
      const x = rangeSeries.length === 1 ? 415 : 60 + (idx / (rangeSeries.length - 1)) * 710;
      const y = 255 - ((row.value - minValue) / valueRange) * 225;
      return `${x},${y}`;
    })
    .join(" ");

  // DESIGN ==============
  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Logo />
        </header>
        <header className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">Glower</p>
              <h1 className="mt-1 text-3xl font-extrabold">Stats</h1>
            </div>
            <button
              onClick={() => setMonthCursor(getMonthStartKey(formatLocalDateKey(new Date())))}
              className="flex items-center gap-2 rounded-full bg-[#FAD2DA] px-4 py-3 text-sm font-semibold text-[#6A3C47]"
            >
              <CalendarDays size={16} />
              Today
            </button>
          </div>

          {/* Mini Stats */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <MiniStat label="Habits" value={habits.length} />
            <MiniStat label="Completed" value={completionMap.size} />
            <MiniStat label="Mood avg" value={avgFromEntries(dailyEntries, "moodRating")} />
            <MiniStat label="Sleep avg" value={avgFromEntries(dailyEntries, "sleepHours")} />
            <MiniStat label="Cigarettes avg" value={avgFromEntries(dailyEntries, "cigarettes")}/>
          </div>
        </header>

        {error ? <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
        {loading ? <p className="mt-5 text-sm text-[#8E7F84]">Loading stats...</p> : null}

        <main className="mt-5 space-y-5">
          <section className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">Overview</h2>
                <p className="mt-1 text-sm text-[#8E7F84]">The best habits and current streaks.</p>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#8E7F84]">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F9F7F7] px-3 py-2">
                  <Activity size={16} />
                  {overallStats.currentStreak} day current streak
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <SummaryCard icon={Flame} label="Best streak" value={overallStats.streak ? `${overallStats.streak} days` : "—"} />
              <SummaryCard icon={Target} label="Top habit" value={bestHabits[0]?.name || "—"} />
              <SummaryCard icon={Moon} label="Current streak" value={overallStats.currentStreak ? `${overallStats.currentStreak} days` : "—"} />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {bestHabits.map((habit, idx) => (
                <div key={String(habit._id || habit.id)} className="rounded-[24px] bg-[#F9F7F7] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-[#8E7F84]">#{idx + 1}</p>
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: habit.color || "#FAD2DA" }} />
                  </div>
                  <p className="mt-2 text-lg font-extrabold">{habit.name}</p>
                  <p className="text-sm text-[#8E7F84]">{habit.done} completions</p>
                  <p className="mt-2 text-sm text-[#8E7F84]">Current streak: {habit.currentStreak} days</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold">Habit grid</h2>
                  <p className="mt-1 text-sm text-[#8E7F84]">Pick one habit to see the month heatmap.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMonthCursor((prev) => addMonths(prev, -1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F9F7F7] text-[#6A3C47]"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="min-w-[160px] text-center text-sm font-semibold text-[#6A3C47]">
                    {selectedMonthLabel}
                  </div>
                  <button
                    onClick={() => setMonthCursor((prev) => addMonths(prev, 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F9F7F7] text-[#6A3C47]"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {habits.map((habit) => {
                  const id = String(habit._id || habit.id);
                  const active = String(selectedHabitId) === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setSelectedHabitId(id)}
                      className="rounded-full px-4 py-2 text-sm font-semibold transition"
                      style={{
                        backgroundColor: active ? habit.color || "#E75A84" : "#F9F7F7",
                        color: active ? "white" : "#6A3C47",
                      }}
                    >
                      {habit.name}
                    </button>
                  );
                })}
              </div>

              {selectedHabit ? <HabitHeatmap habit={selectedHabit} dates={selectedHabitDates} monthGrid={monthGrid} selectedHabitStartDate={selectedHabitStartDate} /> : null}
            </div>
            
            {/* Streak Cards */}
            <div className="space-y-5">
              <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                <h3 className="text-xl font-extrabold">Streak cards</h3>
                <div className="mt-4 space-y-3">
                  <MiniInfo label="Overall current" value={`${overallStats.currentStreak} days`} />
                  <MiniInfo label="Overall best" value={`${overallStats.streak} days`} />
                  <MiniInfo label="Selected current" value={`${selectedHabitStats.currentStreak} days`} />
                  <MiniInfo label="Selected best" value={`${selectedHabitStats.streak} days`} />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">Correlation</h2>
                <p className="mt-1 text-sm text-[#8E7F84]">Scatter only, to see how two things move together.</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <SelectBox label="X axis" value={correlationX} onChange={setCorrelationX} options={CORRELATION_METRICS} />
              <SelectBox label="Y axis" value={correlationY} onChange={setCorrelationY} options={CORRELATION_METRICS} />
            </div>

            <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-5">
              <ScatterChart data={correlationRows} xKey={correlationX} yKey={correlationY} />
            </div>
          </section>

          {/* TREND CHARTS */}
          <section className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">Trend charts</h2>
                <p className="mt-1 text-sm text-[#8E7F84]">Choose a period, chart type and two series.</p>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-[#F9F7F7] p-1">
                {TREND_TYPES.map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setTrendType(item.value)}
                    className="rounded-full px-4 py-2 text-sm font-semibold transition"
                    style={{
                      backgroundColor: trendType === item.value ? "#E75A84" : "transparent",
                      color: trendType === item.value ? "white" : "#6A3C47",
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SelectBox label="Period" value={trendPeriod} onChange={setTrendPeriod} options={PERIODS} />
              <SelectBox label="Series A" value={trendObjectA} onChange={setTrendObjectA} options={TREND_OBJECTS} />
              <div className="flex items-end">
                <button
                  onClick={() => setTrendShowSecond((v) => !v)}
                  className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 text-sm font-semibold text-[#6A3C47]"
                >
                  {trendShowSecond ? "Remove second line" : "Add second line"}
                </button>
              </div>
              {trendShowSecond ? (
                <SelectBox label="Series B" value={trendObjectB} onChange={setTrendObjectB} options={TREND_OBJECTS} />
              ) : null}
            </div>

            <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-5">
              <TrendChart 
              data={trendSeriesA}
              second={trendShowSecond ? trendSeriesB : null}
              type={trendType}
              labelA={trendObjectA}
              labelB={trendShowSecond ? trendObjectB : null} />
            </div>
          </section>
        </main>
      </div>

      <BottomNav active="stats" />
    </div>
  );
}

function avgFromEntries(entries, key) {
  const vals = entries.map((e) => safeNumber(e[key])).filter((v) => typeof v === "number");
  if (!vals.length) return "—";
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}

function SelectBox({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#6A3C47]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
      >
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
      <p className="text-sm text-[#8E7F84]">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[#8E7F84]">{label}</p>
        <Icon size={18} className="text-[#C4838F]" />
      </div>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
    </div>
  );
}

function MiniInfo({ label, value }) {
  return (
    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
      <p className="text-sm text-[#8E7F84]">{label}</p>
      <p className="mt-1 text-base font-extrabold">{value}</p>
    </div>
  );
}

function HabitHeatmap({ habit, dates, monthGrid, selectedHabitStartDate }) {
  return (
    <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#8E7F84]">Grid heatmap</p>
          <h3 className="text-lg font-extrabold">{habit.name}</h3>
        </div>
        <div className="rounded-full px-3 py-1 text-sm font-semibold text-white" style={{ backgroundColor: habit.color || "#E75A84" }}>
          {habit.color || "#E75A84"}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {monthGrid.map((dateKey) => {
          const done = dates.has(dateKey);
          const isToday = dateKey === formatLocalDateKey(new Date());
          const isBeforeStart = selectedHabitStartDate ? dateKey < selectedHabitStartDate : false;

          return (
            <div
              key={dateKey}
              title={dateKey}
              className="aspect-square rounded-[10px] border transition"
              style={{
                backgroundColor: done ? habit.color || "#E75A84" : isBeforeStart ? "#EFE6E8" : "white",
                opacity: isBeforeStart ? 0.55 : done ? 0.95 : 1,
                borderColor: done ? "transparent" : "#E7DADF",
                boxShadow: isToday ? "0 0 0 2px #6A3C47 inset" : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function ScatterChart({ data, xKey, yKey }) {
  if (!data.length) return <p className="text-sm text-[#8E7F84]">No paired data yet.</p>;

  const xVals = data.map((r) => Number(r[xKey])).filter((v) => Number.isFinite(v));
  const yVals = data.map((r) => Number(r[yKey])).filter((v) => Number.isFinite(v));

  const xMin = xVals.length ? Math.min(...xVals) : 0;
  const xMax = xVals.length ? Math.max(...xVals) : 1;
  const yMin = yVals.length ? Math.min(...yVals) : 0;
  const yMax = yVals.length ? Math.max(...yVals) : 1;

  const rangeX = Math.max(xMax - xMin, 1);
  const rangeY = Math.max(yMax - yMin, 1);

  const normalizeX = (value) => ((Number(value) - xMin) / rangeX) * 100;
  const normalizeY = (value) => ((Number(value) - yMin) / rangeY) * 100;

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-[24px] bg-white">
      <div className="absolute left-0 top-0 h-full w-px bg-[#E7DADF]" />
      <div className="absolute bottom-0 left-0 h-px w-full bg-[#E7DADF]" />
      <div
        className="absolute left-0 top-0 h-full w-full"
        style={{
          backgroundImage:
            "linear-gradient(to top right, transparent calc(50% - 1px), #E7DADF calc(50% - 1px), #E7DADF calc(50% + 1px), transparent calc(50% + 1px))",
        }}
      />
      {data.map((row, index) => {
        const x = Number(row[xKey]);
        const y = Number(row[yKey]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        const left = Math.min(96, Math.max(4, normalizeX(x)));
        const top = Math.min(96, Math.max(4, 100 - normalizeY(y)));
        return (
          <div
            key={`${row.date}-${index}`}
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E75A84] shadow-sm"
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        );
      })}
    </div>
  );
}

function TrendChart({ data, second, type, labelA, labelB }) {
  if (!data.length) return <p className="text-sm text-[#8E7F84]">No trend data yet.</p>;

  const hasSecond = Array.isArray(second) && second.length > 0;

  if (hasSecond) {
    if (type === "line") return <DualLineChart dataA={data} dataB={second} labelA={labelA} labelB={labelB} />;
    return <DualBarChart dataA={data} dataB={second} labelA={labelA} labelB={labelB} />;
  }

  if (type === "line") return <SingleLineChart data={data} label={labelA} />;
  return <SingleBarChart data={data} label={labelA} />;
}

function SingleLineChart({ data, label }) {
  const values = data.map((r) => Number(r.value)).filter((v) => Number.isFinite(v));
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = Math.max(max - min, 1);

  const toX = (idx, total) => (total === 1 ? 500 : 40 + (idx * 940) / (total - 1));
  const toY = (value) => 220 - ((value - min) / range) * 180;

  const points = data
    .map((row, idx) => {
      const value = Number(row.value);
      if (!Number.isFinite(value)) return null;
      return `${toX(idx, data.length)},${toY(value)}`;
    })
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-3">
      <div className="relative h-[300px] rounded-[24px] bg-white p-4">
        <svg viewBox="0 0 1000 260" className="h-full w-full">
          <line x1="40" y1="20" x2="40" y2="220" stroke="#E7DADF" strokeWidth="2" />
          <line x1="40" y1="220" x2="980" y2="220" stroke="#E7DADF" strokeWidth="2" />
          <polyline fill="none" stroke="#E75A84" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" points={points} />
          {data.map((row, idx) => {
            const value = Number(row.value);
            if (!Number.isFinite(value)) return null;
            return <circle key={`${row.date}-dot`} cx={toX(idx, data.length)} cy={toY(value)} r="5" fill="#E75A84" />;
          })}
        </svg>
      </div>
      <div className="flex justify-center text-xs text-[#8E7F84]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E75A84]" />
          {label}
        </span>
      </div>
    </div>
  );
}

function SingleBarChart({ data, label }) {
  const values = data.map((r) => Number(r.value)).filter((v) => Number.isFinite(v));
  const max = values.length ? Math.max(...values) : 1;
  const chartHeight = 220;

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        {data.map((row) => {
          const value = Number(row.value);
          if (!Number.isFinite(value)) return null;
          const height = Math.max((value / max) * chartHeight, 4);

          return (
            <div key={row.date} className="flex-1">
              <div className="mb-2 text-center text-[11px] text-[#8E7F84]">{row.label}</div>
              <div className="flex h-[240px] items-end rounded-[20px] bg-white p-2">
                <div
                  className="w-full rounded-t-[12px] bg-[#E75A84]"
                  style={{ height: `${height}px` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-center text-xs text-[#8E7F84]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E75A84]" />
          {label}
        </span>
      </div>
    </div>
  );
}

function DualLineChart({ dataA, dataB, labelA, labelB }) {
  const allValues = [...dataA, ...dataB].map((r) => Number(r.value)).filter((v) => Number.isFinite(v));
  const min = allValues.length ? Math.min(...allValues) : 0;
  const max = allValues.length ? Math.max(...allValues) : 1;
  const range = Math.max(max - min, 1);

  const toX = (idx, total) => (total === 1 ? 500 : 40 + (idx * 940) / (total - 1));
  const toY = (value) => 220 - ((value - min) / range) * 180;

  const pointsA = dataA
    .map((row, idx) => {
      const value = Number(row.value);
      if (!Number.isFinite(value)) return null;
      return `${toX(idx, dataA.length)},${toY(value)}`;
    })
    .filter(Boolean)
    .join(" ");

  const pointsB = dataB
    .map((row, idx) => {
      const value = Number(row.value);
      if (!Number.isFinite(value)) return null;
      return `${toX(idx, dataB.length)},${toY(value)}`;
    })
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-3">
      <div className="relative h-[300px] rounded-[24px] bg-white p-4">
        <svg viewBox="0 0 1000 260" className="h-full w-full">
          <line x1="40" y1="20" x2="40" y2="220" stroke="#73d642" strokeWidth="2" />
          <line x1="40" y1="220" x2="980" y2="220" stroke="#73d642" strokeWidth="2" />

          <polyline fill="none" stroke="#E75A84" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" points={pointsA} />
          <polyline fill="none" stroke="#73d642" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" points={pointsB} />

          {dataA.map((row, idx) => {
            const value = Number(row.value);
            if (!Number.isFinite(value)) return null;
            return <circle key={`${row.date}-a`} cx={toX(idx, dataA.length)} cy={toY(value)} r="5" fill="#E75A84" />;
          })}

          {dataB.map((row, idx) => {
            const value = Number(row.value);
            if (!Number.isFinite(value)) return null;
            return <circle key={`${row.date}-b`} cx={toX(idx, dataB.length)} cy={toY(value)} r="5" fill="#73d642" />;
          })}
        </svg>
      </div>
      <div className="flex items-center justify-center gap-4 text-xs text-[#8E7F84]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E75A84]" />
          {labelA}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#73d642]" />
          {labelB}
        </span>
      </div>
    </div>
  );
}

function DualBarChart({ dataA, dataB, labelA, labelB }) {
  const allValues = [...dataA, ...dataB].map((r) => Number(r.value)).filter((v) => Number.isFinite(v));
  const max = allValues.length ? Math.max(...allValues) : 1;
  const chartHeight = 220;

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-2">
        {dataA.map((row, idx) => {
          const a = Number(row.value);
          const b = Number(dataB[idx]?.value);
          const hA = Number.isFinite(a) ? Math.max((a / max) * chartHeight, 4) : 0;
          const hB = Number.isFinite(b) ? Math.max((b / max) * chartHeight, 4) : 0;

          return (
            <div key={row.date} className="flex-1">
              <div className="mb-2 text-center text-[11px] text-[#8E7F84]">{row.label}</div>
              <div className="flex h-[240px] items-end gap-1 rounded-[20px] bg-white p-2">
                <div className="w-1/2 rounded-t-[12px] bg-[#E75A84]" style={{ height: `${hA}px` }} />
                <div className="w-1/2 rounded-t-[12px] bg-[#73d642]" style={{ height: `${hB}px` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-4 text-xs text-[#8E7F84]">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E75A84]" />
          {labelA}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#73d642]" />
          {labelB}
        </span>
      </div>
    </div>
  );
}