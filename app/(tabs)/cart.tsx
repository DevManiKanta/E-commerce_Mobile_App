import React, { useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useCart, CartItem } from '@/contexts/CartContext';

const CartItemRow = React.memo(function CartItemRow({
  item,
}: {
  item: CartItem;
}) {
  const { updateQuantity, removeFromCart } = useCart();
  const discount = Math.round(
    ((item.product.price - item.product.discountPrice) / item.product.price) * 100
  );

  const handleRemove = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    removeFromCart(item.product.id);
  }, [item.product.id, removeFromCart]);

  return (
    <View style={styles.cartItem}>
      <Pressable
        onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.product.id } })}
      >
        <Image
          source={{ uri: item.product.images[0] }}
          style={styles.itemImage}
          contentFit="cover"
        />
      </Pressable>
      <View style={styles.itemInfo}>
        <Text style={styles.itemBrand}>{item.product.brand}</Text>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {item.product.title}
        </Text>
        <Text style={styles.itemSize}>Size: {item.selectedSize}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.itemPrice}>
            {'\u20B9'}{item.product.discountPrice.toLocaleString()}
          </Text>
          <Text style={styles.itemOldPrice}>
            {'\u20B9'}{item.product.price.toLocaleString()}
          </Text>
          <Text style={styles.itemDiscount}>{discount}% off</Text>
        </View>
        <View style={styles.qtyRow}>
          <View style={styles.qtyControl}>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (item.quantity <= 1) {
                  handleRemove();
                } else {
                  updateQuantity(item.product.id, item.quantity - 1);
                }
              }}
            >
              <Ionicons name="remove" size={16} color={Colors.text} />
            </Pressable>
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <Pressable
              style={styles.qtyBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateQuantity(item.product.id, item.quantity + 1);
              }}
            >
              <Ionicons name="add" size={16} color={Colors.text} />
            </Pressable>
          </View>
          <Pressable onPress={handleRemove} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </Pressable>
        </View>
      </View>
    </View>
  );
});

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { items, totalAmount, totalItems, clearCart } = useCart();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const deliveryFee = totalAmount > 999 ? 0 : 99;
  const grandTotal = totalAmount + deliveryFee;

  const handleCheckout = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      'Order Placed!',
      `Your order of ${'\u20B9'}${grandTotal.toLocaleString()} has been placed successfully.`,
      [
        {
          text: 'Continue Shopping',
          onPress: () => {
            clearCart();
            router.push('/(tabs)');
          },
        },
      ]
    );
  }, [grandTotal, clearCart]);

  const renderItem = useCallback(
    ({ item }: { item: CartItem }) => <CartItemRow item={item} />,
    []
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Bag</Text>
        <Text style={styles.count}>{totalItems} items</Text>
      </View>

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.product.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bag-outline" size={56} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>Your bag is empty</Text>
            <Text style={styles.emptySubtitle}>Add items to start shopping</Text>
            <Pressable style={styles.shopBtn} onPress={() => router.push('/(tabs)')}>
              <Text style={styles.shopBtnText}>Shop Now</Text>
            </Pressable>
          </View>
        }
      />

      {items.length > 0 && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 90) }]}>
          <View style={styles.priceBreakdown}>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Subtotal ({totalItems} items)</Text>
              <Text style={styles.priceValue}>{'\u20B9'}{totalAmount.toLocaleString()}</Text>
            </View>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Delivery</Text>
              <Text style={[styles.priceValue, deliveryFee === 0 && styles.freeText]}>
                {deliveryFee === 0 ? 'FREE' : `${'\u20B9'}${deliveryFee}`}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.priceLine}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{'\u20B9'}{grandTotal.toLocaleString()}</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [styles.checkoutBtn, pressed && { opacity: 0.9 }]}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutText}>Place Order</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </Pressable>
        </View>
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
    padding: 16,
    paddingBottom: 280,
    gap: 12,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {
    width: 110,
    height: 140,
    backgroundColor: Colors.surface,
  },
  itemInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  itemBrand: {
    fontSize: 11,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemTitle: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
    marginTop: 2,
  },
  itemSize: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  itemPrice: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  itemOldPrice: {
    fontSize: 12,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  itemDiscount: {
    fontSize: 11,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.success,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: 8,
    overflow: 'hidden',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.borderDark,
    textAlign: 'center',
    lineHeight: 32,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  priceBreakdown: {
    gap: 6,
    marginBottom: 12,
  },
  priceLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
  },
  priceValue: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
  },
  freeText: {
    color: Colors.success,
    fontFamily: 'Poppins_600SemiBold',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'Poppins_700Bold',
    color: Colors.text,
  },
  checkoutBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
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
