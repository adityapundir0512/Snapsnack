export interface NutrientBreakdown {
  calories: number; // kcal
  protein: number; // g
  carbohydrates: number; // g
  totalSugar: number; // g
  addedSugar?: number; // g
  totalFat: number; // g
  saturatedFat: number; // g
  transFat?: number; // g
  sodium: number; // mg
  fiber?: number; // g
  salt?: number; // g
}

export interface ProductData {
  id: string;
  barcode: string;
  productName: string;
  brand: string;
  imageUrl: string;
  category?: string;
  quantity?: string;
  servingSize?: string;
  ingredientsText?: string;
  ingredientsList: string[];
  nutrientsPer100g: NutrientBreakdown;
  nutrientsPerServing?: NutrientBreakdown;
  allergens?: string[];
  labels?: string[];
  novaGroup?: number;
  nutriscoreGrade?: string;
  dataSource: 'open_food_facts' | 'manual' | 'cached';
  completeness: number; // percentage 0-100
  rawOffData?: any;
}
