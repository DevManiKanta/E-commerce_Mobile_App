import React, { useState, useRef, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, ScrollView, Platform, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const slides = [
    {
        icon: 'shirt',
        title: 'Discover Fashion',
        subtitle: 'Browse thousands of styles from top brands curated just for you',
        color: Colors.primary,
    },
    {
        icon: 'heart',
        title: 'Save Favorites',
        subtitle: 'Wishlist the items you love and never miss a deal',
        color: '#FF905A',
    },
    {
        icon: 'bag-check',
        title: 'Easy Shopping',
        subtitle: 'Fast checkout, free delivery, and hassle-free returns',
        color: '#7C3AED',
    },
];
export default function OnboardingScreen() {
    const insets = useSafeAreaInsets();
    const { setOnboardingSeen } = useAuth();
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollRef = useRef(null);
    const webTopInset = Platform.OS === 'web' ? 67 : 0;
    const handleScroll = useCallback((e) => {
        const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        setActiveIndex(idx);
    }, []);
    const handleNext = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (activeIndex < slides.length - 1) {
            scrollRef.current?.scrollTo({ x: (activeIndex + 1) * SCREEN_WIDTH, animated: true });
            setActiveIndex(activeIndex + 1);
        }
        else {
            setOnboardingSeen();
            router.replace('/(tabs)');
        }
    }, [activeIndex, setOnboardingSeen]);
    const handleSkip = useCallback(() => {
        setOnboardingSeen();
        router.replace('/(tabs)');
    }, [setOnboardingSeen]);
    return (<View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.skipRow}>
        <Pressable onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={handleScroll}>
        {slides.map((slide, i) => (<View key={i} style={[styles.slide, { width: SCREEN_WIDTH }]}>
            <View style={[styles.iconCircle, { backgroundColor: slide.color + '15' }]}>
              <Ionicons name={slide.icon} size={64} color={slide.color}/>
            </View>
            <Text style={styles.slideTitle}>{slide.title}</Text>
            <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
          </View>))}
      </ScrollView>

      <View style={[styles.bottomSection, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 20) }]}>
        <View style={styles.dots}>
          {slides.map((_, i) => (<View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]}/>))}
        </View>
        <Pressable style={({ pressed }) => [styles.nextBtn, pressed && { opacity: 0.9 }]} onPress={handleNext}>
          <Text style={styles.nextText}>
            {activeIndex === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.white}/>
        </Pressable>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.white,
    },
    skipRow: {
        alignItems: 'flex-end',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    skipText: {
        fontSize: 15,
        fontFamily: 'Poppins_500Medium',
        color: Colors.textSecondary,
    },
    slide: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    iconCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    slideTitle: {
        fontSize: 28,
        fontFamily: 'Poppins_700Bold',
        color: Colors.text,
        textAlign: 'center',
    },
    slideSubtitle: {
        fontSize: 16,
        fontFamily: 'Poppins_400Regular',
        color: Colors.textSecondary,
        textAlign: 'center',
        marginTop: 12,
        lineHeight: 24,
    },
    bottomSection: {
        paddingHorizontal: 24,
        gap: 24,
    },
    dots: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.borderDark,
    },
    dotActive: {
        backgroundColor: Colors.primary,
        width: 24,
    },
    nextBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: Colors.primary,
        height: 54,
        borderRadius: 27,
    },
    nextText: {
        color: Colors.white,
        fontSize: 16,
        fontFamily: 'Poppins_600SemiBold',
    },
});
