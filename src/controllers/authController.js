/**
 * Controlador responsável pelo fluxo de autenticação de usuários.
 * Implementa operações de registro e login utilizando JWT.
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

/**
 * Gera um token JWT assinado com os dados principais do usuário.
 */
function gerarToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id,
      email: usuario.email,
      role: usuario.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    }
  );
}

/**
 * Realiza o registro de um novo usuário na aplicação.
 * Requer nome, email e senha em formato texto.
 */
async function registrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        mensagem: 'Nome, e-mail e senha são obrigatórios.'
      });
    }

    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: 'Já existe um usuário cadastrado com este e-mail.'
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await Usuario.create({
      nome,
      email,
      senhaHash,
      role: 'USER'
    });

    const token = gerarToken(usuario);

    return res.status(201).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role,
      token
    });
  } catch (error) {
    console.error('Erro ao registrar usuário:', error.message);
    return res.status(500).json({
      mensagem: 'Erro interno ao registrar usuário.'
    });
  }
}

/**
 * Realiza a autenticação de um usuário já cadastrado.
 * Valida credenciais e retorna um token JWT em caso de sucesso.
 */
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: 'E-mail e senha são obrigatórios.'
      });
    }

    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({
        mensagem: 'Credenciais inválidas.'
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: 'Credenciais inválidas.'
      });
    }

    const token = gerarToken(usuario);

    return res.status(200).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role,
      token
    });
  } catch (error) {
    console.error('Erro ao realizar login:', error.message);
    return res.status(500).json({
      mensagem: 'Erro interno ao realizar login.'
    });
  }
}

module.exports = {
  registrar,
  login
};
