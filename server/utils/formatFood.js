export function formatFoodData(food) {
  const nutrients = food.foodNutrients || [];

  const getNutrient = (name) => {
    const nutrient = nutrients.find((n) => {
      const nName = String(
        n?.nutrient?.name || n?.nutrientName || ""
      ).toLowerCase();
      return nName.includes(name.toLowerCase());
    });

    return Number(nutrient?.amount ?? nutrient?.value ?? 0);
  };

  return {
    id: food.fdcId,
    name: food.description,
    calories: getNutrient("energy"),
    protein: getNutrient("protein"),
    fat: getNutrient("total lipid"),
    carbs: getNutrient("carbohydrate"),
    fiber: getNutrient("fiber"),
    sugar: getNutrient("sugars"),
    sodium: getNutrient("sodium"),
    calcium: getNutrient("calcium"),
    iron: getNutrient("iron"),
    potassium: getNutrient("potassium"),
    vitaminC: getNutrient("vitamin c"),
    gramsPerUnit: food?.foodPortions?.[0]?.gramWeight || 100,
  };
}