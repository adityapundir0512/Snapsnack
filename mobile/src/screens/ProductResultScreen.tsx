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
import { ProductData } from '../types/product';
import { HealthScoreResult } from '../types/scoring';
import { ScoreGauge } from '../components/ScoreGauge';
import { Badge } from '../components/Badge';

interface ProductResultScreenProps {
  product: ProductData;
  scoreResult: HealthScoreResult;
  isSaved: boolean;
  onBack: () => void;
  onSeeWhy: () => void;
  onToggleSave: () => void;
  onScanAnother: () => void;
}

export const ProductResultScreen: React.FC<ProductResultScreenProps> = ({
  product,
  scoreResult,
  isSaved,
  onBack,
  onSeeWhy,
  onToggleSave,
  onScanAnother,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navBtn} onPress={onBack}>
          <Text style={{ color: '#FFF', fontSize: 16 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>Health Assessment</Text>
        <TouchableOpacity
          style={[styles.navBtn, isSaved && styles.navBtnSaved]}
          onPress={onToggleSave}
        >
          <Text style={{ color: isSaved ? '#FFF' : '#888', fontSize: 16 }}>
            {isSaved ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Product Card */}
        <View style={styles.prodCard}>
          <Image source={{ uri: product.imageUrl }} style={styles.prodImg} />
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>{product.brand}</Text>
            <Text style={styles.name} numberOfLines={2}>
              {product.productName}
            </Text>
            <Text style={styles.category}>{product.category || 'Packaged Food'}</Text>
          </View>
        </View>

        {/* Score Card */}
        <View style={styles.scoreCard}>
          <View style={{ marginVertical: 10 }}>
            <ScoreGauge
              score={scoreResult.overallScore}
              suitabilityStatus={scoreResult.suitabilityStatus}
              size={150}
              strokeWidth={12}
            />
          </View>

          <View style={{ marginVertical: 8 }}>
            <Badge status={scoreResult.suitabilityStatus} size="lg" />
          </View>

          <Text style={styles.summaryText}>"{scoreResult.suitabilitySummary}"</Text>

          {/* Key Findings */}
          <View style={styles.findingsBox}>
            <Text style={styles.findingsTitle}>Key Findings For You:</Text>
            {scoreResult.keyReasons.slice(0, 3).map((r, i) => (
              <View key={i} style={styles.reasonRow}>
                <View style={styles.dot} />
                <Text style={styles.reasonText}>{r}</Text>
              </View>
            ))}
          </View>

          {/* Condition Alert if present */}
          {scoreResult.conditionWarnings.length > 0 && (
            <View style={styles.alertCard}>
              <Text style={styles.alertTitle}>
                ⚠️ {scoreResult.conditionWarnings[0].title}
              </Text>
              <Text style={styles.alertMessage}>
                {scoreResult.conditionWarnings[0].message}
              </Text>
            </View>
          )}

          {/* See Why Button */}
          <TouchableOpacity style={styles.seeWhyBtn} onPress={onSeeWhy}>
            <Text style={styles.seeWhyText}>See Why (Detailed Breakdown) →</Text>
          </TouchableOpacity>
        </View>

        {/* Scan Another */}
        <TouchableOpacity style={styles.scanAnotherBtn} onPress={onScanAnother}>
          <Text style={styles.scanAnotherText}>Scan Another Food Item</Text>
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
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#303030',
  },
  navBtnSaved: {
    backgroundColor: '#F26A0A',
    borderColor: '#F26A0A',
  },
  navTitle: {
    color: '#888',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  prodCard: {
    flexDirection: 'row',
    backgroundColor: '#171717',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  prodImg: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#000',
    marginRight: 14,
  },
  brand: {
    color: '#F26A0A',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  name: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  category: {
    color: '#777',
    fontSize: 11,
    marginTop: 2,
  },
  scoreCard: {
    backgroundColor: '#171717',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  summaryText: {
    color: '#CCC',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 16,
    paddingHorizontal: 10,
  },
  findingsBox: {
    width: '100%',
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: '#282828',
  },
  findingsTitle: {
    color: '#888',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#F26A0A',
    marginTop: 6,
    marginRight: 8,
  },
  reasonText: {
    color: '#DDD',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
  alertCard: {
    width: '100%',
    backgroundColor: '#281414',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  alertTitle: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  alertMessage: {
    color: '#DDD',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  seeWhyBtn: {
    width: '100%',
    backgroundColor: '#222',
    borderWidth: 1,
    borderColor: '#383838',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  seeWhyText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scanAnotherBtn: {
    backgroundColor: '#F26A0A',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  scanAnotherText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
