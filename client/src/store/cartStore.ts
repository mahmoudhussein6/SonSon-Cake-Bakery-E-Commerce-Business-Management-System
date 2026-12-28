import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, LocalizedText, SelectedOption } from '../types';

interface AddToCartInput {
  productId: string;
  slug: string;
  name: LocalizedText;
  image?: string;
  baseUnitPrice: number;
  selectedOptions: SelectedOption[];
  quantity: number;
  specialInstructions?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
}

const buildCartKey = (productId: string, options: SelectedOption[], instructions?: string) => {
  const optKey = [...options]
    .map((o) => `${o.groupId}:${o.choiceId}`)
    .sort()
    .join('|');
  return `${productId}__${optKey}__${(instructions || '').trim()}`;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (input) => {
        const optionsTotal = input.selectedOptions.reduce((sum, o) => sum + (o.priceDelta || 0), 0);
        const unitPrice = input.baseUnitPrice + optionsTotal;
        const cartKey = buildCartKey(input.productId, input.selectedOptions, input.specialInstructions);

        set((state) => {
          const existing = state.items.find((i) => i.cartKey === cartKey);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartKey === cartKey ? { ...i, quantity: i.quantity + input.quantity } : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                cartKey,
                productId: input.productId,
                slug: input.slug,
                name: input.name,
                image: input.image,
                baseUnitPrice: input.baseUnitPrice,
                selectedOptions: input.selectedOptions,
                optionsTotal,
                unitPrice,
                quantity: input.quantity,
                specialInstructions: input.specialInstructions,
              },
            ],
          };
        });
      },
      updateQuantity: (cartKey, quantity) => {
        if (quantity <= 0) {
          get().removeItem(cartKey);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.cartKey === cartKey ? { ...i, quantity } : i)),
        }));
      },
      removeItem: (cartKey) => {
        set((state) => ({
          items: state.items.filter((i) => i.cartKey !== cartKey),
        }));
      },
      clearCart: () => set({ items: [] }),
      getSubtotal: () => get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
      getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'sonson-cart-v1' }
  )
);
