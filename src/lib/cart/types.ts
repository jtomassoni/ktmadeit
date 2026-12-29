export type CartItem = {
  productId: string;
  variantId?: string;
  quantity: number;
};

export type CartState = {
  items: CartItem[];
  notes: string;
  giftMessage: string;
};

export const CART_STORAGE_KEY = "katie-did-cart";
