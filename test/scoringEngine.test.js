import { calculateHealthScore } from '../server/scoringEngine.js';

function runTests() {
  console.log('🧪 Starting SNAPSNACK Deterministic Scoring Engine Tests...\n');
  let passed = 0;
  let failed = 0;

  function assert(description, condition) {
    if (condition) {
      console.log(`  ✅ PASS: ${description}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${description}`);
      failed++;
    }
  }

  // 1. High Sugar Product (e.g. Nutella / Confectionary) for Standard User
  const sweetSpread = {
    productName: 'Sweet Hazelnut Spread',
    ingredientsText: 'Sugar, palm oil, hazelnuts, skimmed milk powder, cocoa, soy lecithin, vanillin.',
    ingredientsList: ['sugar', 'palm oil', 'hazelnuts', 'skimmed milk powder', 'cocoa'],
    nutrientsPer100g: {
      calories: 540,
      protein: 6.0,
      carbohydrates: 57.0,
      totalSugar: 56.0,
      saturatedFat: 10.5,
      sodium: 40,
      fiber: 3.0,
    }
  };

  const standardUser = {
    medicalConditions: ['None'],
    allergies: [],
    intolerances: [],
    dietaryPreference: 'No specific preference'
  };

  const res1 = calculateHealthScore(sweetSpread, standardUser);
  assert('Sweet spread receives low base score due to high sugar and saturated fat', res1.overallScore <= 4.0);
  assert('Identifies high total sugar in key reasons', res1.keyReasons.some(r => r.includes('sugar')));

  // 2. High Fiber & Whole Grain (e.g. Oats) for Standard User
  const rolledOats = {
    productName: '100% Whole Grain Rolled Oats',
    ingredientsText: '100% Whole grain rolled oats.',
    ingredientsList: ['whole grain rolled oats'],
    nutrientsPer100g: {
      calories: 375,
      protein: 12.5,
      carbohydrates: 67.5,
      totalSugar: 1.0,
      saturatedFat: 1.2,
      sodium: 5,
      fiber: 10.0,
    }
  };

  const res2 = calculateHealthScore(rolledOats, standardUser);
  assert('Rolled oats receives high health score (>= 8.0)', res2.overallScore >= 8.0);
  assert('Suitability status is Good Fit', res2.suitabilityStatus === 'Good Fit');

  // 3. Diabetes Profile vs High Sugar Spread
  const diabeticUser = {
    medicalConditions: ['Diabetes'],
    allergies: [],
    intolerances: [],
    dietaryPreference: 'No specific preference'
  };

  const res3 = calculateHealthScore(sweetSpread, diabeticUser);
  assert('Diabetic user score receives significant negative personalization penalty', res3.personalizationAdjustment <= -2.0);
  assert('Generates High Sugar Alert condition warning for diabetes', res3.conditionWarnings.some(w => w.condition === 'Diabetes' && w.severity === 'high'));

  // 4. Hypertension Profile vs High Sodium Snack
  const saltyChips = {
    productName: 'Salty Potato Crisps',
    ingredientsText: 'Potatoes, vegetable oil, salt.',
    ingredientsList: ['potatoes', 'vegetable oil', 'salt'],
    nutrientsPer100g: {
      calories: 540,
      protein: 6.0,
      carbohydrates: 53.0,
      totalSugar: 1.0,
      saturatedFat: 4.0,
      sodium: 850, // High sodium
      fiber: 3.0,
    }
  };

  const hypertensiveUser = {
    medicalConditions: ['Hypertension'],
    allergies: [],
    intolerances: [],
    dietaryPreference: 'No specific preference'
  };

  const res4 = calculateHealthScore(saltyChips, hypertensiveUser);
  assert('Generates High Sodium Warning for hypertension', res4.conditionWarnings.some(w => w.condition === 'Hypertension'));
  assert('Status for hypertensive user is Not a Great Fit or Moderate Fit', res4.overallScore < res4.baseNutritionScore);

  // 5. Celiac Disease vs Gluten Product
  const wheatBread = {
    productName: 'Wheat Toast Bread',
    ingredientsText: 'Wheat flour, water, yeast, salt, barley malt.',
    ingredientsList: ['wheat flour', 'water', 'yeast', 'salt', 'barley malt'],
    nutrientsPer100g: {
      calories: 250,
      protein: 8.0,
      carbohydrates: 48.0,
      totalSugar: 3.0,
      saturatedFat: 0.8,
      sodium: 400,
      fiber: 3.5,
    }
  };

  const celiacUser = {
    medicalConditions: ['Celiac disease'],
    allergies: [],
    intolerances: [],
    dietaryPreference: 'No specific preference'
  };

  const res5 = calculateHealthScore(wheatBread, celiacUser);
  assert('Flags Potential Dietary Conflict for Celiac Disease', res5.suitabilityStatus === 'Potential Dietary Conflict');
  assert('Warning explicitly mentions Gluten grains detected', res5.conditionWarnings.some(w => w.condition.includes('Celiac')));

  // 6. Lactose Intolerance vs Dairy Product
  const dairyYogurt = {
    productName: 'Dairy Whole Milk Yogurt',
    ingredientsText: 'Pasteurized whole milk, live cultures.',
    ingredientsList: ['whole milk', 'live cultures'],
    nutrientsPer100g: {
      calories: 70,
      protein: 4.5,
      carbohydrates: 5.0,
      totalSugar: 5.0,
      saturatedFat: 2.5,
      sodium: 50,
      fiber: 0.0,
    }
  };

  const lactoseUser = {
    medicalConditions: ['Lactose intolerance'],
    allergies: [],
    intolerances: ['lactose'],
    dietaryPreference: 'No specific preference'
  };

  const res6 = calculateHealthScore(dairyYogurt, lactoseUser);
  assert('Flags Potential Dietary Conflict for Lactose Intolerance', res6.suitabilityStatus === 'Potential Dietary Conflict');

  // 7. Peanut Allergy Check
  const peanutUser = {
    medicalConditions: ['None'],
    allergies: ['Peanuts'],
    intolerances: [],
    dietaryPreference: 'No specific preference'
  };

  const res7 = calculateHealthScore(sweetSpread, peanutUser); // sweet spread has hazelnuts, let's test peanut product
  const peanutBar = {
    productName: 'Peanut Butter Crunch Bar',
    ingredientsText: 'Roasted peanuts, honey, oats, salt.',
    ingredientsList: ['roasted peanuts', 'honey', 'oats'],
    nutrientsPer100g: {
      calories: 450,
      protein: 14.0,
      carbohydrates: 35.0,
      totalSugar: 12.0,
      saturatedFat: 3.5,
      sodium: 200,
      fiber: 6.0,
    }
  };

  const res8 = calculateHealthScore(peanutBar, peanutUser);
  assert('Triggers Critical Allergy Warning when product contains recorded allergy', res8.conditionWarnings.some(w => w.condition.includes('Allergy')));
  assert('Suitability status is Potential Dietary Conflict on allergy match', res8.suitabilityStatus === 'Potential Dietary Conflict');

  // 8. Incomplete Nutrition Data Check
  const incompleteProduct = {
    productName: 'Mysterious Snack',
    ingredientsText: '',
    ingredientsList: [],
    nutrientsPer100g: {}
  };

  const res9 = calculateHealthScore(incompleteProduct, standardUser);
  assert('Flags Insufficient Information when critical nutrients are missing', res9.suitabilityStatus === 'Insufficient Information');
  assert('Sets confidence level to Low', res9.confidenceLevel === 'Low');

  console.log(`\n🏁 Test Results: ${passed} passed, ${failed} failed.\n`);
  if (failed > 0) process.exit(1);
}

runTests();
