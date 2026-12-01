import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CartSummary from '../components/cart/CartSummary';
import { makeCart } from '../test/fixtures';

const applyCoupon = jest.fn().mockResolvedValue(true);
const removeCoupon = jest.fn();
jest.mock('../context/CartContext', () => ({ useCart: () => ({ applyCoupon, removeCoupon }) }));

beforeEach(() => { applyCoupon.mockClear(); removeCoupon.mockClear(); });

test('envoie le code saisi', async () => {
  render(<CartSummary cart={makeCart()} couponEditable />);
  await userEvent.type(screen.getByLabelText('Code promo'), 'bienvenue10');
  await userEvent.click(screen.getByRole('button', { name: 'Appliquer' }));
  expect(applyCoupon).toHaveBeenCalledWith('bienvenue10');
});

test('désactive « Appliquer » tant que le champ est vide', () => {
  render(<CartSummary cart={makeCart()} couponEditable />);
  expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
});

test('affiche le code appliqué, la ligne de remise et permet de le retirer', async () => {
  const cart = makeCart({ discount: 10, total: 96.9, coupon: { code: 'BIENVENUE10', type: 'percent', value: 10, description: '10 % de remise' } });
  render(<CartSummary cart={cart} couponEditable />);
  expect(screen.getByText('BIENVENUE10')).toBeInTheDocument();
  expect(screen.getByText(/Remise \(BIENVENUE10\)/)).toBeInTheDocument();
  expect(screen.getByText(/−10,00/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /Retirer le code BIENVENUE10/ }));
  expect(removeCoupon).toHaveBeenCalled();
});

test('prévient quand le code enregistré n\'est plus valable', () => {
  render(<CartSummary cart={makeCart({ couponWarning: 'Ce code promo a expiré' })} couponEditable />);
  expect(screen.getByRole('alert')).toHaveTextContent('Ce code promo a expiré');
});

test('sans couponEditable, aucun champ de saisie (ex. récapitulatif du tiroir)', () => {
  render(<CartSummary cart={makeCart()} />);
  expect(screen.queryByLabelText('Code promo')).not.toBeInTheDocument();
});
