import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { UserProfile } from '../types/user';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

interface ProfileScreenProps {
  user: UserProfile | null;
  onProfileUpdated: (updated: UserProfile) => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  onProfileUpdated,
  onLogout,
}) => {
  const handleDeleteHealthData = () => {
    Alert.alert(
      'Delete Health Data',
      'Are you sure you want to delete all personal health conditions and history logs?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.deleteHealthData();
            const updated = await storageService.getUserProfile();
            if (updated) onProfileUpdated(updated);
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert('Delete Account', 'Permanently delete your profile and account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete Permanently',
        style: 'destructive',
        onPress: async () => {
          await storageService.deleteAccount();
          await authService.signOut();
          onLogout();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile & Settings</Text>
        <Text style={styles.subtitle}>On-Device Personal Food Intelligence</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user?.name || 'Alex Morgan'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'alex@example.com'}</Text>
            <Text style={styles.userMeta}>
              {user?.age} yrs old • {user?.gender} • {user?.dietaryPreference}
            </Text>
          </View>
        </View>

        {/* Health Conditions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Health Conditions</Text>
          <View style={styles.chipRow}>
            {user?.medicalConditions?.map((c) => (
              <View key={c} style={styles.chip}>
                <Text style={styles.chipText}>{c}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Allergies */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Monitored Allergies</Text>
          <View style={styles.chipRow}>
            {user?.allergies && user.allergies.length > 0 ? (
              user.allergies.map((a) => (
                <View key={a} style={[styles.chip, { backgroundColor: '#2C1616' }]}>
                  <Text style={[styles.chipText, { color: '#FCA5A5' }]}>{a}</Text>
                </View>
              ))
            ) : (
              <Text style={{ color: '#777', fontSize: 12 }}>None recorded</Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.actionRow} onPress={handleDeleteHealthData}>
            <Text style={{ color: '#F87171', fontWeight: '600', fontSize: 13 }}>
              Delete Health Data & Scan Logs
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionRow} onPress={handleDeleteAccount}>
            <Text style={{ color: '#EF4444', fontWeight: 'bold', fontSize: 13 }}>
              Delete Account Permanently
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionRow, { borderBottomWidth: 0 }]} onPress={onLogout}>
            <Text style={{ color: '#888', fontWeight: '600', fontSize: 13 }}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.medicalNotice}>
          Notice: SnapSnack scores are informational estimates and not medical diagnosis or safety guarantees.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
  },
  subtitle: {
    color: '#777',
    fontSize: 11,
    marginTop: 2,
  },
  scroll: {
    padding: 20,
    gap: 14,
  },
  userCard: {
    flexDirection: 'row',
    backgroundColor: '#171717',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F26A0A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  userName: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  userEmail: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  userMeta: {
    color: '#AAA',
    fontSize: 11,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  card: {
    backgroundColor: '#171717',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#261C14',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(242, 106, 10, 0.3)',
  },
  chipText: {
    color: '#FFA25B',
    fontSize: 11,
    fontWeight: '600',
  },
  actionRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#222',
  },
  medicalNotice: {
    color: '#666',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 10,
  },
});
