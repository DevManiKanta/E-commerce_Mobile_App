import React, { useCallback } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Platform, Dimensions, } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;
const WishlistItem = React.memo(function WishlistItem({ item }) {
    const { removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();
    const discount = Math.round(((item.price - item.discountPrice) / item.price) * 100);
    const handleMoveToCart = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        addToCart(item, item.sizes[0]);
        removeFromWishlist(item.id);
    }, [item, addToCart, removeFromWishlist]);
    return (<Pressable style={styles.card} onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}>
      <View style={styles.imageWrap}>
        <Image source={{ uri: item.images[0] }} style={styles.image} contentFit="cover"/>
        <Pressable style={styles.removeBtn} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            removeFromWishlist(item.id);
        }} hitSlop={8}>
          <Ionicons name="close" size={16} color={Colors.textSecondary}/>
        </Pressable>
        {discount > 0 && (<View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>)}
      </View>
      <View style={styles.info}>
        <Text style={styles.brand} numberOfLines={1}>{item.brand}</Text>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{'\u20B9'}{item.discountPrice.toLocaleString()}</Text>
          <Text style={styles.oldPrice}>{'\u20B9'}{item.price.toLocaleString()}</Text>
        </View>
      </View>
      <Pressable style={styles.moveToCart} onPress={handleMoveToCart}>
        <Ionicons name="bag-add-outline" size={14} color={Colors.primary}/>
        <Text style={styles.moveText}>Move to Bag</Text>
      </Pressable>
    </Pressable>);
});
export default function WishlistScreen() {
    const insets = useSafeAreaInsets();
    const { items } = useWishlist();
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const renderItem = useCallback(({ item }) => <WishlistItem item={item}/>, []);
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wishlist</Text>
        <Text style={styles.count}>{items.length} items</Text>
      </View>

      <FlatList data={items} renderItem={renderItem} keyExtractor={item => item.id} numColumns={2} contentContainerStyle={styles.listContent} columnWrapperStyle={styles.columnWrapper} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="automatic" ListEmptyComponent={<View style={styles.empty}>
            <Ionicons name="heart-outline" size={56} color={Colors.textTertiary}/>
            <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
            <Text style={styles.emptySubtitle}>Save items you love to buy them later</Text>
            <Pressable style={styles.shopBtn} onPress={() => router.push('/(tabs)')}>
              <Text style={styles.shopBtnText}>Start Shopping</Text>
            </Pressable>
          </View>}/>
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
    headerTitle: {
        fontSize: 22,
        fontFamily: 'Poppins_700Bold',
        color: Colors.text,
    },
    count: {
        fontSize: 13,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
    },
    listContent: {
        padding: 10,
        paddingBottom: 100,
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    card: {
        width: CARD_WIDTH,
        margin: 6,
        borderRadius: 16,
        backgroundColor: Colors.white,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
        overflow: 'hidden',
    },
    imageWrap: {
        width: '100%',
        height: 180,
        backgroundColor: Colors.surface,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    removeBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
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
    },
    info: {
        padding: 10,
    },
    brand: {
        fontSize: 11,
        color: Colors.textTertiary,
        fontFamily: 'Poppins_500Medium',
        textTransform: 'uppercase',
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
    price: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    oldPrice: {
        fontSize: 12,
        color: Colors.textTertiary,
        textDecorationLine: 'line-through',
    },
    moveToCart: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    moveText: {
        fontSize: 12,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.primary,
    },
    empty: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 120,
        gap: 8,
    },
    emptyTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginTop: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
    },
    shopBtn: {
        marginTop: 16,
        backgroundColor: Colors.primary,
        paddingHorizontal: 28,
        paddingVertical: 12,
        borderRadius: 24,
    },
    shopBtnText: {
        color: Colors.white,
        fontFamily: 'Poppins_600SemiBold',
        fontSize: 14,
    },
});
