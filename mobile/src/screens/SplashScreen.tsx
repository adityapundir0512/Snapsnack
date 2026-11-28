import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoIcon}>⚡</Text>
      </View>
      <Text style={styles.title}>
        SNAP<Text style={{ color: '#F26A0A' }}>SNACK</Text>
      </Text>
      <Text style={styles.subtitle}>Personalized Food Health Intelligence</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0B',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: '#F26A0A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#F26A0A',
    shadowOpacity: 0.5,
    shadowRadius: 16,
  },
  logoIcon: {
    fontSize: 40,
    color: '#FFF',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: 0.8,
  },
});
