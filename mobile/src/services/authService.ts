import AsyncStorage from '@react-native-async-storage/async-storage';
import { storageService, DEFAULT_USER_PROFILE } from './storageService';
import { UserProfile } from '../types/user';

const AUTH_KEY = 'snapsnack_mobile_auth_user';

export const authService = {
  async getCurrentSession() {
    try {
      const data = await AsyncStorage.getItem(AUTH_KEY);
      if (data) return JSON.parse(data);
    } catch (_) {}
    return null;
  },

  async signUp(name: string, email: string) {
    const session = {
      token: `jwt_${Date.now()}`,
      user: { id: `usr_${Date.now()}`, email, name },
    };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session));

    const existing = await storageService.getUserProfile();
    const newProfile: UserProfile = {
      id: session.user.id,
      name,
      email,
      age: existing?.age || 28,
      gender: existing?.gender || 'other',
      medicalConditions: existing?.medicalConditions || [],
      customConditions: existing?.customConditions || '',
      allergies: existing?.allergies || [],
      intolerances: existing?.intolerances || [],
      dietaryPreference: existing?.dietaryPreference || 'No specific preference',
      consentStatus: false,
      profileVersion: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await storageService.saveUserProfile(newProfile);
    return session;
  },

  async signIn(email: string) {
    const existing = await storageService.getUserProfile();
    const session = {
      token: `jwt_${Date.now()}`,
      user: { id: existing?.id || `usr_${Date.now()}`, email, name: existing?.name || email.split('@')[0] },
    };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  },

  async signOut() {
    await AsyncStorage.removeItem(AUTH_KEY);
  }
};
