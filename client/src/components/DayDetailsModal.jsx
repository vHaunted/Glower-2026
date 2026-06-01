import { useMemo, useState } from "react";
import { X, CalendarDays, Flame, Droplets, CheckCircle2 } from "lucide-react";

const NUTRIENTS = [
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "protein", label: "Protein", unit: "g" },
  { key: "carbs", label: "Carbs", unit: "g" },
  { key: "fat", label: "Fat", unit: "g" },
  { key: "fiber", label: "Fiber", unit: "g" },
  { key: "sugar", label: "Sugar", unit: "g" },
  { key: "sodium", label: "Sodium", unit: "mg" },
  { key: "calcium", label: "Calcium", unit: "mg" },
  { key: "iron", label: "Iron", unit: "mg" },
  { key: "potassium", label: "Potassium", unit: "mg" },
  { key: "vitaminC", label: "Vitamin C", unit: "mg" },
];

const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];

function StatCard({ label, value, unit }) {
  return (
    <div className="rounded-2xl bg-[#F9F7F7] p-4">
      <p className="text-[11px] uppercase tracking-wide text-[#8E7F84]">{label}</p>
      <p className="mt-1 text-lg font-extrabold text-[#6A3C47]">
        {Number(value || 0).toFixed(unit === "g" ? 1 : 0)} {unit}
      </p>
    </div>
  );
}

