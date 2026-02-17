import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';

const orders = [
  {
    id: 'ORD001',
    date: '15 Feb 2026',
    items: [
      { name: 'Slim Fit Casual Shirt', size: 'M', qty: 1, price: 899, image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400' },
      { name: 'Running Sneakers Pro', size: '9', qty: 1, price: 4499, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
    ],
    total: 5398,
    status: 'Delivered',
    deliveryDate: '18 Feb 2026',
  },
  {
    id: 'ORD002',
    date: '10 Feb 2026',
    items: [
      { name: 'Classic Denim Jacket', size: 'L', qty: 1, price: 2799, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400' },
    ],
    total: 2799,
    status: 'Shipped',
    deliveryDate: '20 Feb 2026',
  },
  {
    id: 'ORD003',
    date: '02 Feb 2026',
    items: [
      { name: 'Printed Cotton T-Shirt', size: 'L', qty: 2, price: 998, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400' },
    ],
    total: 998,
    status: 'Delivered',
    deliveryDate: '05 Feb 2026',
  },
  {
    id: 'ORD004',
    date: '28 Jan 2026',
    items: [
      { name: 'Floral Print Maxi Dress', size: 'M', qty: 1, price: 1679, image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400' },
    ],
    total: 1679,
    status: 'Cancelled',
    deliveryDate: null,
  },
];

const statusColors = {
  Delivered: { bg: '#D1FAE5', text: '#059669' },
  Shipped: { bg: '#FEF3C7', text: '#D97706' },
  Processing: { bg: '#DBEAFE', text: '#2563EB' },
  Cancelled: { bg: '#FEE2E2', text: '#DC2626' },
};

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const [selectedTab, setSelectedTab] = useState('All');
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const tabs = ['All', 'Delivered', 'Shipped', 'Cancelled'];

  const filteredOrders = selectedTab === 'All' 
    ? orders 
    : orders.filter(o => o.status === selectedTab);

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {tabs.map(tab => (
            <Pressable
              key={tab}
              style={[styles.tab, selectedTab === tab && styles.tabActive]}
              onPress={() => setSelectedTab(tab)}
            >
              <Text style={[styles.tabText, selectedTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySubtext}>Start shopping to see your orders here</Text>
          </View>
        ) : (
          filteredOrders.map(order => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderId}>{order.id}</Text>
                  <Text style={styles.orderDate}>Placed on {order.date}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusColors[order.status as keyof typeof statusColors].bg },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: statusColors[order.status as keyof typeof statusColors].text },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>

              {order.items.map((item, idx) => (
                <View key={idx} style={styles.orderItem}>
                  <Image source={{ uri: item.image }} style={styles.itemImage} contentFit="cover" />
                  <View style={styles.itemDetails}>
                    <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                    <Text style={styles.itemMeta}>Size: {item.size} | Qty: {item.qty}</Text>
                    <Text style={styles.itemPrice}>{'\u20B9'}{item.price.toLocaleString()}</Text>
                  </View>
                </View>
              ))}

              <View style={styles.orderFooter}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalAmount}>{'\u20B9'}{order.total.toLocaleString()}</Text>
                </View>
                {order.deliveryDate && order.status !== 'Cancelled' && (
                  <Text style={styles.deliveryInfo}>
                    {order.status === 'Delivered' ? 'Delivered on' : 'Expected by'} {order.deliveryDate}
                  </Text>
                )}
              </View>

              <View style={styles.actionRow}>
                {order.status === 'Delivered' && (
                  <Pressable style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Rate & Review</Text>
                  </Pressable>
                )}
                {order.status === 'Shipped' && (
                  <Pressable style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Track Order</Text>
                  </Pressable>
                )}
                <Pressable style={[styles.actionBtn, styles.actionBtnOutline]}>
                  <Text style={styles.actionBtnTextOutline}>View Details</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  tabsContainer: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabs: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.white,
    fontFamily: 'Poppins_600SemiBold',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderId: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  orderDate: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textTertiary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'Poppins_600SemiBold',
  },
  orderItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: Colors.shimmer,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
  },
  itemMeta: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
    marginTop: 4,
  },
  orderFooter: {
    marginTop: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  totalAmount: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    color: Colors.text,
  },
  deliveryInfo: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.success,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  actionBtnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionBtnText: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.white,
  },
  actionBtnTextOutline: {
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginTop: 8,
  },
});
