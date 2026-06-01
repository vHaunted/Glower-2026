import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  TrendingUp,
  Activity,
  Moon,
  Cigarette,
  Coffee,
  Smile,
  CheckCircle2,
} from "lucide-react";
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

const METRICS = [
  { value: "moodRating", label: "Mood", icon: Smile },
  { value: "cigarettes", label: "Cigarettes", icon: Cigarette },
  { value: "coffee", label: "Coffee", icon: Coffee },
  { value: "sleepHours", label: "Sleep", icon: Moon },
  { value: "completions", label: "Habits done", icon: CheckCircle2 },
];

const CHART_TYPES = [
  { value: "line", label: "Line" },
  { value: "bar", label: "Bar" },
  { value: "scatter", label: "Scatter" },
];

function getMoodEmoji(value) {
  if (value === 1) return "😢";
  if (value === 2) return "😕";
  if (value === 3) return "😐";
  if (value === 4) return "🙂";
  if (value === 5) return "😄";
  return "—";
}

function InsightsPage() {
  const [userId] = useState("69fe3c04ddffea7eb8d1c693");
  const [selectedDate, setSelectedDate] = useState(formatLocalDateKey());
  const [startDate, setStartDate] = useState(shiftDateKey(formatLocalDateKey(), -14));
  const [endDate, setEndDate] = useState(formatLocalDateKey());
  const [dailyEntries, setDailyEntries] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [metricX, setMetricX] = useState("moodRating");
  const [metricY, setMetricY] = useState("cigarettes");
  const [chartType, setChartType] = useState("line");

  const selectedDateLabel = useMemo(() => {
    const d = parseDateKey(selectedDate);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [selectedDate]);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [entriesRes, completionsRes, habitsRes] = await Promise.all([
        fetch(`${API_BASE}/api/daily-entries/${userId}?from=${startDate}&to=${endDate}`),
        fetch(`${API_BASE}/api/habits/${userId}/completions`),
        fetch(`${API_BASE}/api/habits/${userId}`),
      ]);

      if (!entriesRes.ok) throw new Error("Failed to load daily entries");
      if (!completionsRes.ok) throw new Error("Failed to load completions");
      if (!habitsRes.ok) throw new Error("Failed to load habits");

      const entriesData = await entriesRes.json();
      const completionsData = await completionsRes.json();
      const habitsData = await habitsRes.json();

      setDailyEntries(entriesData);
      setCompletions(completionsData);
      setHabits(habitsData);
    } catch (e) {
      setError(e.message || "Failed to load insights");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId, startDate, endDate]);

  const entriesByDate = useMemo(() => {
    const map = new Map();
    dailyEntries.forEach((entry) => {
      map.set(formatLocalDateKey(new Date(entry.date)), entry);
    });
    return map;
  }, [dailyEntries]);

  const completionsByDate = useMemo(() => {
    const map = new Map();
    completions.forEach((item) => {
      const dateKey = formatLocalDateKey(new Date(item.date));
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey).push(item);
    });
    return map;
  }, [completions]);

  const dateSeries = useMemo(() => {
    const series = [];
    let cursor = startDate;
    while (cursor <= endDate) {
      const entry = entriesByDate.get(cursor) || {};
      const done = completionsByDate.get(cursor) || [];
      series.push({
        date: cursor,
        moodRating: entry.moodRating ?? null,
        cigarettes: entry.cigarettes ?? 0,
        coffee: entry.coffee ?? 0,
        sleepHours: entry.sleepHours ?? null,
        completions: done.length,
      });
      cursor = shiftDateKey(cursor, 1);
    }
    return series;
  }, [startDate, endDate, entriesByDate, completionsByDate]);

  const selectedRow = useMemo(() => {
    return dateSeries.find((row) => row.date === selectedDate) || dateSeries.at(-1) || null;
  }, [dateSeries, selectedDate]);

  const metrics = useMemo(() => {
    const moodVals = dateSeries.map((d) => d.moodRating).filter((v) => v !== null);
    const cigVals = dateSeries.map((d) => d.cigarettes);
    const coffeeVals = dateSeries.map((d) => d.coffee);
    const sleepVals = dateSeries.map((d) => d.sleepHours).filter((v) => v !== null);
    const compVals = dateSeries.map((d) => d.completions);

    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

    return {
      avgMood: avg(moodVals),
      totalCigarettes: cigVals.reduce((a, b) => a + b, 0),
      totalCoffee: coffeeVals.reduce((a, b) => a + b, 0),
      avgSleep: avg(sleepVals),
      totalHabitCompletions: compVals.reduce((a, b) => a + b, 0),
    };
  }, [dateSeries]);

  const chartData = useMemo(() => {
    return dateSeries.map((row) => ({
      date: row.date,
      x: row[metricX] ?? 0,
      y: row[metricY] ?? 0,
      mood: row.moodRating ?? null,
      cigarettes: row.cigarettes ?? 0,
      coffee: row.coffee ?? 0,
      sleepHours: row.sleepHours ?? 0,
      completions: row.completions ?? 0,
    }));
  }, [dateSeries, metricX, metricY]);

  const relationText = useMemo(() => {
    if (!chartData.length) return "No data yet.";
    const xVals = chartData.map((d) => d.x).filter((v) => typeof v === "number");
    const yVals = chartData.map((d) => d.y).filter((v) => typeof v === "number");
    const xAvg = xVals.length ? xVals.reduce((a, b) => a + b, 0) / xVals.length : 0;
    const yAvg = yVals.length ? yVals.reduce((a, b) => a + b, 0) / yVals.length : 0;
    return `Average ${metricX} is ${xAvg.toFixed(1)} and average ${metricY} is ${yAvg.toFixed(1)} in the selected range.`;
  }, [chartData, metricX, metricY]);

  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
                Cozy life insights
              </p>
              <h1 className="mt-1 text-3xl font-extrabold">Insights</h1>
              <p className="mt-2 text-sm text-[#8E7F84]">
                Visual trends between habits, mood, sleep and energy.
              </p>
            </div>

            <button
              onClick={() => setSelectedDate(formatLocalDateKey())}
              className="flex items-center gap-2 rounded-full bg-[#FAD2DA] px-4 py-3 text-sm font-semibold text-[#6A3C47]"
            >
              <CalendarDays size={16} />
              Today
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

        <main className="mt-5 space-y-5">
          {error ? (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
          ) : null}

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Avg mood" value={metrics.avgMood ? metrics.avgMood.toFixed(1) : "—"} icon={Smile} />
            <StatCard label="Cigarettes" value={metrics.totalCigarettes} icon={Cigarette} />
            <StatCard label="Coffee" value={metrics.totalCoffee} icon={Coffee} />
            <StatCard label="Avg sleep" value={metrics.avgSleep ? metrics.avgSleep.toFixed(1) : "—"} icon={Moon} />
            <StatCard label="Habits done" value={metrics.totalHabitCompletions} icon={Activity} />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold">Compare metrics</h2>
                  <p className="mt-1 text-sm text-[#8E7F84]">
                    Choose two values to explore their relationship.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-[#F9F7F7] p-1">
                  {CHART_TYPES.map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setChartType(item.value)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        chartType === item.value ? "bg-[#E75A84] text-white" : "text-[#6A3C47]"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <SelectBox label="X axis" value={metricX} onChange={setMetricX} />
                <SelectBox label="Y axis" value={metricY} onChange={setMetricY} />
              </div>

              <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#8E7F84]">Graph preview</p>
                  <p className="text-sm text-[#8E7F84]">{relationText}</p>
                </div>

                <div className="flex min-h-[280px] items-center justify-center rounded-[24px] border border-dashed border-[#E3D7DA] bg-white p-8">
                  <div className="w-full">
                    <SimpleChart data={chartData} xKey={metricX} yKey={metricY} type={chartType} />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                <h3 className="text-xl font-extrabold">Selected day</h3>
                {selectedRow ? (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                      <p className="text-sm text-[#8E7F84]">Mood</p>
                      <p className="mt-1 text-2xl font-extrabold">
                        {getMoodEmoji(selectedRow.moodRating)}{" "}
                        {selectedRow.moodRating ? `(${selectedRow.moodRating}/5)` : "—"}
                      </p>
                    </div>
                    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                      <p className="text-sm text-[#8E7F84]">Cigarettes</p>
                      <p className="mt-1 text-2xl font-extrabold">{selectedRow.cigarettes}</p>
                    </div>
                    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                      <p className="text-sm text-[#8E7F84]">Coffee</p>
                      <p className="mt-1 text-2xl font-extrabold">{selectedRow.coffee}</p>
                    </div>
                    <div className="rounded-[24px] bg-[#F9F7F7] p-4">
                      <p className="text-sm text-[#8E7F84]">Sleep</p>
                      <p className="mt-1 text-2xl font-extrabold">
                        {selectedRow.sleepHours ?? "—"} h
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[#8E7F84]">No data for this day.</p>
                )}
              </div>

              <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                <h3 className="text-xl font-extrabold">What it means</h3>
                <p className="mt-2 text-sm leading-6 text-[#8E7F84]">
                  This page helps you see patterns between your daily habits and how you feel.
                  You can keep it simple now and make it smarter later.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      <BottomNav active="insights" />
    </div>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-[28px] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#8E7F84]">{label}</p>
        <Icon size={18} className="text-[#C4838F]" />
      </div>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

function SelectBox({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-[#E7DADF] bg-white px-4 py-3 outline-none"
      >
        {METRICS.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function SimpleChart({ data, xKey, yKey, type }) {
  const rows = data.map((d) => ({
    label: d.date.slice(5),
    x: Number(d[xKey] ?? 0),
    y: Number(d[yKey] ?? 0),
  }));

  if (!rows.length) {
    return <p className="text-sm text-[#8E7F84]">No data yet for this period.</p>;
  }

  const maxY = Math.max(...rows.map((r) => r.y), 1);

  if (type === "scatter") {
    return (
      <div className="space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-12 text-xs text-[#8E7F84]">{row.label}</div>
            <div className="relative h-8 flex-1 rounded-full bg-[#F2E9EC]">
              <div
                className="absolute left-0 top-0 h-8 rounded-full bg-[#E75A84]"
                style={{ width: `${Math.min(100, (row.x / (maxY || 1)) * 100)}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 rounded-full bg-[#6A3C47] px-2 py-0.5 text-[10px] text-white"
                style={{ left: `${Math.min(90, (row.y / (maxY || 1)) * 100)}%` }}
              >
                {row.x}/{row.y}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2">
      {rows.map((row) => {
        const height = (row.y / maxY) * 220 || 6;
        const width = type === "bar" ? "100%" : "88%";
        return (
          <div key={row.label} className="flex-1">
            <div className="mb-2 text-center text-[11px] text-[#8E7F84]">{row.label}</div>
            <div className="flex h-[240px] items-end rounded-[20px] bg-[#F9F7F7] p-2">
              <div
                className="w-full rounded-[16px] bg-gradient-to-t from-[#E75A84] to-[#F3A0B4]"
                style={{ height: `${Math.max(height, 6)}px`, width }}
              />
            </div>
            <div className="mt-2 text-center text-xs font-semibold text-[#6A3C47]">{row.y}</div>
          </div>
        );
      })}
    </div>
  );
}

export default InsightsPage;