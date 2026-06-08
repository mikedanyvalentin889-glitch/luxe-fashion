import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CartItem {
    id: string;   // product id
    name: string;
    slug: string;
    brand: string;
    price: number;
    image: string | null;
    bgColor: string;
    selectedColor: string;
    selectedSize: string;
    qty: number;
}

interface CartStore {
    items: CartItem[];

    // Actions
    addItem: (item: Omit<CartItem, 'id'> & { id: string }) => void;
    removeItem: (id: string) => void;
    updateQty: (id: string, qty: number) => void;
    clearCart: () => void;

    // Selectors
    totalItems: () => number;
    totalPrice: () => number;
    hasItem: (productId: string, size: string, color: string) => boolean;
    getItem: (productId: string, size: string, color: string) => CartItem | undefined;
}

// ─── Cart Key ──────────────────────────────────────────────────────────────────
// Each unique combination of product + size + color is a separate cart line.
// We use a compound key so the same product in different sizes stays separate.

function lineKey(productId: string, size: string, color: string) {
    return `${productId}__${size}__${color}`;
}

// ─── Store ─────────────────────────────────────────────────────────────────────

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],

            // ── addItem ──────────────────────────────────────────────────────────────
            // If the exact same product+size+color already exists → increment qty.
            // Otherwise → push a new line with a compound id.
            addItem: (incoming) => {
                const key = lineKey(incoming.id, incoming.selectedSize, incoming.selectedColor);
                const existing = get().items.find(i => i.id === key);

                if (existing) {
                    set(state => ({
                        items: state.items.map(i =>
                            i.id === key
                                ? { ...i, qty: i.qty + incoming.qty }
                                : i
                        ),
                    }));
                } else {
                    set(state => ({
                        items: [
                            ...state.items,
                            { ...incoming, id: key },
                        ],
                    }));
                }
            },

            // ── removeItem ───────────────────────────────────────────────────────────
            removeItem: (id) =>
                set(state => ({ items: state.items.filter(i => i.id !== id) })),

            // ── updateQty ────────────────────────────────────────────────────────────
            // qty <= 0  → remove the line entirely
            updateQty: (id, qty) => {
                if (qty <= 0) {
                    get().removeItem(id);
                    return;
                }
                set(state => ({
                    items: state.items.map(i => i.id === id ? { ...i, qty } : i),
                }));
            },

            // ── clearCart ────────────────────────────────────────────────────────────
            clearCart: () => set({ items: [] }),

            // ── totalItems ───────────────────────────────────────────────────────────
            totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),

            // ── totalPrice ───────────────────────────────────────────────────────────
            totalPrice: () =>
                get().items.reduce((sum, i) => sum + i.price * i.qty, 0),

            // ── hasItem ──────────────────────────────────────────────────────────────
            hasItem: (productId, size, color) => {
                const key = lineKey(productId, size, color);
                return get().items.some(i => i.id === key);
            },

            // ── getItem ──────────────────────────────────────────────────────────────
            getItem: (productId, size, color) => {
                const key = lineKey(productId, size, color);
                return get().items.find(i => i.id === key);
            },
        }),

        // ── Persistence config ───────────────────────────────────────────────────
        {
            name: 'luxe-cart',                         // localStorage key
            storage: createJSONStorage(() => localStorage),
            // Only persist the items array — selectors are re-derived at runtime
            partialize: (state) => ({ items: state.items }),
        }
    )
);