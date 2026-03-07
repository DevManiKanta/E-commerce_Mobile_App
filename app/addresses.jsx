import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { paymentService } from '@/services/paymentService';

const AddressCard = React.memo(function AddressCard({ address, onEdit, onDelete }) {
  return (
    <View style={styles.addressCard}>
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

      <View style={styles.actionRow}>
        <Pressable
          style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
          onPress={() => onEdit(address)}
        >
          <Ionicons name="pencil" size={16} color={Colors.primary} />
          <Text style={styles.actionBtnText}>Edit</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && { opacity: 0.7 }]}
          onPress={() => onDelete(address.id)}
        >
          <Ionicons name="trash" size={16} color={Colors.error} />
          <Text style={[styles.actionBtnText, { color: Colors.error }]}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
});

export default function AddressesScreen() {
  const insets = useSafeAreaInsets();
  const { token, isLoggedIn } = useAuth();
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchAddresses();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn, token]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await paymentService.fetchUserAddresses(token);

      if (response.success && response.data) {
        setAddresses(response.data);
      } else {
        showToast({
          type: 'error',
          title: 'Error',
          message: 'Failed to load addresses',
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to fetch addresses',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAddresses().finally(() => setRefreshing(false));
  }, [token]);

  const handleAddAddress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingAddress(null);
    setFormData({
      name: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
    });
    setModalVisible(true);
  };

  const handleEditAddress = (address) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingAddress(address);
    setFormData({
      name: address.name || '',
      phone: address.phone || '',
      address: address.address || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
    });
    setModalVisible(true);
  };

  const handleDeleteAddress = (addressId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    showToast({
      type: 'info',
      title: 'Deleting',
      message: 'Removing address...',
    });

    paymentService
      .deleteUserAddress(token, addressId)
      .then(() => {
        setAddresses(addresses.filter((a) => a.id !== addressId));
        showToast({
          type: 'success',
          title: 'Success',
          message: 'Address deleted successfully',
        });
      })
      .catch((error) => {
        showToast({
          type: 'error',
          title: 'Error',
          message: error.message || 'Failed to delete address',
        });
      });
  };

  const handleSaveAddress = async () => {
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.city.trim() || !formData.state.trim() || !formData.pincode.trim()) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Please fill all fields',
      });
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Enter a valid 10-digit phone number',
      });
      return;
    }

    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Enter a valid 6-digit pincode',
      });
      return;
    }

    setSubmitting(true);

    try {
      if (editingAddress) {
        const response = await paymentService.updateUserAddress(token, editingAddress.id, formData);
        if (response.success) {
          setAddresses(
            addresses.map((a) => (a.id === editingAddress.id ? { ...a, ...formData } : a))
          );
          showToast({
            type: 'success',
            title: 'Success',
            message: 'Address updated successfully',
          });
        } else {
          throw new Error(response.message || 'Failed to update address');
        }
      } else {
        const response = await paymentService.addUserAddress(token, formData);
        if (response.success) {
          setAddresses([...addresses, response.data]);
          showToast({
            type: 'success',
            title: 'Success',
            message: 'Address added successfully',
          });
        } else {
          throw new Error(response.message || 'Failed to add address');
        }
      }
      setModalVisible(false);
    } catch (error) {
      showToast({
        type: 'error',
        title: 'Error',
        message: error.message || 'Failed to save address',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Saved Addresses</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.emptyContainer}>
          <Ionicons name="log-in-outline" size={64} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>Please Login</Text>
          <Text style={styles.emptySubtitle}>Sign in to manage your addresses</Text>
          <Pressable
            style={styles.loginBtn}
            onPress={() => router.push('/auth')}
          >
            <Text style={styles.loginBtnText}>Sign In</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Saved Addresses</Text>
        <Pressable onPress={handleAddAddress}>
          <Ionicons name="add-circle" size={24} color={Colors.primary} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading addresses...</Text>
        </View>
      ) : addresses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={64} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No Addresses</Text>
          <Text style={styles.emptySubtitle}>Add your first delivery address</Text>
          <Pressable
            style={styles.addBtn}
            onPress={handleAddAddress}
          >
            <Ionicons name="add-circle" size={20} color={Colors.white} />
            <Text style={styles.addBtnText}>Add Address</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={addresses}
          renderItem={({ item }) => (
            <AddressCard
              address={item}
              onEdit={handleEditAddress}
              onDelete={handleDeleteAddress}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
            />
          }
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.container, { paddingTop: insets.top + webTopInset }]}
        >
          <View style={styles.header}>
            <Pressable onPress={() => setModalVisible(false)}>
              <Ionicons name="arrow-back" size={24} color={Colors.text} />
            </Pressable>
            <Text style={styles.headerTitle}>
              {editingAddress ? 'Edit Address' : 'Add Address'}
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView
            style={styles.formContainer}
            contentContainerStyle={styles.formContent}
            showsVerticalScrollIndicator={false}
          >
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor={Colors.textTertiary}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor={Colors.textTertiary}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              keyboardType="number-pad"
              maxLength={10}
              editable={!submitting}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Address"
              placeholderTextColor={Colors.textTertiary}
              value={formData.address}
              onChangeText={(text) => setFormData({ ...formData, address: text })}
              multiline
              numberOfLines={3}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="City"
              placeholderTextColor={Colors.textTertiary}
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="State"
              placeholderTextColor={Colors.textTertiary}
              value={formData.state}
              onChangeText={(text) => setFormData({ ...formData, state: text })}
              editable={!submitting}
            />

            <TextInput
              style={styles.input}
              placeholder="Pincode"
              placeholderTextColor={Colors.textTertiary}
              value={formData.pincode}
              onChangeText={(text) => setFormData({ ...formData, pincode: text })}
              keyboardType="number-pad"
              maxLength={6}
              editable={!submitting}
            />

            <Pressable
              style={({ pressed }) => [
                styles.saveBtn,
                submitting && styles.saveBtnDisabled,
                pressed && { opacity: 0.9 },
              ]}
              onPress={handleSaveAddress}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={styles.saveBtnText}>
                  {editingAddress ? 'Update Address' : 'Add Address'}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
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
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.text,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.textSecondary,
    marginTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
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
  loginBtn: {
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  loginBtnText: {
    color: Colors.white,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addBtnText: {
    color: Colors.white,
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 14,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  addressCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  deleteBtn: {
    borderColor: Colors.error,
  },
  actionBtnText: {
    fontSize: 12,
    fontFamily: 'Poppins_600SemiBold',
    color: Colors.primary,
  },
  formContainer: {
    flex: 1,
  },
  formContent: {
    padding: 16,
    paddingBottom: 100,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: 'Poppins_500Medium',
    color: Colors.text,
    backgroundColor: Colors.white,
    marginBottom: 12,
  },
  textArea: {
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
  },
});
