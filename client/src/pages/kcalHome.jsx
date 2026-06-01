import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Flame,
  Apple,
  Beef,
  Leaf,
  MoonStar,
  CalendarDays,
} from "lucide-react";
import FoodModal from "../components/FoodModal";
import DayDetailsModal from "../components/DayDetailsModal";
import BottomNav from "../components/BottomNav";

import Logo from "../components/Logo";

const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks"];

function KcalHome() {
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [isFoodOpen, setIsFoodOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState("Lunch");
  const [activeDay, setActiveDay] = useState(2);

  const addFood = (food) => {
    setSelectedFoods((prev) => [
      ...prev,
      {
        ...food,
        meal: food.meal || selectedMeal,
        id: crypto.randomUUID?.() || Date.now().toString(),
      },
    ]);
  };

  const totals = useMemo(() => {
    return selectedFoods.reduce(
      (acc, item) => {
        acc.calories += Number(item.calories || 0);
        acc.protein += Number(item.protein || 0);
        acc.carbs += Number(item.carbs || 0);
        acc.fat += Number(item.fat || 0);
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [selectedFoods]);

  const calorieGoal = 1800;
  const proteinGoal = 120;
  const carbsGoal = 180;
  const fatGoal = 60;

  const calorieProgress = Math.min((totals.calories / calorieGoal) * 100, 100);
  const proteinProgress = Math.min((totals.protein / proteinGoal) * 100, 100);
  const carbsProgress = Math.min((totals.carbs / carbsGoal) * 100, 100);
  const fatProgress = Math.min((totals.fat / fatGoal) * 100, 100);

  const remainingCalories = Math.max(calorieGoal - totals.calories, 0);

  const groupedMeals = MEALS.map((meal) => ({
    meal,
    foods: selectedFoods.filter((item) => item.meal === meal),
    total: selectedFoods
      .filter((item) => item.meal === meal)
      .reduce((sum, item) => sum + Number(item.calories || 0), 0),
  }));

  const dayCells = [
    { d: "12", label: "Mon" },
    { d: "13", label: "Tue" },
    { d: "14", label: "Wed", active: true },
    { d: "15", label: "Thu" },
    { d: "16", label: "Fri" },
  ];

  const openMealModal = (meal) => {
    setSelectedMeal(meal);
    setIsFoodOpen(true);
  };

  // CALENDAr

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

const [selectedDate, setSelectedDate] = useState(formatLocalDateKey());

const selectedDateLabel = useMemo(() => {
    const d = parseDateKey(selectedDate);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }, [selectedDate]);


  return (
    <div className="min-h-screen bg-[#F4F4F2] text-[#111111]">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Logo />
        </header>
        {/* <header className="mb-4 rounded-[28px] bg-white/70 px-4 py-4 shadow-[0_10px_30px_rgba(0,0,0,0.04)] backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <button className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAD2DA] text-[#8F5B67] transition hover:scale-105">
              <ChevronLeft size={22} />
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-extrabold sm:text-3xl">Today</h1>
            </div>

            <button className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAD2DA] text-[#8F5B67] transition hover:scale-105">
              <ChevronRight size={22} />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
            {dayCells.map((day, index) => (
              <button
                key={index}
                onClick={() => setActiveDay(index)}
                className={`flex min-w-[54px] flex-col items-center rounded-2xl px-3 py-2 transition ${
                  day.active || activeDay === index
                    ? "bg-[#FAD2DA] text-[#6A3C47] shadow-sm"
                    : "bg-[#F7F3F4] text-[#8E7F84] hover:bg-[#EFE7EA]"
                }`}
              >
                <span className="text-xs font-medium">{day.label}</span>
                <span className="text-sm font-bold">{day.d}</span>
              </button>
            ))}
          </div>
        </header> */}

        <div className="rounded-[32px] mb-4 bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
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
        

        <main className="grid flex-1 gap-4 lg:grid-cols-[1.3fr_0.9fr]">
          <section className="space-y-4">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#C4838F]">Summary</p>
                  <h2 className="mt-1 text-3xl font-extrabold">
                    {Math.round(totals.calories)}
                    <span className="ml-2 text-base font-medium text-[#8E7F84]">
                      kcal eaten
                    </span>
                  </h2>
                  <p className="mt-2 text-sm text-[#8E7F84]">
                    {Math.round(remainingCalories)} kcal remaining today
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F2] text-[#C4838F]">
                  <Flame size={28} />
                </div>
              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#E6EFDE]">
                <div
                  className="h-full rounded-full bg-[#E75A84] transition-all duration-500"
                  style={{ width: `${calorieProgress}%` }}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  ["Protein", totals.protein, proteinGoal, proteinProgress],
                  ["Carbs", totals.carbs, carbsGoal, carbsProgress],
                  ["Fat", totals.fat, fatGoal, fatProgress],
                ].map(([label, value, goal, progress]) => (
                  <div key={label} className="rounded-2xl bg-[#F9F7F7] p-3">
                    <div className="mb-2 flex items-center justify-between text-xs text-[#8E7F84]">
                      <span>{label}</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E6EFDE]">
                      <div
                        className="h-2 rounded-full bg-[#E75A84]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="mt-2 text-sm font-semibold">
                      {Math.round(value)}/{goal} g
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-extrabold">Meals</h3>
                <button
                  onClick={() => setIsDetailsOpen(true)}
                  className="text-sm font-semibold text-[#C4838F]"
                >
                  Details
                </button>
              </div>

              <div className="space-y-3">
                {groupedMeals.map(({ meal, foods, total }) => {
                  const Icon =
                    meal === "Breakfast"
                      ? Apple
                      : meal === "Lunch"
                      ? Beef
                      : meal === "Dinner"
                      ? MoonStar
                      : Leaf;

                  return (
                    <div
                      key={meal}
                      className="rounded-[24px] bg-[#F9F7F7] p-4 transition hover:bg-[#F7F0F2]"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FAD2DA] text-[#7A4954]">
                            <Icon size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold">{meal}</h4>
                            <p className="text-sm text-[#8E7F84]">
                              {foods.length} items
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-lg font-extrabold">
                            {Math.round(total)} kcal
                          </span>
                          <button
                            onClick={() => openMealModal(meal)}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#6A3C47] shadow-sm transition hover:scale-105"
                            aria-label={`Add food to ${meal}`}
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                      </div>

                      {foods.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-[#E3D7DA] px-4 py-3 text-sm text-[#A08C93]">
                          No foods added yet.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {foods.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between rounded-2xl bg-white px-4 py-3"
                            >
                              <div>
                                <p className="font-semibold">{item.name}</p>
                                <p className="text-sm text-[#8E7F84]">
                                  {Math.round(item.amount)} g
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-[#7A4954]">
                                  {Math.round(item.calories)} kcal
                                </p>
                                <p className="text-xs text-[#8E7F84]">
                                  P {Math.round(item.protein || 0)} / C{" "}
                                  {Math.round(item.carbs || 0)} / F{" "}
                                  {Math.round(item.fat || 0)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <h3 className="text-xl font-extrabold">Quick actions</h3>
              <p className="mt-1 text-sm text-[#8E7F84]">
                Add food or open your nutrition goals.
              </p>

              <button
                onClick={() => openMealModal("Lunch")}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#FAD2DA] px-5 py-4 font-bold text-[#6A3C47] transition hover:scale-[1.01]"
              >
                <Plus size={18} />
                Add food
              </button>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F9F7F7] p-4">
                  <p className="text-xs text-[#8E7F84]">Goal</p>
                  <p className="mt-1 text-2xl font-extrabold">{calorieGoal}</p>
                  <p className="text-sm text-[#C4838F]">kcal / day</p>
                </div>
                <div className="rounded-2xl bg-[#F9F7F7] p-4">
                  <p className="text-xs text-[#8E7F84]">Day balance</p>
                  <p className="mt-1 text-2xl font-extrabold">
                    {Math.round(remainingCalories)}
                  </p>
                  <p className="text-sm text-[#C4838F]">kcal left</p>
                </div>
              </div>
            </div>

            <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <h3 className="text-xl font-extrabold">Nutrition</h3>
              <div className="mt-4 space-y-4">
                {[
                  ["Calories", totals.calories, calorieGoal, "bg-[#E75A84]"],
                  ["Protein", totals.protein, proteinGoal, "bg-[#D58B9A]"],
                  ["Carbs", totals.carbs, carbsGoal, "bg-[#C4838F]"],
                  ["Fat", totals.fat, fatGoal, "bg-[#D7A8B6]"],
                ].map(([label, value, goal, color]) => {
                  const progress = Math.min((value / goal) * 100, 100);
                  return (
                    <div key={label}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium">{label}</span>
                        <span className="text-[#8E7F84]">
                          {Math.round(value)}/{goal}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E6EFDE]">
                        <div
                          className={`h-2 rounded-full ${color}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </main>
      </div>

      <FoodModal
        isOpen={isFoodOpen}
        defaultMeal={selectedMeal}
        onClose={() => setIsFoodOpen(false)}
        onAdd={addFood}
      />

      <DayDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        foods={selectedFoods}
        dayLabel="Today"
      />

      <BottomNav
        active="nutrition"
        onOpenAdd={() => openMealModal("Lunch")}
      />
    </div>
  );
}

export default KcalHome;