import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
import { categories as allCategories, products } from '@/data/products';
import type { Product } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';

const categoryIcons: Record<string, string> = {
  All: 'apps',
  Men: 'man',
  Women: 'woman',
  Kids: 'happy',
  Footwear: 'footsteps',
  Accessories: 'watch',
};

export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState('All');
  const [sortBy, setSortBy] = useState<string | null>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const filtered = useCallback(() => {
    let list = selected === 'All' ? [...products] : products.filter(p => p.category === selected);
    if (sortBy === 'low-high') list.sort((a, b) => a.discountPrice - b.discountPrice);
    if (sortBy === 'high-low') list.sort((a, b) => b.discountPrice - a.discountPrice);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [selected, sortBy]);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => <ProductCard product={item} />,
    []
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
      </View>

      <View style={styles.categoryGrid}>
        {allCategories.map(cat => (
          <Pressable
            key={cat}
            style={[styles.catCard, selected === cat && styles.catCardActive]}
            onPress={() => setSelected(cat)}
          >
            <Ionicons
              name={(categoryIcons[cat] || 'pricetag') as any}
              size={20}
              color={selected === cat ? Colors.white : Colors.primary}
            />
            <Text style={[styles.catText, selected === cat && styles.catTextActive]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sortRow}>
        <Text style={styles.resultCount}>{filtered().length} items</Text>
        <View style={styles.sortBtns}>
          {[
            { key: 'low-high', label: 'Price: Low' },
            { key: 'high-low', label: 'Price: High' },
            { key: 'rating', label: 'Rating' },
          ].map(s => (
            <Pressable
              key={s.key}
              style={[styles.sortChip, sortBy === s.key && styles.sortChipActive]}
              onPress={() => setSortBy(sortBy === s.key ? null : s.key)}
            >
              <Text style={[styles.sortChipText, sortBy === s.key && styles.sortChipTextActive]}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered()}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="shirt-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No products found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Poppins_700Bold',
    color: Colors.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 8,
  },
  catCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catText: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
  },
  catTextActive: {
    color: Colors.white,
  },
  sortRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultCount: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  sortBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortChipActive: {
    backgroundColor: Colors.surfaceAlt,
    borderColor: Colors.primary,
  },
  sortChipText: {
    fontSize: 11,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  sortChipTextActive: {
    color: Colors.primary,
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textTertiary,
  },
});
