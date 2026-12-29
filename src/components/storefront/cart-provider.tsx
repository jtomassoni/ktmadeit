"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CART_STORAGE_KEY,
  type CartItem,
  type CartState,
} from "@/lib/cart/types";

type CartContextValue = CartState & {
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  removeItem: (productId: string, variantId?: string) => void;
  setNotes: (notes: string) => void;
  setGiftMessage: (giftMessage: string) => void;
  clear: () => void;
  count: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const emptyCart: CartState = { items: [], notes: "", giftMessage: "" };

function sameItem(a: CartItem, productId: string, variantId?: string) {
  return a.productId === productId && (a.variantId || "") === (variantId || "");
}

function readStoredCart(): CartState {
  if (typeof window === "undefined") return emptyCart;
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as CartState) : emptyCart;
  } catch {
    return emptyCart;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // localStorage is unavailable during SSR, so the cart is restored after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  const value = useMemo<CartContextValue>(() => {
    return {
      ...cart,
      count: cart.items.reduce((sum, item) => sum + item.quantity, 0),
      addItem: (item) => {
        setCart((current) => {
          const existing = current.items.find((row) =>
            sameItem(row, item.productId, item.variantId),
          );
          if (existing) {
            return {
              ...current,
              items: current.items.map((row) =>
                sameItem(row, item.productId, item.variantId)
                  ? { ...row, quantity: row.quantity + item.quantity }
                  : row,
              ),
            };
          }
          return { ...current, items: [...current.items, item] };
        });
      },
      updateQuantity: (productId, quantity, variantId) => {
        setCart((current) => ({
          ...current,
          items:
            quantity <= 0
              ? current.items.filter((row) => !sameItem(row, productId, variantId))
              : current.items.map((row) =>
                  sameItem(row, productId, variantId) ? { ...row, quantity } : row,
                ),
        }));
      },
      removeItem: (productId, variantId) => {
        setCart((current) => ({
          ...current,
          items: current.items.filter((row) => !sameItem(row, productId, variantId)),
        }));
      },
      setNotes: (notes) => setCart((current) => ({ ...current, notes })),
      setGiftMessage: (giftMessage) =>
        setCart((current) => ({ ...current, giftMessage })),
      clear: () => setCart(emptyCart),
    };
  }, [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
