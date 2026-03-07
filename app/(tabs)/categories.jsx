import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform, ActivityIndicator, ScrollView, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
import { fetchCollectionByCategory, fetchMenuCategories, toCategorySlug, } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
export default function CategoriesScreen() {
    const insets = useSafeAreaInsets();
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const [menuGroups, setMenuGroups] = useState([]);
    const [selectedGroupKey, setSelectedGroupKey] = useState(null);
    const [selectedSubcategorySlug, setSelectedSubcategorySlug] = useState(null);
    const [products, setProducts] = useState([]);
    const [sortBy, setSortBy] = useState(null);
    const [loadingMenu, setLoadingMenu] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [menuError, setMenuError] = useState(null);
    const [productsError, setProductsError] = useState(null);
    const requestIdRef = useRef(0);
    const loadProductsForSubcategory = useCallback(async (subcategorySlug) => {
        const requestId = ++requestIdRef.current;
        setLoadingProducts(true);
        setProductsError(null);
        try {
            const items = await fetchCollectionByCategory(subcategorySlug);
            if (requestId !== requestIdRef.current)
                return;
            setProducts(items);
        }
        catch (err) {
            if (requestId !== requestIdRef.current)
                return;
            setProducts([]);
            setProductsError('Unable to load subcategory products from API.');
            console.error('Collections fetch failed:', err);
        }
        finally {
            if (requestId === requestIdRef.current) {
                setLoadingProducts(false);
            }
        }
    }, []);
    const loadMenu = useCallback(async () => {
        setLoadingMenu(true);
        setMenuError(null);
        try {
            const groups = await fetchMenuCategories();
            setMenuGroups(groups);
            if (groups.length === 0) {
                setSelectedGroupKey(null);
                setSelectedSubcategorySlug(null);
                return null;
            }
            const nextGroupKey = selectedGroupKey && groups.some(group => group.key === selectedGroupKey)
                ? selectedGroupKey
                : groups[0].key;
            const activeGroup = groups.find(group => group.key === nextGroupKey) ?? groups[0];
            const activeItems = activeGroup.items ?? [];
            const existingSubcategoryStillValid = selectedSubcategorySlug &&
                activeItems.some(item => toCategorySlug(item) === selectedSubcategorySlug);
            const nextSubcategorySlug = existingSubcategoryStillValid
                ? selectedSubcategorySlug
                : activeItems[0]
                    ? toCategorySlug(activeItems[0])
                    : null;
            setSelectedGroupKey(nextGroupKey);
            setSelectedSubcategorySlug(nextSubcategorySlug);
            return nextSubcategorySlug;
        }
        catch (err) {
            setMenuGroups([]);
            setSelectedGroupKey(null);
            setSelectedSubcategorySlug(null);
            setProducts([]);
            setMenuError('Unable to load categories menu from API.');
            console.error('Menu fetch failed:', err);
            return null;
        }
        finally {
            setLoadingMenu(false);
        }
    }, [selectedGroupKey, selectedSubcategorySlug]);
    useEffect(() => {
        let mounted = true;
        (async () => {
            const slug = await loadMenu();
            if (!mounted || !slug)
                return;
            await loadProductsForSubcategory(slug);
        })();
        return () => {
            mounted = false;
            requestIdRef.current += 1;
        };
    }, [loadMenu, loadProductsForSubcategory]);
    const selectedGroup = useMemo(() => menuGroups.find(group => group.key === selectedGroupKey) ?? null, [menuGroups, selectedGroupKey]);
    const subcategoryOptions = useMemo(() => (selectedGroup?.items ?? []).map(label => ({
        label,
        slug: toCategorySlug(label),
    })), [selectedGroup]);
    const selectedSubcategoryLabel = useMemo(() => subcategoryOptions.find(option => option.slug === selectedSubcategorySlug)?.label ?? 'Products', [subcategoryOptions, selectedSubcategorySlug]);
    const sortedProducts = useMemo(() => {
        const list = [...products];
        if (sortBy === 'low-high')
            list.sort((a, b) => a.discountPrice - b.discountPrice);
        if (sortBy === 'high-low')
            list.sort((a, b) => b.discountPrice - a.discountPrice);
        if (sortBy === 'rating')
            list.sort((a, b) => b.rating - a.rating);
        return list;
    }, [products, sortBy]);
    const handleGroupPress = useCallback(async (group) => {
        setSelectedGroupKey(group.key);
        const firstItem = group.items[0];
        const nextSlug = firstItem ? toCategorySlug(firstItem) : null;
        setSelectedSubcategorySlug(nextSlug);
        if (nextSlug) {
            await loadProductsForSubcategory(nextSlug);
        }
        else {
            setProducts([]);
        }
    }, [loadProductsForSubcategory]);
    const handleSubcategoryPress = useCallback(async (subcategorySlug) => {
        setSelectedSubcategorySlug(subcategorySlug);
        await loadProductsForSubcategory(subcategorySlug);
    }, [loadProductsForSubcategory]);
    const handleRefresh = useCallback(async () => {
        const slug = await loadMenu();
        if (slug) {
            await loadProductsForSubcategory(slug);
        }
    }, [loadMenu, loadProductsForSubcategory]);
    const renderItem = useCallback(({ item }) => <ProductCard product={item}/>, []);
    const header = (<View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Main Categories</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.menuGroupList}>
        {menuGroups.map(group => (<Pressable key={group.key} style={[styles.groupChip, selectedGroupKey === group.key && styles.groupChipActive]} onPress={() => handleGroupPress(group)}>
            <Text style={[styles.groupChipText, selectedGroupKey === group.key && styles.groupChipTextActive]}>
              {group.label}
            </Text>
          </Pressable>))}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Sub Categories</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.menuGroupList}>
        {subcategoryOptions.map(option => (<Pressable key={option.slug} style={[
                styles.subcategoryChip,
                selectedSubcategorySlug === option.slug && styles.subcategoryChipActive,
            ]} onPress={() => handleSubcategoryPress(option.slug)}>
            <Text style={[
                styles.subcategoryChipText,
                selectedSubcategorySlug === option.slug && styles.subcategoryChipTextActive,
            ]}>
              {option.label}
            </Text>
          </Pressable>))}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={styles.resultCount}>
          {selectedSubcategoryLabel} ({sortedProducts.length})
        </Text>
        <View style={styles.sortBtns}>
          {[
            { key: 'low-high', label: 'Price: Low' },
            { key: 'high-low', label: 'Price: High' },
            { key: 'rating', label: 'Rating' },
        ].map(option => (<Pressable key={option.key} style={[styles.sortChip, sortBy === option.key && styles.sortChipActive]} onPress={() => setSortBy(sortBy === option.key ? null : option.key)}>
              <Text style={[styles.sortChipText, sortBy === option.key && styles.sortChipTextActive]}>
                {option.label}
              </Text>
            </Pressable>))}
        </View>
      </View>

      {(menuError || productsError) ? (<View style={styles.errorWrap}>
          <Text style={styles.errorText}>{menuError || productsError}</Text>
        </View>) : null}
    </View>);
    const isRefreshing = loadingMenu || loadingProducts;
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Categories</Text>
      </View>

      <FlatList data={sortedProducts} renderItem={renderItem} keyExtractor={item => item.id} numColumns={2} contentContainerStyle={styles.listContent} columnWrapperStyle={styles.columnWrapper} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="automatic" refreshing={isRefreshing} onRefresh={handleRefresh} ListHeaderComponent={header} ListEmptyComponent={<View style={styles.empty}>
            {isRefreshing ? (<ActivityIndicator size="small" color={Colors.primary}/>) : (<>
                <Ionicons name="shirt-outline" size={48} color={Colors.textTertiary}/>
                <Text style={styles.emptyText}>No products found in this subcategory.</Text>
              </>)}
          </View>}/>
    </View>);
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
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    sectionHeader: {
        marginTop: 16,
        marginBottom: 10,
        paddingHorizontal: 6,
    },
    sectionTitle: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    menuGroupList: {
        gap: 8,
        paddingHorizontal: 6,
        paddingBottom: 4,
    },
    groupChip: {
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 18,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    groupChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    groupChipText: {
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    groupChipTextActive: {
        color: Colors.white,
    },
    subcategoryChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
        backgroundColor: Colors.white,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    subcategoryChipActive: {
        backgroundColor: Colors.surfaceAlt,
        borderColor: Colors.primary,
    },
    subcategoryChipText: {
        fontSize: 12,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
    },
    subcategoryChipTextActive: {
        color: Colors.primary,
    },
    sortRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingTop: 14,
        paddingBottom: 8,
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
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    errorWrap: {
        paddingHorizontal: 8,
        paddingBottom: 8,
    },
    errorText: {
        color: '#B00020',
        fontSize: 12,
        fontFamily: 'Poppins_500Medium',
    },
});
