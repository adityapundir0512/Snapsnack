export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export type MedicalCondition = 
  | 'Diabetes'
  | 'Hypertension'
  | 'High cholesterol'
  | 'Kidney-related conditions'
  | 'Celiac disease'
  | 'Lactose intolerance'
  | 'Other'
  | 'None';

export type DietaryPreference = 
  | 'Vegetarian'
  | 'Vegan'
  | 'Eggetarian'
  | 'Non-vegetarian'
  | 'No specific preference';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: Gender;
  medicalConditions: string[];
  customConditions?: string;
  allergies: string[];
  intolerances: string[];
  dietaryPreference: DietaryPreference;
  consentStatus: boolean;
  profileVersion: number;
  createdAt: string;
  updatedAt: string;
}
