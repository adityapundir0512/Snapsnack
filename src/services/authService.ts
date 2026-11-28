import { UserProfile } from '../types/user';
import { storageService, DEFAULT_USER_PROFILE } from './storageService';

const AUTH_USER_KEY = 'snapsnack_auth_user';

export interface AuthSession {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export const authService = {
  getCurrentSession(): AuthSession | null {
    try {
      const data = localStorage.getItem(AUTH_USER_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error('Failed to get auth session', e);
    }
    return null;
  },

  signUp(name: string, email: string, password: string): AuthSession {
    const session: AuthSession = {
      token: `jwt_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      user: {
        id: `usr_${Date.now()}`,
        email,
        name,
      },
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session));

    // Initialize or keep profile
    const existing = storageService.getUserProfile();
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
    storageService.saveUserProfile(newProfile);

    return session;
  },

  signIn(email: string, password: string): AuthSession {
    const existingProfile = storageService.getUserProfile();
    const session: AuthSession = {
      token: `jwt_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      user: {
        id: existingProfile?.id || `usr_${Date.now()}`,
        email,
        name: existingProfile?.name || email.split('@')[0],
      },
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session));
    return session;
  },

  signInWithGoogle(): AuthSession {
    const session: AuthSession = {
      token: `jwt_google_${Date.now()}`,
      user: {
        id: `usr_google_${Date.now()}`,
        email: 'user.google@gmail.com',
        name: 'Jordan Lee',
      },
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(session));

    if (!storageService.getUserProfile()) {
      storageService.saveUserProfile({
        ...DEFAULT_USER_PROFILE,
        id: session.user.id,
        name: 'Jordan Lee',
        email: 'user.google@gmail.com',
      });
    }

    return session;
  },

  signOut(): void {
    localStorage.removeItem(AUTH_USER_KEY);
  },

  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  }
};
