import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { fetchUserAddresses, addUserAddress, updateUserAddress } from '@/data/products';

function addressReducer(state, action) {
  switch (action.type) {
    case 'SET_ADDRESSES':
      return { ...state, addresses: action.payload, isLoaded: true };
    case 'ADD_ADDRESS':
      return { ...state, addresses: [...state.addresses, action.payload] };
    case 'UPDATE_ADDRESS':
      return {
        ...state,
        addresses: state.addresses.map(a => a.id === action.payload.id ? action.payload : a),
      };
    case 'SET_SELECTED':
      return { ...state, selectedAddressId: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

const AddressContext = createContext(null);

export function AddressProvider({ children }) {
  const [state, dispatch] = useReducer(addressReducer, {
    addresses: [],
    selectedAddressId: null,
    isLoaded: false,
    loading: false,
    error: null,
  });

  const fetchAddresses = useCallback(async (token) => {
    if (!token) {
      dispatch({ type: 'SET_ERROR', payload: 'Please login to view addresses' });
      return [];
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const addresses = await fetchUserAddresses(token);
      dispatch({ type: 'SET_ADDRESSES', payload: addresses });
      
      if (addresses.length > 0 && !state.selectedAddressId) {
        const defaultAddress = addresses.find(a => a.isDefault);
        dispatch({ type: 'SET_SELECTED', payload: defaultAddress?.id || addresses[0].id });
      }
      
      return addresses;
    } catch (error) {
      const errorMsg = error.message || 'Failed to fetch addresses';
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      return [];
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.selectedAddressId]);

  const addAddress = useCallback(async (token, payload) => {
    if (!token) {
      dispatch({ type: 'SET_ERROR', payload: 'Please login to add address' });
      throw new Error('Not authenticated');
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const newAddress = await addUserAddress(token, payload);
      dispatch({ type: 'ADD_ADDRESS', payload: newAddress });
      
      if (state.addresses.length === 0) {
        dispatch({ type: 'SET_SELECTED', payload: newAddress.id });
      }
      
      return newAddress;
    } catch (error) {
      const errorMsg = error.message || 'Failed to add address';
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.addresses.length]);

  const updateAddress = useCallback(async (token, addressId, payload) => {
    if (!token) {
      dispatch({ type: 'SET_ERROR', payload: 'Please login to update address' });
      throw new Error('Not authenticated');
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'CLEAR_ERROR' });

    try {
      const updatedAddress = await updateUserAddress(token, addressId, payload);
      dispatch({ type: 'UPDATE_ADDRESS', payload: updatedAddress });
      return updatedAddress;
    } catch (error) {
      const errorMsg = error.message || 'Failed to update address';
      dispatch({ type: 'SET_ERROR', payload: errorMsg });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const selectAddress = useCallback((addressId) => {
    dispatch({ type: 'SET_SELECTED', payload: addressId });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const selectedAddress = useMemo(() => {
    return state.addresses.find(a => a.id === state.selectedAddressId) || null;
  }, [state.addresses, state.selectedAddressId]);

  const value = useMemo(() => ({
    addresses: state.addresses,
    selectedAddress,
    selectedAddressId: state.selectedAddressId,
    loading: state.loading,
    error: state.error,
    isLoaded: state.isLoaded,
    fetchAddresses,
    addAddress,
    updateAddress,
    selectAddress,
    clearError,
  }), [
    state.addresses,
    selectedAddress,
    state.selectedAddressId,
    state.loading,
    state.error,
    state.isLoaded,
    fetchAddresses,
    addAddress,
    updateAddress,
    selectAddress,
    clearError,
  ]);

  return (
    <AddressContext.Provider value={value}>
      {children}
    </AddressContext.Provider>
  );
}

export function useAddress() {
  const ctx = useContext(AddressContext);
  if (!ctx) throw new Error('useAddress must be used within AddressProvider');
  return ctx;
}
