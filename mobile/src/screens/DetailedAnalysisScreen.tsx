import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { ProductData } from '../types/product';
import { HealthScoreResult } from '../types/scoring';
import { Badge } from '../components/Badge';

interface DetailedAnalysisScreenProps {
  product: ProductData;
  scoreResult: HealthScoreResult;
  onBack: () => void;
}

export const DetailedAnalysisScreen: React.FC<DetailedAnalysisScreenProps> = ({
  product,
  scoreResult,
  onBack,
}) => {
  const [perServing, setPerServing] = useState(false);
  const n = perServing && product.nutrientsPerServing ? product.nutrientsPerServing : product.nutrientsPer100g;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navBtn} onPress={onBack}>
          <Text style={{ color: '#FFF', fontSize: 16 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>Detailed Diagnostics</Text>
        <View style={styles.scorePill}>
          <Text style={styles.scorePillText}>{scoreResult.overallScore.toFixed(1)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Why this score */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Why {scoreResult.overallScore.toFixed(1)} / 10?</Text>
            <Badge status={scoreResult.suitabilityStatus} size="sm" />
          </View>

          {scoreResult.keyReasons.map((r, i) => (
            <View key={i} style={styles.reasonRow}>
              <Text style={{ color: '#F26A0A', marginRight: 8 }}>•</Text>
              <Text style={styles.reasonText}>{r}</Text>
            </View>
          ))}

          <View style={styles.engineFooter}>
            <Text style={styles.engineText}>
              Base Score: {scoreResult.baseNutritionScore.toFixed(1)} | Personal Adjustment:{' '}
              {scoreResult.personalizationAdjustment.toFixed(1)}
            </Text>
          </View>
        </View>

        {/* Warnings */}
        {scoreResult.conditionWarnings.length > 0 && (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { color: '#F87171', marginBottom: 10 }]}>
              Personalized Alerts ({scoreResult.conditionWarnings.length})
            </Text>
            {scoreResult.conditionWarnings.map((w, i) => (
              <View key={i} style={styles.warningItem}>
                <Text style={styles.warningHeading}>
                  {w.title} ({w.condition})
                </Text>
                <Text style={styles.warningMsg}>{w.message}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Nutrition Table */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Nutrition Breakdown</Text>
            <TouchableOpacity
              style={styles.toggleBtn}
              onPress={() => setPerServing(!perServing)}
            >
              <Text style={styles.toggleText}>{perServing ? 'Per Serving' : 'Per 100g'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Calories</Text>
            <Text style={styles.nutriVal}>{n.calories} kcal</Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Protein</Text>
            <Text style={styles.nutriVal}>{n.protein}g</Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Carbohydrates</Text>
            <Text style={styles.nutriVal}>{n.carbohydrates}g</Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={[styles.nutriLabel, { paddingLeft: 12 }]}>↳ Total Sugar</Text>
            <Text style={[styles.nutriVal, n.totalSugar > 15 && { color: '#F87171' }]}>
              {n.totalSugar}g
            </Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Total Fat</Text>
            <Text style={styles.nutriVal}>{n.totalFat}g</Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={[styles.nutriLabel, { paddingLeft: 12 }]}>↳ Saturated Fat</Text>
            <Text style={[styles.nutriVal, n.saturatedFat > 4 && { color: '#F87171' }]}>
              {n.saturatedFat}g
            </Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Sodium</Text>
            <Text style={[styles.nutriVal, n.sodium > 500 && { color: '#F87171' }]}>
              {n.sodium}mg
            </Text>
          </View>
          <View style={styles.nutriRow}>
            <Text style={styles.nutriLabel}>Dietary Fiber</Text>
            <Text style={[styles.nutriVal, (n.fiber || 0) >= 3 && { color: '#4ADE80' }]}>
              {n.fiber !== undefined ? `${n.fiber}g` : '—'}
            </Text>
          </View>
        </View>

        {/* Ingredient Tags */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>Ingredient Analysis</Text>
          <View style={styles.chipRow}>
            {scoreResult.ingredientHighlights.map((h, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>{h.tag}</Text>
              </View>
            ))}
          </View>

          {product.ingredientsText ? (
            <Text style={styles.ingText}>{product.ingredientsText}</Text>
          ) : null}
        </View>

        {/* Healthier Alternatives */}
        {scoreResult.recommendations.healthierAlternatives.length > 0 && (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { color: '#F26A0A', marginBottom: 10 }]}>
              Healthier Whole-Food Alternatives
            </Text>
            {scoreResult.recommendations.healthierAlternatives.map((alt, i) => (
              <View key={i} style={styles.altItem}>
                <Text style={{ color: '#F26A0A', marginRight: 8 }}>✓</Text>
                <Text style={styles.altText}>{alt}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Disclaimer */}
        <Text style={styles.disclaimer}>
          Informational estimate only. Not medical advice or a safety guarantee. Always verify physical packaging labels.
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
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#202020',
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  scorePill: {
    backgroundColor: '#1C1C1C',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  scorePillText: {
    color: '#F26A0A',
    fontWeight: '800',
    fontSize: 12,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  card: {
    backgroundColor: '#171717',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  reasonText: {
    color: '#CCC',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
  engineFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: '#242424',
  },
  engineText: {
    color: '#777',
    fontSize: 10,
  },
  warningItem: {
    backgroundColor: '#261414',
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  warningHeading: {
    color: '#FCA5A5',
    fontWeight: 'bold',
    fontSize: 11,
  },
  warningMsg: {
    color: '#E5D0D0',
    fontSize: 11,
    marginTop: 2,
  },
  toggleBtn: {
    backgroundColor: '#242424',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  toggleText: {
    color: '#F26A0A',
    fontSize: 11,
    fontWeight: '600',
  },
  nutriRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderColor: '#222',
  },
  nutriLabel: {
    color: '#BBB',
    fontSize: 12,
  },
  nutriVal: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    backgroundColor: '#242424',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chipText: {
    color: '#DDD',
    fontSize: 10,
    fontWeight: '600',
  },
  ingText: {
    color: '#888',
    fontSize: 11,
    lineHeight: 16,
    backgroundColor: '#121212',
    padding: 10,
    borderRadius: 10,
  },
  altItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#202020',
    padding: 10,
    borderRadius: 12,
    marginBottom: 6,
  },
  altText: {
    color: '#DDD',
    fontSize: 11,
    fontWeight: '500',
  },
  disclaimer: {
    color: '#666',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 10,
    paddingHorizontal: 10,
  },
});
