import { useState } from "react";

function FoodCard({ food, onAdd }) {
  const [amount, setAmount] = useState(100); // default 100g

  const handleAdd = () => {
    const ratio = amount / 100;

    onAdd({
      ...food,
      amount,
      calories: food.calories * ratio,
      protein: food.protein * ratio,
      fat: food.fat * ratio,
      carbs: food.carbs * ratio,
    });
  };

  return (
    <div className="border rounded-xl p-4 shadow-sm bg-white">
      <h3 className="font-semibold">{food.name}</h3>

      <div className="text-sm text-gray-500">
        {food.calories} kcal / 100g
      </div>

      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
        className="border mt-2 p-1 w-20 rounded"
      />

      <button
        onClick={handleAdd}
        className="block mt-2 bg-pink-300 px-3 py-1 rounded"
      >
        Add
      </button>
    </div>
  );
}

export default FoodCard;