import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import WishlistButton from '../components/products/WishlistButton';

const toggle = jest.fn();
const state = { user: null as null | object, active: false };
const navigate = jest.fn();
jest.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: state.user }) }));
jest.mock('../context/WishlistContext', () => ({ useWishlist: () => ({ has: () => state.active, toggle }) }));
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => navigate }));

const renderBtn = () => render(<MemoryRouter><WishlistButton productId="p1" name="Ryzen 7" /></MemoryRouter>);
beforeEach(() => { toggle.mockClear(); navigate.mockClear(); state.user = null; state.active = false; });

test('redirige un invité vers la connexion', async () => {
  renderBtn();
  await userEvent.click(screen.getByRole('button', { name: /Ajouter Ryzen 7 aux favoris/ }));
  expect(navigate).toHaveBeenCalledWith('/connexion', { state: { from: '/' } });
  expect(toggle).not.toHaveBeenCalled();
});

test('ajoute aux favoris pour un client connecté', async () => {
  state.user = { name: 'Camille' };
  renderBtn();
  await userEvent.click(screen.getByRole('button'));
  expect(toggle).toHaveBeenCalledWith('p1', 'Ryzen 7');
});

test('reflète l\'état actif pour les lecteurs d\'écran', () => {
  state.user = { name: 'Camille' }; state.active = true;
  renderBtn();
  expect(screen.getByRole('button', { name: /Retirer Ryzen 7 des favoris/ })).toHaveAttribute('aria-pressed', 'true');
});
