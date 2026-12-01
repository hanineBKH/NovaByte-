import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import { makeProduct } from '../test/fixtures';

const addItem = jest.fn().mockResolvedValue(true);
jest.mock('../context/CartContext', () => ({ useCart: () => ({ addItem }) }));
jest.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('../context/WishlistContext', () => ({ useWishlist: () => ({ has: () => false, toggle: jest.fn() }) }));

const renderCard = (p = makeProduct()) => render(<MemoryRouter><ProductCard product={p} /></MemoryRouter>);

beforeEach(() => addItem.mockClear());

test('affiche le nom, la marque et le prix formaté', () => {
  renderCard();
  expect(screen.getByRole('link', { name: 'AMD Ryzen 7 7800X3D' })).toHaveAttribute('href', '/produit/amd-ryzen-7-7800x3d');
  expect(screen.getByText('AMD')).toBeInTheDocument();
  expect(screen.getByText(/399,00/)).toBeInTheDocument();
  expect(screen.getByText('En stock')).toBeInTheDocument();
});

test('ajoute le produit au panier au clic', async () => {
  renderCard();
  await userEvent.click(screen.getByRole('button', { name: /Ajouter AMD Ryzen 7 7800X3D au panier/ }));
  expect(addItem).toHaveBeenCalledWith('p1', 'AMD Ryzen 7 7800X3D');
});

test('désactive le bouton en rupture de stock', () => {
  renderCard(makeProduct({ stock: 0 }));
  expect(screen.getByText('Rupture de stock')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /au panier/ })).toBeDisabled();
});

test('alerte quand il reste peu de stock', () => {
  renderCard(makeProduct({ stock: 2 }));
  expect(screen.getByText('Plus que 2 en stock')).toBeInTheDocument();
});
