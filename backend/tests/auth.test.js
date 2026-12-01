const request = require('supertest');
const bcrypt = require('bcryptjs');
const { mockQuery } = require('./helpers');

jest.mock('../src/models/User', () => ({ findOne: jest.fn(), create: jest.fn(), findById: jest.fn() }));
const User = require('../src/models/User');
const app = require('../src/app');

beforeEach(() => jest.clearAllMocks());

describe('Authentification JWT', () => {
  test('inscription : crée l\'utilisateur et renvoie un token', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (data) => ({ _id: 'u1', role: 'customer', ...data }));

    const res = await request(app).post('/api/auth/register').send({ name: 'Camille', email: 'Camille@Example.com', password: 'motdepasse123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ _id: 'u1', name: 'Camille', email: 'camille@example.com', role: 'customer' });
    // le mot de passe est haché, jamais stocké en clair
    expect(User.create.mock.calls[0][0].password).not.toBe('motdepasse123');
  });

  test('inscription : 409 si l\'e-mail existe déjà', async () => {
    User.findOne.mockResolvedValue({ _id: 'u1' });
    const res = await request(app).post('/api/auth/register').send({ name: 'Camille', email: 'a@b.fr', password: 'motdepasse123' });
    expect(res.status).toBe(409);
  });

  test('inscription : 400 si le mot de passe est trop court', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Camille', email: 'a@b.fr', password: '123' });
    expect(res.status).toBe(400);
  });

  test('connexion puis accès à /auth/me avec le token', async () => {
    const hash = await bcrypt.hash('motdepasse123', 4);
    const user = { _id: 'u1', name: 'Camille', email: 'a@b.fr', role: 'customer', password: hash };
    User.findOne.mockReturnValue(mockQuery(user));
    User.findById.mockResolvedValue(user);

    const login = await request(app).post('/api/auth/login').send({ email: 'a@b.fr', password: 'motdepasse123' });
    expect(login.status).toBe(200);

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('a@b.fr');
  });

  test('connexion : 401 si le mot de passe est faux', async () => {
    const hash = await bcrypt.hash('bon-mot-de-passe', 4);
    User.findOne.mockReturnValue(mockQuery({ _id: 'u1', password: hash }));
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.fr', password: 'mauvais' });
    expect(res.status).toBe(401);
  });

  test('/auth/me : 401 sans token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
