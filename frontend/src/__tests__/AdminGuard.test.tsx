import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Admin from '../pages/Admin';
import Wishlist from '../pages/Wishlist';

const auth: { user: null | { role: string; name: string }; loading: boolean } = { user: null, loading: false };
jest.mock('../context/AuthContext', () => ({ useAuth: () => auth }));
jest.mock('../context/ToastContext', () => ({ useToast: () => ({ notify: jest.fn() }) }));
jest.mock('../context/WishlistContext', () => ({ useWishlist: () => ({ count: 0 }) }));
jest.mock('../services/adminService', () => ({ adminService: { stats: jest.fn().mockResolvedValue({ revenue: 12345.5, orders: 12, averageBasket: 1028.8, customers: 6, products: 67, days: [], statuses: { paid: 3 }, topProducts: [], lowStock: [] }) } }));
jest.mock('../services/wishlistService', () => ({ wishlistService: { list: jest.fn().mockResolvedValue({ items: [], ids: [] }) } }));

const renderAt = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/admin" element={<Admin />} />
      <Route path="/favoris" element={<Wishlist />} />
      <Route path="/connexion" element={<p>page de connexion</p>} />
    </Routes>
  </MemoryRouter>
);

test('un visiteur est redirigé vers la connexion', () => {
  auth.user = null;
  renderAt('/admin');
  expect(screen.getByText('page de connexion')).toBeInTheDocument();
});

test('un client ordinaire voit « Accès réservé »', () => {
  auth.user = { role: 'customer', name: 'Camille' };
  renderAt('/admin');
  expect(screen.getByText('Accès réservé')).toBeInTheDocument();
});

test('un administrateur voit le tableau de bord avec ses chiffres', async () => {
  auth.user = { role: 'admin', name: 'Admin' };
  renderAt('/admin');
  expect(await screen.findByText('Commandes payées')).toBeInTheDocument();
  expect(screen.getByText(/12\s?345,50/)).toBeInTheDocument();
});

test('la page des favoris exige aussi une connexion', () => {
  auth.user = null;
  renderAt('/favoris');
  expect(screen.getByText('page de connexion')).toBeInTheDocument();
});
