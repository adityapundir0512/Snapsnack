export type SuitabilityStatus = 
  | 'Good Fit'
  | 'Moderate Fit'
  | 'Not a Great Fit'
  | 'Potential Dietary Conflict'
  | 'Insufficient Information';

export interface ConditionWarning {
  condition: string;
  severity: 'high' | 'moderate' | 'info';
  title: string;
  message: string;
  triggerNutrientOrIngredient?: string;
}

export interface IngredientHighlight {
  name: string;
  type: 'warning' | 'caution' | 'neutral' | 'positive';
  tag: string;
  reason?: string;
}

export interface HealthScoreResult {
  overallScore: number; // 1.0 to 10.0
  baseNutritionScore: number; // 1.0 to 10.0
  personalizationAdjustment: number; // e.g. -2.5
  suitabilityStatus: SuitabilityStatus;
  suitabilitySummary: string;
  confidenceLevel: 'High' | 'Medium' | 'Low';
  missingNutrients: string[];
  keyReasons: string[];
  conditionWarnings: ConditionWarning[];
  ingredientHighlights: IngredientHighlight[];
  recommendations: {
    isSuitable: boolean;
    watchOutFor: string[];
    frequencyTip: string;
    healthierAlternatives: string[];
  };
  scoringVersion: string;
  profileVersion: number;
  calculatedAt: string;
}

export interface ScanHistoryItem {
  id: string;
  userId: string;
  barcode: string;
  product: import('./product').ProductData;
  scoreResult: HealthScoreResult;
  scannedAt: string;
  isSaved?: boolean;
}
