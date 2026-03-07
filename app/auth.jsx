import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { sendOtp, verifyLoginOtp } = useAuth();
  const { showToast } = useToast();

  // States
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleSendOtp = useCallback(async () => {
    const phoneNumber = phone.trim();

    if (!/^\d{10}$/.test(phoneNumber)) {
      showToast({
        type: 'error',
        title: 'Invalid Number',
        message: 'Enter a valid 10-digit mobile number.',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await sendOtp(phoneNumber);
      setOtpSent(true);
      setStep('otp');
      showToast({
        type: 'success',
        title: 'OTP Sent',
        message: response?.message || 'OTP sent successfully to your phone.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Failed to Send OTP',
        message: error?.message || 'Unable to send OTP. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [phone, sendOtp, showToast]);

  const handleVerifyOtp = useCallback(async () => {
    const phoneNumber = phone.trim();
    const otpCode = otp.trim();

    if (!/^\d{10}$/.test(phoneNumber)) {
      showToast({
        type: 'error',
        title: 'Invalid Number',
        message: 'Enter a valid 10-digit mobile number.',
      });
      return;
    }

    if (!/^\d{4,8}$/.test(otpCode)) {
      showToast({
        type: 'error',
        title: 'Invalid OTP',
        message: 'Enter the OTP you received (4-8 digits).',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await verifyLoginOtp(phoneNumber, otpCode);
      showToast({
        type: 'success',
        title: 'Login Successful',
        message: response?.message || 'You are now logged in.',
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Redirect to home after a short delay
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 600);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Verification Failed',
        message: error?.message || 'Incorrect OTP. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [phone, otp, verifyLoginOtp, showToast]);

  const handleResendOtp = useCallback(() => {
    setOtp('');
    setOtpSent(false);
    handleSendOtp();
  }, [handleSendOtp]);

  const handleBackToPhone = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep('phone');
    setOtp('');
    setOtpSent(false);
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { paddingTop: insets.top + webTopInset }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
        </View>

        {/* Logo Section */}
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="phone-portrait" size={48} color={Colors.primary} />
          </View>
          <Text style={styles.title}>Sign In with OTP</Text>
          <Text style={styles.subtitle}>
            Enter your mobile number to receive an OTP
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          {step === 'phone' ? (
            <>
              {/* Phone Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <View style={styles.phoneInputContainer}>
                  <Text style={styles.countryCode}>+91</Text>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="Enter 10-digit number"
                    placeholderTextColor={Colors.textTertiary}
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="number-pad"
                    maxLength={10}
                    editable={!loading}
                  />
                </View>
                <Text style={styles.helperText}>
                  We'll send you an OTP to verify your number
                </Text>
              </View>

              {/* Send OTP Button */}
              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  loading && styles.btnDisabled,
                  pressed && { opacity: 0.9 },
                ]}
                onPress={handleSendOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Send OTP</Text>
                    <Ionicons name="arrow-forward" size={18} color={Colors.white} />
                  </>
                )}
              </Pressable>
            </>
          ) : (
            <>
              {/* OTP Input */}
              <View style={styles.inputGroup}>
                <View style={styles.otpHeader}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <Pressable onPress={handleBackToPhone}>
                    <Text style={styles.changePhoneText}>Change Number</Text>
                  </Pressable>
                </View>
                <Text style={styles.phoneDisplay}>
                  OTP sent to +91 {phone}
                </Text>
                <TextInput
                  style={styles.otpInput}
                  placeholder="Enter 4-8 digit OTP"
                  placeholderTextColor={Colors.textTertiary}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={8}
                  editable={!loading}
                />
                <Text style={styles.helperText}>
                  Check your SMS for the OTP code
                </Text>
              </View>

              {/* Verify OTP Button */}
              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  loading && styles.btnDisabled,
                  pressed && { opacity: 0.9 },
                ]}
                onPress={handleVerifyOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Verify & Login</Text>
                    <Ionicons name="arrow-forward" size={18} color={Colors.white} />
                  </>
                )}
              </Pressable>

              {/* Resend OTP */}
              {otpSent && (
                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    pressed && { opacity: 0.8 },
                  ]}
                  onPress={handleResendOtp}
                  disabled={loading}
                >
                  <Ionicons name="refresh" size={18} color={Colors.primary} />
                  <Text style={styles.secondaryBtnText}>Resend OTP</Text>
                </Pressable>
              )}
            </>
          )}
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.success} />
            <Text style={styles.infoText}>Secure & encrypted</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="lock-closed" size={20} color={Colors.success} />
            <Text style={styles.infoText}>Your data is safe</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="phone-portrait" size={20} color={Colors.success} />
            <Text style={styles.infoText}>OTP via SMS</Text>
          </View>
        </View>

        {/* Terms */}
        <View style={styles.termsSection}>
          <Text style={styles.termsText}>
            By signing in, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoSection: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins_700Bold',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  formSection: {
    paddingHorizontal: 24,
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  otpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  changePhoneText: {
    fontSize: 12,
    fontFamily: 'Poppins_500Medium',
    color: Colors.primary,
  },
  phoneDisplay: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    height: 50,
  },
  countryCode: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
    marginRight: 8,
  },
  phoneInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
  },
  otpInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
    backgroundColor: Colors.white,
    letterSpacing: 2,
  },
  helperText: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textTertiary,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
  },
  secondaryBtnText: {
    color: Colors.primary,
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
  },
  infoSection: {
    marginTop: 40,
    paddingHorizontal: 24,
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
  },
  termsSection: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  termsText: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: Colors.primary,
    fontFamily: 'Poppins_600SemiBold',
  },
});
