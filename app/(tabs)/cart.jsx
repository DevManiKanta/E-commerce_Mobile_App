import React, { useCallback, useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useAddress } from '@/contexts/AddressContext';
import { useToast } from '@/contexts/ToastContext';
import { AddressSelector } from '@/components/AddressSelector';
import { PaymentMethodModal } from '@/components/PaymentMethodModal';
import { PaymentLoader } from '@/components/PaymentLoader';
import { OrderSuccessModal } from '@/components/OrderSuccessModal';
import { paymentService } from '@/services/paymentService';

const CartItemRow = React.memo(function CartItemRow({ item }) {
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
        onPress={() =>
          router.push({ pathname: '/product/[id]', params: { id: item.product.id } })
        }
      >
        <Image source={{ uri: item.product.images[0] }} style={styles.itemImage} contentFit="cover" />
      </Pressable>
      <View style={styles.itemInfo}>
        <Text style={styles.itemBrand}>{item.product.brand}</Text>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {item.product.title}
        </Text>
        <Text style={styles.itemSize}>Size: {item.selectedSize}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.itemPrice}>{'\u20B9'}{item.product.discountPrice.toLocaleString()}</Text>
          <Text style={styles.itemOldPrice}>{'\u20B9'}{item.product.price.toLocaleString()}</Text>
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
  const { isLoggedIn, sendOtp, verifyLoginOtp, token } = useAuth();
  const { selectedAddress, fetchAddresses } = useAddress();
  const { showToast } = useToast();

  // OTP & Address States
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [addressSelectorVisible, setAddressSelectorVisible] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [loginStep, setLoginStep] = useState('phone');

  // Payment States
  const [showPaymentMethod, setShowPaymentMethod] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Processing...');
  const [coupon, setCoupon] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [userId, setUserId] = useState(null);
  const [paymentGateways, setPaymentGateways] = useState(null);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  // Load auth data on mount
  useEffect(() => {
    const loadAuthData = async () => {
      const storedUserId = await AsyncStorage.getItem('user_id');
      setUserId(storedUserId);
    };
    loadAuthData();
  }, []);

  // Fetch payment gateways
  useEffect(() => {
    if (token && !paymentGateways) {
      fetchPaymentGatewaysConfig();
    }
  }, [token, paymentGateways]);

  const fetchPaymentGatewaysConfig = async () => {
    try {
      const gateways = await paymentService.fetchPaymentGateways(token);
      setPaymentGateways(gateways);
    } catch (error) {
      // Silent fail - payment gateways optional
    }
  };

  // Calculate totals
  const discount = couponData?.discount || 0;
  const finalTotal = Math.max(0, totalAmount - discount);

  const closeOtpModal = useCallback(() => {
    if (sendingOtp || verifyingOtp) return;
    setOtpModalVisible(false);
    setOtp('');
    setOtpSent(false);
    setLoginStep('phone');
  }, [sendingOtp, verifyingOtp]);

  const placeOrder = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    clearCart();

    showToast({
      type: 'success',
      title: 'Order Placed',
      message: `Your order of ₹${finalTotal.toLocaleString()} was placed successfully.`,
    });

    setTimeout(() => {
      router.push('/(tabs)');
    }, 600);
  }, [clearCart, finalTotal, showToast]);

  // Apply coupon
  const handleApplyCoupon = async () => {
    if (!coupon.trim()) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Enter coupon code',
      });
      return;
    }

    try {
      const result = await paymentService.applyCoupon(token, coupon, totalAmount);
      setCouponData(result);
      showToast({
        type: 'success',
        title: 'Success',
        message: 'Coupon applied successfully',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Invalid coupon code',
      });
      setCouponData(null);
    }
  };

  // Handle payment method selection
  const handlePaymentMethodSelect = async (method) => {
    setShowPaymentMethod(false);
    
    switch (method) {
      case 'razorpay':
        await handleRazorpayPayment();
        break;
      case 'phonepe':
        await handlePhonePePayment();
        break;
      case 'cashfree':
        await handleCashfreePayment();
        break;
      case 'payu':
        await handlePayUPayment();
        break;
      case 'cod':
        await handleCODPayment();
        break;
      default:
        showToast({
          type: 'error',
          title: 'Error',
          message: 'Invalid payment method',
        });
    }
  };

  // Razorpay payment
  const handleRazorpayPayment = async () => {
    if (!selectedAddress) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please select a delivery address',
      });
      return;
    }

    setPaymentLoading(true);
    setLoadingMessage('Creating order...');

    try {
      // Step 1: Create Razorpay order
      const orderResponse = await paymentService.createRazorpayOrder(token, finalTotal);
      
      if (!orderResponse.success || !orderResponse.order) {
        throw new Error('Failed to create Razorpay order');
      }

      const razorpayOrder = orderResponse.order;
      const razorpayKey = orderResponse.key;

      setLoadingMessage('Opening payment gateway...');

      // Step 2: Open Razorpay checkout
      const options = {
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: 'INR',
        name: 'Hamsani Silks',
        description: 'Order Payment',
        order_id: razorpayOrder.id,
        prefill: {
          contact: selectedAddress?.phone || '',
        },
        theme: {
          color: Colors.primary,
        },
      };

      // Use native Razorpay for React Native
      if (Platform.OS !== 'web') {
        // For mobile, use the Razorpay API directly
        // In production, you would use react-native-razorpay package
        // For now, simulate the payment flow
        setLoadingMessage('Processing payment...');
        
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));

        setLoadingMessage('Verifying payment...');

        // Simulate successful payment
        const mockResponse = {
          razorpay_order_id: razorpayOrder.id,
          razorpay_payment_id: 'pay_' + Math.random().toString(36).substr(2, 14),
          razorpay_signature: 'mock_signature_' + Math.random().toString(36).substr(2, 10),
        };

        try {
          // Step 3: Verify payment with backend
          const verifyResponse = await paymentService.verifyRazorpayPayment(token, mockResponse);

          if (!verifyResponse.success) {
            throw new Error('Payment verification failed');
          }

          setLoadingMessage('Completing order...');

          // Step 4: Complete the order
          const payload = {
            user_id: userId,
            address_id: selectedAddress.id,
            payment: {
              method: 'razorpay',
              amount: finalTotal,
              razorpay_order_id: mockResponse.razorpay_order_id,
              razorpay_payment_id: mockResponse.razorpay_payment_id,
              razorpay_signature: mockResponse.razorpay_signature,
            },
            price_details: {
              subtotal: totalAmount,
              discount,
              coupon_code: couponData?.coupon_code || null,
              total_amount: finalTotal,
            },
            items: Object.values(items).map((item) => ({
              product_id: item.product.id,
              quantity: item.quantity,
              price: item.product.discountPrice,
              total: item.product.discountPrice * item.quantity,
            })),
          };

          await paymentService.completeOrder(token, payload);

          setLoadingMessage('Order placed successfully!');
          setTimeout(() => {
            setPaymentLoading(false);
            setShowSuccessModal(true);
            clearCart();
            showToast({
              type: 'success',
              title: 'Success',
              message: `Order placed for ₹${finalTotal.toLocaleString()}`,
            });
          }, 1000);
        } catch (error) {
          setPaymentLoading(false);
          showToast({
            type: 'error',
            title: 'Payment Failed',
            message: error.message || 'Payment verification failed',
          });
        }
      } else {
        // For web, use Razorpay script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = async () => {
          try {
            // Step 2: Open Razorpay checkout
            const razorpayOptions = {
              ...options,
              handler: async (response) => {
                setLoadingMessage('Verifying payment...');
                
                try {
                  // Step 3: Verify payment with backend
                  const verifyResponse = await paymentService.verifyRazorpayPayment(token, {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  });

                  if (!verifyResponse.success) {
                    throw new Error('Payment verification failed');
                  }

                  setLoadingMessage('Completing order...');

                  // Step 4: Complete the order
                  const payload = {
                    user_id: userId,
                    address_id: selectedAddress.id,
                    payment: {
                      method: 'razorpay',
                      amount: finalTotal,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_signature: response.razorpay_signature,
                    },
                    price_details: {
                      subtotal: totalAmount,
                      discount,
                      coupon_code: couponData?.coupon_code || null,
                      total_amount: finalTotal,
                    },
                    items: Object.values(items).map((item) => ({
                      product_id: item.product.id,
                      quantity: item.quantity,
                      price: item.product.discountPrice,
                      total: item.product.discountPrice * item.quantity,
                    })),
                  };

                  await paymentService.completeOrder(token, payload);

                  setLoadingMessage('Order placed successfully!');
                  setTimeout(() => {
                    setPaymentLoading(false);
                    setShowSuccessModal(true);
                    clearCart();
                    showToast({
                      type: 'success',
                      title: 'Success',
                      message: `Order placed for ₹${finalTotal.toLocaleString()}`,
                    });
                  }, 1000);
                } catch (error) {
                  setPaymentLoading(false);
                  showToast({
                    type: 'error',
                    title: 'Payment Failed',
                    message: error.message || 'Payment verification failed',
                  });
                }
              },
              modal: {
                ondismiss: () => {
                  setPaymentLoading(false);
                  showToast({
                    type: 'error',
                    title: 'Payment Cancelled',
                    message: 'You cancelled the payment',
                  });
                },
              },
            };

            // Open Razorpay checkout
            const razorpay = new window.Razorpay(razorpayOptions);
            razorpay.open();
          } catch (error) {
            setPaymentLoading(false);
            showToast({
              type: 'error',
              title: 'Error',
              message: error.message || 'Failed to initialize payment',
            });
          }
        };
        script.onerror = () => {
          setPaymentLoading(false);
          showToast({
            type: 'error',
            title: 'Error',
            message: 'Failed to load Razorpay',
          });
        };
        document.body.appendChild(script);
      }
    } catch (error) {
      setPaymentLoading(false);
      showToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to process payment',
      });
    }
  };

  // PhonePe payment
  const handlePhonePePayment = async () => {
    if (!selectedAddress) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please select a delivery address',
      });
      return;
    }

    setPaymentLoading(true);
    setLoadingMessage('Processing PhonePe payment...');

    try {
      const payload = {
        user_id: userId,
        address_id: selectedAddress.id,
        payment: {
          method: 'phonepe',
          amount: finalTotal,
        },
        price_details: {
          subtotal: totalAmount,
          discount,
          coupon_code: couponData?.coupon_code || null,
          total_amount: finalTotal,
        },
        items: Object.values(items).map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.discountPrice,
          total: item.product.discountPrice * item.quantity,
        })),
      };

      setLoadingMessage('Creating PhonePe order...');
      const response = await paymentService.createPhonePeOrder(token, payload);

      if (!response.success) {
        throw new Error(response.message || 'PhonePe order creation failed');
      }

      setLoadingMessage('Payment successful!');
      setTimeout(() => {
        setPaymentLoading(false);
        setShowSuccessModal(true);
        clearCart();
        showToast({
          type: 'success',
          title: 'Success',
          message: `Order placed for ₹${finalTotal.toLocaleString()}`,
        });
      }, 1000);
    } catch (error) {
      setPaymentLoading(false);
      showToast({
        type: 'error',
        title: 'Payment Failed',
        message: error.message || 'PhonePe payment failed',
      });
    }
  };

  // Cashfree payment
  const handleCashfreePayment = async () => {
    if (!selectedAddress) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please select a delivery address',
      });
      return;
    }

    setPaymentLoading(true);
    setLoadingMessage('Initializing Cashfree...');

    try {
      const response = await paymentService.initiateCashfreePayment(token, {
        amount: finalTotal,
        user_id: userId,
        address_id: selectedAddress.id,
        app_id: paymentGateways?.cashfree_app_id,
      });

      if (!response.success) {
        throw new Error(response.message || 'Cashfree initialization failed');
      }

      setLoadingMessage('Redirecting to Cashfree...');
      
      // In production, redirect to Cashfree payment page
      // For now, simulate success
      await new Promise(resolve => setTimeout(resolve, 2000));

      setLoadingMessage('Payment successful!');
      setTimeout(() => {
        setPaymentLoading(false);
        setShowSuccessModal(true);
        clearCart();
        showToast({
          type: 'success',
          title: 'Success',
          message: `Order placed for ₹${finalTotal.toLocaleString()}`,
        });
      }, 1000);
    } catch (error) {
      setPaymentLoading(false);
      showToast({
        type: 'error',
        title: 'Payment Failed',
        message: error.message || 'Cashfree payment failed',
      });
    }
  };

  // PayU payment
  const handlePayUPayment = async () => {
    if (!selectedAddress) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please select a delivery address',
      });
      return;
    }

    setPaymentLoading(true);
    setLoadingMessage('Initializing PayU...');

    try {
      const response = await paymentService.initiatePayUPayment(token, {
        amount: finalTotal,
        user_id: userId,
        address_id: selectedAddress.id,
        payu_key: paymentGateways?.payu_key,
      });

      if (!response.success) {
        throw new Error(response.message || 'PayU initialization failed');
      }

      setLoadingMessage('Redirecting to PayU...');
      
      // In production, redirect to PayU payment page
      // For now, simulate success
      await new Promise(resolve => setTimeout(resolve, 2000));

      setLoadingMessage('Payment successful!');
      setTimeout(() => {
        setPaymentLoading(false);
        setShowSuccessModal(true);
        clearCart();
        showToast({
          type: 'success',
          title: 'Success',
          message: `Order placed for ₹${finalTotal.toLocaleString()}`,
        });
      }, 1000);
    } catch (error) {
      setPaymentLoading(false);
      showToast({
        type: 'error',
        title: 'Payment Failed',
        message: error.message || 'PayU payment failed',
      });
    }
  };

  // COD payment
  const handleCODPayment = async () => {
    if (!selectedAddress) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please select a delivery address',
      });
      return;
    }

    setPaymentLoading(true);
    setLoadingMessage('Processing COD order...');

    try {
      const payload = {
        user_id: userId,
        address_id: selectedAddress.id,
        payment: {
          method: 'cod',
          amount: finalTotal,
          cod_confirmed: true,
        },
        price_details: {
          subtotal: totalAmount,
          discount,
          coupon_code: couponData?.coupon_code || null,
          total_amount: finalTotal,
        },
        items: Object.values(items).map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.discountPrice,
          total: item.product.discountPrice * item.quantity,
        })),
      };

      setLoadingMessage('Creating COD order...');
      const response = await paymentService.completeOrder(token, payload);

      if (!response.success) {
        throw new Error(response.message || 'COD order creation failed');
      }

      setLoadingMessage('Order placed successfully!');
      setTimeout(() => {
        setPaymentLoading(false);
        setShowSuccessModal(true);
        clearCart();
        showToast({
          type: 'success',
          title: 'Success',
          message: `Order placed for ₹${finalTotal.toLocaleString()}. Pay on delivery.`,
        });
      }, 1000);
    } catch (error) {
      setPaymentLoading(false);
      showToast({
        type: 'error',
        title: 'Order Failed',
        message: error.message || 'Failed to place COD order',
      });
    }
  };

  const handleSendOtp = useCallback(async () => {
    const phone = identifier.trim();

    if (!/^\d{10}$/.test(phone)) {
      showToast({
        type: 'error',
        title: 'Invalid Number',
        message: 'Enter a valid 10-digit mobile number.',
      });
      return;
    }

    setSendingOtp(true);

    try {
      const response = await sendOtp(phone);
      setOtpSent(true);
      showToast({
        type: 'success',
        title: 'OTP Sent',
        message: response?.message || 'OTP sent successfully.',
      });
    } catch (error) {
      showToast({
        type: 'error',
        title: 'OTP Failed',
        message: error?.message || 'Unable to send OTP. Please try again.',
      });
    } finally {
      setSendingOtp(false);
    }
  }, [identifier, sendOtp, showToast]);

  const handleVerifyOtpAndContinue = useCallback(async () => {
    const phone = identifier.trim();
    const otpCode = otp.trim();

    if (!/^\d{10}$/.test(phone)) {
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
        message: 'Enter the OTP you received.',
      });
      return;
    }

    setVerifyingOtp(true);

    try {
      const response = await verifyLoginOtp(phone, otpCode);
      showToast({
        type: 'success',
        title: 'Login Successful',
        message: response?.message || 'You are logged in.',
      });

      // Close OTP modal
      setOtpModalVisible(false);
      setOtp('');
      setOtpSent(false);
      setIdentifier('');
      setLoginStep('phone');
      
      // Wait a moment then show address selector
      setTimeout(() => {
        setAddressSelectorVisible(true);
        // Fetch addresses for the logged-in user
        if (token) {
          fetchAddresses(token);
        }
      }, 600);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Verification Failed',
        message: error?.message || 'Incorrect OTP. Please try again.',
      });
    } finally {
      setVerifyingOtp(false);
    }
  }, [identifier, otp, showToast, verifyLoginOtp, token, fetchAddresses]);

  const handleCheckout = useCallback(() => {
    if (items.length === 0) {
      showToast({
        type: 'error',
        title: 'Cart Empty',
        message: 'Add at least one item before placing the order.',
      });
      return;
    }

    if (!isLoggedIn) {
      setLoginStep('phone');
      setOtpModalVisible(true);
      showToast({
        type: 'info',
        title: 'Login Required',
        message: 'Please login with OTP to place your order.',
      });
      return;
    }

    // If logged in, show address selector
    setAddressSelectorVisible(true);
    if (token) {
      fetchAddresses(token);
    }
  }, [isLoggedIn, items.length, showToast, token, fetchAddresses]);

  const handleAddressSelected = useCallback((addressId) => {
    showToast({
      type: 'success',
      title: 'Address Confirmed',
      message: 'Select payment method...',
    });

    setTimeout(() => {
      setShowPaymentMethod(true);
    }, 500);
  }, [showToast]);

  const renderItem = useCallback(({ item }) => <CartItemRow item={item} />, []);

  const otpActionLabel = useMemo(() => {
    if (sendingOtp) return 'Sending...';
    return otpSent ? 'Resend OTP' : 'Send OTP';
  }, [otpSent, sendingOtp]);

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

      {items.length > 0 ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 90) }]}>
          <View style={styles.priceBreakdown}>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Subtotal ({totalItems} items)</Text>
              <Text style={styles.priceValue}>{'\u20B9'}{totalAmount.toLocaleString()}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.priceLine}>
                <Text style={styles.priceLabel}>Discount</Text>
                <Text style={[styles.priceValue, styles.discountText]}>-{'\u20B9'}{discount.toLocaleString()}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.priceLine}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{'\u20B9'}{finalTotal.toLocaleString()}</Text>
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
      ) : null}

      <Modal
        visible={otpModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeOtpModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Login to Place Order</Text>
            <Text style={styles.modalSubtitle}>
              Enter mobile number and verify OTP to continue.
            </Text>

            <TextInput
              style={styles.modalInput}
              value={identifier}
              onChangeText={setIdentifier}
              keyboardType="number-pad"
              placeholder="Mobile number"
              placeholderTextColor={Colors.textTertiary}
              maxLength={10}
              editable={!sendingOtp && !verifyingOtp}
            />

            <Pressable
              style={({ pressed }) => [
                styles.otpBtn,
                (sendingOtp || verifyingOtp) && styles.otpBtnDisabled,
                pressed && { opacity: 0.92 },
              ]}
              onPress={handleSendOtp}
              disabled={sendingOtp || verifyingOtp}
            >
              <Text style={styles.otpBtnText}>{otpActionLabel}</Text>
            </Pressable>

            {otpSent ? (
              <>
                <TextInput
                  style={[styles.modalInput, { marginTop: 10 }]}
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  placeholder="Enter OTP"
                  placeholderTextColor={Colors.textTertiary}
                  maxLength={8}
                  editable={!verifyingOtp}
                />

                <Pressable
                  style={({ pressed }) => [
                    styles.verifyBtn,
                    verifyingOtp && styles.otpBtnDisabled,
                    pressed && { opacity: 0.92 },
                  ]}
                  onPress={handleVerifyOtpAndContinue}
                  disabled={verifyingOtp}
                >
                  <Text style={styles.verifyBtnText}>
                    {verifyingOtp ? 'Verifying...' : 'Verify OTP & Continue'}
                  </Text>
                </Pressable>
              </>
            ) : null}

            <Pressable style={styles.cancelBtn} onPress={closeOtpModal} disabled={sendingOtp || verifyingOtp}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <AddressSelector
        visible={addressSelectorVisible}
        onClose={() => setAddressSelectorVisible(false)}
        onAddressSelected={handleAddressSelected}
      />

      <PaymentMethodModal
        visible={showPaymentMethod}
        onClose={() => setShowPaymentMethod(false)}
        onSelectMethod={handlePaymentMethodSelect}
        totalAmount={finalTotal}
      />

      <PaymentLoader
        visible={paymentLoading}
        message={loadingMessage}
      />

      <OrderSuccessModal
        visible={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          router.push('/(tabs)');
        }}
        totalAmount={finalTotal}
      />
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
  discountText: {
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    color: Colors.text,
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 15,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
    backgroundColor: Colors.surface,
  },
  otpBtn: {
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBtnDisabled: {
    opacity: 0.6,
  },
  otpBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
  },
  verifyBtn: {
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: Colors.text,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
  },
  cancelBtn: {
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
  },
});
