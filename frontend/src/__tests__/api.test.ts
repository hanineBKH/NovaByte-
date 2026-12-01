import { AxiosError } from 'axios';
import { getErrorMessage } from '../lib/api';
import { formatPrice, shortId } from '../lib/format';

const axiosError = (status: number, data: unknown) => {
  const err = new AxiosError('fail', 'ERR', undefined, undefined, { status, data, statusText: '', headers: {}, config: {} as never });
  return err;
};

describe('getErrorMessage', () => {
  test('utilise le message renvoyé par l\'API', () => {
    expect(getErrorMessage(axiosError(409, { message: 'Stock insuffisant' }))).toBe('Stock insuffisant');
  });
  test('assemble les erreurs de validation', () => {
    expect(getErrorMessage(axiosError(400, { message: 'Données invalides', details: [{ message: 'E-mail invalide' }, { message: 'Nom trop court' }] }))).toBe('E-mail invalide · Nom trop court');
  });
  test('message clair quand le serveur est injoignable', () => {
    expect(getErrorMessage(new AxiosError('Network Error'))).toMatch(/Impossible de joindre le serveur/);
  });
});

describe('format', () => {
  test('formate les prix en euros', () => expect(formatPrice(1099)).toMatch(/1\s?099,00\s€/));
  test('raccourcit un identifiant de commande', () => expect(shortId('64b7f0f2a1b2c3d4e5f60718')).toBe('E5F60718'));
});
