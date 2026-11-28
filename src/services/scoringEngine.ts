import { ProductData, NutrientBreakdown } from '../types/product';
import { UserProfile } from '../types/user';
import { HealthScoreResult, SuitabilityStatus, ConditionWarning } from '../types/scoring';
import { analyzeIngredients } from './ingredientAnalyzer';

export const SCORING_VERSION = 'v1.4.0';

export function calculateHealthScore(product: ProductData, user?: UserProfile | null): HealthScoreResult {
  const n = product.nutrientsPer100g;
  const missingNutrients: string[] = [];

  // Check data completeness
  if (n.calories === undefined || n.calories === null || (n.calories === 0 && !product.rawOffData?.nutriments?.['energy-kcal_100g'])) {
    missingNutrients.push('Calories');
  }
  if (n.totalSugar === undefined || n.totalSugar === null) {
    missingNutrients.push('Total Sugar');
  }
  if (n.saturatedFat === undefined || n.saturatedFat === null) {
    missingNutrients.push('Saturated Fat');
  }
  if (n.sodium === undefined || n.sodium === null) {
    missingNutrients.push('Sodium');
  }

  const isDataIncomplete = missingNutrients.length >= 3;
  const confidenceLevel: 'High' | 'Medium' | 'Low' = 
    isDataIncomplete ? 'Low' : missingNutrients.length > 0 ? 'Medium' : 'High';

  // Layer 1: General Nutritional Quality (Base score 1 - 10)
  // We start at a neutral 6.5 and adjust up/down based on nutrient composition
  let baseScore = 6.5;
  const reasons: string[] = [];

  // Sugar assessment (UK FSA standards: >22.5g is high, <5g is low)
  if (n.totalSugar !== undefined && n.totalSugar !== null) {
    if (n.totalSugar > 40) {
      baseScore -= 2.6;
      reasons.push(`Very high total sugar content (${n.totalSugar}g per 100g) significantly reduces nutritional score.`);
    } else if (n.totalSugar > 22.5) {
      baseScore -= 1.8;
      reasons.push(`High sugar content (${n.totalSugar}g per 100g) contributes excess rapid-absorbing carbohydrates.`);
    } else if (n.totalSugar > 12) {
      baseScore -= 0.8;
      reasons.push(`Moderate sugar content (${n.totalSugar}g per 100g).`);
    } else if (n.totalSugar <= 5) {
      baseScore += 0.8;
      reasons.push(`Low sugar content (${n.totalSugar}g per 100g) supports stable blood glucose.`);
    }
  }

  // Saturated Fat assessment (>5g is high, <1.5g is low)
  if (n.saturatedFat !== undefined && n.saturatedFat !== null) {
    if (n.saturatedFat > 10) {
      baseScore -= 1.8;
      reasons.push(`High saturated fat (${n.saturatedFat}g per 100g) lowers the overall cardiovascular rating.`);
    } else if (n.saturatedFat > 5) {
      baseScore -= 1.0;
      reasons.push(`Contains notable saturated fat (${n.saturatedFat}g per 100g).`);
    } else if (n.saturatedFat <= 1.5) {
      baseScore += 0.6;
      reasons.push(`Very low saturated fat (${n.saturatedFat}g per 100g).`);
    }
  }

  // Sodium assessment (>600mg is high, <120mg is low)
  if (n.sodium !== undefined && n.sodium !== null) {
    if (n.sodium > 1000) {
      baseScore -= 2.0;
      reasons.push(`Very high sodium content (${n.sodium}mg per 100g). Worth monitoring closely.`);
    } else if (n.sodium > 600) {
      baseScore -= 1.2;
      reasons.push(`Relatively high sodium level (${n.sodium}mg per 100g).`);
    } else if (n.sodium <= 120) {
      baseScore += 0.6;
      reasons.push(`Low sodium level (${n.sodium}mg per 100g) is heart-friendly.`);
    }
  }

  // Fiber bonus (>6g is high, >3g is good)
  if (n.fiber !== undefined && n.fiber !== null && n.fiber > 0) {
    if (n.fiber >= 6) {
      baseScore += 1.4;
      reasons.push(`Excellent source of dietary fiber (${n.fiber}g per 100g), supporting gut health.`);
    } else if (n.fiber >= 3) {
      baseScore += 0.7;
      reasons.push(`Good fiber content (${n.fiber}g per 100g) aids digestion and satiety.`);
    }
  }

  // Protein bonus (>15g is high, >8g is good)
  if (n.protein !== undefined && n.protein !== null && n.protein > 0) {
    if (n.protein >= 15) {
      baseScore += 1.2;
      reasons.push(`High protein density (${n.protein}g per 100g) supports muscle recovery and satiety.`);
    } else if (n.protein >= 8) {
      baseScore += 0.6;
      reasons.push(`Valuable protein content (${n.protein}g per 100g).`);
    }
  }

  // Energy density check (>450 kcal with high sugar/fat)
  if (n.calories > 480 && (n.totalSugar > 20 || n.totalFat > 25)) {
    baseScore -= 0.8;
  }

  // Ingredient highlights
  const ingredientHighlights = analyzeIngredients(product.ingredientsText, product.ingredientsList);

  // Ingredient additives adjustments
  const hasTransFat = ingredientHighlights.some(i => i.tag.includes('Trans fat'));
  if (hasTransFat || (n.transFat && n.transFat > 0.3)) {
    baseScore -= 1.5;
    reasons.push('Contains partially hydrogenated oils or trans fat, which are undesirable.');
  }

  const artificialSweeteners = ingredientHighlights.filter(i => i.tag.includes('artificial sweeteners'));
  if (artificialSweeteners.length > 0) {
    baseScore -= 0.5;
    reasons.push(`Contains artificial sweeteners (${artificialSweeteners.map(a => a.name).join(', ')}).`);
  }

  const wholeGrains = ingredientHighlights.filter(i => i.tag.includes('Whole grain'));
  if (wholeGrains.length > 0) {
    baseScore += 0.5;
  }

  // Clamp base score to 1.0 - 10.0
  baseScore = Math.max(1.0, Math.min(10.0, Math.round(baseScore * 10) / 10));

  // Layer 2: Personal Health Compatibility
  let personalizationAdjustment = 0;
  const conditionWarnings: ConditionWarning[] = [];
  let dietaryConflict = false;

  const userConditions = user?.medicalConditions || [];
  const userAllergies = (user?.allergies || []).map(a => a.toLowerCase().trim());
  const userIntolerances = (user?.intolerances || []).map(i => i.toLowerCase().trim());
  const dietaryPref = user?.dietaryPreference || 'No specific preference';

  const productTextLower = (
    (product.ingredientsText || '') + ' ' + 
    product.ingredientsList.join(' ') + ' ' + 
    (product.allergens || []).join(' ') + ' ' + 
    product.productName
  ).toLowerCase();

  // 1. Diabetes compatibility
  if (userConditions.includes('Diabetes')) {
    if (n.totalSugar > 18 || (n.addedSugar && n.addedSugar > 8)) {
      personalizationAdjustment -= 2.4;
      conditionWarnings.push({
        condition: 'Diabetes',
        severity: 'high',
        title: 'High Sugar Alert',
        message: `Contains ${n.totalSugar}g sugar per 100g, which can cause significant blood sugar spikes.`,
        triggerNutrientOrIngredient: `${n.totalSugar}g sugar`
      });
      reasons.push('High sugar content strongly conflicts with your Diabetes profile.');
    } else if (n.totalSugar > 8) {
      personalizationAdjustment -= 1.2;
      conditionWarnings.push({
        condition: 'Diabetes',
        severity: 'moderate',
        title: 'Moderate Sugar Caution',
        message: `Contains ${n.totalSugar}g sugar per 100g. Account for this in your meal carbohydrate budgeting.`,
        triggerNutrientOrIngredient: `${n.totalSugar}g sugar`
      });
    }

    if (n.carbohydrates > 55 && (n.fiber || 0) < 2) {
      personalizationAdjustment -= 0.8;
      conditionWarnings.push({
        condition: 'Diabetes',
        severity: 'moderate',
        title: 'High Refined Carbohydrate Load',
        message: `High carbohydrates (${n.carbohydrates}g) with minimal fiber (${n.fiber || 0}g) suggests faster glycemic absorption.`,
        triggerNutrientOrIngredient: `${n.carbohydrates}g carbs`
      });
    }
  }

  // 2. Hypertension compatibility
  if (userConditions.includes('Hypertension')) {
    if (n.sodium > 600) {
      personalizationAdjustment -= 2.2;
      conditionWarnings.push({
        condition: 'Hypertension',
        severity: 'high',
        title: 'High Sodium Warning',
        message: `Contains ${n.sodium}mg sodium per 100g. Daily recommended limit is typically 1,500mg - 2,000mg for hypertension management.`,
        triggerNutrientOrIngredient: `${n.sodium}mg sodium`
      });
      reasons.push('Sodium content exceeds healthy thresholds for Hypertension.');
    } else if (n.sodium > 350) {
      personalizationAdjustment -= 1.0;
      conditionWarnings.push({
        condition: 'Hypertension',
        severity: 'moderate',
        title: 'Sodium Consideration',
        message: `Contains moderate sodium (${n.sodium}mg per 100g). Monitor your cumulative daily sodium intake.`,
        triggerNutrientOrIngredient: `${n.sodium}mg sodium`
      });
    }
  }

  // 3. High cholesterol compatibility
  if (userConditions.includes('High cholesterol')) {
    if (n.saturatedFat > 4.5 || (n.transFat && n.transFat > 0.2)) {
      personalizationAdjustment -= 2.0;
      conditionWarnings.push({
        condition: 'High cholesterol',
        severity: 'high',
        title: 'Elevated Saturated / Trans Fat',
        message: `Contains ${n.saturatedFat}g saturated fat per 100g. High saturated and trans fats are associated with increased LDL cholesterol.`,
        triggerNutrientOrIngredient: `${n.saturatedFat}g saturated fat`
      });
      reasons.push('Elevated saturated fat reduces suitability for high cholesterol management.');
    }
  }

  // 4. Kidney-related conditions
  if (userConditions.includes('Kidney-related conditions')) {
    if (n.sodium > 400) {
      personalizationAdjustment -= 1.8;
      conditionWarnings.push({
        condition: 'Kidney-related conditions',
        severity: 'high',
        title: 'Sodium Restriction Alert',
        message: `Sodium (${n.sodium}mg per 100g) requires restriction in renal diets to preserve fluid balance. Consult your nephrologist or renal dietitian.`,
        triggerNutrientOrIngredient: `${n.sodium}mg sodium`
      });
    }
    if (n.protein > 20) {
      conditionWarnings.push({
        condition: 'Kidney-related conditions',
        severity: 'moderate',
        title: 'High Protein Content',
        message: `High protein intake (${n.protein}g per 100g) may require monitoring depending on your specific stage of kidney health.`,
        triggerNutrientOrIngredient: `${n.protein}g protein`
      });
    }
  }

  // 5. Celiac disease / Gluten Sensitivity
  const hasGlutenConflict = userConditions.includes('Celiac disease') || userIntolerances.includes('gluten');
  if (hasGlutenConflict) {
    const hasGlutenIngredient = ingredientHighlights.some(i => i.tag.includes('Contains gluten')) ||
      /wheat|barley|rye|spelt|gluten|malt/i.test(productTextLower);
    
    if (hasGlutenIngredient) {
      dietaryConflict = true;
      personalizationAdjustment -= 5.0;
      conditionWarnings.push({
        condition: 'Celiac disease / Gluten Sensitivity',
        severity: 'high',
        title: 'Contains Gluten Ingredients',
        message: 'This product contains wheat, barley, rye, or gluten derivatives. Strictly avoid if you have celiac disease or severe gluten intolerance.',
        triggerNutrientOrIngredient: 'Gluten grains detected'
      });
      reasons.push('Direct conflict: contains gluten grains incompatible with Celiac disease.');
    }
  }

  // 6. Lactose intolerance
  const hasLactoseConflict = userConditions.includes('Lactose intolerance') || userIntolerances.includes('lactose');
  if (hasLactoseConflict) {
    const hasLactoseIngredient = ingredientHighlights.some(i => i.tag.includes('Contains lactose')) ||
      /milk|lactose|whey|casein|cheese|butter|cream|milk powder/i.test(productTextLower);
    
    if (hasLactoseIngredient) {
      dietaryConflict = true;
      personalizationAdjustment -= 3.5;
      conditionWarnings.push({
        condition: 'Lactose intolerance',
        severity: 'high',
        title: 'Contains Lactose / Dairy',
        message: 'This product contains milk or dairy derivatives that may trigger lactose intolerance symptoms (bloating, cramps).',
        triggerNutrientOrIngredient: 'Dairy/Lactose detected'
      });
      reasons.push('Contains lactose/dairy ingredients conflicting with your lactose intolerance.');
    }
  }

  // 7. Allergies checking
  for (const allergy of userAllergies) {
    if (!allergy) continue;
    let matched = false;
    if (allergy.includes('peanut') && (productTextLower.includes('peanut') || productTextLower.includes('groundnut'))) matched = true;
    else if (allergy.includes('tree nut') && /(almond|cashew|walnut|hazelnut|pecan|pistachio)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('milk') && /(milk|whey|casein|dairy|lactose)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('egg') && /(egg|albumin|egg white|egg yolk)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('soy') && /(soy|soya|soybean|soy lecithin)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('wheat') && /(wheat|gluten|semolina)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('fish') && /(fish|salmon|tuna|anchovy)/i.test(productTextLower)) matched = true;
    else if (allergy.includes('shellfish') && /(shellfish|shrimp|prawn|crab|lobster)/i.test(productTextLower)) matched = true;
    else if (productTextLower.includes(allergy)) matched = true;

    if (matched) {
      dietaryConflict = true;
      personalizationAdjustment -= 6.0;
      conditionWarnings.push({
        condition: `Allergy: ${allergy}`,
        severity: 'high',
        title: `Allergen Detected: ${allergy.toUpperCase()}`,
        message: `This product contains or may contain ${allergy}, which matches your recorded allergy list. Extreme caution advised.`,
        triggerNutrientOrIngredient: allergy
      });
      reasons.unshift(`CRITICAL: Contains your recorded allergen (${allergy}).`);
    }
  }

  // 8. Dietary preferences (Vegan, Vegetarian, Eggetarian)
  if (dietaryPref === 'Vegan') {
    const isAnimal = /meat|chicken|beef|pork|gelatin|lard|tallow|carmine|cochineal|fish|milk|cheese|butter|egg|honey|whey/i.test(productTextLower);
    if (isAnimal) {
      dietaryConflict = true;
      personalizationAdjustment -= 4.0;
      conditionWarnings.push({
        condition: 'Dietary Preference: Vegan',
        severity: 'high',
        title: 'Non-Vegan Ingredient Detected',
        message: 'Contains animal derivatives (meat, dairy, egg, honey, or gelatin) inconsistent with a vegan diet.',
        triggerNutrientOrIngredient: 'Animal derivative'
      });
      reasons.push('Contains animal-derived ingredients conflicting with your Vegan preference.');
    }
  } else if (dietaryPref === 'Vegetarian') {
    const isMeatOrFish = /meat|chicken|beef|pork|gelatin|lard|tallow|carmine|fish|salmon|tuna|prawn|shrimp/i.test(productTextLower);
    if (isMeatOrFish) {
      dietaryConflict = true;
      personalizationAdjustment -= 4.0;
      conditionWarnings.push({
        condition: 'Dietary Preference: Vegetarian',
        severity: 'high',
        title: 'Non-Vegetarian Ingredient Detected',
        message: 'Contains meat, poultry, seafood, or animal gelatin inconsistent with a vegetarian diet.',
        triggerNutrientOrIngredient: 'Meat/Gelatin'
      });
      reasons.push('Contains animal or gelatin ingredients conflicting with your Vegetarian preference.');
    }
  } else if (dietaryPref === 'Eggetarian') {
    const isMeatOrFish = /meat|chicken|beef|pork|gelatin|lard|tallow|fish|salmon|tuna|prawn|shrimp/i.test(productTextLower);
    if (isMeatOrFish) {
      dietaryConflict = true;
      personalizationAdjustment -= 4.0;
      conditionWarnings.push({
        condition: 'Dietary Preference: Eggetarian',
        severity: 'high',
        title: 'Meat / Seafood Detected',
        message: 'Contains meat, poultry, or seafood inconsistent with an eggetarian diet.',
        triggerNutrientOrIngredient: 'Meat/Fish'
      });
      reasons.push('Contains meat or fish ingredients.');
    }
  }

  // Combine Layer 1 and Layer 2
  let finalScore = baseScore + personalizationAdjustment;
  finalScore = Math.max(1.0, Math.min(10.0, Math.round(finalScore * 10) / 10));

  // Determine Suitability Status
  let suitabilityStatus: SuitabilityStatus;
  let suitabilitySummary: string;

  if (isDataIncomplete) {
    suitabilityStatus = 'Insufficient Information';
    suitabilitySummary = 'Missing essential nutritional values to calculate a confident score.';
  } else if (dietaryConflict) {
    suitabilityStatus = 'Potential Dietary Conflict';
    suitabilitySummary = 'Contains ingredients that conflict with your dietary restrictions or allergies.';
  } else if (finalScore >= 7.0) {
    suitabilityStatus = 'Good Fit';
    suitabilitySummary = 'Generally a good choice that aligns well with your health profile.';
  } else if (finalScore >= 5.0) {
    suitabilityStatus = 'Moderate Fit';
    suitabilitySummary = 'Moderate fit. Consider portion size and frequency in your routine.';
  } else {
    suitabilityStatus = 'Not a Great Fit';
    suitabilitySummary = 'Nutritional balance or ingredients are not well suited to your profile.';
  }

  // Ensure 3-5 concise key reasons
  if (reasons.length === 0) {
    reasons.push('Nutritional profile falls within standard moderate daily guideline ranges.');
    reasons.push('No acute conflicts detected with your recorded health profile.');
  }
  const keyReasons = reasons.slice(0, 5);

  // Healthier Alternatives generator
  const alternatives: string[] = [];
  const prodNameLower = product.productName.toLowerCase();
  const catLower = (product.category || '').toLowerCase();

  if (prodNameLower.includes('spread') || prodNameLower.includes('nutella') || prodNameLower.includes('chocolate')) {
    alternatives.push('100% Roasted Almond Butter (No added sugar)', 'Cacao & Mashed Avocado Dip', 'Fresh Berries with Organic Greek Yogurt');
  } else if (prodNameLower.includes('coke') || prodNameLower.includes('soda') || prodNameLower.includes('beverage') || prodNameLower.includes('drink')) {
    alternatives.push('Chilled Sparkling Water with Fresh Lime & Mint', 'Hibiscus Herbal Infusion Iced Tea', 'Natural Coconut Water (Unsweetened)');
  } else if (prodNameLower.includes('chip') || prodNameLower.includes('crisp') || prodNameLower.includes('doritos') || prodNameLower.includes('snack')) {
    alternatives.push('Air-popped Lightly Salted Popcorn', 'Roasted Spiced Chickpeas / Makhana (Foxnuts)', 'Baked Sweet Potato Crisps');
  } else if (prodNameLower.includes('cookie') || prodNameLower.includes('biscuit') || prodNameLower.includes('oreo')) {
    alternatives.push('Oat & Seed Energy Bites (Honey sweetened)', 'Whole Grain Digestive Biscuits', 'Dark Chocolate (85%+ Cacao)');
  } else if (prodNameLower.includes('noodle') || prodNameLower.includes('ramen') || prodNameLower.includes('maggi')) {
    alternatives.push('Millet / Buckwheat Soba Noodles with Fresh Vegetables', 'Shirataki Konjac Low-Carb Noodles', 'Homemade Vegetable Broth with Rice Vermicelli');
  } else {
    alternatives.push('Fresh whole fruits with raw mixed nuts', 'Unsweetened Greek Yogurt with chia seeds', 'Steamed edamame with sea salt');
  }

  // Recommendations
  const watchOutList: string[] = [];
  if (n.totalSugar > 15) watchOutList.push(`High sugar content (${n.totalSugar}g per 100g)`);
  if (n.sodium > 500) watchOutList.push(`Sodium level (${n.sodium}mg per 100g)`);
  if (n.saturatedFat > 5) watchOutList.push(`Saturated fat (${n.saturatedFat}g per 100g)`);
  if (dietaryConflict) watchOutList.push('Specific ingredient conflict with your profile');

  let frequencyTip = 'Can be enjoyed in moderate portions as part of a balanced diet.';
  if (finalScore >= 8.0) {
    frequencyTip = 'Suitable for regular or daily consumption within your calorie target.';
  } else if (finalScore >= 6.0) {
    frequencyTip = 'Fine for moderate consumption (2-3 times per week). Keep portion size mindful.';
  } else if (finalScore >= 4.0) {
    frequencyTip = 'Best reserved for occasional treats rather than daily intake.';
  } else {
    frequencyTip = 'Consider swapping for healthier whole-food alternatives due to low nutritional density or health conflicts.';
  }

  return {
    overallScore: finalScore,
    baseNutritionScore: baseScore,
    personalizationAdjustment,
    suitabilityStatus,
    suitabilitySummary,
    confidenceLevel,
    missingNutrients,
    keyReasons,
    conditionWarnings,
    ingredientHighlights,
    recommendations: {
      isSuitable: finalScore >= 6.0 && !dietaryConflict,
      watchOutFor: watchOutList.length > 0 ? watchOutList : ['Portion control'],
      frequencyTip,
      healthierAlternatives: alternatives,
    },
    scoringVersion: SCORING_VERSION,
    profileVersion: user?.profileVersion || 1,
    calculatedAt: new Date().toISOString(),
  };
}
