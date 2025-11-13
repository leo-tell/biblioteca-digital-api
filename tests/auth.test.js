// tests/auth.test.js
/**
 * Testes de integração para o fluxo de autenticação.
 */

require('./utils/setupTestDB');

const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { Usuario } = require('../src/models');

describe('Auth - registro e login', () => {
  test('deve registrar um novo usuário com sucesso', async () => {
    const resposta = await request(app)
      .post('/auth/register')
      .send({
        nome: 'Usuário Teste',
        email: 'teste@biblioteca.com',
        senha: 'senha123'
      })
      .expect(201);

    expect(resposta.body).toHaveProperty('id');
    expect(resposta.body).toHaveProperty('email', 'teste@biblioteca.com');
    expect(resposta.body).toHaveProperty('token');
  });

  test('não deve permitir registro com e-mail duplicado', async () => {
    // Cria usuário diretamente no model
    await Usuario.create({
      nome: 'Outro Usuário',
      email: 'duplicado@biblioteca.com',
      senhaHash: 'hash-qualquer',
      role: 'USER'
    });

    const resposta = await request(app)
      .post('/auth/register')
      .send({
        nome: 'Teste Duplicado',
        email: 'duplicado@biblioteca.com',
        senha: 'senha123'
      })
      .expect(409);

    expect(resposta.body).toHaveProperty('mensagem');
  });

  test('deve realizar login e retornar token JWT', async () => {
    // Gera hash da mesma forma que a aplicação faz
    const senhaHash = await bcrypt.hash('senha123', 10);

    const usuario = await Usuario.create({
      nome: 'Login Teste',
      email: 'login@biblioteca.com',
      senhaHash,
      role: 'USER'
    });

    const resposta = await request(app)
      .post('/auth/login')
      .send({
        email: usuario.email,
        senha: 'senha123'
      })
      .expect(200);

    expect(resposta.body).toHaveProperty('token');
    expect(resposta.body).toHaveProperty('email', usuario.email);
  });

  test('não deve autenticar com senha incorreta', async () => {
    const senhaHash = await bcrypt.hash('senha123', 10);

    const usuario = await Usuario.create({
      nome: 'Login Erro',
      email: 'erro@biblioteca.com',
      senhaHash,
      role: 'USER'
    });

    const resposta = await request(app)
      .post('/auth/login')
      .send({
        email: usuario.email,
        senha: 'outraSenha'
      })
      .expect(401);

    expect(resposta.body).toHaveProperty('mensagem');
  });
});
