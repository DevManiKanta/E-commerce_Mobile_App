import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { paymentService } from '@/services/paymentService';

export function PaymentMethodModal({ visible, onClose, onSelectMethod, totalAmount }) {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [paymentGateways, setPaymentGateways] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (visible && token) {
      fetchPaymentGateways();
    }
  }, [visible, token]);

  const fetchPaymentGateways = async () => {
    setLoading(true);
    try {
      const response = await paymentService.fetchPaymentGateways(token);
      setPaymentGateways(response);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Failed to load payment methods',
      });
    } finally {
      setLoading(false);
    }
  };

  const getAvailablePaymentMethods = () => {
    if (!paymentGateways) return [];

    const methods = [];

    if (paymentGateways.razorpay_enabled === true) {
      methods.push({
        id: 'razorpay',
        name: 'Razorpay',
        description: 'Pay securely with cards, UPI, wallets',
        icon: 'card-outline',
        color: '#1F51BA',
      });
    }

    if (paymentGateways.phonepe_enabled === true) {
      methods.push({
        id: 'phonepe',
        name: 'PhonePe',
        description: 'Quick payment via PhonePe',
        icon: 'phone-portrait-outline',
        color: '#5F27CD',
      });
    }

    if (paymentGateways.cashfree_enabled === true) {
      methods.push({
        id: 'cashfree',
        name: 'Cashfree',
        description: 'Pay with Cashfree gateway',
        icon: 'wallet-outline',
        color: '#00A699',
      });
    }

    if (paymentGateways.payu_enabled === true) {
      methods.push({
        id: 'payu',
        name: 'PayU',
        description: 'Pay with PayU gateway',
        icon: 'shield-checkmark-outline',
        color: '#FF6B35',
      });
    }

    if (paymentGateways.cod_enabled === true) {
      methods.push({
        id: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay when you receive your order',
        icon: 'cash-outline',
        color: '#2ECC71',
      });
    }

    return methods;
  };

  const handleSelectMethod = (methodId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectMethod(methodId);
  };

  const paymentMethods = getAvailablePaymentMethods();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Select Payment Method</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading payment methods...</Text>
          </View>
        ) : paymentMethods.length === 0 ? (
          <View style={styles.centerContent}>
            <Ionicons name="alert-circle-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No Payment Methods Available</Text>
            <Text style={styles.emptySubtitle}>
              Please contact support or try again later
            </Text>
            <Pressable style={styles.backBtnAlt} onPress={onClose}>
              <Text style={styles.backBtnText}>Go Back</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.subtitle}>
              Choose your preferred payment method to complete your order
            </Text>

            {paymentMethods.map((method) => (
              <Pressable
                key={method.id}
                style={({ pressed }) => [
                  styles.methodCard,
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => handleSelectMethod(method.id)}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: method.color + '20' },
                  ]}
                >
                  <Ionicons
                    name={method.icon}
                    size={28}
                    color={method.color}
                  />
                </View>

                <View style={styles.methodInfo}>
                  <Text style={styles.methodName}>{method.name}</Text>
                  <Text style={styles.methodDescription}>
                    {method.description}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={Colors.textTertiary}
                />
              </Pressable>
            ))}

            <View style={styles.securityInfo}>
              <Ionicons
                name="shield-checkmark"
                size={20}
                color={Colors.success}
              />
              <Text style={styles.securityText}>
                All payments are secure and encrypted
              </Text>
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backBtnAlt: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  backBtnText: {
    color: Colors.white,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginBottom: 20,
    textAlign: 'center',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  methodDescription: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    padding: 12,
    marginTop: 20,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Poppins_500Medium',
    color: Colors.success,
  },
});
