import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Platform, Linking, Alert, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
const faqs = [
    {
        question: 'How do I track my order?',
        answer: 'You can track your order by going to "My Orders" section and clicking on the order you want to track. You\'ll see real-time updates on your order status.',
    },
    {
        question: 'What is your return policy?',
        answer: 'We offer a 14-day return policy for most items. Products must be unused and in original packaging. Refunds are processed within 5-7 business days.',
    },
    {
        question: 'How long does delivery take?',
        answer: 'Standard delivery takes 3-5 business days. Express delivery is available for 1-2 business days at an additional cost.',
    },
    {
        question: 'Do you offer Cash on Delivery?',
        answer: 'Yes, we offer Cash on Delivery (COD) for orders below ₹50,000. A small COD fee may apply.',
    },
    {
        question: 'How do I cancel my order?',
        answer: 'You can cancel your order before it\'s shipped from "My Orders" section. Once shipped, you\'ll need to return it after delivery.',
    },
    {
        question: 'Are there any shipping charges?',
        answer: 'Free shipping on orders above ₹999. For orders below ₹999, a flat shipping fee of ₹99 applies.',
    },
];
const contactOptions = [
    {
        icon: 'call',
        title: 'Call Us',
        subtitle: '+91 1800-123-4567',
        action: () => Linking.openURL('tel:+911800123456 7'),
    },
    {
        icon: 'mail',
        title: 'Email Us',
        subtitle: 'support@eazybicart.com',
        action: () => Linking.openURL('mailto:support@eazybicart.com'),
    },
    {
        icon: 'chatbubbles',
        title: 'Live Chat',
        subtitle: 'Chat with our support team',
        action: () => Alert.alert('Live Chat', 'Live chat feature coming soon!'),
    },
    {
        icon: 'logo-whatsapp',
        title: 'WhatsApp',
        subtitle: 'Message us on WhatsApp',
        action: () => Linking.openURL('https://wa.me/911800123456 7'),
    },
];
export default function HelpScreen() {
    const insets = useSafeAreaInsets();
    const [expandedFaq, setExpandedFaq] = useState(null);
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const toggleFaq = (index) => {
        Haptics.selectionAsync();
        setExpandedFaq(expandedFaq === index ? null : index);
    };
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text}/>
        </Pressable>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 40 }}/>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <Ionicons name="help-circle" size={48} color={Colors.primary}/>
          <Text style={styles.heroTitle}>How can we help you?</Text>
          <Text style={styles.heroSubtitle}>
            Find answers to common questions or contact our support team
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Contact Us</Text>
        <View style={styles.contactGrid}>
          {contactOptions.map((option, idx) => (<Pressable key={idx} style={styles.contactCard} onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                option.action();
            }}>
              <View style={styles.contactIcon}>
                <Ionicons name={option.icon} size={24} color={Colors.primary}/>
              </View>
              <Text style={styles.contactTitle}>{option.title}</Text>
              <Text style={styles.contactSubtitle} numberOfLines={1}>
                {option.subtitle}
              </Text>
            </Pressable>))}
        </View>

        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <View style={styles.faqContainer}>
          {faqs.map((faq, idx) => (<View key={idx} style={styles.faqCard}>
              <Pressable style={styles.faqHeader} onPress={() => toggleFaq(idx)}>
                <Text style={styles.faqQuestion}>{faq.question}</Text>
                <Ionicons name={expandedFaq === idx ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.textSecondary}/>
              </Pressable>
              {expandedFaq === idx && (<Text style={styles.faqAnswer}>{faq.answer}</Text>)}
            </View>))}
        </View>

        <View style={styles.bottomCard}>
          <Ionicons name="chatbubble-ellipses" size={32} color={Colors.primary}/>
          <Text style={styles.bottomTitle}>Still need help?</Text>
          <Text style={styles.bottomSubtitle}>
            Our support team is available 24/7 to assist you
          </Text>
          <Pressable style={styles.bottomBtn} onPress={() => Alert.alert('Support', 'Opening support chat...')}>
            <Text style={styles.bottomBtnText}>Contact Support</Text>
          </Pressable>
        </View>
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
    heroCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    heroTitle: {
        fontSize: 20,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginTop: 16,
    },
    heroSubtitle: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginBottom: 12,
    },
    contactGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 24,
    },
    contactCard: {
        flex: 1,
        minWidth: '47%',
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1,
    },
    contactIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#FFF0F3',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    contactTitle: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
    },
    contactSubtitle: {
        fontSize: 11,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        marginTop: 4,
        textAlign: 'center',
    },
    faqContainer: {
        marginBottom: 24,
    },
    faqCard: {
        backgroundColor: Colors.white,
        borderRadius: 12,
        marginBottom: 8,
        overflow: 'hidden',
    },
    faqHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    faqQuestion: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'Poppins_500Medium',
        color: Colors.text,
        marginRight: 12,
    },
    faqAnswer: {
        fontSize: 13,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        lineHeight: 20,
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    bottomCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 32,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    bottomTitle: {
        fontSize: 18,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.text,
        marginTop: 16,
    },
    bottomSubtitle: {
        fontSize: 14,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 8,
    },
    bottomBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 24,
        marginTop: 20,
    },
    bottomBtnText: {
        fontSize: 14,
        fontFamily: 'Poppins_600SemiBold',
        color: Colors.white,
    },
});
