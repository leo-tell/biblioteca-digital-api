/**
 * Controlador responsável pelas operações de CRUD relacionadas a livros.
 * Implementa criação, consulta, atualização e remoção.
 */

const { Livro, Autor } = require('../models');

/**
 * Cria um novo livro associado a um autor existente.
 */
async function criar(req, res) {
  try {
    const { titulo, descricao, anoPublicacao, isbn, autorId } = req.body;

    if (!titulo || !autorId) {
      return res.status(400).json({
        mensagem: 'Título e autorId são obrigatórios.'
      });
    }

    const autor = await Autor.findByPk(autorId);
    if (!autor) {
      return res.status(404).json({
        mensagem: 'Autor não encontrado.'
      });
    }

    const livro = await Livro.create({
      titulo,
      descricao,
      anoPublicacao,
      isbn,
      autorId
    });

    return res.status(201).json(livro);
  } catch (error) {
    console.error('Erro ao criar livro:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao criar livro.' });
  }
}

/**
 * Retorna a lista completa de livros, com autor associado.
 */
async function listar(req, res) {
  try {
    const livros = await Livro.findAll({
      include: {
        model: Autor,
        as: 'autor',
        attributes: ['id', 'nome']
      }
    });

    return res.status(200).json(livros);
  } catch (error) {
    console.error('Erro ao listar livros:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao listar livros.' });
  }
}

/**
 * Consulta um livro específico pelo ID.
 */
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;

    const livro = await Livro.findByPk(id, {
      include: {
        model: Autor,
        as: 'autor',
        attributes: ['id', 'nome']
      }
    });

    if (!livro) {
      return res.status(404).json({ mensagem: 'Livro não encontrado.' });
    }

    return res.status(200).json(livro);
  } catch (error) {
    console.error('Erro ao buscar livro:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar livro.' });
  }
}

/**
 * Atualiza um livro existente.
 */
async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { titulo, descricao, anoPublicacao, isbn, autorId } = req.body;

    const livro = await Livro.findByPk(id);
    if (!livro) {
      return res.status(404).json({ mensagem: 'Livro não encontrado.' });
    }

    if (autorId) {
      const autor = await Autor.findByPk(autorId);
      if (!autor) {
        return res.status(404).json({
          mensagem: 'Autor informado não existe.'
        });
      }
    }

    await livro.update({
      titulo,
      descricao,
      anoPublicacao,
      isbn,
      autorId
    });

    return res.status(200).json(livro);
  } catch (error) {
    console.error('Erro ao atualizar livro:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao atualizar livro.' });
  }
}

/**
 * Remove um livro definitivamente.
 */
async function remover(req, res) {
  try {
    const { id } = req.params;

    const livro = await Livro.findByPk(id);
    if (!livro) {
      return res.status(404).json({ mensagem: 'Livro não encontrado.' });
    }

    await livro.destroy();

    return res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover livro:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao remover livro.' });
  }
}

module.exports = {
  criar,
  listar,
  buscarPorId,
  atualizar,
  remover
};
