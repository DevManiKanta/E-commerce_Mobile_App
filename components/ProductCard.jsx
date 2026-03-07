import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useWishlist } from '@/contexts/WishlistContext';
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 36) / 2;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export const ProductCard = React.memo(function ProductCard({ product }) {
    const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
    const scale = useSharedValue(1);
    const wishlisted = isInWishlist(product.id);
    const discount = Math.round(((product.price - product.discountPrice) / product.price) * 100);
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));
    const handlePress = useCallback(() => {
        scale.value = withSpring(0.95, { damping: 15 }, () => {
            scale.value = withSpring(1);
        });
        router.push({ pathname: '/product/[id]', params: { id: product.id } });
    }, [product.id, scale]);
    const handleWishlist = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (wishlisted) {
            removeFromWishlist(product.id);
        }
        else {
            addToWishlist(product);
        }
    }, [wishlisted, product, addToWishlist, removeFromWishlist]);
    return (<AnimatedPressable style={[styles.card, animatedStyle]} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.images[0] }} style={styles.image} contentFit="cover" transition={200}/>
        <Pressable style={styles.wishlistBtn} onPress={handleWishlist} hitSlop={8}>
          <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={20} color={wishlisted ? Colors.primary : Colors.textSecondary}/>
        </Pressable>
        {discount > 0 && (<View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>)}
      </View>
      <View style={styles.info}>
        <Text style={styles.brand} numberOfLines={1}>{product.brand}</Text>
        <Text style={styles.title} numberOfLines={1}>{product.title}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.discountPrice}>
            {'\u20B9'}{product.discountPrice.toLocaleString()}
          </Text>
          <Text style={styles.originalPrice}>
            {'\u20B9'}{product.price.toLocaleString()}
          </Text>
        </View>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color={Colors.star}/>
          <Text style={styles.rating}>{product.rating}</Text>
        </View>
      </View>
    </AnimatedPressable>);
});
const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        margin: 6,
        borderRadius: 16,
        backgroundColor: Colors.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden',
    },
    imageContainer: {
        width: '100%',
        height: 180,
        backgroundColor: Colors.surface,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    wishlistBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    discountBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        backgroundColor: Colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 4,
    },
    discountText: {
        color: Colors.white,
        fontSize: 10,
        fontFamily: 'Poppins_600SemiBold',
        letterSpacing: 0.5,
    },
    info: {
        padding: 10,
    },
    brand: {
        fontSize: 11,
        color: Colors.textTertiary,
        fontFamily: 'Poppins_500Medium',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    title: {
        fontSize: 13,
        color: Colors.text,
        fontFamily: 'Poppins_500Medium',
        marginTop: 2,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    discountPrice: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    originalPrice: {
        fontSize: 12,
        color: Colors.textTertiary,
        textDecorationLine: 'line-through',
        fontFamily: 'Poppins_400Regular',
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        marginTop: 4,
    },
    rating: {
        fontSize: 11,
        color: Colors.textSecondary,
        fontFamily: 'Poppins_500Medium',
    },
});
