import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';

function paymentReducer(state, action) {
  switch (action.type) {
    case 'SET_PAYMENT_GATEWAYS':
      return { ...state, paymentGateways: action.payload };
    case 'SET_COUPON':
      return { ...state, couponData: action.payload };
    case 'CLEAR_COUPON':
      return { ...state, couponData: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_LOADING_MESSAGE':
      return { ...state, loadingMessage: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

const PaymentContext = createContext(null);

export function PaymentProvider({ children }) {
  const [state, dispatch] = useReducer(paymentReducer, {
    paymentGateways: null,
    couponData: null,
    loading: false,
    loadingMessage: 'Processing...',
    error: null,
  });

  const setPaymentGateways = useCallback((gateways) => {
    dispatch({ type: 'SET_PAYMENT_GATEWAYS', payload: gateways });
  }, []);

  const setCouponData = useCallback((coupon) => {
    dispatch({ type: 'SET_COUPON', payload: coupon });
  }, []);

  const clearCoupon = useCallback(() => {
    dispatch({ type: 'CLEAR_COUPON' });
  }, []);

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setLoadingMessage = useCallback((message) => {
    dispatch({ type: 'SET_LOADING_MESSAGE', payload: message });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = useMemo(() => ({
    paymentGateways: state.paymentGateways,
    couponData: state.couponData,
    loading: state.loading,
    loadingMessage: state.loadingMessage,
    error: state.error,
    setPaymentGateways,
    setCouponData,
    clearCoupon,
    setLoading,
    setLoadingMessage,
    setError,
    clearError,
  }), [
    state.paymentGateways,
    state.couponData,
    state.loading,
    state.loadingMessage,
    state.error,
    setPaymentGateways,
    setCouponData,
    clearCoupon,
    setLoading,
    setLoadingMessage,
    setError,
    clearError,
  ]);

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
}

export function usePayment() {
  const ctx = useContext(PaymentContext);
  if (!ctx) throw new Error('usePayment must be used within PaymentProvider');
  return ctx;
}
