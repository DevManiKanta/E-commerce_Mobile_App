import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, Alert, } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
const menuItems = [
    { icon: 'package', label: 'My Orders', route: 'orders' },
    { icon: 'map-pin', label: 'Saved Addresses', route: 'addresses' },
    // { icon: 'credit-card', label: 'Payment Methods', route: 'payments' },
    // { icon: 'bell', label: 'Notifications', route: 'notifications' },
    // { icon: 'help-circle', label: 'Help & Support', route: 'help' },
    { icon: 'info', label: 'About', route: 'about' },
];
export default function ProfileScreen() {
    const insets = useSafeAreaInsets();
    const { user, isLoggedIn, logout } = useAuth();
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const handleLogout = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: () => logout(),
            },
        ]);
    };
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} contentInsetAdjustmentBehavior="automatic">
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {isLoggedIn && user ? user.name.charAt(0).toUpperCase() : 'G'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {isLoggedIn && user ? user.name : 'Guest User'}
            </Text>
            <Text style={styles.profileEmail}>
              {isLoggedIn && user ? user.email : 'Sign in to your account'}
            </Text>
          </View>
          {!isLoggedIn && (<Pressable style={styles.loginBtn} onPress={() => router.push('/auth')}>
              <Text style={styles.loginBtnText}>Sign In</Text>
            </Pressable>)}
        </View>



        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, idx) => (<Pressable key={item.route} style={styles.menuRow} onPress={() => {
                Haptics.selectionAsync();
                router.push(`/${item.route}`);
            }}>
                <View style={styles.menuLeft}>
                  <Feather name={item.icon} size={20} color={Colors.textSecondary}/>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary}/>
              </Pressable>))}
          </View>
        </View>

        {isLoggedIn && (<Pressable style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.8 }]} onPress={handleLogout}>
            <Feather name="log-out" size={18} color={Colors.error}/>
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>)}

        <Text style={styles.version}>Eazy Bi Cart v1.0.0</Text>
      </ScrollView>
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
    headerTitle: {
        fontSize: 22,
        fontFamily: 'Poppins_700Bold',
        color: Colors.text,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        margin: 16,
        backgroundColor: Colors.white,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 22,
        fontFamily: 'Poppins_700Bold',
        color: Colors.white,
    },
    profileInfo: {
        flex: 1,
        marginLeft: 14,
    },
    profileName: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    profileEmail: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        marginTop: 2,
    },
    loginBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    loginBtnText: {
        color: Colors.white,
        fontFamily: 'Poppins_600SemiBold',
        fontSize: 13,
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 10,
    },

    menuCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        overflow: 'hidden',
    },
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuLabel: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 16,
        marginTop: 8,
        paddingVertical: 14,
        backgroundColor: Colors.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    logoutText: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.error,
    },
    version: {
        textAlign: 'center',
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        marginTop: 24,
    },
});
