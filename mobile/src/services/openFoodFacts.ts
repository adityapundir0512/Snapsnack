import { ProductData, NutrientBreakdown } from '../types/product';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';

export async function fetchProductByBarcode(barcode: string): Promise<ProductData | null> {
  const cleanBarcode = barcode.trim().replace(/[^0-9]/g, '');
  if (!cleanBarcode) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cleanBarcode}.json`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SnapSnackMobileApp/1.0 (contact@snapsnack.app)',
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.status === 1 && data.product) {
        return transformOffProduct(data.product, cleanBarcode);
      }
    }
  } catch (error) {
    console.warn(`OFF fetch error for barcode ${cleanBarcode}:`, error);
  }

  // Fallback to sample verified product if offline or network unavailable
  if (SAMPLE_PRODUCTS[cleanBarcode]) {
    return SAMPLE_PRODUCTS[cleanBarcode];
  }

  return null;
}

export function transformOffProduct(p: any, barcode: string): ProductData {
  const nutriments = p.nutriments || {};

  let calories = Math.round(Number(nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal'] ?? 0));
  if (calories === 0 && nutriments['energy_100g']) {
    calories = Math.round(Number(nutriments['energy_100g']) / 4.184);
  }

  let sodium = 0;
  if (nutriments['sodium_100g'] !== undefined) {
    const rawSodium = Number(nutriments['sodium_100g']);
    sodium = rawSodium <= 5 ? Math.round(rawSodium * 1000) : Math.round(rawSodium);
  } else if (nutriments['salt_100g'] !== undefined) {
    const saltGrams = Number(nutriments['salt_100g']);
    sodium = Math.round((saltGrams / 2.5) * 1000);
  }

  const nutrientsPer100g: NutrientBreakdown = {
    calories,
    protein: roundToOne(Number(nutriments['proteins_100g'] ?? 0)),
    carbohydrates: roundToOne(Number(nutriments['carbohydrates_100g'] ?? 0)),
    totalSugar: roundToOne(Number(nutriments['sugars_100g'] ?? 0)),
    addedSugar: nutriments['added-sugars_100g'] !== undefined ? roundToOne(Number(nutriments['added-sugars_100g'])) : undefined,
    totalFat: roundToOne(Number(nutriments['fat_100g'] ?? 0)),
    saturatedFat: roundToOne(Number(nutriments['saturated-fat_100g'] ?? 0)),
    transFat: nutriments['trans-fat_100g'] !== undefined ? roundToOne(Number(nutriments['trans-fat_100g'])) : 0,
    sodium,
    fiber: nutriments['fiber_100g'] !== undefined ? roundToOne(Number(nutriments['fiber_100g'])) : undefined,
    salt: nutriments['salt_100g'] !== undefined ? roundToOne(Number(nutriments['salt_100g'])) : undefined,
  };

  const ingredientsText = p.ingredients_text || p.ingredients_text_en || '';
  let ingredientsList: string[] = [];
  if (Array.isArray(p.ingredients)) {
    ingredientsList = p.ingredients.map((i: any) => i.text || i.id?.replace(/^[a-z]{2}:/, '')).filter(Boolean);
  }
  if (ingredientsList.length === 0 && ingredientsText) {
    ingredientsList = ingredientsText.split(/[,;•()]/).map((s: string) => s.trim().toLowerCase()).filter(Boolean);
  }

  let allergens: string[] = [];
  if (p.allergens_tags && Array.isArray(p.allergens_tags)) {
    allergens = p.allergens_tags.map((t: string) => t.replace(/^[a-z]{2}:/, '').replace(/-/g, ' '));
  }

  const imageUrl = p.image_url || p.image_front_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80';

  return {
    id: `off_${barcode}`,
    barcode,
    productName: p.product_name || p.product_name_en || 'Packaged Product',
    brand: p.brands || 'Brand',
    imageUrl,
    category: p.categories || 'Packaged Food',
    quantity: p.quantity,
    servingSize: p.serving_size,
    ingredientsText,
    ingredientsList,
    nutrientsPer100g,
    allergens,
    labels: p.labels_tags || [],
    novaGroup: p.nova_group,
    nutriscoreGrade: p.nutriscore_grade,
    dataSource: 'open_food_facts',
    completeness: 90,
  };
}

function roundToOne(num: number): number {
  return Math.round(num * 10) / 10;
}
