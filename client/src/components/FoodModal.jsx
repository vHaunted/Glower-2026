import { useEffect, useMemo, useState } from "react";
import { X, Search, Check, Loader2, ChevronRight } from "lucide-react";

const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];
const USDA_API_KEY = import.meta.env.VITE_USDA_API_KEY;
const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";

async function usdaSearchFoods(query) {
  const params = new URLSearchParams({
    api_key: USDA_API_KEY,
    query,
    pageSize: "8",
  });

  const res = await fetch(`${USDA_BASE}/foods/search?${params.toString()}`);
  if (!res.ok) {
    throw new Error("Search failed");
  }

  const data = await res.json();
  return data.foods || [];
}

async function usdaGetFood(fdcId) {
  const params = new URLSearchParams({
    api_key: USDA_API_KEY,
    format: "full",
  });

  const res = await fetch(`${USDA_BASE}/food/${fdcId}?${params.toString()}`);
  if (!res.ok) {
    throw new Error("Lookup failed");
  }

  return await res.json();
}

export function useUSDAFoodSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async (query) => {
    const term = query.trim();
    if (!term) return;

    setLoading(true);
    setError("");

    try {
      const foods = await usdaSearchFoods(term);
      setResults(foods);
    } catch (e) {
      setError(e.message || "Search error");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    results,
    loading,
    error,
    search,
    getFood: usdaGetFood,
  };
}

function pickNutrient(food, names) {
  const nutrients = food?.foodNutrients || [];

  for (const name of names) {
    const hit = nutrients.find((n) =>
      String(n?.nutrient?.name || n?.nutrientName || "")
        .toLowerCase()
        .includes(name)
    );
    if (hit) return Number(hit.amount ?? hit.value ?? 0);
  }

  return 0;
}

function normalizeFood(food) {
  const portions = food?.foodPortions || [];
  const firstPortion = portions[0];

  const gramsPerUnit = Number(firstPortion?.gramWeight || 100) || 100;

  return {
    fdcId: food.fdcId,
    name: food.description,
    gramsPerUnit,
    calories: pickNutrient(food, ["energy"]),
    protein: pickNutrient(food, ["protein"]),
    carbs: pickNutrient(food, ["carbohydrate"]),
    fat: pickNutrient(food, ["total lipid"]),
    fiber: pickNutrient(food, ["fiber"]),
    sugar: pickNutrient(food, ["sugars"]),
    sodium: pickNutrient(food, ["sodium"]),
    calcium: pickNutrient(food, ["calcium"]),
    iron: pickNutrient(food, ["iron"]),
    potassium: pickNutrient(food, ["potassium"]),
    vitaminC: pickNutrient(food, ["vitamin c"]),
  };
}

function StatCard({ label, value, sublabel }) {
  return (
    <div className="rounded-2xl bg-[#F9F7F7] p-3">
      <p className="text-[11px] uppercase tracking-wide text-[#8E7F84]">
        {label}
      </p>
      <p className="mt-1 text-base font-extrabold text-[#6A3C47]">{value}</p>
      {sublabel ? (
        <p className="mt-1 text-xs text-[#A08C93]">{sublabel}</p>
      ) : null}
    </div>
  );
}

