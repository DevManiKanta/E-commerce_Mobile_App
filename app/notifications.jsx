import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, Switch, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
const notifications = [
    {
        id: '1',
        icon: 'cube',
        title: 'Order Delivered',
        message: 'Your order ORD001 has been delivered successfully',
        time: '2 hours ago',
        read: false,
    },
    {
        id: '2',
        icon: 'pricetag',
        title: 'Flash Sale Alert',
        message: 'Up to 70% off on selected items. Sale ends tonight!',
        time: '5 hours ago',
        read: false,
    },
    {
        id: '3',
        icon: 'car',
        title: 'Order Shipped',
        message: 'Your order ORD002 is on the way',
        time: '1 day ago',
        read: true,
    },
    {
        id: '4',
        icon: 'heart',
        title: 'Wishlist Item on Sale',
        message: 'Classic Denim Jacket is now 30% off',
        time: '2 days ago',
        read: true,
    },
    {
        id: '5',
        icon: 'gift',
        title: 'Special Offer',
        message: 'Get ₹500 off on your next purchase above ₹2000',
        time: '3 days ago',
        read: true,
    },
];
export default function NotificationsScreen() {
    const insets = useSafeAreaInsets();
    const [notifList, setNotifList] = useState(notifications);
    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [smsEnabled, setSmsEnabled] = useState(false);
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const markAsRead = (id) => {
        setNotifList(notifList.map(n => n.id === id ? { ...n, read: true } : n));
    };
    const markAllAsRead = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setNotifList(notifList.map(n => ({ ...n, read: true })));
    };
    const unreadCount = notifList.filter(n => !n.read).length;
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text}/>
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && (<Pressable onPress={markAllAsRead}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </Pressable>)}
        {unreadCount === 0 && <View style={{ width: 40 }}/>}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Notification Preferences</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={20} color={Colors.textSecondary}/>
              <View>
                <Text style={styles.settingLabel}>Push Notifications</Text>
                <Text style={styles.settingDesc}>Get notified about orders & offers</Text>
              </View>
            </View>
            <Switch value={pushEnabled} onValueChange={(val) => {
            Haptics.selectionAsync();
            setPushEnabled(val);
        }} trackColor={{ false: Colors.borderDark, true: Colors.primary }} thumbColor={Colors.white}/>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="mail" size={20} color={Colors.textSecondary}/>
              <View>
                <Text style={styles.settingLabel}>Email Notifications</Text>
                <Text style={styles.settingDesc}>Receive updates via email</Text>
              </View>
            </View>
            <Switch value={emailEnabled} onValueChange={(val) => {
            Haptics.selectionAsync();
            setEmailEnabled(val);
        }} trackColor={{ false: Colors.borderDark, true: Colors.primary }} thumbColor={Colors.white}/>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="chatbubble" size={20} color={Colors.textSecondary}/>
              <View>
                <Text style={styles.settingLabel}>SMS Notifications</Text>
                <Text style={styles.settingDesc}>Get order updates via SMS</Text>
              </View>
            </View>
            <Switch value={smsEnabled} onValueChange={(val) => {
            Haptics.selectionAsync();
            setSmsEnabled(val);
        }} trackColor={{ false: Colors.borderDark, true: Colors.primary }} thumbColor={Colors.white}/>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Notifications</Text>

        {notifList.map(notif => (<Pressable key={notif.id} style={[styles.notifCard, !notif.read && styles.notifCardUnread]} onPress={() => markAsRead(notif.id)}>
            <View style={[styles.notifIcon, !notif.read && styles.notifIconUnread]}>
              <Ionicons name={notif.icon} size={20} color={!notif.read ? Colors.primary : Colors.textSecondary}/>
            </View>
            <View style={styles.notifContent}>
              <Text style={[styles.notifTitle, !notif.read && styles.notifTitleUnread]}>
                {notif.title}
              </Text>
              <Text style={styles.notifMessage} numberOfLines={2}>
                {notif.message}
              </Text>
              <Text style={styles.notifTime}>{notif.time}</Text>
            </View>
            {!notif.read && <View style={styles.unreadDot}/>}
          </Pressable>))}
      </ScrollView>
    </View>);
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
    markAllText: {
        fontSize: 13,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.primary,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    settingsCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    settingsTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 16,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    settingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    settingLabel: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    settingDesc: {
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 12,
    },
    notifCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
    },
    notifCardUnread: {
        backgroundColor: '#FFF0F3',
    },
    notifIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notifIconUnread: {
        backgroundColor: '#FFE4E9',
    },
    notifContent: {
        flex: 1,
    },
    notifTitle: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    notifTitleUnread: {
        fontFamily: 'Poppins_600SemiBold',
    },
    notifMessage: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        marginTop: 2,
        lineHeight: 18,
    },
    notifTime: {
        fontSize: 11,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        marginTop: 4,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
        marginTop: 6,
    },
});
