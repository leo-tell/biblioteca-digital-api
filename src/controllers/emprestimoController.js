/**
 * Controlador responsável pelas operações relacionadas a empréstimos de livros.
 * Implementa regras de negócio para criação, consulta e devolução de empréstimos.
 */

const { Emprestimo, Livro, Usuario, Reserva } = require('../models');
const { Op } = require('sequelize');

/**
 * Cria um novo empréstimo de livro para o usuário autenticado.
 */
async function criar(req, res) {
  try {
    const { livroId, dataPrevistaDevolucao } = req.body;
    const usuarioId = req.usuario.id;

    if (!livroId || !dataPrevistaDevolucao) {
      return res.status(400).json({
        mensagem: 'livroId e dataPrevistaDevolucao são obrigatórios.'
      });
    }

    const livro = await Livro.findByPk(livroId);

    if (!livro) {
      return res.status(404).json({ mensagem: 'Livro não encontrado.' });
    }

    // Verifica se o usuário já possui empréstimo ativo do mesmo livro
    const emprestimoAtivo = await Emprestimo.findOne({
      where: {
        usuarioId,
        livroId,
        status: 'ATIVO'
      }
    });

    if (emprestimoAtivo) {
      return res.status(400).json({
        mensagem: 'Já existe um empréstimo ativo deste livro para este usuário.'
      });
    }

    if (livro.status === 'EMPRESTADO') {
      return res.status(400).json({
        mensagem: 'Livro não está disponível para empréstimo.'
      });
    }

    if (livro.status === 'RESERVADO') {
      const reservaAtendida = await Reserva.findOne({
        where: {
          usuarioId,
          livroId,
          status: 'ATENDIDA'
        }
      });

      if (!reservaAtendida) {
        return res.status(400).json({
          mensagem: 'Livro reservado para outro usuário.'
        });
      }

      await reservaAtendida.update({ status: 'ATENDIDA' }); 
    }

  
    const emprestimo = await Emprestimo.create({
      usuarioId,
      livroId,
      dataPrevistaDevolucao
    });

    await livro.update({ status: 'EMPRESTADO' });

    return res.status(201).json(emprestimo);
  } catch (error) {
    console.error('Erro ao criar empréstimo:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao criar empréstimo.' });
  }
}


/**
 * Lista empréstimos conforme o perfil do usuário:
 * - ADMIN visualiza todos
 * - USER visualiza apenas os próprios
 */
async function listar(req, res) {
  try {
    const { role, id: usuarioId } = req.usuario;

    const where = role === 'ADMIN' ? {} : { usuarioId };

    const emprestimos = await Emprestimo.findAll({
      where,
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nome', 'email']
        },
        {
          model: Livro,
          as: 'livro',
          attributes: ['id', 'titulo', 'status']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json(emprestimos);
  } catch (error) {
    console.error('Erro ao listar empréstimos:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao listar empréstimos.' });
  }
}

/**
 * Busca um empréstimo específico pelo identificador.
 * Usuários comuns só podem acessar empréstimos próprios.
 */
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;
    const { role, id: usuarioId } = req.usuario;

    const emprestimo = await Emprestimo.findByPk(id, {
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id', 'nome', 'email']
        },
        {
          model: Livro,
          as: 'livro',
          attributes: ['id', 'titulo', 'status']
        }
      ]
    });

    if (!emprestimo) {
      return res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });
    }

    if (role !== 'ADMIN' && emprestimo.usuarioId !== usuarioId) {
      return res.status(403).json({ mensagem: 'Acesso não autorizado a este empréstimo.' });
    }

    return res.status(200).json(emprestimo);
  } catch (error) {
    console.error('Erro ao buscar empréstimo:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar empréstimo.' });
  }
}

/**
 * Registra a devolução de um empréstimo e atualiza o status do livro.
 * Caso existam reservas ativas para o livro, promove a próxima reserva da fila.
 */
async function devolver(req, res) {
  try {
    const { id } = req.params;
    const { role, id: usuarioId } = req.usuario;

    const emprestimo = await Emprestimo.findByPk(id, {
      include: [
        {
          model: Livro,
          as: 'livro'
        }
      ]
    });

    if (!emprestimo) {
      return res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });
    }

    if (role !== 'ADMIN' && emprestimo.usuarioId !== usuarioId) {
      return res.status(403).json({ mensagem: 'Acesso não autorizado para devolver este empréstimo.' });
    }

    if (emprestimo.status !== 'ATIVO') {
      return res.status(400).json({
        mensagem: 'Apenas empréstimos com status ATIVO podem ser devolvidos.'
      });
    }

    const agora = new Date();

    const novoStatus =
      agora > new Date(emprestimo.dataPrevistaDevolucao) ? 'ATRASADO' : 'DEVOLVIDO';

    await emprestimo.update({
      dataDevolucaoReal: agora,
      status: novoStatus
    });

    const livro = emprestimo.livro
      ? emprestimo.livro
      : await Livro.findByPk(emprestimo.livroId);

    if (!livro) {
      return res.status(200).json(emprestimo);
    }

    // Procura próxima reserva ativa na fila, se houver
    const proximaReserva = await Reserva.findOne({
      where: {
        livroId: livro.id,
        status: 'ATIVA'
      },
      order: [['createdAt', 'ASC']]
    });

    if (proximaReserva) {
      await proximaReserva.update({ status: 'ATENDIDA' });
      await livro.update({ status: 'RESERVADO' });
    } else {
      await livro.update({ status: 'DISPONIVEL' });
    }

    return res.status(200).json(emprestimo);
  } catch (error) {
    console.error('Erro ao registrar devolução:', error.message);
    return res.status(500).json({
      mensagem: 'Erro interno ao registrar devolução do empréstimo.'
    });
  }
}

/**
 * Remove um empréstimo. Uso mais indicado para cenários de administração.
 */
async function remover(req, res) {
  try {
    const { id } = req.params;

    const emprestimo = await Emprestimo.findByPk(id);

    if (!emprestimo) {
      return res.status(404).json({ mensagem: 'Empréstimo não encontrado.' });
    }

    if (emprestimo.status === 'ATIVO') {
      const outroEmprestimoAtivo = await Emprestimo.findOne({
        where: {
          livroId: emprestimo.livroId,
          status: 'ATIVO',
          id: { [Op.ne]: emprestimo.id }
        }
      });

      if (!outroEmprestimoAtivo) {
        const livro = await Livro.findByPk(emprestimo.livroId);
        if (livro && livro.status === 'EMPRESTADO') {
          await livro.update({ status: 'DISPONIVEL' });
        }
      }
    }

    await emprestimo.destroy();

    return res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover empréstimo:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao remover empréstimo.' });
  }
}

module.exports = {
  criar,
  listar,
  buscarPorId,
  devolver,
  remover
};
