import { IngredientHighlight } from '../types/scoring';
import { UserProfile } from '../types/user';

interface IngredientMatchRule {
  tag: string;
  type: 'warning' | 'caution' | 'neutral' | 'positive';
  keywords: string[];
  reason: string;
}

const INGREDIENT_RULES: IngredientMatchRule[] = [
  // Allergens & Intolerances
  {
    tag: 'Contains gluten',
    type: 'warning',
    keywords: ['wheat', 'barley', 'rye', 'malt', 'spelt', 'gluten', 'wheat flour', 'enriched flour', 'semolina', 'durum', 'triticale'],
    reason: 'Contains gluten grains, unsuitable for celiac disease or gluten sensitivity.'
  },
  {
    tag: 'Contains lactose',
    type: 'warning',
    keywords: ['milk', 'lactose', 'whey', 'whey protein', 'casein', 'cheese', 'butter', 'cream', 'milk powder', 'buttermilk', 'milk solids', 'curd', 'ghee'],
    reason: 'Contains dairy/lactose derivatives, unsuitable for lactose intolerance.'
  },
  {
    tag: 'Contains peanuts',
    type: 'warning',
    keywords: ['peanut', 'peanuts', 'peanut oil', 'peanut butter', 'groundnut'],
    reason: 'Major allergen: contains peanuts.'
  },
  {
    tag: 'Contains tree nuts',
    type: 'warning',
    keywords: ['almond', 'cashew', 'walnut', 'hazelnut', 'pecan', 'pistachio', 'macadamia', 'brazil nut'],
    reason: 'Major allergen: contains tree nuts.'
  },
  {
    tag: 'Contains soy',
    type: 'warning',
    keywords: ['soy', 'soya', 'soybean', 'soy lecithin', 'tofu', 'soy protein'],
    reason: 'Major allergen: contains soy or soy derivatives.'
  },
  {
    tag: 'Contains egg',
    type: 'warning',
    keywords: ['egg', 'eggs', 'egg white', 'egg yolk', 'albumin', 'mayonnaise'],
    reason: 'Contains egg ingredients.'
  },
  {
    tag: 'Contains fish / shellfish',
    type: 'warning',
    keywords: ['fish', 'salmon', 'tuna', 'anchovy', 'crustacean', 'crab', 'shrimp', 'prawn', 'lobster', 'clam', 'oyster'],
    reason: 'Contains fish or shellfish allergens.'
  },
  {
    tag: 'Non-vegetarian / Animal by-product',
    type: 'warning',
    keywords: ['gelatin', 'gelatine', 'lard', 'tallow', 'collagen', 'rennet', 'cochineal', 'carmine', 'bone char', 'meat', 'beef', 'pork', 'chicken'],
    reason: 'Animal derivative ingredient.'
  },

  // Sugar & Sweeteners
  {
    tag: 'Added sugars',
    type: 'caution',
    keywords: ['high fructose corn syrup', 'corn syrup', 'dextrose', 'maltodextrin', 'cane sugar', 'invert sugar', 'glucose syrup', 'maltose', 'fructose', 'sucrose', 'brown rice syrup'],
    reason: 'Refined or concentrated added sugar source.'
  },
  {
    tag: 'Contains artificial sweeteners',
    type: 'caution',
    keywords: ['aspartame', 'sucralose', 'acesulfame potassium', 'acesulfame k', 'acesulfame-k', 'saccharin', 'neotame', 'cyclamate'],
    reason: 'Non-nutritive artificial sweetener.'
  },
  {
    tag: 'Sugar alcohols',
    type: 'neutral',
    keywords: ['erythritol', 'maltitol', 'sorbitol', 'xylitol', 'isomalt'],
    reason: 'Sugar alcohol, may cause digestive distress in sensitive individuals.'
  },

  // Preservatives & Additives
  {
    tag: 'Added preservatives',
    type: 'caution',
    keywords: ['sodium benzoate', 'potassium sorbate', 'sodium nitrite', 'sodium nitrate', 'bha', 'bht', 'tbhq', 'sulfite', 'sulphite', 'calcium propionate'],
    reason: 'Synthetic chemical preservative.'
  },
  {
    tag: 'Artificial colors',
    type: 'caution',
    keywords: ['red 40', 'yellow 5', 'yellow 6', 'blue 1', 'caramel color', 'tartrazine', 'allura red'],
    reason: 'Synthetic food coloring.'
  },
  {
    tag: 'Flavor enhancer (MSG)',
    type: 'neutral',
    keywords: ['monosodium glutamate', 'msg', 'hydrolyzed protein', 'yeast extract'],
    reason: 'Added glutamate flavor enhancer.'
  },
  {
    tag: 'Hydrogenated oils / Trans fat',
    type: 'warning',
    keywords: ['partially hydrogenated', 'hydrogenated vegetable oil', 'shortening'],
    reason: 'May contain harmful trans fatty acids.'
  },

  // Beneficial / Whole-food ingredients
  {
    tag: 'Whole grain',
    type: 'positive',
    keywords: ['whole wheat', 'whole grain', 'rolled oats', 'whole oat', 'quinoa', 'brown rice', 'buckwheat'],
    reason: 'Nutrient-dense complex whole grain rich in fiber.'
  },
  {
    tag: 'Natural nuts & seeds',
    type: 'positive',
    keywords: ['flaxseed', 'chia seed', 'pumpkin seed', 'sunflower seed', 'hemp seed'],
    reason: 'Natural source of essential fatty acids and minerals.'
  }
];

export function analyzeIngredients(ingredientsText: string = '', ingredientsList: string[] = []): IngredientHighlight[] {
  const highlights: IngredientHighlight[] = [];
  const textLower = (ingredientsText + ' ' + ingredientsList.join(' ')).toLowerCase();

  for (const rule of INGREDIENT_RULES) {
    for (const keyword of rule.keywords) {
      // Word boundary match
      const regex = new RegExp(`\\b${keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (regex.test(textLower)) {
        // Find matching word
        highlights.push({
          name: keyword,
          tag: rule.tag,
          type: rule.type,
          reason: rule.reason,
        });
        break; // Match rule once
      }
    }
  }

  return highlights;
}
