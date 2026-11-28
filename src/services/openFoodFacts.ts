import { ProductData, NutrientBreakdown } from '../types/product';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';

const CACHE_PREFIX = 'snapsnack_product_';

export async function fetchProductByBarcode(barcode: string): Promise<ProductData | null> {
  const cleanBarcode = barcode.trim().replace(/[^0-9]/g, '');
  if (!cleanBarcode) return null;

  // 1. Check local session/localStorage cache
  try {
    const cached = localStorage.getItem(`${CACHE_PREFIX}${cleanBarcode}`);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {
    console.warn('Failed to read from localStorage cache', e);
  }

  // 2. Try fetching from live Open Food Facts API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000); // 7s timeout

    // Try direct OFF API first, with fallback to proxy if CORS/network blocked
    let res: Response;
    try {
      res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cleanBarcode}.json`, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'SnapSnackHealthApp/1.0 (contact@snapsnack.app)',
        },
      });
    } catch (err) {
      // Try local proxy if configured
      res = await fetch(`/api/off/api/v2/product/${cleanBarcode}.json`, {
        signal: controller.signal,
      });
    }

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.status === 1 && data.product) {
        const product = transformOffProduct(data.product, cleanBarcode);
        // Cache to storage
        try {
          localStorage.setItem(`${CACHE_PREFIX}${cleanBarcode}`, JSON.stringify(product));
        } catch (_) {}
        return product;
      }
    }
  } catch (error) {
    console.warn(`Live Open Food Facts fetch failed for barcode ${cleanBarcode}:`, error);
  }

  // 3. Fallback to sample verified database if offline or API down
  if (SAMPLE_PRODUCTS[cleanBarcode]) {
    return SAMPLE_PRODUCTS[cleanBarcode];
  }

  return null;
}

export function transformOffProduct(p: any, barcode: string): ProductData {
  const nutriments = p.nutriments || {};

  // Extract calories: check kcal first, fallback to energy_100g (kJ -> kcal)
  let calories = Math.round(Number(nutriments['energy-kcal_100g'] ?? nutriments['energy-kcal'] ?? 0));
  if (calories === 0 && nutriments['energy_100g']) {
    calories = Math.round(Number(nutriments['energy_100g']) / 4.184);
  }

  // Extract sodium in mg: OFF often stores sodium in grams or as salt
  let sodium = 0;
  if (nutriments['sodium_100g'] !== undefined) {
    const rawSodium = Number(nutriments['sodium_100g']);
    // If <= 5, it is in grams (e.g. 0.45g -> 450mg)
    sodium = rawSodium <= 5 ? Math.round(rawSodium * 1000) : Math.round(rawSodium);
  } else if (nutriments['salt_100g'] !== undefined) {
    const saltGrams = Number(nutriments['salt_100g']);
    sodium = Math.round((saltGrams / 2.5) * 1000);
  }

  const nutrientsPer100g: NutrientBreakdown = {
    calories,
    protein: roundToOne(Number(nutriments['proteins_100g'] ?? nutriments['proteins'] ?? 0)),
    carbohydrates: roundToOne(Number(nutriments['carbohydrates_100g'] ?? nutriments['carbohydrates'] ?? 0)),
    totalSugar: roundToOne(Number(nutriments['sugars_100g'] ?? nutriments['sugars'] ?? 0)),
    addedSugar: nutriments['added-sugars_100g'] !== undefined ? roundToOne(Number(nutriments['added-sugars_100g'])) : undefined,
    totalFat: roundToOne(Number(nutriments['fat_100g'] ?? nutriments['fat'] ?? 0)),
    saturatedFat: roundToOne(Number(nutriments['saturated-fat_100g'] ?? nutriments['saturated-fat'] ?? 0)),
    transFat: nutriments['trans-fat_100g'] !== undefined ? roundToOne(Number(nutriments['trans-fat_100g'])) : 0,
    sodium,
    fiber: nutriments['fiber_100g'] !== undefined ? roundToOne(Number(nutriments['fiber_100g'])) : undefined,
    salt: nutriments['salt_100g'] !== undefined ? roundToOne(Number(nutriments['salt_100g'])) : undefined,
  };

  // Nutrients per serving if available
  let nutrientsPerServing: NutrientBreakdown | undefined = undefined;
  if (nutriments['energy-kcal_serving'] || nutriments['proteins_serving']) {
    let servSodium = 0;
    if (nutriments['sodium_serving'] !== undefined) {
      const raw = Number(nutriments['sodium_serving']);
      servSodium = raw <= 5 ? Math.round(raw * 1000) : Math.round(raw);
    }
    nutrientsPerServing = {
      calories: Math.round(Number(nutriments['energy-kcal_serving'] ?? 0)),
      protein: roundToOne(Number(nutriments['proteins_serving'] ?? 0)),
      carbohydrates: roundToOne(Number(nutriments['carbohydrates_serving'] ?? 0)),
      totalSugar: roundToOne(Number(nutriments['sugars_serving'] ?? 0)),
      addedSugar: nutriments['added-sugars_serving'] !== undefined ? roundToOne(Number(nutriments['added-sugars_serving'])) : undefined,
      totalFat: roundToOne(Number(nutriments['fat_serving'] ?? 0)),
      saturatedFat: roundToOne(Number(nutriments['saturated-fat_serving'] ?? 0)),
      sodium: servSodium,
      fiber: nutriments['fiber_serving'] !== undefined ? roundToOne(Number(nutriments['fiber_serving'])) : undefined,
    };
  }

  // Parse ingredients
  const ingredientsText = p.ingredients_text || p.ingredients_text_en || p.ingredients_text_with_allergens || '';
  let ingredientsList: string[] = [];
  if (Array.isArray(p.ingredients)) {
    ingredientsList = p.ingredients
      .map((i: any) => i.text || i.id?.replace(/^[a-z]{2}:/, ''))
      .filter(Boolean);
  }
  if (ingredientsList.length === 0 && ingredientsText) {
    ingredientsList = ingredientsText
      .split(/[,;•()]/)
      .map((s: string) => s.trim().toLowerCase())
      .filter((s: string) => s.length > 1 && !/^\d+%?$/.test(s));
  }

  // Allergens
  let allergens: string[] = [];
  if (p.allergens_tags && Array.isArray(p.allergens_tags)) {
    allergens = p.allergens_tags.map((t: string) => t.replace(/^[a-z]{2}:/, '').replace(/-/g, ' '));
  } else if (p.allergens) {
    allergens = p.allergens.split(',').map((s: string) => s.trim().toLowerCase());
  }

  // Labels
  let labels: string[] = [];
  if (p.labels_tags && Array.isArray(p.labels_tags)) {
    labels = p.labels_tags.map((l: string) => l.replace(/^[a-z]{2}:/, '').replace(/-/g, ' '));
  }

  // Image URL
  const imageUrl = p.image_url || p.image_front_url || p.image_front_small_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80';

  // Completeness score
  let completeness = 70;
  if (calories > 0) completeness += 10;
  if (nutrientsPer100g.totalSugar > 0 || nutrientsPer100g.protein > 0) completeness += 10;
  if (ingredientsText) completeness += 10;
  completeness = Math.min(100, completeness);

  return {
    id: `off_${barcode}`,
    barcode,
    productName: p.product_name || p.product_name_en || p.generic_name || 'Packaged Food Product',
    brand: p.brands || p.brand_owner || 'Packaged Brand',
    imageUrl,
    category: p.categories || p.categories_tags?.[0]?.replace(/^[a-z]{2}:/, '').replace(/-/g, ' ') || 'Packaged Food',
    quantity: p.quantity,
    servingSize: p.serving_size,
    ingredientsText,
    ingredientsList,
    nutrientsPer100g,
    nutrientsPerServing,
    allergens,
    labels,
    novaGroup: p.nova_group,
    nutriscoreGrade: p.nutriscore_grade,
    dataSource: 'open_food_facts',
    completeness,
    rawOffData: p,
  };
}

function roundToOne(num: number): number {
  return Math.round(num * 10) / 10;
}
