import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { authService } from '../services/authService';

interface AuthScreenProps {
  onAuthSuccess: (isNewUser: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    if (isSignUp) {
      if (!name.trim() || !email.trim()) return;
      await authService.signUp(name.trim(), email.trim());
      onAuthSuccess(true);
    } else {
      if (!email.trim()) return;
      await authService.signIn(email.trim());
      onAuthSuccess(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.badgeIcon}>
            <Text style={{ fontSize: 22, color: '#FFF' }}>⚡</Text>
          </View>
          <Text style={styles.heading}>
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </Text>
          <Text style={styles.subheading}>
            {isSignUp
              ? 'Scan packaged food barcodes to discover how they fit your body.'
              : 'Log in to access your personalized health scores and scan history.'}
          </Text>
        </View>

        <View style={styles.card}>
          {isSignUp && (
            <View style={styles.field}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Alex Morgan"
                placeholderTextColor="#666"
                value={name}
                onChangeText={setName}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor="#666"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitBtnText}>
              {isSignUp ? 'Continue to Onboarding' : 'Log In'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => setIsSignUp(!isSignUp)}
        >
          <Text style={styles.toggleText}>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <Text style={{ color: '#F26A0A', fontWeight: 'bold' }}>
              {isSignUp ? 'Log In' : 'Sign Up'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
  },
  scroll: {
    padding: 24,
    justifyContent: 'center',
    flexGrow: 1,
  },
  header: {
    marginBottom: 24,
  },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F26A0A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
  },
  subheading: {
    fontSize: 13,
    color: '#888',
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#171717',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 20,
    gap: 16,
  },
  field: {},
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#CCC',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#202020',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFF',
    fontSize: 13,
  },
  submitBtn: {
    backgroundColor: '#F26A0A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  toggleRow: {
    marginTop: 24,
    alignItems: 'center',
  },
  toggleText: {
    color: '#888',
    fontSize: 12,
  },
});
