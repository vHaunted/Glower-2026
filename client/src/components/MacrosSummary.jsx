function Bar({ label, value, goal }) {
  const percent = (value / goal) * 100;

  return (
    <div className="mb-2">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span>{value}g</span>
      </div>

      <div className="h-2 bg-gray-200 rounded">
        <div
          className="h-full bg-black rounded"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function MacrosSummary({ protein, fat, carbs }) {
  return (
    <div className="p-4 bg-white rounded-2xl shadow mt-3">
      <Bar label="Protein" value={protein.value} goal={protein.goal} />
      <Bar label="Fat" value={fat.value} goal={fat.goal} />
      <Bar label="Carbs" value={carbs.value} goal={carbs.goal} />
    </div>
  );
}