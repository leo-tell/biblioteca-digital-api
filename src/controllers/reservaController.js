/**
 * Controlador responsável pelas operações relacionadas a reservas de livros.
 * Implementa regras de negócio para criação, consulta e cancelamento de reservas.
 */

const { Reserva, Livro, Usuario, Emprestimo } = require('../models');

/**
 * Cria uma nova reserva de livro para o usuário autenticado.
 */
/**
 * Cria uma nova reserva de livro para o usuário autenticado.
 */
async function criar(req, res) {
  try {
    const { livroId } = req.body;
    const usuarioId = req.usuario.id;

    if (!livroId) {
      return res.status(400).json({
        mensagem: 'livroId é obrigatório.'
      });
    }

    const livro = await Livro.findByPk(livroId);

    if (!livro) {
      return res.status(404).json({ mensagem: 'Livro não encontrado.' });
    }

    if (livro.status === 'DISPONIVEL') {
      return res.status(400).json({
        mensagem: 'Livro está disponível. Realize um empréstimo em vez de reservar.'
      });
    }

    const emprestimoAtivo = await Emprestimo.findOne({
      where: {
        usuarioId,
        livroId,
        status: 'ATIVO'
      }
    });

    if (emprestimoAtivo) {
      return res.status(400).json({
        mensagem: 'Usuário já possui empréstimo ativo deste livro.'
      });
    }

    const reservaAtiva = await Reserva.findOne({
      where: {
        usuarioId,
        livroId,
        status: 'ATIVA'
      }
    });

    if (reservaAtiva) {
      return res.status(400).json({
        mensagem: 'Já existe uma reserva ativa deste livro para este usuário.'
      });
    }

    const reserva = await Reserva.create({
      usuarioId,
      livroId
    });

    return res.status(201).json(reserva);
  } catch (error) {
    console.error('Erro ao criar reserva:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao criar reserva.' });
  }
}


/**
 * Lista reservas conforme o perfil do usuário:
 * - ADMIN visualiza todas
 * - USER visualiza apenas as próprias
 */
async function listar(req, res) {
  try {
    const { role, id: usuarioId } = req.usuario;

    const where = role === 'ADMIN' ? {} : { usuarioId };

    const reservas = await Reserva.findAll({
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

    return res.status(200).json(reservas);
  } catch (error) {
    console.error('Erro ao listar reservas:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao listar reservas.' });
  }
}

/**
 * Busca uma reserva específica pelo identificador.
 */
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;
    const { role, id: usuarioId } = req.usuario;

    const reserva = await Reserva.findByPk(id, {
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

    if (!reserva) {
      return res.status(404).json({ mensagem: 'Reserva não encontrada.' });
    }

    if (role !== 'ADMIN' && reserva.usuarioId !== usuarioId) {
      return res.status(403).json({ mensagem: 'Acesso não autorizado a esta reserva.' });
    }

    return res.status(200).json(reserva);
  } catch (error) {
    console.error('Erro ao buscar reserva:', error.message);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar reserva.' });
  }
}

/**
 * Cancela uma reserva.
 * Usuário pode cancelar a própria reserva; administradores podem cancelar qualquer uma.
 * Em caso de reserva atendida, a fila é reorganizada.
 */
async function cancelar(req, res) {
  try {
    const { id } = req.params;
    const { role, id: usuarioId } = req.usuario;

    const reserva = await Reserva.findByPk(id);

    if (!reserva) {
      return res.status(404).json({ mensagem: 'Reserva não encontrada.' });
    }

    if (role !== 'ADMIN' && reserva.usuarioId !== usuarioId) {
      return res.status(403).json({ mensagem: 'Acesso não autorizado para cancelar esta reserva.' });
    }

    if (!['ATIVA', 'ATENDIDA'].includes(reserva.status)) {
      return res.status(400).json({
        mensagem: 'Somente reservas com status ATIVA ou ATENDIDA podem ser canceladas.'
      });
    }

    const livro = await Livro.findByPk(reserva.livroId);

    // Cancela a reserva atual
    await reserva.update({ status: 'CANCELADA' });

    if (!livro) {
      return res.status(200).json(reserva);
    }

    if (reserva.status === 'ATENDIDA') {
      // Reserva que estava atendida foi cancelada, reorganiza a fila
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
        if (livro.status === 'RESERVADO') {
          await livro.update({ status: 'DISPONIVEL' });
        }
      }
    }

    return res.status(200).json(reserva);
  } catch (error) {
    console.error('Erro ao cancelar reserva:', error.message);
    return res.status(500).json({
      mensagem: 'Erro interno ao cancelar reserva.'
    });
  }
}


/**
 * Remove uma reserva. Uso indicado para cenários de administração.
 */
async function remover(req, res) {
  try {
    const { id } = req.params;

    const reserva = await Reserva.findByPk(id);

    if (!reserva) {
      return res.status(404).json({ mensagem: 'Reserva não encontrada.' });
    }

    await reserva.destroy();

    return res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover reserva:', error.message);
    return res.status(500).json({
      mensagem: 'Erro interno ao remover reserva.'
    });
  }
}

module.exports = {
  criar,
  listar,
  buscarPorId,
  cancelar,
  remover
};
