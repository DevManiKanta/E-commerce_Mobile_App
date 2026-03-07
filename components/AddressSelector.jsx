import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAddress } from '@/contexts/AddressContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

export function AddressSelector({ visible, onClose, onAddressSelected }) {
  const { addresses, selectedAddressId, loading, error, fetchAddresses, selectAddress, clearError } = useAddress();
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (visible && token) {
      loadAddresses();
    }
  }, [visible, token]);

  const loadAddresses = async () => {
    setRefreshing(true);
    try {
      await fetchAddresses(token);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        message: err.message || 'Failed to load addresses',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectAddress = (addressId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    selectAddress(addressId);
    showToast({
      type: 'success',
      title: 'Address Selected',
      message: 'Delivery address updated',
    });
    setTimeout(() => {
      onAddressSelected?.(addressId);
      onClose();
    }, 500);
  };

  const handleAddAddress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
    // Navigate to add address screen
  };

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
          <Text style={styles.headerTitle}>Select Delivery Address</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Error Banner */}
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={clearError}>
              <Ionicons name="close" size={18} color={Colors.error} />
            </Pressable>
          </View>
        )}

        {/* Content */}
        {loading && !refreshing ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Loading addresses...</Text>
          </View>
        ) : addresses.length === 0 ? (
          <View style={styles.centerContent}>
            <Ionicons name="location-outline" size={64} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No Addresses Found</Text>
            <Text style={styles.emptySubtitle}>
              Add a delivery address to proceed with checkout
            </Text>
            <Pressable style={styles.addBtn} onPress={handleAddAddress}>
              <Ionicons name="add-circle" size={20} color={Colors.white} />
              <Text style={styles.addBtnText}>Add New Address</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.addressList}
            contentContainerStyle={styles.addressListContent}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={loadAddresses}
          >
            {addresses.map((address) => (
              <Pressable
                key={address.id}
                style={[
                  styles.addressCard,
                  selectedAddressId === address.id && styles.addressCardSelected,
                ]}
                onPress={() => handleSelectAddress(address.id)}
              >
                <View style={styles.addressCardContent}>
                  <View style={styles.addressHeader}>
                    <Text style={styles.addressName}>{address.name}</Text>
                    {address.isDefault && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.addressRow}>
                    <Ionicons name="call" size={14} color={Colors.textSecondary} />
                    <Text style={styles.addressText}>{address.phone}</Text>
                  </View>

                  <View style={styles.addressRow}>
                    <Ionicons name="location" size={14} color={Colors.textSecondary} />
                    <Text style={styles.addressText} numberOfLines={2}>
                      {address.address}
                    </Text>
                  </View>

                  <View style={styles.addressRow}>
                    <Ionicons name="home" size={14} color={Colors.textSecondary} />
                    <Text style={styles.addressText}>
                      {address.city}, {address.state} - {address.pincode}
                    </Text>
                  </View>
                </View>

                <View style={styles.radioButton}>
                  {selectedAddressId === address.id && (
                    <View style={styles.radioButtonInner} />
                  )}
                </View>
              </Pressable>
            ))}

            {addresses.length < 2 && (
              <Pressable style={styles.addAddressCard} onPress={handleAddAddress}>
                <Ionicons name="add-circle-outline" size={32} color={Colors.primary} />
                <Text style={styles.addAddressText}>Add Another Address</Text>
              </Pressable>
            )}
          </ScrollView>
        )}

        {/* Footer */}
        {addresses.length > 0 && (
          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.continueBtn,
                pressed && { opacity: 0.9 },
              ]}
              onPress={() => {
                onAddressSelected?.(selectedAddressId);
                onClose();
              }}
            >
              <Text style={styles.continueBtnText}>Continue</Text>
            </Pressable>
          </View>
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEE2E2',
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Poppins_500Medium',
    color: Colors.error,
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 20,
  },
  addBtnText: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.white,
  },
  addressList: {
    flex: 1,
  },
  addressListContent: {
    padding: 16,
    paddingBottom: 100,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  addressCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FFF5F7',
  },
  addressCardContent: {
    flex: 1,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  addressName: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  defaultBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontFamily: 'Poppins_600SemiBold',
    color: '#059669',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  addressText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: Colors.textSecondary,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  addAddressCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
  },
  addAddressText: {
    fontSize: 14,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.primary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  continueBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueBtnText: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.white,
  },
});
