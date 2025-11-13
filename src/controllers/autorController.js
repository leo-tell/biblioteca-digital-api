/**
 * Controlador responsável pelas operações de CRUD relacionadas a autores.
 * Implementa criação, consulta, atualização e remoção.
 */

const { Autor } = require('../models');

/**
 * Cria um novo autor.
 */
async function criar(req, res) {
  try {
    const { nome, bio, dataNascimento } = req.body;

    if (!nome) {
      return res.status(400).json({
        mensagem: 'Nome do autor é obrigatório.'
      });
    }

    const autor = await Autor.create({
      nome,
      bio,
      dataNascimento
    });

    return res.status(201).json(autor);
  } catch (error) {
    console.error('Erro ao criar autor:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao criar autor.' });
  }
}

/**
 * Lista todos os autores cadastrados.
 */
async function listar(req, res) {
  try {
    const autores = await Autor.findAll();
    return res.status(200).json(autores);
  } catch (error) {
    console.error('Erro ao listar autores:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao listar autores.' });
  }
}

/**
 * Retorna um autor específico pelo identificador.
 */
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;

    const autor = await Autor.findByPk(id);

    if (!autor) {
      return res.status(404).json({ mensagem: 'Autor não encontrado.' });
    }

    return res.status(200).json(autor);
  } catch (error) {
    console.error('Erro ao buscar autor:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar autor.' });
  }
}

/**
 * Atualiza os dados de um autor existente.
 */
async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { nome, bio, dataNascimento } = req.body;

    const autor = await Autor.findByPk(id);

    if (!autor) {
      return res.status(404).json({ mensagem: 'Autor não encontrado.' });
    }

    await autor.update({
      nome,
      bio,
      dataNascimento
    });

    return res.status(200).json(autor);
  } catch (error) {
    console.error('Erro ao atualizar autor:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao atualizar autor.' });
  }
}

/**
 * Remove um autor definitivamente.
 */
async function remover(req, res) {
  try {
    const { id } = req.params;

    const autor = await Autor.findByPk(id);

    if (!autor) {
      return res.status(404).json({ mensagem: 'Autor não encontrado.' });
    }

    await autor.destroy();

    return res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover autor:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao remover autor.' });
  }
}

module.exports = {
  criar,
  listar,
  buscarPorId,
  atualizar,
  remover
};
