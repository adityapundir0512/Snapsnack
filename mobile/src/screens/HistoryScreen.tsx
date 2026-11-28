import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { ScanHistoryItem } from '../types/scoring';
import { Badge } from '../components/Badge';

interface HistoryScreenProps {
  history: ScanHistoryItem[];
  onProductClick: (item: ScanHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onScanClick: () => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  onProductClick,
  onDeleteItem,
  onClearAll,
  onScanClick,
}) => {
  const [filter, setFilter] = useState<'All' | 'Good Fit' | 'Not a Great Fit'>('All');
  const [search, setSearch] = useState('');

  const filtered = history.filter((item) => {
    if (filter === 'Good Fit' && item.scoreResult.suitabilityStatus !== 'Good Fit') return false;
    if (
      filter === 'Not a Great Fit' &&
      item.scoreResult.suitabilityStatus !== 'Not a Great Fit' &&
      item.scoreResult.suitabilityStatus !== 'Potential Dietary Conflict'
    )
      return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.product.productName.toLowerCase().includes(q) ||
        item.product.brand.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Scan History</Text>
          <Text style={styles.subtitle}>{history.length} items logged</Text>
        </View>
        {history.length > 0 && (
          <TouchableOpacity onPress={onClearAll}>
            <Text style={{ color: '#EF4444', fontSize: 12 }}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.searchBox}>
        <TextInput
          placeholder="Search products..."
          placeholderTextColor="#666"
          value={search}
          onChangeText={setSearch}
          style={styles.input}
        />
      </View>

      <View style={styles.filterRow}>
        {(['All', 'Good Fit', 'Not a Great Fit'] as const).map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[styles.filterChip, filter === opt && styles.filterChipActive]}
            onPress={() => setFilter(opt)}
          >
            <Text style={[styles.filterChipText, filter === opt && { color: '#FFF' }]}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No Scans Found</Text>
            <TouchableOpacity style={styles.scanBtn} onPress={onScanClick}>
              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Scan a Product</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.itemRow}
              onPress={() => onProductClick(item)}
            >
              <Image source={{ uri: item.product.imageUrl }} style={styles.itemImg} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.itemBrand}>{item.product.brand}</Text>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.product.productName}
                </Text>
                <View style={{ marginTop: 4 }}>
                  <Badge status={item.scoreResult.suitabilityStatus} size="sm" />
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={styles.scoreText}>
                  {item.scoreResult.overallScore.toFixed(1)}/10
                </Text>
                <TouchableOpacity onPress={() => onDeleteItem(item.id)}>
                  <Text style={{ color: '#777', fontSize: 11 }}>Remove</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 6,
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
  searchBox: {
    paddingHorizontal: 20,
    marginVertical: 10,
  },
  input: {
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    padding: 10,
    color: '#FFF',
    fontSize: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1C1C1C',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  filterChipActive: {
    backgroundColor: '#F26A0A',
    borderColor: '#F26A0A',
  },
  filterChipText: {
    color: '#888',
    fontSize: 11,
    fontWeight: '600',
  },
  scroll: {
    padding: 20,
    paddingBottom: 40,
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    backgroundColor: '#171717',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  itemImg: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#000',
    marginRight: 12,
  },
  itemBrand: {
    color: '#F26A0A',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemName: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  scoreText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#888',
    fontSize: 14,
    marginBottom: 14,
  },
  scanBtn: {
    backgroundColor: '#F26A0A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
});
