import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform, ScrollView, Dimensions, } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, interpolate, Extrapolation, } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { fetchAllProducts, fetchLandingBanners } from '@/data/products';
import { ProductCard } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/ShimmerPlaceholder';
import { useCart } from '@/contexts/CartContext';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_GAP = 12;
const BANNER_HORIZONTAL_PADDING = 16;
const BANNER_WIDTH = SCREEN_WIDTH - BANNER_HORIZONTAL_PADDING * 2;
const BANNER_SNAP = BANNER_WIDTH + BANNER_GAP;
const BANNER_HEIGHT = 170;
const FALLBACK_SLIDES = [
    {
        id: 1,
        image: 'https://www.psrsilks.com/cdn/shop/files/shrestha_kanjivaram.webp?v=1741094440',
        tag: 'NEW COLLECTION 2026',
        title: 'The Art of',
        titleHighlight: 'Handwoven',
        titleEnd: 'Elegance',
        description: 'Discover our curated collection of pure silk sarees, handcrafted by master weavers from the heart of India.',
        primaryBtn: 'Explore Collection',
        secondaryBtn: 'New Arrivals',
        primaryLink: '/collections',
        secondaryLink: '/collections?filter=new',
    },
    {
        id: 2,
        image: 'https://www.psrsilks.com/cdn/shop/files/bridal.webp?v=1741094381&width=1920',
        tag: 'BRIDAL COLLECTION',
        title: 'Timeless',
        titleHighlight: 'Bridal',
        titleEnd: 'Splendor',
        description: 'Exquisite bridal sarees that blend tradition with contemporary elegance for your special day.',
        primaryBtn: 'Shop Bridal',
        secondaryBtn: 'View Collection',
        primaryLink: '/collections?category=bridal',
        secondaryLink: '/collections',
    },
    {
        id: 3,
        image: 'https://www.psrsilks.com/cdn/shop/files/smarthika_kanjivaram.webp?v=1741094492',
        tag: 'KANJIVARAM COLLECTION',
        title: 'Heritage',
        titleHighlight: 'Kanjivaram',
        titleEnd: 'Silk',
        description: 'Authentic Kanjivaram silk sarees woven with intricate designs and rich zari work.',
        primaryBtn: 'Explore Collection',
        secondaryBtn: 'Learn More',
        primaryLink: '/collections?category=kanjivaram',
        secondaryLink: '/about',
    },
    {
        id: 4,
        image: '/softsilk_saree.webp',
        tag: 'SOFT SILK COLLECTION',
        title: 'Luxurious',
        titleHighlight: 'Soft Silk',
        titleEnd: 'Drapes',
        description: 'Lightweight and elegant soft silk sarees perfect for any occasion.',
        primaryBtn: 'Shop Now',
        secondaryBtn: 'View All',
        primaryLink: '/collections?category=soft-silk',
        secondaryLink: '/collections',
    },
];
function BannerCarousel({ banners }) {
    const scrollRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const intervalRef = useRef(null);
    const startAutoPlay = useCallback(() => {
        if (intervalRef.current)
            clearInterval(intervalRef.current);
        if (banners.length <= 1)
            return;
        intervalRef.current = setInterval(() => {
            setActiveIndex(prev => {
                const next = (prev + 1) % banners.length;
                scrollRef.current?.scrollToIndex({ index: next, animated: true });
                return next;
            });
        }, 3500);
    }, [banners.length]);
    useEffect(() => {
        startAutoPlay();
        return () => {
            if (intervalRef.current)
                clearInterval(intervalRef.current);
        };
    }, [startAutoPlay]);
    const handleMomentumEnd = useCallback((e) => {
        const index = Math.round(e.nativeEvent.contentOffset.x / BANNER_SNAP);
        setActiveIndex(index);
        startAutoPlay();
    }, [startAutoPlay]);
    if (banners.length === 0)
        return null;
    return (<View style={styles.bannerSection}>
      <FlatList ref={scrollRef} data={banners} keyExtractor={item => item.id} horizontal showsHorizontalScrollIndicator={false} snapToInterval={BANNER_SNAP} decelerationRate="fast" contentContainerStyle={styles.bannerList} ItemSeparatorComponent={() => <View style={{ width: BANNER_GAP }}/>} onMomentumScrollEnd={handleMomentumEnd} onScrollBeginDrag={() => {
            if (intervalRef.current)
                clearInterval(intervalRef.current);
        }} getItemLayout={(_, index) => ({
            length: BANNER_WIDTH,
            offset: BANNER_SNAP * index,
            index,
        })} renderItem={({ item }) => (<Pressable style={styles.bannerCard}>
            <Image source={{ uri: item.image }} style={styles.bannerImage} contentFit="cover" transition={220}/>
            <View style={styles.bannerOverlay}/>
            <View style={styles.bannerContent}>
              <View style={styles.bannerBadge}>
                <Text style={styles.bannerBadgeText}>{item.badge}</Text>
              </View>
              <Text style={styles.bannerTitle}>{item.title}</Text>
              <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
            </View>
          </Pressable>)}/>

      <View style={styles.bannerDotsRow}>
        {banners.map((item, index) => (<View key={item.id} style={[styles.bannerDot, index === activeIndex && styles.bannerDotActive]}/>))}
      </View>
    </View>);
}
export default function HomeScreen() {
    const insets = useSafeAreaInsets();
    const { totalItems: cartCount } = useCart();
    const [allProducts, setAllProducts] = useState([]);
    const [landingBanners, setLandingBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const scrollY = useSharedValue(0);
    const mountedRef = useRef(true);
    const loadHomeData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [products, apiBanners] = await Promise.all([
                fetchAllProducts(),
                fetchLandingBanners().catch(() => []),
            ]);
            if (!mountedRef.current)
                return;
            setAllProducts(products);
            setLandingBanners(apiBanners);
        }
        catch (err) {
            if (!mountedRef.current)
                return;
            setAllProducts([]);
            setError('Unable to load products from API. Pull down to refresh.');
            console.error('Products fetch failed:', err);
        }
        finally {
            if (mountedRef.current) {
                setLoading(false);
            }
        }
    }, []);
    useEffect(() => {
        mountedRef.current = true;
        loadHomeData();
        return () => {
            mountedRef.current = false;
        };
    }, [loadHomeData]);
    const banners = useMemo(() => {
        if (landingBanners.length > 0) {
            return landingBanners.map(item => ({
                id: item.id,
                title: item.subtitle || item.title || 'Hamsini Silks',
                subtitle: item.smallText || item.title || 'Saree Collection',
                badge: item.title || 'COLLECTION',
                image: item.image,
            }));
        }
        const staticBanners = FALLBACK_SLIDES
            .filter(item => Boolean(item.image))
            .map(item => ({
            id: String(item.id),
            title: `${item.title} ${item.titleHighlight}`.trim(),
            subtitle: item.titleEnd || item.description,
            badge: item.tag,
            image: item.image,
        }));
        if (staticBanners.length > 0) {
            return staticBanners;
        }
        const allBannerImage = allProducts[0]?.images?.[0] ?? '';
        return allBannerImage
            ? [{
                    id: 'all',
                    title: 'All Products',
                    subtitle: `${allProducts.length} Products`,
                    badge: 'COLLECTION',
                    image: allBannerImage,
                }]
            : [];
    }, [allProducts, landingBanners]);
    const handleScroll = useCallback((e) => {
        scrollY.value = e.nativeEvent.contentOffset.y;
    }, [scrollY]);
    const headerAnimStyle = useAnimatedStyle(() => {
        const translateY = interpolate(scrollY.value, [0, 100], [0, -10], Extrapolation.CLAMP);
        const opacity = interpolate(scrollY.value, [0, 80], [1, 0.9], Extrapolation.CLAMP);
        return { transform: [{ translateY }], opacity };
    });
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const renderItem = useCallback(({ item }) => <ProductCard product={item}/>, []);
    const keyExtractor = useCallback((item) => item.id, []);
    const ListHeader = (<View>
      <BannerCarousel banners={banners}/>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All Products</Text>
        <Pressable onPress={loadHomeData}>
          <Text style={styles.seeAll}>Refresh</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>);
    const SkeletonGrid = (<View style={styles.skeletonGrid}>
      {[1, 2, 3, 4, 5, 6].map(i => (<ProductCardSkeleton key={i}/>))}
    </View>);
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}> 
      <Animated.View style={[styles.header, headerAnimStyle]}>
        <View style={styles.headerLeft}>
          <Image source={require('@/assets/images/icon.png')} style={styles.logoImage} contentFit="contain"/>
          <Text style={styles.logoText}>Eazy Biz Cart</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable style={styles.headerBtn} onPress={() => router.push('/search')}>
            <Feather name="search" size={22} color={Colors.text}/>
          </Pressable>
          <Pressable style={styles.headerBtn} onPress={() => router.push('/(tabs)/cart')}>
            <Ionicons name="bag-outline" size={22} color={Colors.text}/>
            {cartCount > 0 && (<View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>)}
          </Pressable>
        </View>
      </Animated.View>

      {loading ? (<ScrollView contentContainerStyle={{ paddingHorizontal: 16 }}>
          {ListHeader}
          {SkeletonGrid}
        </ScrollView>) : (<FlatList data={allProducts} renderItem={renderItem} keyExtractor={keyExtractor} numColumns={2} contentContainerStyle={styles.listContent} columnWrapperStyle={styles.columnWrapper} ListHeaderComponent={ListHeader} onScroll={handleScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} initialNumToRender={8} windowSize={5} removeClippedSubviews={Platform.OS !== 'web'} contentInsetAdjustmentBehavior="automatic" refreshing={loading} onRefresh={loadHomeData} ListEmptyComponent={<View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No products available right now.</Text>
            </View>}/>)}
    </View>);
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
    logoImage: {
        width: 40,
        height: 40,
    },
    logoText: {
        fontSize: 18,
        fontFamily: 'Poppins_700Bold',
        color: '#001F54',
        letterSpacing: 0.5,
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
    bannerSection: {
        marginTop: 16,
    },
    bannerList: {
        paddingHorizontal: BANNER_HORIZONTAL_PADDING,
    },
    bannerCard: {
        width: BANNER_WIDTH,
        height: BANNER_HEIGHT,
        borderRadius: 18,
        overflow: 'hidden',
        backgroundColor: Colors.shimmer,
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    bannerOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.33)',
    },
    bannerContent: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: 16,
        gap: 4,
    },
    bannerBadge: {
        alignSelf: 'flex-start',
        backgroundColor: Colors.white,
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    bannerBadgeText: {
        color: Colors.text,
        fontSize: 10,
        fontFamily: 'Poppins_600SemiBold',
    },
    bannerTitle: {
        color: Colors.white,
        fontSize: 22,
        fontFamily: 'Poppins_700Bold',
    },
    bannerSubtitle: {
        color: 'rgba(255,255,255,0.95)',
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
    },
    bannerDotsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
        gap: 7,
    },
    bannerDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: Colors.borderDark,
        opacity: 0.55,
    },
    bannerDotActive: {
        width: 22,
        opacity: 1,
        backgroundColor: Colors.primary,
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
    skeletonGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    errorText: {
        color: '#B00020',
        fontSize: 12,
        fontFamily: 'Poppins_500Medium',
        marginBottom: 6,
    },
    emptyState: {
        paddingVertical: 40,
        alignItems: 'center',
    },
    emptyStateText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontFamily: 'Poppins_500Medium',
    },
});
