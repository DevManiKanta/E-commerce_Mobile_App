import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, Platform, } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '@/constants/colors';
import { ensureCatalogLoaded, fetchAllProducts, getCatalogProducts, } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
export default function SearchScreen() {
    const insets = useSafeAreaInsets();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [recentSearches, setRecentSearches] = useState([]);
    const [sortBy, setSortBy] = useState(null);
    const [showResults, setShowResults] = useState(false);
    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [error, setError] = useState(null);
    const [catalogProducts, setCatalogProducts] = useState([]);
    const inputRef = useRef(null);
    const debounceRef = useRef(null);
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    useEffect(() => {
        AsyncStorage.getItem('recentSearches').then(data => {
            if (data)
                setRecentSearches(JSON.parse(data));
        });
        setTimeout(() => inputRef.current?.focus(), 300);
    }, []);
    const loadCatalog = useCallback(async (refresh = false) => {
        setLoadingCatalog(true);
        setError(null);
        try {
            if (refresh) {
                await fetchAllProducts();
            }
            else {
                await ensureCatalogLoaded();
            }
            setCatalogProducts(getCatalogProducts());
        }
        catch (err) {
            setCatalogProducts([]);
            setError('Unable to load products from API.');
            console.error('Search catalog load failed:', err);
        }
        finally {
            setLoadingCatalog(false);
        }
    }, []);
    useEffect(() => {
        loadCatalog();
    }, [loadCatalog]);
    const doSearch = useCallback((text) => {
        if (!text.trim()) {
            setResults([]);
            setShowResults(false);
            return;
        }
        const q = text.toLowerCase();
        let filtered = catalogProducts.filter(p => p.title.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q));
        if (sortBy === 'low-high')
            filtered.sort((a, b) => a.discountPrice - b.discountPrice);
        if (sortBy === 'high-low')
            filtered.sort((a, b) => b.discountPrice - a.discountPrice);
        if (sortBy === 'rating')
            filtered.sort((a, b) => b.rating - a.rating);
        setResults(filtered);
        setShowResults(true);
    }, [sortBy, catalogProducts]);
    const handleTextChange = useCallback((text) => {
        setQuery(text);
        if (debounceRef.current)
            clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => doSearch(text), 300);
    }, [doSearch]);
    const handleSubmit = useCallback(() => {
        if (!query.trim())
            return;
        doSearch(query);
        const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 8);
        setRecentSearches(updated);
        AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
    }, [query, recentSearches, doSearch]);
    const handleRecentSearch = useCallback((text) => {
        setQuery(text);
        doSearch(text);
    }, [doSearch]);
    const clearRecent = useCallback(() => {
        setRecentSearches([]);
        AsyncStorage.removeItem('recentSearches');
    }, []);
    const suggestions = query.trim()
        ? [...new Set(catalogProducts
                .filter(p => p.title.toLowerCase().includes(query.toLowerCase()) || p.brand.toLowerCase().includes(query.toLowerCase()))
                .map(p => p.title))].slice(0, 5)
        : [];
    const renderItem = useCallback(({ item }) => <ProductCard product={item}/>, []);
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.searchHeader}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text}/>
        </Pressable>
        <View style={styles.searchInputWrap}>
          <Feather name="search" size={18} color={Colors.textTertiary}/>
          <TextInput ref={inputRef} style={styles.searchInput} placeholder="Search for brands, products..." placeholderTextColor={Colors.textTertiary} value={query} onChangeText={handleTextChange} onSubmitEditing={handleSubmit} returnKeyType="search" autoCapitalize="none" autoCorrect={false}/>
          {query.length > 0 && (<Pressable onPress={() => { setQuery(''); setResults([]); setShowResults(false); }}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary}/>
            </Pressable>)}
        </View>
      </View>

      {!showResults && suggestions.length > 0 && (<View style={styles.suggestionsWrap}>
          {suggestions.map((s, i) => (<Pressable key={i} style={styles.suggestionRow} onPress={() => handleRecentSearch(s)}>
              <Feather name="search" size={16} color={Colors.textTertiary}/>
              <Text style={styles.suggestionText} numberOfLines={1}>{s}</Text>
            </Pressable>))}
        </View>)}

      {!showResults && suggestions.length === 0 && recentSearches.length > 0 && (<View style={styles.recentWrap}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>Recent Searches</Text>
            <Pressable onPress={clearRecent}>
              <Text style={styles.clearText}>Clear All</Text>
            </Pressable>
          </View>
          <View style={styles.recentChips}>
            {recentSearches.map((s, i) => (<Pressable key={i} style={styles.recentChip} onPress={() => handleRecentSearch(s)}>
                <Feather name="clock" size={14} color={Colors.textTertiary}/>
                <Text style={styles.recentChipText}>{s}</Text>
              </Pressable>))}
          </View>
        </View>)}

      {showResults && (<>
          <View style={styles.sortRow}>
            <Text style={styles.resultCount}>{results.length} results</Text>
            <View style={styles.sortBtns}>
              {[
                { key: 'low-high', label: 'Low' },
                { key: 'high-low', label: 'High' },
                { key: 'rating', label: 'Rating' },
            ].map(s => (<Pressable key={s.key} style={[styles.sortChip, sortBy === s.key && styles.sortChipActive]} onPress={() => {
                    const newSort = sortBy === s.key ? null : s.key;
                    setSortBy(newSort);
                    const q = query.toLowerCase();
                    let filtered = catalogProducts.filter(p => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
                    if (newSort === 'low-high')
                        filtered.sort((a, b) => a.discountPrice - b.discountPrice);
                    if (newSort === 'high-low')
                        filtered.sort((a, b) => b.discountPrice - a.discountPrice);
                    if (newSort === 'rating')
                        filtered.sort((a, b) => b.rating - a.rating);
                    setResults(filtered);
                }}>
                  <Text style={[styles.sortChipText, sortBy === s.key && styles.sortChipTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>))}
            </View>
          </View>
          <FlatList data={results} renderItem={renderItem} keyExtractor={item => item.id} numColumns={2} contentContainerStyle={styles.listContent} columnWrapperStyle={styles.columnWrapper} showsVerticalScrollIndicator={false} refreshing={loadingCatalog} onRefresh={() => loadCatalog(true)} ListHeaderComponent={error ? <Text style={styles.errorText}>{error}</Text> : null} ListEmptyComponent={<View style={styles.empty}>
                <Feather name="search" size={48} color={Colors.textTertiary}/>
                <Text style={styles.emptyText}>No results found</Text>
                <Text style={styles.emptySubtext}>Try a different search term</Text>
              </View>}/>
        </>)}
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    searchHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    backBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInputWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        fontFamily: 'Poppins_400Regular',
        color: Colors.text,
    },
    suggestionsWrap: {
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    suggestionText: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.text,
        flex: 1,
    },
    recentWrap: {
        padding: 16,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    recentTitle: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    clearText: {
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
        color: Colors.primary,
    },
    recentChips: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    recentChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    recentChipText: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
    },
    sortRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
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
        backgroundColor: Colors.surface,
    },
    sortChipActive: {
        backgroundColor: Colors.surfaceAlt,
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
        paddingBottom: 40,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    empty: {
        alignItems: 'center',
        paddingTop: 80,
        gap: 8,
    },
    emptyText: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    emptySubtext: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
    },
    errorText: {
        color: '#B00020',
        fontSize: 12,
        fontFamily: 'Poppins_500Medium',
        paddingHorizontal: 16,
        paddingTop: 8,
    },
});
