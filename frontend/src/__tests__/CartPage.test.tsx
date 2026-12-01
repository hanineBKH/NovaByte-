import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CartPage from '../pages/Cart';
import { makeCart } from '../test/fixtures';

const state: { cart: ReturnType<typeof makeCart> | null; loading: boolean } = { cart: makeCart(), loading: false };
const updateQuantity = jest.fn();
const removeItem = jest.fn();
jest.mock('../context/CartContext', () => ({
  useCart: () => ({ ...state, updateQuantity, removeItem, closeDrawer: jest.fn() }),
}));

const renderPage = () => render(<MemoryRouter><CartPage /></MemoryRouter>);

beforeEach(() => { state.cart = makeCart(); state.loading = false; updateQuantity.mockClear(); removeItem.mockClear(); });

test('affiche les lignes, les totaux et le lien de paiement', () => {
  renderPage();
  expect(screen.getByText('Samsung 990 PRO')).toBeInTheDocument();
  expect(screen.getByText(/106,90/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Passer au paiement' })).toHaveAttribute('href', '/paiement');
  expect(screen.getByText(/Plus que/)).toBeInTheDocument(); // progression livraison offerte
});

test('modifie la quantité et supprime une ligne', async () => {
  renderPage();
  await userEvent.click(screen.getByRole('button', { name: 'Augmenter la quantité' }));
  expect(updateQuantity).toHaveBeenCalledWith('p1', 3);
  await userEvent.click(screen.getByRole('button', { name: /Retirer Samsung 990 PRO/ }));
  expect(removeItem).toHaveBeenCalledWith('p1');
});

test('affiche un état vide avec un lien vers le catalogue', () => {
  state.cart = makeCart({ items: [], count: 0, subtotal: 0, total: 0, shipping: 0 });
  renderPage();
  expect(screen.getByText('Votre panier est vide')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Parcourir le catalogue' })).toBeInTheDocument();
});
