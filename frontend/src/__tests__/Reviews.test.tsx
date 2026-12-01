import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ReviewSection from '../components/products/ReviewSection';
import { reviewService } from '../services/reviewService';

jest.mock('../services/reviewService');
const service = reviewService as jest.Mocked<typeof reviewService>;
const notify = jest.fn();
const auth: { user: null | { name: string } } = { user: null };
jest.mock('../context/AuthContext', () => ({ useAuth: () => auth }));
jest.mock('../context/ToastContext', () => ({ useToast: () => ({ notify }) }));

const summary = { count: 2, average: 4.5, distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 } as const };
const review = { _id: 'r1', authorName: 'Camille D.', rating: 5, title: 'Excellent', comment: 'Un produit remarquable et silencieux.', verified: true, createdAt: '2025-03-10T10:00:00Z' };

const renderSection = () => render(<MemoryRouter><ReviewSection slug="amd-ryzen-7-7800x3d" /></MemoryRouter>);

beforeEach(() => {
  jest.resetAllMocks();
  auth.user = null;
  service.list.mockResolvedValue({ items: [review], summary: { ...summary } });
});

test('affiche la moyenne, le nombre d\'avis et les avis avec « achat vérifié »', async () => {
  renderSection();
  expect(await screen.findByText('4.5')).toBeInTheDocument();
  expect(screen.getByText('2 avis')).toBeInTheDocument();
  expect(screen.getByText('Un produit remarquable et silencieux.')).toBeInTheDocument();
  expect(screen.getByText(/Achat vérifié/)).toBeInTheDocument();
});

test('invite un visiteur à se connecter au lieu d\'afficher le formulaire', async () => {
  renderSection();
  expect(await screen.findByRole('link', { name: 'Connectez-vous' })).toHaveAttribute('href', '/connexion');
  expect(screen.queryByLabelText('Votre avis')).not.toBeInTheDocument();
});

test('un client connecté publie un avis', async () => {
  auth.user = { name: 'Camille' };
  service.create.mockResolvedValue(review);
  renderSection();
  await userEvent.click(await screen.findByRole('radio', { name: '4 étoiles' }));
  await userEvent.type(screen.getByLabelText('Votre avis'), 'Très bon processeur, je le recommande.');
  await userEvent.click(screen.getByRole('button', { name: 'Publier mon avis' }));
  await waitFor(() => expect(service.create).toHaveBeenCalledWith('amd-ryzen-7-7800x3d', { rating: 4, title: '', comment: 'Très bon processeur, je le recommande.' }));
  expect(notify).toHaveBeenCalledWith('Merci, votre avis est publié');
});

test('refuse la publication sans note', async () => {
  auth.user = { name: 'Camille' };
  renderSection();
  await userEvent.type(await screen.findByLabelText('Votre avis'), 'Un avis sans aucune étoile choisie.');
  await userEvent.click(screen.getByRole('button', { name: 'Publier mon avis' }));
  expect(service.create).not.toHaveBeenCalled();
  expect(notify).toHaveBeenCalledWith('Choisissez une note de 1 à 5 étoiles', 'error');
});