function MealBlock({ meal, foods }) {
  const total = foods.reduce(
    (acc, item) => {
      acc.calories += Number(item.calories || 0);
      acc.protein += Number(item.protein || 0);
      acc.carbs += Number(item.carbs || 0);
      acc.fat += Number(item.fat || 0);
      acc.fiber += Number(item.fiber || 0);
      acc.sugar += Number(item.sugar || 0);
      acc.sodium += Number(item.sodium || 0);
      acc.calcium += Number(item.calcium || 0);
      acc.iron += Number(item.iron || 0);
      acc.potassium += Number(item.potassium || 0);
      acc.vitaminC += Number(item.vitaminC || 0);
      return acc;
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0,
      calcium: 0,
      iron: 0,
      potassium: 0,
      vitaminC: 0,
    }
  );

  return (
    
    // MEALS OVERVIEW
    <div className="rounded-[28px] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold">{meal}</h3>
          <p className="mt-1 text-sm text-[#8E7F84]">{foods.length} items</p>
        </div>
        <div className="rounded-2xl bg-[#F4F4F2] px-3 py-2 text-right">
          <p className="text-sm font-bold text-[#6A3C47]">
            {Math.round(total.calories)} kcal
          </p>
        </div>
      </div>

        {/* SUMMARY */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Protein" value={total.protein} unit="g" />
        <StatCard label="Carbs" value={total.carbs} unit="g" />
        <StatCard label="Fat" value={total.fat} unit="g" />
        <StatCard label="Fiber" value={total.fiber} unit="g" />
        <StatCard label="Sugar" value={total.sugar} unit="g" />
        <StatCard label="Sodium" value={total.sodium} unit="mg" />
        <StatCard label="Calcium" value={total.calcium} unit="mg" />
        <StatCard label="Vitamin C" value={total.vitaminC} unit="mg" />
      </div>

      <div className="mt-4 space-y-2">
        {foods.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#E3D7DA] px-4 py-3 text-sm text-[#A08C93]">
            No foods added yet.
          </p>
        ) : (
          foods.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl bg-[#FAFAF9] px-4 py-3"
            >
              <div>
                <p className="font-semibold text-[#111111]">{item.name}</p>
                <p className="text-sm text-[#8E7F84]">
                  {Math.round(item.amount || 0)} g
                </p>
              </div>
              <p className="font-bold text-[#7A4954]">
                {Math.round(item.calories || 0)} kcal
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// MODAL INFO
function DayDetailsModal({ isOpen, onClose, foods = [], dayLabel = "Today" }) {
  const [tab, setTab] = useState("summary");

  const totals = useMemo(() => {
    return foods.reduce(
      (acc, item) => {
        acc.calories += Number(item.calories || 0);
        acc.protein += Number(item.protein || 0);
        acc.carbs += Number(item.carbs || 0);
        acc.fat += Number(item.fat || 0);
        acc.fiber += Number(item.fiber || 0);
        acc.sugar += Number(item.sugar || 0);
        acc.sodium += Number(item.sodium || 0);
        acc.calcium += Number(item.calcium || 0);
        acc.iron += Number(item.iron || 0);
        acc.potassium += Number(item.potassium || 0);
        acc.vitaminC += Number(item.vitaminC || 0);
        return acc;
      },
      {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
        calcium: 0,
        iron: 0,
        potassium: 0,
        vitaminC: 0,
      }
    );
  }, [foods]);

  const mealsGrouped = MEALS.map((meal) => ({
    meal,
    foods: foods.filter((item) => item.meal === meal),
  }));

  const mealTotals = mealsGrouped.map((group) => ({
    ...group,
    totalCalories: group.foods.reduce((sum, item) => sum + Number(item.calories || 0), 0),
  }));

  const mealsWithFood = mealsGrouped.filter((g) => g.foods.length > 0).length;
  const totalFoods = foods.length;
  const avgCaloriesPerItem = totalFoods ? totals.calories / totalFoods : 0;

  const closeOnBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center"
      onClick={closeOnBackdrop}
    >
      <div className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-[28px] bg-[#F4F4F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E9E1E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C4838F]">
              Details
            </p>
            <h2 className="text-xl font-extrabold">{dayLabel}</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD2DA] text-[#6A3C47]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[calc(90vh-72px)] overflow-y-auto">
            {/* UPPER INFO */}
            <div className="space-y-5 p-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <p className="text-sm text-[#8E7F84]">Total calories</p>
                {/* total kcal */}
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-3xl font-extrabold text-[#111111]">
                    {Math.round(totals.calories)}
                    </span>
                    <Flame className="text-[#E75A84]" />
                </div>
                </div>
                {/* foods added */}
                {/* change to smth else */}
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <p className="text-sm text-[#8E7F84]">Foods added</p>
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-3xl font-extrabold text-[#111111]">
                    {totalFoods}
                    </span>
                    <CheckCircle2 className="text-[#C4838F]" />
                </div>
                </div>
                {/* meals with food */}
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <p className="text-sm text-[#8E7F84]">Meals with food</p>
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-3xl font-extrabold text-[#111111]">
                    {mealsWithFood}
                    </span>
                    <CalendarDays className="text-[#C4838F]" />
                </div>
                </div>
                {/* avg kcal */}
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                <p className="text-sm text-[#8E7F84]">Avg per item</p>
                <div className="mt-2 flex items-center justify-between">
                    <span className="text-3xl font-extrabold text-[#111111]">
                    {Math.round(avgCaloriesPerItem)}
                    </span>
                    <Droplets className="text-[#C4838F]" />
                </div>
                </div>
            </div>

            {/* BUTTONS */}
            <div className="rounded-[28px] bg-white p-4 shadow-sm">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-2">
                <button
                    onClick={() => setTab("macros")}
                    className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    tab === "macros"
                        ? "bg-[#FAD2DA] text-[#6A3C47]"
                        : "bg-[#F9F7F7] text-[#8E7F84]"
                    }`}
                >
                    Macros
                </button>
                <button
                    onClick={() => setTab("meals")}
                    className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    tab === "meals"
                        ? "bg-[#FAD2DA] text-[#6A3C47]"
                        : "bg-[#F9F7F7] text-[#8E7F84]"
                    }`}
                >
                    Meals
                </button>
                </div>
            </div>

            {/* MACROS WINDOW */}
            {tab === "macros" && (
                <div className="grid gap-4 xl:grid-cols-2">
                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                    <h3 className="text-lg font-extrabold">Macro totals</h3>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {NUTRIENTS.map((n) => (
                        <StatCard
                        key={n.key}
                        label={n.label}
                        value={totals[n.key]}
                        unit={n.unit}
                        />
                    ))}
                    </div>
                </div>

                <div className="rounded-[28px] bg-white p-5 shadow-sm">
                    <h3 className="text-lg font-extrabold">Per meal macros</h3>
                    <div className="mt-4 space-y-3">
                    {MEALS.map((meal) => {
                        const mealFoods = foods.filter((item) => item.meal === meal);
                        const mealCalories = mealFoods.reduce((sum, item) => sum + Number(item.calories || 0), 0);
                        const mealProtein = mealFoods.reduce((sum, item) => sum + Number(item.protein || 0), 0);
                        const mealCarbs = mealFoods.reduce((sum, item) => sum + Number(item.carbs || 0), 0);
                        const mealFat = mealFoods.reduce((sum, item) => sum + Number(item.fat || 0), 0);

                        return (
                        <div key={meal} className="rounded-2xl bg-[#F9F7F7] p-4">
                            <div className="flex items-center justify-between">
                            <h4 className="font-bold">{meal}</h4>
                            <span className="font-bold text-[#6A3C47]">
                                {Math.round(mealCalories)} kcal
                            </span>
                            </div>
                            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                            <div className="rounded-xl bg-white px-3 py-2">
                                P {mealProtein.toFixed(1)} g
                            </div>
                            <div className="rounded-xl bg-white px-3 py-2">
                                C {mealCarbs.toFixed(1)} g
                            </div>
                            <div className="rounded-xl bg-white px-3 py-2">
                                F {mealFat.toFixed(1)} g
                            </div>
                            </div>
                        </div>
                        );
                    })}
                    </div>
                </div>
                </div>
            )}

            {/* MEALS WINDOW */}
            {tab === "meals" && (
                <div className="space-y-4">
                {MEALS.map((meal) => (
                    <MealBlock
                    key={meal}
                    meal={meal}
                    foods={foods.filter((item) => item.meal === meal)}
                    />
                ))}
                </div>
            )}
            </div>   
        </div>
        

      </div>
    </div>
  );
}

export default DayDetailsModal;