function FoodModal({ isOpen, onClose, onAdd }) {
  const [meal, setMeal] = useState("Lunch");
  const [foodName, setFoodName] = useState("");
  const [amount, setAmount] = useState(1);
  const [selectedFood, setSelectedFood] = useState(null);
  const [searchingFood, setSearchingFood] = useState(false);

  const { results, loading, error, search, getFood } = useUSDAFoodSearch();

  useEffect(() => {
    if (!isOpen) {
      setMeal("Lunch");
      setFoodName("");
      setAmount(1);
      setSelectedFood(null);
      setSearchingFood(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const grams = Number(amount || 0) * Number(selectedFood?.gramsPerUnit || 0);
  const factor = grams / 100;

  const totals = useMemo(() => {
    if (!selectedFood) return null;

    return {
      calories: (selectedFood.calories || 0) * factor,
      protein: (selectedFood.protein || 0) * factor,
      carbs: (selectedFood.carbs || 0) * factor,
      fat: (selectedFood.fat || 0) * factor,
      fiber: (selectedFood.fiber || 0) * factor,
      sugar: (selectedFood.sugar || 0) * factor,
      sodium: (selectedFood.sodium || 0) * factor,
      calcium: (selectedFood.calcium || 0) * factor,
      iron: (selectedFood.iron || 0) * factor,
      potassium: (selectedFood.potassium || 0) * factor,
      vitaminC: (selectedFood.vitaminC || 0) * factor,
    };
  }, [selectedFood, factor]);

  const handleSearch = async () => {
    setSelectedFood(null);
    await search(foodName);
  };

  const selectFood = async (item) => {
    setSearchingFood(true);
    try {
      const fullFood = await getFood(item.fdcId);
      setSelectedFood(normalizeFood(fullFood));
    } finally {
      setSearchingFood(false);
    }
  };

  const handleAdd = () => {
    if (!selectedFood || !totals) return;

    onAdd({
      name: selectedFood.name,
      meal,
      amount: grams,
      calories: totals.calories,
      protein: totals.protein,
      carbs: totals.carbs,
      fat: totals.fat,
      fiber: totals.fiber,
      sugar: totals.sugar,
      sodium: totals.sodium,
      calcium: totals.calcium,
      iron: totals.iron,
      potassium: totals.potassium,
      vitaminC: totals.vitaminC,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-[#F4F4F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
              Add food
            </p>
            <h2 className="text-xl font-extrabold">Search USDA database</h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47] transition hover:scale-105"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
              Search food
            </label>

            <div className="flex gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#E7DADF] bg-[#FAFAF9] px-4">
                <Search size={18} className="text-[#C4838F]" />
                <input
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  placeholder="Apple, banana, rice, yogurt..."
                  className="w-full bg-transparent py-3 outline-none"
                />
              </div>

              <button
                onClick={handleSearch}
                disabled={loading || !foodName.trim()}
                className="rounded-2xl bg-[#FAD2DA] px-4 py-3 font-semibold text-[#6A3C47] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : "Find"}
              </button>
            </div>

            {error ? <p className="mt-2 text-sm text-red-500">{error}</p> : null}
          </div>

          {results.length > 0 && !selectedFood ? (
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <p className="mb-3 text-sm font-semibold text-[#6A3C47]">
                Results
              </p>

              <div className="max-h-64 space-y-2 overflow-auto pr-1">
                {results.map((item) => (
                  <button
                    key={item.fdcId}
                    onClick={() => selectFood(item)}
                    className="flex w-full items-center justify-between rounded-2xl bg-[#F9F7F7] px-4 py-3 text-left transition hover:bg-[#F7F0F2]"
                  >
                    <div className="pr-3">
                      <p className="font-semibold text-[#111111]">
                        {item.description}
                      </p>
                      <p className="mt-1 text-xs text-[#8E7F84]">
                        {item.dataType || "USDA food"}
                      </p>
                    </div>

                    <ChevronRight size={18} className="shrink-0 text-[#C4838F]" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {searchingFood ? (
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <p className="text-sm text-[#8E7F84]">Loading food details...</p>
            </div>
          ) : null}

          {selectedFood && totals ? (
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold">
                    {selectedFood.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#8E7F84]">
                    USDA-based nutrition for the selected amount
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F4F4F2] px-3 py-2 text-right">
                  <p className="text-sm font-semibold text-[#C4838F]">
                    {Math.round(grams)} g
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Calories" value={Math.round(totals.calories)} />
                <StatCard label="Protein" value={`${totals.protein.toFixed(1)} g`} />
                <StatCard label="Carbs" value={`${totals.carbs.toFixed(1)} g`} />
                <StatCard label="Fat" value={`${totals.fat.toFixed(1)} g`} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Fiber" value={`${totals.fiber.toFixed(1)} g`} />
                <StatCard label="Sugar" value={`${totals.sugar.toFixed(1)} g`} />
                <StatCard label="Sodium" value={`${totals.sodium.toFixed(0)} mg`} />
                <StatCard label="Vit C" value={`${totals.vitaminC.toFixed(1)} mg`} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Calcium" value={`${totals.calcium.toFixed(0)} mg`} />
                <StatCard label="Iron" value={`${totals.iron.toFixed(1)} mg`} />
                <StatCard label="Potassium" value={`${totals.potassium.toFixed(0)} mg`} />
                <StatCard label="1 serving" value={`${selectedFood.gramsPerUnit} g`} />
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                Meal
              </label>

              <select
                value={meal}
                onChange={(e) => setMeal(e.target.value)}
                className="w-full rounded-2xl border border-[#E7DADF] bg-[#FAFAF9] px-4 py-3 outline-none"
              >
                {MEALS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-3xl bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-[#6A3C47]">
                Amount
              </label>

              <div className="flex items-center gap-2 rounded-2xl border border-[#E7DADF] bg-[#FAFAF9] px-4">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-transparent py-3 outline-none"
                  placeholder="3"
                />
                <span className="text-sm text-[#8E7F84]">servings / pieces</span>
              </div>

              <p className="mt-2 text-xs text-[#A08C93]">
                1 serving equals {selectedFood?.gramsPerUnit || 100} g
              </p>
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={!selectedFood}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E75A84] px-5 py-4 font-bold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check size={18} />
            Add to diary
          </button>
        </div>
      </div>
    </div>
  );
}

export default FoodModal;