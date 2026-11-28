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
import { ScanHistoryItem } from '../types/scoring';
import { Badge } from '../components/Badge';

interface SavedScreenProps {
  savedItems: ScanHistoryItem[];
  onProductClick: (item: ScanHistoryItem) => void;
  onRemoveSaved: (barcode: string) => void;
  onScanClick: () => void;
}

export const SavedScreen: React.FC<SavedScreenProps> = ({
  savedItems,
  onProductClick,
  onRemoveSaved,
  onScanClick,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Foods</Text>
        <Text style={styles.subtitle}>{savedItems.length} bookmarked items</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {savedItems.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No Saved Foods</Text>
            <Text style={styles.emptyDesc}>
              Tap the bookmark icon on any product analysis to save items to your favorites list.
            </Text>
            <TouchableOpacity style={styles.scanBtn} onPress={onScanClick}>
              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Scan a Product</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedItems.map((item) => (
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
                <TouchableOpacity onPress={() => onRemoveSaved(item.barcode)}>
                  <Text style={{ color: '#EF4444', fontSize: 11 }}>Remove</Text>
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
    color: '#DDD',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyDesc: {
    color: '#777',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
  },
  scanBtn: {
    backgroundColor: '#F26A0A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
});
