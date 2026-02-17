import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '@/data/products';

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

interface CartState {
  items: CartItem[];
  isLoaded: boolean;
}

type CartAction =
  | { type: 'SET_ITEMS'; payload: CartItem[] }
  | { type: 'ADD_ITEM'; payload: { product: Product; size: string } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'SET_ITEMS':
      return { ...state, items: action.payload, isLoaded: true };
    case 'ADD_ITEM': {
      const existing = state.items.find(
        i => i.product.id === action.payload.product.id && i.selectedSize === action.payload.size
      );
      if (existing) {
        return {
          ...state,
          items: state.items.map(i =>
            i.product.id === action.payload.product.id && i.selectedSize === action.payload.size
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { product: action.payload.product, quantity: 1, selectedSize: action.payload.size }],
      };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.product.id !== action.payload) };
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(i =>
          i.product.id === action.payload.id
            ? { ...i, quantity: Math.max(1, action.payload.quantity) }
            : i
        ),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalAmount: number;
  totalItems: number;
  isInCart: (id: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isLoaded: false });

  useEffect(() => {
    AsyncStorage.getItem('cart').then(data => {
      if (data) {
        try {
          dispatch({ type: 'SET_ITEMS', payload: JSON.parse(data) });
        } catch {
          dispatch({ type: 'SET_ITEMS', payload: [] });
        }
      } else {
        dispatch({ type: 'SET_ITEMS', payload: [] });
      }
    });
  }, []);

  useEffect(() => {
    if (state.isLoaded) {
      AsyncStorage.setItem('cart', JSON.stringify(state.items));
    }
  }, [state.items, state.isLoaded]);

  const addToCart = useCallback((product: Product, size: string) => {
    dispatch({ type: 'ADD_ITEM', payload: { product, size } });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const totalAmount = useMemo(
    () => state.items.reduce((sum, i) => sum + i.product.discountPrice * i.quantity, 0),
    [state.items]
  );

  const totalItems = useMemo(
    () => state.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.items]
  );

  const isInCart = useCallback(
    (id: string) => state.items.some(i => i.product.id === id),
    [state.items]
  );

  const value = useMemo(
    () => ({ items: state.items, addToCart, removeFromCart, updateQuantity, clearCart, totalAmount, totalItems, isInCart }),
    [state.items, addToCart, removeFromCart, updateQuantity, clearCart, totalAmount, totalItems, isInCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
