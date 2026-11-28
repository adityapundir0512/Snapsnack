import { ProductData } from '../types/product';
import { UserProfile } from '../types/user';
import { HealthScoreResult, SuitabilityStatus, ConditionWarning } from '../types/scoring';
import { analyzeIngredients } from './ingredientAnalyzer';

export const SCORING_VERSION = 'v1.4.0';

export function calculateHealthScore(product: ProductData, user?: UserProfile | null): HealthScoreResult {
  const n = product.nutrientsPer100g;
  const missingNutrients: string[] = [];

  if (n.calories === undefined || n.calories === null) missingNutrients.push('Calories');
  if (n.totalSugar === undefined || n.totalSugar === null) missingNutrients.push('Total Sugar');
  if (n.saturatedFat === undefined || n.saturatedFat === null) missingNutrients.push('Saturated Fat');
  if (n.sodium === undefined || n.sodium === null) missingNutrients.push('Sodium');

  const isDataIncomplete = missingNutrients.length >= 3;
  const confidenceLevel = isDataIncomplete ? 'Low' : missingNutrients.length > 0 ? 'Medium' : 'High';

  let baseScore = 6.5;
  const reasons: string[] = [];

  // Sugar
  if (n.totalSugar !== undefined && n.totalSugar !== null) {
    if (n.totalSugar > 40) {
      baseScore -= 2.6;
      reasons.push(`Very high total sugar content (${n.totalSugar}g per 100g) significantly reduces nutritional score.`);
    } else if (n.totalSugar > 22.5) {
      baseScore -= 1.8;
      reasons.push(`High sugar content (${n.totalSugar}g per 100g) contributes excess rapid carbohydrates.`);
    } else if (n.totalSugar > 12) {
      baseScore -= 0.8;
      reasons.push(`Moderate sugar content (${n.totalSugar}g per 100g).`);
    } else if (n.totalSugar <= 5) {
      baseScore += 0.8;
      reasons.push(`Low sugar content (${n.totalSugar}g per 100g) supports stable blood glucose.`);
    }
  }

  // Saturated Fat
  if (n.saturatedFat !== undefined && n.saturatedFat !== null) {
    if (n.saturatedFat > 10) {
      baseScore -= 1.8;
      reasons.push(`High saturated fat (${n.saturatedFat}g per 100g) lowers cardiovascular rating.`);
    } else if (n.saturatedFat > 5) {
      baseScore -= 1.0;
      reasons.push(`Contains notable saturated fat (${n.saturatedFat}g per 100g).`);
    } else if (n.saturatedFat <= 1.5) {
      baseScore += 0.6;
      reasons.push(`Very low saturated fat (${n.saturatedFat}g per 100g).`);
    }
  }

  // Sodium
  if (n.sodium !== undefined && n.sodium !== null) {
    if (n.sodium > 1000) {
      baseScore -= 2.0;
      reasons.push(`Very high sodium content (${n.sodium}mg per 100g). Monitor closely.`);
    } else if (n.sodium > 600) {
      baseScore -= 1.2;
      reasons.push(`Relatively high sodium level (${n.sodium}mg per 100g).`);
    } else if (n.sodium <= 120) {
      baseScore += 0.6;
      reasons.push(`Low sodium level (${n.sodium}mg per 100g) is heart-friendly.`);
    }
  }

  // Fiber
  if (n.fiber && n.fiber > 0) {
    if (n.fiber >= 6) {
      baseScore += 1.4;
      reasons.push(`Excellent source of dietary fiber (${n.fiber}g per 100g).`);
    } else if (n.fiber >= 3) {
      baseScore += 0.7;
      reasons.push(`Good fiber content (${n.fiber}g per 100g).`);
    }
  }

  // Protein
  if (n.protein && n.protein > 0) {
    if (n.protein >= 15) {
      baseScore += 1.2;
      reasons.push(`High protein density (${n.protein}g per 100g).`);
    } else if (n.protein >= 8) {
      baseScore += 0.6;
      reasons.push(`Valuable protein content (${n.protein}g per 100g).`);
    }
  }

  // Ingredient highlights
  const ingredientHighlights = analyzeIngredients(product.ingredientsText, product.ingredientsList);

  baseScore = Math.max(1.0, Math.min(10.0, Math.round(baseScore * 10) / 10));

  // Layer 2: Personal Compatibility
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

  // Diabetes
  if (userConditions.includes('Diabetes')) {
    if (n.totalSugar > 18 || (n.addedSugar && n.addedSugar > 8)) {
      personalizationAdjustment -= 2.4;
      conditionWarnings.push({
        condition: 'Diabetes',
        severity: 'high',
        title: 'High Sugar Alert',
        message: `Contains ${n.totalSugar}g sugar per 100g, causing rapid glycemic response.`,
        triggerNutrientOrIngredient: `${n.totalSugar}g sugar`
      });
      reasons.push('High sugar content strongly conflicts with your Diabetes profile.');
    }
  }

  // Hypertension
  if (userConditions.includes('Hypertension')) {
    if (n.sodium > 600) {
      personalizationAdjustment -= 2.2;
      conditionWarnings.push({
        condition: 'Hypertension',
        severity: 'high',
        title: 'High Sodium Warning',
        message: `Contains ${n.sodium}mg sodium per 100g. Daily recommended limit is 1,500mg - 2,000mg.`,
        triggerNutrientOrIngredient: `${n.sodium}mg sodium`
      });
      reasons.push('Sodium content exceeds healthy thresholds for Hypertension.');
    }
  }

  // High Cholesterol
  if (userConditions.includes('High cholesterol')) {
    if (n.saturatedFat > 4.5 || (n.transFat && n.transFat > 0.2)) {
      personalizationAdjustment -= 2.0;
      conditionWarnings.push({
        condition: 'High cholesterol',
        severity: 'high',
        title: 'Elevated Saturated / Trans Fat',
        message: `Contains ${n.saturatedFat}g saturated fat per 100g. May elevate LDL cholesterol.`,
        triggerNutrientOrIngredient: `${n.saturatedFat}g saturated fat`
      });
      reasons.push('Elevated saturated fat reduces suitability for high cholesterol.');
    }
  }

  // Celiac
  if (userConditions.includes('Celiac disease') || userIntolerances.includes('gluten')) {
    if (ingredientHighlights.some(i => i.tag.includes('Contains gluten')) || /wheat|barley|rye|gluten/i.test(productTextLower)) {
      dietaryConflict = true;
      personalizationAdjustment -= 5.0;
      conditionWarnings.push({
        condition: 'Celiac disease',
        severity: 'high',
        title: 'Contains Gluten Ingredients',
        message: 'Contains wheat, barley, rye, or gluten grains incompatible with Celiac disease.',
        triggerNutrientOrIngredient: 'Gluten detected'
      });
      reasons.push('Direct conflict: contains gluten grains incompatible with Celiac disease.');
    }
  }

  // Lactose
  if (userConditions.includes('Lactose intolerance') || userIntolerances.includes('lactose')) {
    if (ingredientHighlights.some(i => i.tag.includes('Contains lactose')) || /milk|lactose|whey|casein|cheese|butter/i.test(productTextLower)) {
      dietaryConflict = true;
      personalizationAdjustment -= 3.5;
      conditionWarnings.push({
        condition: 'Lactose intolerance',
        severity: 'high',
        title: 'Contains Lactose / Dairy',
        message: 'Contains milk or dairy derivatives that may trigger lactose intolerance discomfort.',
        triggerNutrientOrIngredient: 'Dairy/Lactose detected'
      });
      reasons.push('Contains lactose/dairy ingredients conflicting with your lactose intolerance.');
    }
  }

  // Allergies
  for (const allergy of userAllergies) {
    if (!allergy) continue;
    if (productTextLower.includes(allergy)) {
      dietaryConflict = true;
      personalizationAdjustment -= 6.0;
      conditionWarnings.push({
        condition: `Allergy: ${allergy}`,
        severity: 'high',
        title: `Allergen Detected: ${allergy.toUpperCase()}`,
        message: `Contains ${allergy}, matching your recorded allergy list. Extreme caution advised.`,
        triggerNutrientOrIngredient: allergy
      });
      reasons.unshift(`CRITICAL: Contains your recorded allergen (${allergy}).`);
    }
  }

  let finalScore = baseScore + personalizationAdjustment;
  finalScore = Math.max(1.0, Math.min(10.0, Math.round(finalScore * 10) / 10));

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
    suitabilitySummary = 'Moderate fit. Consider portion size and frequency.';
  } else {
    suitabilityStatus = 'Not a Great Fit';
    suitabilitySummary = 'Nutritional balance or ingredients are not well suited to your profile.';
  }

  // Alternatives
  const alternatives: string[] = [];
  const prodNameLower = product.productName.toLowerCase();
  if (prodNameLower.includes('spread') || prodNameLower.includes('nutella')) {
    alternatives.push('100% Roasted Almond Butter', 'Fresh Berries with Organic Greek Yogurt');
  } else if (prodNameLower.includes('coke') || prodNameLower.includes('soda')) {
    alternatives.push('Sparkling Water with Fresh Lime & Mint', 'Natural Coconut Water');
  } else if (prodNameLower.includes('chip') || prodNameLower.includes('crisp')) {
    alternatives.push('Air-popped Lightly Salted Popcorn', 'Roasted Spiced Chickpeas (Makhana)');
  } else {
    alternatives.push('Fresh whole fruits with raw nuts', 'Unsweetened Greek Yogurt with chia seeds');
  }

  return {
    overallScore: finalScore,
    baseNutritionScore: baseScore,
    personalizationAdjustment,
    suitabilityStatus,
    suitabilitySummary,
    confidenceLevel,
    missingNutrients,
    keyReasons: reasons.slice(0, 5),
    conditionWarnings,
    ingredientHighlights,
    recommendations: {
      isSuitable: finalScore >= 6.0 && !dietaryConflict,
      watchOutFor: [
        ...(n.totalSugar > 15 ? [`High sugar (${n.totalSugar}g)`] : []),
        ...(n.sodium > 500 ? [`Sodium (${n.sodium}mg)`] : []),
        ...(dietaryConflict ? ['Dietary conflict detected'] : []),
      ],
      frequencyTip: finalScore >= 7.5 ? 'Suitable for regular consumption.' : 'Best enjoyed in moderation.',
      healthierAlternatives: alternatives,
    },
    scoringVersion: SCORING_VERSION,
    profileVersion: user?.profileVersion || 1,
    calculatedAt: new Date().toISOString(),
  };
}
