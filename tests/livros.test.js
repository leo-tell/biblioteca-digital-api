// tests/livros.test.js
/**
 * Testes de integração para as rotas de livros,
 * incluindo autenticação e perfil ADMIN.
 */

require('./utils/setupTestDB');

const request = require('supertest');
const app = require('../src/app');
const { Usuario, Autor } = require('../src/models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

describe('Livros - fluxo básico com autenticação', () => {
  let adminToken;
  let autorId;

  beforeAll(async () => {
    const senhaHash = await bcrypt.hash('admin123', 10);

    const admin = await Usuario.create({
      nome: 'Admin Teste',
      email: 'admin@teste.com',
      senhaHash,
      role: 'ADMIN'
    });

    const payload = { id: admin.id, email: admin.email, role: admin.role };
    adminToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '1h'
    });
  });

  beforeEach(async () => {
    const autor = await Autor.create({
      nome: 'Autor Teste',
      bio: 'Bio teste'
    });
    autorId = autor.id;
  });

  test('não deve permitir listar livros sem token', async () => {
    const resposta = await request(app).get('/livros').expect(401);

    expect(resposta.body).toHaveProperty('mensagem');
  });

  test('deve permitir criar livro com ADMIN e listar em seguida', async () => {
    const criarResp = await request(app)
      .post('/livros')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        titulo: 'Livro Teste',
        descricao: 'Descrição de teste',
        anoPublicacao: 2024,
        isbn: '1234567890',
        autorId
      })
      .expect(201);

    expect(criarResp.body).toHaveProperty('id');
    expect(criarResp.body).toHaveProperty('titulo', 'Livro Teste');

    const listarResp = await request(app)
      .get('/livros')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(listarResp.body)).toBe(true);
    expect(listarResp.body.length).toBeGreaterThanOrEqual(1);
  });

  test('não deve permitir criar livro sem perfil ADMIN', async () => {
    const senhaHash = await bcrypt.hash('user123', 10);

    const user = await Usuario.create({
      nome: 'User Normal',
      email: 'user@teste.com',
      senhaHash,
      role: 'USER'
    });

    const tokenUser = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    const resposta = await request(app)
      .post('/livros')
      .set('Authorization', `Bearer ${tokenUser}`)
      .send({
        titulo: 'Livro Proibido',
        autorId
      })
      .expect(403);

    expect(resposta.body).toHaveProperty('mensagem');
  });
});
