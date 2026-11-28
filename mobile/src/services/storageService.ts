import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types/user';
import { ScanHistoryItem, HealthScoreResult } from '../types/scoring';
import { ProductData } from '../types/product';

const PROFILE_KEY = 'snapsnack_mobile_user_profile';
const HISTORY_KEY = 'snapsnack_mobile_scan_history';
const SAVED_KEY = 'snapsnack_mobile_saved_products';
const AUTH_KEY = 'snapsnack_mobile_auth_user';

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
  async getUserProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(PROFILE_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Failed to get user profile', e);
    }
    return null;
  },

  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      const updated = {
        ...profile,
        updatedAt: new Date().toISOString(),
        profileVersion: (profile.profileVersion || 1) + 1,
      };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save user profile', e);
    }
  },

  async getScanHistory(): Promise<ScanHistoryItem[]> {
    try {
      const data = await AsyncStorage.getItem(HISTORY_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Failed to get scan history', e);
    }
    return [];
  },

  async addScanHistoryItem(product: ProductData, scoreResult: HealthScoreResult, userId: string = 'usr_default'): Promise<ScanHistoryItem> {
    const history = await this.getScanHistory();
    const saved = await this.getSavedProductIds();

    const newItem: ScanHistoryItem = {
      id: `scan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      barcode: product.barcode,
      product,
      scoreResult,
      scannedAt: new Date().toISOString(),
      isSaved: saved.includes(product.barcode),
    };

    const filtered = history.filter(h => h.barcode !== product.barcode);
    const updated = [newItem, ...filtered].slice(0, 50);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return newItem;
  },

  async removeScanHistoryItem(id: string): Promise<void> {
    const history = await this.getScanHistory();
    const updated = history.filter(h => h.id !== id);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  },

  async clearScanHistory(): Promise<void> {
    await AsyncStorage.removeItem(HISTORY_KEY);
  },

  async getSavedProductIds(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(SAVED_KEY);
      if (data) return JSON.parse(data);
    } catch (_) {}
    return [];
  },

  async toggleSaveProduct(barcode: string): Promise<boolean> {
    const saved = await this.getSavedProductIds();
    let updated: string[];
    let isSavedNow: boolean;
    if (saved.includes(barcode)) {
      updated = saved.filter(b => b !== barcode);
      isSavedNow = false;
    } else {
      updated = [barcode, ...saved];
      isSavedNow = true;
    }
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(updated));
    return isSavedNow;
  },

  async deleteHealthData(): Promise<void> {
    const profile = await this.getUserProfile();
    if (profile) {
      profile.medicalConditions = [];
      profile.customConditions = '';
      profile.allergies = [];
      profile.intolerances = [];
      profile.dietaryPreference = 'No specific preference';
      await this.saveUserProfile(profile);
    }
    await this.clearScanHistory();
  },

  async deleteAccount(): Promise<void> {
    await AsyncStorage.multiRemove([PROFILE_KEY, HISTORY_KEY, SAVED_KEY, AUTH_KEY]);
  }
};
