import { UserProfile } from '../types/user';
import { ScanHistoryItem, HealthScoreResult } from '../types/scoring';
import { ProductData } from '../types/product';

const PROFILE_KEY = 'snapsnack_user_profile';
const HISTORY_KEY = 'snapsnack_scan_history';
const SAVED_KEY = 'snapsnack_saved_products';
const AUTH_KEY = 'snapsnack_auth_user';

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr_default',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  age: 29,
  gender: 'female',
  medicalConditions: ['Hypertension'],
  customConditions: '',
  allergies: ['Peanuts'],
  intolerances: ['Lactose'],
  dietaryPreference: 'Vegetarian',
  consentStatus: true,
  profileVersion: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const storageService = {
  getUserProfile(): UserProfile | null {
    try {
      const data = localStorage.getItem(PROFILE_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to get user profile', e);
    }
    return null;
  },

  saveUserProfile(profile: UserProfile): void {
    try {
      const updated = {
        ...profile,
        updatedAt: new Date().toISOString(),
        profileVersion: (profile.profileVersion || 1) + 1,
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save user profile', e);
    }
  },

  getScanHistory(): ScanHistoryItem[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to get scan history', e);
    }
    return [];
  },

  addScanHistoryItem(product: ProductData, scoreResult: HealthScoreResult, userId: string = 'usr_default'): ScanHistoryItem {
    try {
      const history = this.getScanHistory();
      const savedList = this.getSavedProductIds();
      
      const newItem: ScanHistoryItem = {
        id: `scan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        userId,
        barcode: product.barcode,
        product,
        scoreResult,
        scannedAt: new Date().toISOString(),
        isSaved: savedList.includes(product.barcode),
      };

      // Remove previous duplicate of same barcode to keep history clean and recent on top
      const filtered = history.filter(h => h.barcode !== product.barcode);
      const updated = [newItem, ...filtered].slice(0, 50); // Keep last 50 scans
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return newItem;
    } catch (e) {
      console.error('Failed to add scan history item', e);
      return {
        id: `scan_${Date.now()}`,
        userId,
        barcode: product.barcode,
        product,
        scoreResult,
        scannedAt: new Date().toISOString(),
      };
    }
  },

  removeScanHistoryItem(id: string): void {
    try {
      const history = this.getScanHistory();
      const updated = history.filter(h => h.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to remove scan history item', e);
    }
  },

  clearScanHistory(): void {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.error('Failed to clear scan history', e);
    }
  },

  getSavedProductIds(): string[] {
    try {
      const data = localStorage.getItem(SAVED_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to get saved products', e);
    }
    return [];
  },

  toggleSaveProduct(barcode: string): boolean {
    try {
      const saved = this.getSavedProductIds();
      let updated: string[];
      let isSavedNow: boolean;
      if (saved.includes(barcode)) {
        updated = saved.filter(b => b !== barcode);
        isSavedNow = false;
      } else {
        updated = [barcode, ...saved];
        isSavedNow = true;
      }
      localStorage.setItem(SAVED_KEY, JSON.stringify(updated));

      // Update scan history saved flag as well
      const history = this.getScanHistory();
      const updatedHistory = history.map(h => 
        h.barcode === barcode ? { ...h, isSaved: isSavedNow } : h
      );
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

      return isSavedNow;
    } catch (e) {
      console.error('Failed to toggle save product', e);
      return false;
    }
  },

  isProductSaved(barcode: string): boolean {
    const saved = this.getSavedProductIds();
    return saved.includes(barcode);
  },

  deleteHealthData(): void {
    try {
      const profile = this.getUserProfile();
      if (profile) {
        profile.medicalConditions = [];
        profile.customConditions = '';
        profile.allergies = [];
        profile.intolerances = [];
        profile.dietaryPreference = 'No specific preference';
        this.saveUserProfile(profile);
      }
      this.clearScanHistory();
    } catch (e) {
      console.error('Failed to delete health data', e);
    }
  },

  deleteAccount(): void {
    try {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(HISTORY_KEY);
      localStorage.removeItem(SAVED_KEY);
      localStorage.removeItem(AUTH_KEY);
    } catch (e) {
      console.error('Failed to delete account', e);
    }
  }
};
