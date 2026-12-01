import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider, useCart } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import { cartService } from '../services/cartService';
import { makeCart } from '../test/fixtures';

jest.mock('../services/cartService');
const service = cartService as jest.Mocked<typeof cartService>;

function Probe() {
  const { count, addItem } = useCart();
  return (
    <>
      <span data-testid="count">{count}</span>
      <button onClick={() => addItem('p1', 'Samsung 990 PRO')}>ajouter</button>
    </>
  );
}
const setup = () => render(<ToastProvider><CartProvider><Probe /></CartProvider></ToastProvider>);

beforeEach(() => {
  localStorage.clear();
  jest.resetAllMocks();
  service.get.mockResolvedValue(makeCart({ count: 0, items: [] }));
});

test('charge le panier existant et génère un cartId persistant', async () => {
  service.get.mockResolvedValue(makeCart({ count: 3 }));
  setup();
  await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('3'));
  expect(localStorage.getItem('novabyte.cartId')).toMatch(/[0-9a-f-]{36}/);
});

test('met à jour le compteur et notifie après un ajout', async () => {
  service.add.mockResolvedValue(makeCart({ count: 2 }));
  setup();
  await userEvent.click(screen.getByText('ajouter'));
  await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'));
  expect(service.add).toHaveBeenCalledWith(expect.any(String), 'p1', 1);
  expect(screen.getByText('Samsung 990 PRO ajouté au panier')).toBeInTheDocument();
});

test('affiche le message d\'erreur de l\'API quand le stock est insuffisant', async () => {
  service.add.mockRejectedValue(new Error('Stock insuffisant : 1 exemplaire(s) disponible(s)'));
  setup();
  await userEvent.click(screen.getByText('ajouter'));
  expect(await screen.findByText(/Stock insuffisant/)).toBeInTheDocument();
  expect(screen.getByTestId('count')).toHaveTextContent('0');
});
