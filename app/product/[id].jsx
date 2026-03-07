import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Dimensions, Platform, ActivityIndicator, Alert, } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons, Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate, Extrapolation, } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { ensureCatalogLoaded, getCatalogProducts } from '@/data/products';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const insets = useSafeAreaInsets();
    const { addToCart, isInCart } = useCart();
    const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedColor, setSelectedColor] = useState(null);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [descExpanded, setDescExpanded] = useState(false);
    const [loading, setLoading] = useState(true);
    const scrollY = useSharedValue(0);
    const addToCartScale = useSharedValue(1);
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const [catalogProducts, setCatalogProducts] = useState(getCatalogProducts());
    useEffect(() => {
        let mounted = true;
        ensureCatalogLoaded()
            .then(() => {
            if (!mounted)
                return;
            setCatalogProducts(getCatalogProducts());
        })
            .catch(err => {
            console.error('Product catalog load failed:', err);
        })
            .finally(() => {
            if (mounted)
                setLoading(false);
        });
        return () => {
            mounted = false;
        };
    }, []);
    const product = catalogProducts.find(p => p.id === id);
    const wishlisted = product ? isInWishlist(product.id) : false;
    const inCart = product ? isInCart(product.id) : false;
    const headerAnimStyle = useAnimatedStyle(() => {
        const opacity = interpolate(scrollY.value, [0, 200], [0, 1], Extrapolation.CLAMP);
        return { opacity };
    });
    const addToCartAnimStyle = useAnimatedStyle(() => ({
        transform: [{ scale: addToCartScale.value }],
    }));
    const handleAddToCart = useCallback(() => {
        if (!product)
            return;
        if (!selectedSize) {
            Alert.alert('Select Size', 'Please select a size before adding to bag.');
            return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        addToCartScale.value = withSpring(0.9, { damping: 15 }, () => {
            addToCartScale.value = withSpring(1);
        });
        addToCart(product, selectedSize);
    }, [selectedSize, product, addToCart, addToCartScale]);
    const handleWishlist = useCallback(() => {
        if (!product)
            return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (wishlisted) {
            removeFromWishlist(product.id);
        }
        else {
            addToWishlist(product);
        }
    }, [wishlisted, product, addToWishlist, removeFromWishlist]);
    const handleImageScroll = useCallback((e) => {
        const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        setActiveImageIndex(idx);
    }, []);
    const handleScroll = useCallback((e) => {
        scrollY.value = e.nativeEvent.contentOffset.y;
    }, [scrollY]);
    if (loading) {
        return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.notFound}>
          <ActivityIndicator size="small" color={Colors.primary}/>
        </View>
      </View>);
    }
    if (!product) {
        return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Product not found</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.goBackText}>Go Back</Text>
          </Pressable>
        </View>
      </View>);
    }
    const discount = Math.round(((product.price - product.discountPrice) / product.price) * 100);
    const relatedProducts = catalogProducts
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 6);
    return (<View style={styles.container}>
      <Animated.View style={[
            styles.stickyHeader,
            { paddingTop: insets.top + webTopInset },
            headerAnimStyle,
        ]}>
        <Text style={styles.stickyTitle} numberOfLines={1}>
          {product.title}
        </Text>
      </Animated.View>

      <View style={[styles.topBar, { top: insets.top + webTopInset }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text}/>
        </Pressable>
        <View style={styles.topBarRight}>
          <Pressable style={styles.backBtn} onPress={handleWishlist}>
            <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={22} color={wishlisted ? Colors.primary : Colors.text}/>
          </Pressable>
          <Pressable style={styles.backBtn} onPress={() => router.push('/(tabs)/cart')}>
            <Ionicons name="bag-outline" size={22} color={Colors.text}/>
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} onScroll={handleScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.imageCarousel}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={handleImageScroll}>
            {product.images.map((uri, idx) => (<Image key={idx} source={{ uri }} style={styles.productImage} contentFit="cover" transition={200}/>))}
          </ScrollView>
          <View style={styles.imageDots}>
            {product.images.map((_, idx) => (<View key={idx} style={[styles.imageDot, idx === activeImageIndex && styles.imageDotActive]}/>))}
          </View>
        </View>

        <View style={styles.details}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.productTitle}>{product.title}</Text>

          <View style={styles.priceSection}>
            <Text style={styles.discountPrice}>
              {'\u20B9'}{product.discountPrice.toLocaleString()}
            </Text>
            <Text style={styles.originalPrice}>
              MRP {'\u20B9'}{product.price.toLocaleString()}
            </Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discount}% OFF</Text>
            </View>
          </View>

          <Text style={styles.taxInfo}>inclusive of all taxes</Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={Colors.star}/>
            <Text style={styles.ratingText}>{product.rating}</Text>
            <Text style={styles.ratingCount}>({Math.floor(product.rating * 234)} ratings)</Text>
          </View>

          <View style={styles.separator}/>

          <Text style={styles.sizeTitle}>Select Size</Text>
          <View style={styles.sizeRow}>
            {product.sizes.map(size => (<Pressable key={size} style={[styles.sizeChip, selectedSize === size && styles.sizeChipActive]} onPress={() => {
                Haptics.selectionAsync();
                setSelectedSize(size);
            }}>
                <Text style={[
                styles.sizeChipText,
                selectedSize === size && styles.sizeChipTextActive,
            ]}>
                  {size}
                </Text>
              </Pressable>))}
          </View>

          <View style={styles.separator}/>

          {product.colors && product.colors.length > 0 && (<>
              <Text style={styles.sizeTitle}>Select Color</Text>
              <View style={styles.colorRow}>
                {product.colors.map((color) => (<Pressable key={color.name} style={[
                    styles.colorChip,
                    selectedColor === color.name && styles.colorChipActive,
                ]} onPress={() => {
                    Haptics.selectionAsync();
                    setSelectedColor(color.name);
                }}>
                    <View style={[
                    styles.colorCircle,
                    { backgroundColor: color.hex },
                    color.hex === '#FFFFFF' && styles.colorCircleWhite,
                ]}/>
                    {selectedColor === color.name && (<View style={styles.colorCheckmark}>
                        <Ionicons name="checkmark" size={14} color={Colors.primary}/>
                      </View>)}
                  </Pressable>))}
              </View>
              <Text style={styles.selectedColorText}>
                {selectedColor || 'No color selected'}
              </Text>

              <View style={styles.separator}/>
            </>)}

          <Pressable onPress={() => setDescExpanded(!descExpanded)}>
            <View style={styles.descHeader}>
              <Text style={styles.descTitle}>Product Details</Text>
              <Ionicons name={descExpanded ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textSecondary}/>
            </View>
          </Pressable>
          {descExpanded && (<Text style={styles.descText}>{product.description}</Text>)}

          <View style={styles.separator}/>

          <View style={styles.deliveryRow}>
            <Feather name="truck" size={18} color={Colors.textSecondary}/>
            <View>
              <Text style={styles.deliveryTitle}>Free Delivery</Text>
              <Text style={styles.deliverySubtitle}>On orders above {'\u20B9'}999</Text>
            </View>
          </View>
          <View style={styles.deliveryRow}>
            <Feather name="refresh-cw" size={18} color={Colors.textSecondary}/>
            <View>
              <Text style={styles.deliveryTitle}>Easy Returns</Text>
              <Text style={styles.deliverySubtitle}>14 days return policy</Text>
            </View>
          </View>

          {relatedProducts.length > 0 && (<>
              <View style={styles.separator}/>
              <View style={styles.relatedHeader}>
                <Text style={styles.relatedTitle}>Similar Products</Text>
                <Text style={styles.relatedSubtitle}>You might also like</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.relatedProductsList}>
                {relatedProducts.map((item, index) => (<View key={item.id} style={styles.relatedProductWrapper}>
                    <Pressable style={styles.relatedProductCard} onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}>
                      <Image source={{ uri: item.images[0] }} style={styles.relatedProductImage} contentFit="cover" transition={200}/>
                      <View style={styles.relatedProductInfo}>
                        <Text style={styles.relatedProductBrand} numberOfLines={1}>
                          {item.brand}
                        </Text>
                        <Text style={styles.relatedProductTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <View style={styles.relatedProductPriceRow}>
                          <Text style={styles.relatedProductPrice}>
                            {'\u20B9'}{item.discountPrice.toLocaleString()}
                          </Text>
                          <Text style={styles.relatedProductOriginalPrice}>
                            {'\u20B9'}{item.price.toLocaleString()}
                          </Text>
                        </View>
                        <View style={styles.relatedProductRating}>
                          <Ionicons name="star" size={12} color={Colors.star}/>
                          <Text style={styles.relatedProductRatingText}>{item.rating}</Text>
                        </View>
                      </View>
                    </Pressable>
                  </View>))}
              </ScrollView>
            </>)}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 16) }]}>
        <Pressable style={[styles.wishlistBottomBtn, wishlisted && styles.wishlistBottomBtnActive]} onPress={handleWishlist}>
          <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={22} color={wishlisted ? Colors.primary : Colors.textSecondary}/>
        </Pressable>
        <AnimatedPressable style={[
            styles.addToCartBtn,
            inCart && styles.addToCartBtnInCart,
            addToCartAnimStyle,
        ]} onPress={inCart ? () => router.push('/(tabs)/cart') : handleAddToCart}>
          <Ionicons name={inCart ? 'bag-check' : 'bag-add-outline'} size={20} color={Colors.white}/>
          <Text style={styles.addToCartText}>
            {inCart ? 'Go to Bag' : 'Add to Bag'}
          </Text>
        </AnimatedPressable>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    stickyHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 5,
        backgroundColor: Colors.white,
        paddingBottom: 12,
        paddingHorizontal: 60,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    stickyTitle: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    topBar: {
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
    },
    topBarRight: {
        flexDirection: 'row',
        gap: 4,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    imageCarousel: {
        width: SCREEN_WIDTH,
        height: SCREEN_WIDTH * 1.1,
        backgroundColor: Colors.surface,
    },
    productImage: {
        width: SCREEN_WIDTH,
        height: SCREEN_WIDTH * 1.1,
    },
    imageDots: {
        position: 'absolute',
        bottom: 16,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
    },
    imageDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    imageDotActive: {
        backgroundColor: Colors.white,
        width: 20,
    },
    details: {
        padding: 16,
    },
    brand: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    productTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
        marginTop: 4,
    },
    priceSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 12,
    },
    discountPrice: {
        fontSize: 22,
        fontFamily: 'Poppins_700Bold',
        color: Colors.text,
    },
    originalPrice: {
        fontSize: 15,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        textDecorationLine: 'line-through',
    },
    discountBadge: {
        backgroundColor: '#FFF0F3',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
    },
    discountText: {
        fontSize: 12,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.primary,
    },
    taxInfo: {
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.success,
        marginTop: 4,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 10,
    },
    ratingText: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    ratingCount: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
    },
    separator: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 16,
    },
    sizeTitle: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 10,
    },
    sizeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    sizeChip: {
        minWidth: 48,
        height: 42,
        borderRadius: 21,
        borderWidth: 1.5,
        borderColor: Colors.borderDark,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 14,
    },
    sizeChipActive: {
        borderColor: Colors.primary,
        backgroundColor: '#FFF0F3',
    },
    sizeChipText: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    sizeChipTextActive: {
        color: Colors.primary,
        fontFamily: 'Poppins_600SemiBold',
    },
    colorRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    colorChip: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: Colors.borderDark,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    colorChipActive: {
        borderColor: Colors.primary,
        borderWidth: 2.5,
    },
    colorCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    colorCircleWhite: {
        borderWidth: 1,
        borderColor: Colors.borderDark,
    },
    colorCheckmark: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: Colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Colors.primary,
    },
    selectedColorText: {
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
        marginTop: 8,
    },
    descHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    descTitle: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    descText: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        lineHeight: 22,
        marginTop: 10,
    },
    deliveryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    deliveryTitle: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    deliverySubtitle: {
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
    },
    relatedHeader: {
        marginBottom: 16,
    },
    relatedTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    relatedSubtitle: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        marginTop: 2,
    },
    relatedProductsList: {
        paddingRight: 16,
        gap: 12,
    },
    relatedProductWrapper: {
        width: 160,
    },
    relatedProductCard: {
        backgroundColor: Colors.white,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    relatedProductImage: {
        width: '100%',
        height: 160,
        backgroundColor: Colors.shimmer,
    },
    relatedProductInfo: {
        padding: 12,
    },
    relatedProductBrand: {
        fontSize: 11,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    relatedProductTitle: {
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
        marginTop: 4,
        lineHeight: 18,
    },
    relatedProductPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
    },
    relatedProductPrice: {
        fontSize: 15,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    relatedProductOriginalPrice: {
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        textDecorationLine: 'line-through',
    },
    relatedProductRating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 6,
    },
    relatedProductRatingText: {
        fontSize: 12,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 8,
    },
    wishlistBottomBtn: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 1.5,
        borderColor: Colors.borderDark,
        justifyContent: 'center',
        alignItems: 'center',
    },
    wishlistBottomBtnActive: {
        borderColor: Colors.primary,
        backgroundColor: '#FFF0F3',
    },
    addToCartBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.primary,
    },
    addToCartBtnInCart: {
        backgroundColor: Colors.success,
    },
    addToCartText: {
        color: Colors.white,
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
    },
    notFound: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    notFoundText: {
        fontSize: 16,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
    },
    goBackText: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.primary,
    },
});
