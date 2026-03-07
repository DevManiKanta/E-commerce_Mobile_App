import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, Linking, } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
const socialLinks = [
    { icon: 'logo-facebook', url: 'https://facebook.com' },
    { icon: 'logo-instagram', url: 'https://instagram.com' },
    { icon: 'logo-twitter', url: 'https://twitter.com' },
    { icon: 'logo-youtube', url: 'https://youtube.com' },
];
const features = [
    { icon: 'shield-checkmark', title: 'Secure Payments', desc: '100% secure transactions' },
    { icon: 'refresh', title: 'Easy Returns', desc: '14-day return policy' },
    { icon: 'car', title: 'Fast Delivery', desc: 'Quick & reliable shipping' },
    { icon: 'headset', title: '24/7 Support', desc: 'Always here to help' },
];
export default function AboutScreen() {
    const insets = useSafeAreaInsets();
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text}/>
        </Pressable>
        <Text style={styles.headerTitle}>About</Text>
        <View style={{ width: 40 }}/>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoCard}>
          <Image source={require('@/assets/images/icon.png')} style={styles.logo} contentFit="contain"/>
          <Text style={styles.appName}>Eazy Bi Cart</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.tagline}>Your One-Stop Fashion Destination</Text>
        </View>

        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>About Us</Text>
          <Text style={styles.aboutText}>
            Eazy Bi Cart is your ultimate fashion shopping destination, bringing you the latest trends and timeless classics from top brands. We're committed to providing an exceptional shopping experience with quality products, competitive prices, and outstanding customer service.
          </Text>
          <Text style={styles.aboutText}>
            Founded in 2026, we've grown to become one of the most trusted online fashion retailers, serving thousands of happy customers across the country.
          </Text>
        </View>

        <View style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>Why Choose Us</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, idx) => (<View key={idx} style={styles.featureItem}>
                <View style={styles.featureIcon}>
                  <Ionicons name={feature.icon} size={24} color={Colors.primary}/>
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>))}
          </View>
        </View>

        <View style={styles.socialCard}>
          <Text style={styles.socialTitle}>Follow Us</Text>
          <View style={styles.socialRow}>
            {socialLinks.map((social, idx) => (<Pressable key={idx} style={styles.socialBtn} onPress={() => Linking.openURL(social.url)}>
                <Ionicons name={social.icon} size={24} color={Colors.white}/>
              </Pressable>))}
          </View>
        </View>

        <View style={styles.linksCard}>
          <Pressable style={styles.linkRow}>
            <Text style={styles.linkText}>Terms & Conditions</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary}/>
          </Pressable>
          <Pressable style={styles.linkRow}>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary}/>
          </Pressable>
          <Pressable style={styles.linkRow}>
            <Text style={styles.linkText}>Shipping Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary}/>
          </Pressable>
          <Pressable style={styles.linkRow}>
            <Text style={styles.linkText}>Refund Policy</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary}/>
          </Pressable>
        </View>

        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Get in Touch</Text>
          <View style={styles.contactRow}>
            <Ionicons name="mail" size={18} color={Colors.textSecondary}/>
            <Text style={styles.contactText}>support@eazybicart.com</Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="call" size={18} color={Colors.textSecondary}/>
            <Text style={styles.contactText}>+91 1800-123-4567</Text>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="location" size={18} color={Colors.textSecondary}/>
            <Text style={styles.contactText}>Bangalore, Karnataka, India</Text>
          </View>
        </View>

        <Text style={styles.copyright}>
          © 2026 Eazy Bi Cart. All rights reserved.
        </Text>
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
    scrollContent: {
        padding: 16,
        paddingBottom: 100,
    },
    logoCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    logo: {
        width: 80,
        height: 80,
    },
    appName: {
        fontSize: 24,
        fontFamily: 'Poppins_700Bold',
        color: Colors.text,
        marginTop: 16,
    },
    version: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        marginTop: 4,
    },
    tagline: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
        marginTop: 8,
    },
    aboutCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    aboutTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 12,
    },
    aboutText: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 12,
    },
    featuresCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    featuresTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 16,
    },
    featuresGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    featureItem: {
        width: '47%',
        alignItems: 'center',
    },
    featureIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#FFF0F3',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    featureTitle: {
        fontSize: 13,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        textAlign: 'center',
    },
    featureDesc: {
        fontSize: 11,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 2,
    },
    socialCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    socialTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 16,
    },
    socialRow: {
        flexDirection: 'row',
        gap: 12,
    },
    socialBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    linksCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    linkRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    linkText: {
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
    },
    contactCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    contactTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 12,
    },
    contactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },
    contactText: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
    },
    copyright: {
        fontSize: 12,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textTertiary,
        textAlign: 'center',
        marginTop: 8,
    },
});
