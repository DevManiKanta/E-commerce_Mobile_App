import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
  ActivityIndicator,
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { categories, banners, getPaginatedProducts } from '@/data/products';
import type { Product } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/ShimmerPlaceholder';
import { useCart } from '@/contexts/CartContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_GAP = 12;
const BANNER_PADDING = 16;
const BANNER_WIDTH = SCREEN_WIDTH - BANNER_PADDING * 2;
const BANNER_SNAP = BANNER_WIDTH + BANNER_GAP;
const BANNER_HEIGHT = 190;

function BannerCarousel() {
  const scrollRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % banners.length;
        scrollRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3500);
  }, []);

  useEffect(() => {
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [startAutoPlay]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const idx = Math.round(e.nativeEvent.contentOffset.x / BANNER_SNAP);
      setActiveIndex(idx);
      startAutoPlay();
    },
    [startAutoPlay]
  );

  const renderBanner = useCallback(
    ({ item: banner }: { item: (typeof banners)[0] }) => (
      <Pressable style={bannerStyles.bannerWrap} activeOpacity={0.95}>
        <Image
          source={{ uri: banner.image }}
          style={bannerStyles.bannerImage}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={[
            'rgba(0,0,0,0.05)',
            banner.colorStart + 'CC',
            banner.colorStart + 'EE',
          ]}
          locations={[0, 0.5, 1]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={bannerStyles.bannerGradient}
        />
        <View style={bannerStyles.bannerContent}>
          <View style={[bannerStyles.bannerBadge, { backgroundColor: banner.colorEnd + '40' }]}>
            <Ionicons name={banner.icon as any} size={12} color={Colors.white} />
            <Text style={bannerStyles.bannerBadgeText}>{banner.badge}</Text>
          </View>
          <Text style={bannerStyles.bannerTitle}>{banner.title}</Text>
          <Text style={bannerStyles.bannerSubtitle}>{banner.subtitle}</Text>
          <View style={bannerStyles.shopNowBtn}>
            <Text style={bannerStyles.shopNowText}>Shop Now</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.white} />
          </View>
        </View>
      </Pressable>
    ),
    []
  );

  return (
    <View style={bannerStyles.container}>
      <FlatList
        ref={scrollRef}
        data={banners}
        renderItem={renderBanner}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled={false}
        showsHorizontalScrollIndicator={false}
        snapToInterval={BANNER_SNAP}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScrollEnd}
        onScrollBeginDrag={() => {
          if (autoPlayRef.current) clearInterval(autoPlayRef.current);
        }}
        contentContainerStyle={bannerStyles.bannerList}
        ItemSeparatorComponent={() => <View style={{ width: BANNER_GAP }} />}
        getItemLayout={(_, index) => ({
          length: BANNER_WIDTH,
          offset: BANNER_SNAP * index,
          index,
        })}
      />
      <View style={bannerStyles.dotsRow}>
        {banners.map((_, i) => (
          <View
            key={i}
            style={[
              bannerStyles.dot,
              i === activeIndex && bannerStyles.dotActive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const bannerStyles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  bannerList: {
    paddingHorizontal: BANNER_PADDING,
  },
  bannerWrap: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.shimmer,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  bannerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  bannerContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  bannerBadgeText: {
    fontSize: 10,
    fontFamily: 'Poppins_700Bold',
    color: Colors.white,
    letterSpacing: 1,
  },
  bannerTitle: {
    fontSize: 26,
    fontFamily: 'Poppins_700Bold',
    color: Colors.white,
    lineHeight: 32,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  shopNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  shopNowText: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.white,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.borderDark,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 22,
    borderRadius: 4,
  },
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { totalItems: cartCount } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollY = useSharedValue(0);
  const loadingRef = useRef(false);

  const loadProducts = useCallback(
    (pageNum: number, category: string, reset: boolean = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      if (reset) setLoading(true);
      else setLoadingMore(true);

      setTimeout(() => {
        const result = getPaginatedProducts(pageNum, 6, category);
        if (reset) {
          setProductsList(result.data);
        } else {
          setProductsList(prev => [...prev, ...result.data]);
        }
        setHasMore(result.hasMore);
        setPage(pageNum);
        setLoading(false);
        setLoadingMore(false);
        loadingRef.current = false;
      }, 500);
    },
    []
  );

  useEffect(() => {
    loadProducts(1, selectedCategory, true);
  }, [selectedCategory, loadProducts]);

  const handleCategoryPress = useCallback((cat: string) => {
    setSelectedCategory(cat);
  }, []);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loadingRef.current) {
      loadProducts(page + 1, selectedCategory);
    }
  }, [hasMore, page, selectedCategory, loadProducts]);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollY.value = e.nativeEvent.contentOffset.y;
    },
    [scrollY]
  );

  const headerAnimStyle = useAnimatedStyle(() => {
    const translateY = interpolate(scrollY.value, [0, 100], [0, -10], Extrapolation.CLAMP);
    const opacity = interpolate(scrollY.value, [0, 80], [1, 0.9], Extrapolation.CLAMP);
    return { transform: [{ translateY }], opacity };
  });

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const renderItem = useCallback(
    ({ item, index }: { item: Product; index: number }) => (
      <ProductCard product={item} />
    ),
    []
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const ListHeader = (
    <View>
      <BannerCarousel />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {categories.map(cat => (
          <Pressable
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => handleCategoryPress(cat)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === cat && styles.categoryChipTextActive,
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Trending Now</Text>
        <Text style={styles.seeAll}>See All</Text>
      </View>
    </View>
  );

  const ListFooter = loadingMore ? (
    <View style={styles.loadingMore}>
      <ActivityIndicator size="small" color={Colors.primary} />
    </View>
  ) : null;

  const SkeletonGrid = (
    <View style={styles.skeletonGrid}>
      {[1, 2, 3, 4, 5, 6].map(i => (
        <ProductCardSkeleton key={i} />
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <Animated.View style={[styles.header, headerAnimStyle]}>
        <View style={styles.headerLeft}>
          <Ionicons name="storefront" size={24} color={Colors.primary} />
          <Text style={styles.logoText}>FashionHub</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            style={styles.headerBtn}
            onPress={() => router.push('/search')}
          >
            <Feather name="search" size={22} color={Colors.text} />
          </Pressable>
          <Pressable
            style={styles.headerBtn}
            onPress={() => router.push('/(tabs)/cart')}
          >
            <Ionicons name="bag-outline" size={22} color={Colors.text} />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </Animated.View>

      {loading ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
          {ListHeader}
          {SkeletonGrid}
        </ScrollView>
      ) : (
        <FlatList
          data={productsList}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          initialNumToRender={6}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== 'web'}
          contentInsetAdjustmentBehavior="automatic"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    color: Colors.primary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: Colors.white,
    fontSize: 9,
    fontFamily: 'Poppins_600SemiBold',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.primary,
  },
  categoryList: {
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderDark,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  categoryChipTextActive: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
