import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
} from 'react-native';
import { UserProfile } from '../types/user';
import { ScanHistoryItem } from '../types/scoring';
import { Badge } from '../components/Badge';

interface HomeScreenProps {
  user: UserProfile | null;
  recentScans: ScanHistoryItem[];
  savedCount: number;
  onScanClick: () => void;
  onProductClick: (item: ScanHistoryItem) => void;
  onProfileClick: () => void;
  onViewAllHistory: () => void;
  onViewSaved: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  recentScans,
  savedCount,
  onScanClick,
  onProductClick,
  onProfileClick,
  onViewAllHistory,
  onViewSaved,
}) => {
  const firstName = user?.name ? user.name.split(' ')[0] : 'Friend';
  const goodFits = recentScans.filter((s) => s.scoreResult.suitabilityStatus === 'Good Fit').length;
  const conflicts = recentScans.filter(
    (s) =>
      s.scoreResult.suitabilityStatus === 'Potential Dietary Conflict' ||
      s.scoreResult.suitabilityStatus === 'Not a Great Fit'
  ).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appTag}>FOOD HEALTH INTELLIGENCE</Text>
            <Text style={styles.greeting}>Hey, {firstName}</Text>
            <Text style={styles.subtitle}>Make smarter food choices.</Text>
          </View>
          <TouchableOpacity style={styles.avatar} onPress={onProfileClick}>
            <Text style={styles.avatarText}>{firstName.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Scanner Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTag}>PERSONALIZED FOOD SCANNER</Text>
          <Text style={styles.heroTitle}>Know What You're Eating.</Text>
          <Text style={styles.heroDesc}>
            Scan any packaged food to discover how it fits your health profile in seconds.
          </Text>

          <TouchableOpacity style={styles.scanBtn} onPress={onScanClick}>
            <Text style={styles.scanBtnIcon}>⚲</Text>
            <Text style={styles.scanBtnText}>Scan a Product</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{recentScans.length}</Text>
            <Text style={styles.statLabel}>Total Scans</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#4ADE80' }]}>{goodFits}</Text>
            <Text style={styles.statLabel}>Good Fits</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#F87171' }]}>{conflicts}</Text>
            <Text style={styles.statLabel}>To Watch</Text>
          </View>
        </View>

        {/* Recent Scans */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Scans</Text>
          {recentScans.length > 0 && (
            <TouchableOpacity onPress={onViewAllHistory}>
              <Text style={styles.seeAllText}>View All →</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentScans.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No Scans Yet</Text>
            <Text style={styles.emptyDesc}>Tap 'Scan a Product' to analyze packaged foods.</Text>
          </View>
        ) : (
          recentScans.slice(0, 4).map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.productRow}
              onPress={() => onProductClick(item)}
            >
              <Image source={{ uri: item.product.imageUrl }} style={styles.productThumb} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.productBrand}>{item.product.brand}</Text>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.product.productName}
                </Text>
                <View style={{ marginTop: 4 }}>
                  <Badge status={item.scoreResult.suitabilityStatus} size="sm" />
                </View>
              </View>
              <View style={styles.scoreBox}>
                <Text style={styles.scoreText}>
                  {item.scoreResult.overallScore.toFixed(1)}
                </Text>
                <Text style={styles.scoreMax}>/10</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        {/* Saved Shortcut */}
        {savedCount > 0 && (
          <TouchableOpacity style={styles.savedRow} onPress={onViewSaved}>
            <Text style={styles.savedTitle}>Saved Favorite Foods ({savedCount})</Text>
            <Text style={styles.seeAllText}>Open →</Text>
          </TouchableOpacity>
        )}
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
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appTag: {
    color: '#F26A0A',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  greeting: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 2,
  },
  subtitle: {
    color: '#888',
    fontSize: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1F1F1F',
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  heroCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 20,
    marginBottom: 16,
  },
  heroTag: {
    color: '#F26A0A',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  heroTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  heroDesc: {
    color: '#999',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 20,
  },
  scanBtn: {
    backgroundColor: '#F26A0A',
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  scanBtnIcon: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: 'bold',
  },
  scanBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#171717',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
  },
  statNum: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    color: '#777',
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  seeAllText: {
    color: '#F26A0A',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: '#171717',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#262626',
  },
  emptyTitle: {
    color: '#DDD',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyDesc: {
    color: '#777',
    fontSize: 11,
    marginTop: 4,
  },
  productRow: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  productThumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#000',
    marginRight: 12,
  },
  productBrand: {
    color: '#F26A0A',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  productName: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  scoreBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#121212',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2C2C2C',
  },
  scoreText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 13,
  },
  scoreMax: {
    color: '#777',
    fontSize: 9,
  },
  savedRow: {
    backgroundColor: '#171717',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#262626',
  },
  savedTitle: {
    color: '#DDD',
    fontSize: 12,
    fontWeight: '600',
  },
});
