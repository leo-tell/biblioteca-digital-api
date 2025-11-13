/**
 * Testes unitários para o middleware de autenticação por JWT.
 */

require('./utils/setupTestDB');

const jwt = require('jsonwebtoken');
const { autenticarToken } = require('../src/middlewares/authMiddleware');

describe('Middleware autenticarToken', () => {
  const jwtSecret = 'teste-segredo';

  beforeAll(() => {
    process.env.JWT_SECRET = jwtSecret;
  });

  function criarMockRes() {
    const res = {};
    res.statusCode = 200;
    res.body = null;
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.body = data;
      return res;
    };
    return res;
  }

  test('deve retornar 401 quando não há header Authorization', () => {
    const req = { headers: {} };
    const res = criarMockRes();
    const next = jest.fn();

    autenticarToken(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('mensagem');
    expect(next).not.toHaveBeenCalled();
  });

  test('deve retornar 401 quando o formato do token é inválido', () => {
    const req = { headers: { authorization: 'Token abc123' } };
    const res = criarMockRes();
    const next = jest.fn();

    autenticarToken(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('mensagem');
    expect(next).not.toHaveBeenCalled();
  });

  test('deve permitir a requisição quando o token é válido', () => {
    const payload = { id: 1, email: 'teste@teste.com', role: 'USER' };
    const token = jwt.sign(payload, jwtSecret, { expiresIn: '1h' });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = criarMockRes();
    const next = jest.fn();

    autenticarToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.usuario).toMatchObject({
      id: payload.id,
      email: payload.email,
      role: payload.role
    });
  });
});
