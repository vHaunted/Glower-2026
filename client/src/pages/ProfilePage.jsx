import { useEffect, useMemo, useState } from "react";

import { useAuth } from "../context/AuthContext";
import BottomNav from "../components/BottomNav";

const API_BASE = "http://localhost:5000";

import Logo from "../components/Logo";

const METRICS = [
  { value: "weight", label: "Weight" },
  { value: "waist", label: "Waist" },
  { value: "chest", label: "Chest" },
  { value: "hips", label: "Hips" },
  { value: "arms", label: "Arms" },
  { value: "thigh", label: "Thigh" },
  { value: "calf", label: "Calf" },
];

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export default function ProfilePage() {
  const { user, token, logout } = useAuth();

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [measurements, setMeasurements] = useState([]);
  const [metric, setMetric] = useState("weight");
  const [measureForm, setMeasureForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    weight: "",
    waist: "",
    chest: "",
    hips: "",
    arms: "",
    thigh: "",
    calf: "",
    notes: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingMeasurement, setSavingMeasurement] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [measurementError, setMeasurementError] = useState("");

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setAvatar(user.avatar || "");
    setTargetWeight(user.targetWeight ?? "");
  }, [user]);

  useEffect(() => {
    if (!token) return;

    const fetchMeasurements = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/measurements`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load measurements");
        setMeasurements(data);
      } catch (error) {
        setMeasurementError(error.message || "Failed to load measurements");
      }
    };

    fetchMeasurements();
  }, [token]);

  const series = useMemo(() => {
    return measurements
      .map((m) => ({
        ...m,
        value: m[metric],
      }))
      .filter((m) => typeof m.value === "number")
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [measurements, metric]);

  const stats = useMemo(() => {
    const latest = measurements.at(-1) || null;
    const first = measurements[0] || null;
    const latestWeight = latest?.weight ?? null;
    const firstWeight = first?.weight ?? null;
    const diff = latestWeight != null && firstWeight != null ? latestWeight - firstWeight : null;

    return {
      latest,
      first,
      latestWeight,
      firstWeight,
      diff,
    };
  }, [measurements]);

  const progress = useMemo(() => {
    const start = stats.firstWeight;
    const current = stats.latestWeight;
    const target = targetWeight !== "" ? Number(targetWeight) : user?.targetWeight;

    if (start == null || current == null || target == null || Number.isNaN(target)) return null;

    const total = Math.abs(start - target);
    const done = Math.abs(start - current);
    const percent = total === 0 ? 100 : clamp((done / total) * 100, 0, 100);
    const lost = start - current;

    return { start, current, target, percent, lost };
  }, [stats.firstWeight, stats.latestWeight, targetWeight, user?.targetWeight]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError("");

    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          avatar,
          targetWeight: targetWeight === "" ? null : Number(targetWeight),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");

      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.reload();
    } catch (error) {
      setProfileError(error.message || "Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const saveMeasurement = async (e) => {
    e.preventDefault();
    setSavingMeasurement(true);
    setMeasurementError("");

    try {
      const payload = {
        ...measureForm,
        weight: measureForm.weight === "" ? null : Number(measureForm.weight),
        waist: measureForm.waist === "" ? null : Number(measureForm.waist),
        chest: measureForm.chest === "" ? null : Number(measureForm.chest),
        hips: measureForm.hips === "" ? null : Number(measureForm.hips),
        arms: measureForm.arms === "" ? null : Number(measureForm.arms),
        thigh: measureForm.thigh === "" ? null : Number(measureForm.thigh),
        calf: measureForm.calf === "" ? null : Number(measureForm.calf),
      };

      const res = await fetch(`${API_BASE}/api/measurements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save measurement");

      setMeasurements((prev) => [...prev, data]);
      setMeasureForm({
        date: new Date().toISOString().slice(0, 10),
        weight: "",
        waist: "",
        chest: "",
        hips: "",
        arms: "",
        thigh: "",
        calf: "",
        notes: "",
      });
    } catch (error) {
      setMeasurementError(error.message || "Failed to save measurement");
    } finally {
      setSavingMeasurement(false);
    }
  };

  if (!user) return null;

  const values = series.map((s) => s.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = Math.max(maxValue - minValue, 1);
  const formatDateShort = (date) =>
    new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  
  const linePoints = series.map((row, idx) => {
    const values = series.map((s) => s.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = Math.max(max - min, 1);

    const x = series.length === 1 ? 415 : 60 + (idx / (series.length - 1)) * 710;
    const y = 255 - ((row.value - minValue) / valueRange) * 225;
    return `${x},${y}`;
  }).join(" ");

  const metricLabel = METRICS.find((m) => m.value === metric)?.label || metric;


  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Logo />
        </header>
        <section className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[28px] bg-[#F9F7F7]"
                style={{ backgroundImage: avatar ? `url(${avatar})` : "none", backgroundSize: "cover", backgroundPosition: "center" }}
              >
                {!avatar ? <span className="text-2xl font-extrabold text-[#C4838F]">{user.name?.[0] || "U"}</span> : null}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">My account</p>
                <h1 className="text-3xl font-extrabold">{user.name}</h1>
                <p className="text-sm text-[#8E7F84]">{user.email}</p>
              </div>
            </div>

            <button
              onClick={logout}
              className="rounded-full bg-[#FAD2DA] px-4 py-3 text-sm font-semibold text-[#6A3C47]"
            >
              Logout
            </button>
          </div>
        </section>

        <main className="mt-5 space-y-5">
          <section className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h2 className="text-xl font-extrabold">Change name</h2>

              <form onSubmit={saveProfile} className="mt-4 space-y-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
                  placeholder="Your name"
                />
                
                <button
                  disabled={savingProfile}
                  className="rounded-2xl bg-[#E75A84] px-4 py-3 font-semibold text-white disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save"}
                </button>
              </form>

              {profileError ? <p className="mt-3 text-sm text-red-600">{profileError}</p> : null}
            </div>

            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h2 className="text-xl font-extrabold">Weight goal</h2>
              <p className="mt-1 text-sm text-[#8E7F84]">Optional! Set it only if you want a target</p>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">Desired weight</label>
                <input
                  type="number"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="w-full rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
                  placeholder="Optional"
                />
              </div>

              {progress ? (
                <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-4">
                  <div className="mb-3 flex items-center justify-between text-sm text-[#8E7F84]">
                    <span>{progress.start} kg</span>
                    <span>{progress.target} kg</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[#E7DADF]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F3A0B4] to-[#E75A84]"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#6A3C47]">
                    You've lost {Math.max(progress.lost, 0).toFixed(1)} kg!
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#8E7F84]">
                  Add your target weight and once you log measurements, progress will appear here
                </p>
              )}
            </div>
          </section>

        {/* GRAPH */}
          <section className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">Body trend</h2>
                <p className="mt-1 text-sm text-[#8E7F84]">Track weight and body measurements over time.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {METRICS.map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setMetric(item.value)}
                    className="rounded-full px-4 py-2 text-sm font-semibold"
                    style={{
                      backgroundColor: metric === item.value ? "#E75A84" : "#F9F7F7",
                      color: metric === item.value ? "white" : "#6A3C47",
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>


            <div className="mt-5 rounded-[28px] bg-[#F9F7F7] p-4">
              {series.length ? (
                <div className="rounded-[24px] bg-white p-4">
                  <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-[20px]">
                    <svg
                      viewBox="0 0 800 300"
                      className="block h-[300px] w-full"
                      preserveAspectRatio="none"
                    >
                      <rect x="0" y="0" width="800" height="300" fill="white" />

                      {Array.from({ length: 5 }).map((_, i) => {
                        const y = 30 + i * 45;
                        return (
                          <g key={i}>
                            <line x1="60" y1={y} x2="770" y2={y} stroke="#F1E4E8" strokeWidth="1" />
                            <text
                              x="50"
                              y={y + 4}
                              textAnchor="end"
                              fontSize="11"
                              fill="#8E7F84"
                            >
                              {Math.round(maxValue - (i * (maxValue - minValue)) / 4)}
                            </text>
                          </g>
                        );
                      })}

                      <line x1="60" y1="30" x2="60" y2="255" stroke="#E7DADF" strokeWidth="1.5" />
                      <line x1="60" y1="255" x2="770" y2="255" stroke="#E7DADF" strokeWidth="1.5" />

                      <polyline
                        fill="none"
                        stroke="#E75A84"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={linePoints}
                      />

                      {series.map((row, idx) => {
                        const x = series.length === 1 ? 415 : 60 + (idx / (series.length - 1)) * 710;
                        const y = 255 - ((row.value - minValue) / valueRange) * 225;

                        return (
                          <g key={row._id || idx}>
                            <circle cx={x} cy={y} r="4" fill="#E75A84" />
                            <text
                              x={x}
                              y={278}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#8E7F84"
                            >
                              {formatDateShort(row.date)}
                            </text>
                          </g>
                        );
                      })}

                      <text x="415" y="295" textAnchor="middle" fontSize="12" fill="#6A3C47" fontWeight="600">
                        Dates
                      </text>

                      <text
                        x="16"
                        y="145"
                        textAnchor="middle"
                        fontSize="12"
                        fill="#6A3C47"
                        fontWeight="600"
                        transform="rotate(-90 16 145)"
                      >
                        Value
                      </text>
                    </svg>
                  </div>

                  <div className="mt-3 text-center text-sm font-semibold text-[#6A3C47]">
                    {metricLabel} trend
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#8E7F84]">No measurements yet.</p>
              )}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h2 className="text-xl font-extrabold">Add measurement</h2>
              <p className="mt-1 text-sm text-[#8E7F84]">Log as much or as little as you want.</p>

              <form onSubmit={saveMeasurement} className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  type="date"
                  value={measureForm.date}
                  onChange={(e) => setMeasureForm((p) => ({ ...p, date: e.target.value }))}
                  className="rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none sm:col-span-2"
                />
                {["weight", "waist", "chest", "hips", "arms", "thigh", "calf"].map((key) => (
                  <input
                    key={key}
                    type="number"
                    value={measureForm[key]}
                    onChange={(e) => setMeasureForm((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder={key}
                    className="rounded-2xl border border-[#E7DADF] bg-[#F9F7F7] px-4 py-3 outline-none"
                  />
                ))}
                <button
                  disabled={savingMeasurement}
                  className="rounded-2xl bg-[#E75A84] px-4 py-3 font-semibold text-white disabled:opacity-60 sm:col-span-2"
                >
                  {savingMeasurement ? "Saving..." : "Save measurement"}
                </button>
              </form>

              {measurementError ? <p className="mt-3 text-sm text-red-600">{measurementError}</p> : null}
            </div>

            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <h2 className="text-xl font-extrabold">History</h2>
              <div className="mt-4 space-y-3">
                {[...measurements].slice().reverse().map((m) => (
                  <div key={m._id} className="rounded-[24px] bg-[#F9F7F7] p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-[#6A3C47]">{formatDate(m.date)}</p>
                      <p className="text-sm text-[#8E7F84]">
                        {m.weight != null ? `${m.weight} kg` : "No weight"}
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-[#8E7F84]">
                      Waist: {m.waist ?? "—"} • Chest: {m.chest ?? "—"} • Hips: {m.hips ?? "—"}
                    </p>
                  </div>
                ))}
                {!measurements.length ? <p className="text-sm text-[#8E7F84]">No measurements yet.</p> : null}
              </div>
            </div>
          </section>
        </main>
      </div>

      <BottomNav active="profile" />
    </div>
  );
}