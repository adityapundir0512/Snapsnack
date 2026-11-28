import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SuitabilityStatus } from '../types/scoring';

interface ScoreGaugeProps {
  score: number;
  suitabilityStatus: SuitabilityStatus;
  size?: number;
  strokeWidth?: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  suitabilityStatus,
  size = 140,
  strokeWidth = 11,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedScore = Math.max(1, Math.min(10, score));
  const progressPercent = ((normalizedScore - 1) / 9) * 100;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const getColor = () => {
    if (suitabilityStatus === 'Potential Dietary Conflict') return '#EF4444';
    if (normalizedScore >= 7.5) return '#F26A0A';
    if (normalizedScore >= 5.5) return '#F59E0B';
    return '#EF4444';
  };

  const strokeColor = getColor();

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#262626"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </Svg>

      <View style={styles.centerText}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreNumber}>{normalizedScore.toFixed(1)}</Text>
          <Text style={styles.scoreMax}>/10</Text>
        </View>
        <Text style={styles.scoreLabel}>Health Score</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F5F5F5',
  },
  scoreMax: {
    fontSize: 14,
    fontWeight: '600',
    color: '#929292',
    marginLeft: 2,
  },
  scoreLabel: {
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: '#888888',
    letterSpacing: 0.8,
    marginTop: 2,
  },
});
