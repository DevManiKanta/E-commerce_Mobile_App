import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product } from '@/data/products';

interface WishlistState {
  items: Product[];
  isLoaded: boolean;
}

type WishlistAction =
  | { type: 'SET_ITEMS'; payload: Product[] }
  | { type: 'ADD_ITEM'; payload: Product }
  | { type: 'REMOVE_ITEM'; payload: string };

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case 'SET_ITEMS':
      return { ...state, items: action.payload, isLoaded: true };
    case 'ADD_ITEM': {
      if (state.items.some(i => i.id === action.payload.id)) return state;
      return { ...state, items: [...state.items, action.payload] };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.id !== action.payload) };
    default:
      return state;
  }
}

interface WishlistContextValue {
  items: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  totalItems: number;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, { items: [], isLoaded: false });

  useEffect(() => {
    AsyncStorage.getItem('wishlist').then(data => {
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
      AsyncStorage.setItem('wishlist', JSON.stringify(state.items));
    }
  }, [state.items, state.isLoaded]);

  const addToWishlist = useCallback((product: Product) => {
    dispatch({ type: 'ADD_ITEM', payload: product });
  }, []);

  const removeFromWishlist = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const isInWishlist = useCallback(
    (id: string) => state.items.some(i => i.id === id),
    [state.items]
  );

  const totalItems = useMemo(() => state.items.length, [state.items]);

  const value = useMemo(
    () => ({ items: state.items, addToWishlist, removeFromWishlist, isInWishlist, totalItems }),
    [state.items, addToWishlist, removeFromWishlist, isInWishlist, totalItems]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
