export default function CaloriesSummary({ goal, consumed }) {
  const remaining = goal - consumed;
  const progress = (consumed / goal) * 100;

  return (
    <div className="p-4 bg-white rounded-2xl shadow">
      <div className="text-center text-lg font-semibold">
        {consumed} / {goal} kcal
      </div>

      <div className="h-3 bg-gray-200 rounded-full mt-3 overflow-hidden">
        <div
          className="h-full bg-black"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="text-center mt-2 text-sm text-gray-500">
        Remaining: {remaining} kcal
      </div>
    </div>
  );
}