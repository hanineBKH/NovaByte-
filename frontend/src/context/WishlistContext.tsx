import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getErrorMessage } from '../lib/api';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  ids: Set<string>;
  count: number;
  has: (productId: string) => boolean;
  toggle: (productId: string, label: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [ids, setIds] = useState<Set<string>>(new Set());

  // Recharge les favoris à chaque connexion / déconnexion
  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    wishlistService
      .list()
      .then((d) => setIds(new Set(d.ids)))
      .catch(() => undefined);
  }, [user]);

  const toggle = useCallback<WishlistContextValue['toggle']>(
    async (productId, label) => {
      try {
        const adding = !ids.has(productId);
        const next = adding ? await wishlistService.add(productId) : await wishlistService.remove(productId);
        setIds(new Set(next));
        notify(adding ? `${label} ajouté aux favoris` : `${label} retiré des favoris`);
      } catch (e) {
        notify(getErrorMessage(e), 'error');
      }
    },
    [ids, notify]
  );

  const value = useMemo(() => ({ ids, count: ids.size, has: (id: string) => ids.has(id), toggle }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist doit être utilisé dans <WishlistProvider>');
  return ctx;
}
