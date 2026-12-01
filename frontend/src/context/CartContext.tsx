import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getErrorMessage } from '../lib/api';
import { cartService } from '../services/cartService';
import type { Cart } from '../types';
import { useToast } from './ToastContext';

const CART_KEY = 'novabyte.cartId';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  // Repli pour les environnements sans crypto.randomUUID (tests, vieux navigateurs)
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function readCartId(): string {
  let id = localStorage.getItem(CART_KEY);
  if (!id) {
    id = uuid();
    localStorage.setItem(CART_KEY, id);
  }
  return id;
}

interface CartContextValue {
  cart: Cart | null;
  count: number;
  loading: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (productId: string, label: string, quantity?: number) => Promise<boolean>;
  addMany: (items: { productId: string; quantity?: number }[]) => Promise<boolean>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => Promise<void>;
  resetCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { notify } = useToast();
  const [cartId, setCartId] = useState(readCartId);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Charge le panier persisté en base au démarrage
  useEffect(() => {
    let cancelled = false;
    cartService
      .get(cartId)
      .then((c) => !cancelled && setCart(c))
      .catch(() => undefined) // panier indisponible : le site reste navigable
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [cartId]);

  const run = useCallback(
    async (action: () => Promise<Cart>): Promise<boolean> => {
      try {
        setCart(await action());
        return true;
      } catch (e) {
        notify(getErrorMessage(e), 'error');
        return false;
      }
    },
    [notify]
  );

  const addItem = useCallback<CartContextValue['addItem']>(
    async (productId, label, quantity = 1) => {
      const ok = await run(() => cartService.add(cartId, productId, quantity));
      if (ok) {
        notify(`${label} ajouté au panier`);
        setDrawerOpen(true);
      }
      return ok;
    },
    [cartId, run, notify]
  );

  const addMany = useCallback<CartContextValue['addMany']>(
    async (items) => {
      try {
        let latest: Cart | null = null;
        for (const it of items) latest = await cartService.add(cartId, it.productId, it.quantity ?? 1);
        if (latest) setCart(latest);
        return true;
      } catch (e) {
        notify(getErrorMessage(e), 'error');
        return false;
      }
    },
    [cartId, notify]
  );

  const updateQuantity = useCallback<CartContextValue['updateQuantity']>(async (productId, quantity) => void (await run(() => cartService.update(cartId, productId, quantity))), [cartId, run]);
  const removeItem = useCallback<CartContextValue['removeItem']>(async (productId) => void (await run(() => cartService.remove(cartId, productId))), [cartId, run]);

  const applyCoupon = useCallback<CartContextValue['applyCoupon']>(
    async (code) => {
      const ok = await run(() => cartService.applyCoupon(cartId, code));
      if (ok) notify(`Code ${code.trim().toUpperCase()} appliqué`);
      return ok;
    },
    [cartId, run, notify]
  );
  const removeCoupon = useCallback<CartContextValue['removeCoupon']>(async () => void (await run(() => cartService.removeCoupon(cartId))), [cartId, run]);

  // Après une commande payée : nouveau panier vide (l'ancien est supprimé côté serveur par le webhook)
  const resetCart = useCallback(() => {
    const id = uuid();
    localStorage.setItem(CART_KEY, id);
    setCartId(id);
    setCart(null);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      count: cart?.count ?? 0,
      loading,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem,
      addMany,
      updateQuantity,
      removeItem,
      applyCoupon,
      removeCoupon,
      resetCart,
    }),
    [cart, loading, drawerOpen, addItem, addMany, updateQuantity, removeItem, applyCoupon, removeCoupon, resetCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}

export { CART_KEY };
