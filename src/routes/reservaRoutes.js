// src/routes/reservaRoutes.js
/**
 * Rotas responsáveis pelo gerenciamento de reservas de livros.
 */

const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/reservaController');
const { autenticarToken, autorizarRoles } = require('../middlewares/authMiddleware');
const { validarRequest } = require('../middlewares/validationMiddleware');

const router = express.Router();

/**
 * @swagger
 * /reservas:
 *   post:
 *     summary: Cria uma nova reserva de livro
 *     tags:
 *       - Reservas
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReservaCreateRequest'
 *     responses:
 *       201:
 *         description: Reserva criada com sucesso
 *       400:
 *         description: Dados inválidos ou regra de negócio violada
 *       404:
 *         description: Livro não encontrado
 */
router.post(
  '/',
  autenticarToken,
  [body('livroId').isInt().withMessage('livroId deve ser um inteiro.')],
  validarRequest,
  controller.criar
);

/**
 * @swagger
 * /reservas:
 *   get:
 *     summary: Lista reservas conforme o perfil do usuário
 *     tags:
 *       - Reservas
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reservas retornada com sucesso
 */
router.get('/', autenticarToken, controller.listar);

/**
 * @swagger
 * /reservas/{id}:
 *   get:
 *     summary: Busca uma reserva pelo identificador
 *     tags:
 *       - Reservas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reserva encontrada
 *       403:
 *         description: Acesso não autorizado
 *       404:
 *         description: Reserva não encontrada
 */
router.get('/:id', autenticarToken, controller.buscarPorId);

/**
 * @swagger
 * /reservas/{id}/cancelar:
 *   patch:
 *     summary: Cancela uma reserva
 *     tags:
 *       - Reservas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reserva cancelada com sucesso
 *       400:
 *         description: Status da reserva não permite cancelamento
 *       403:
 *         description: Acesso não autorizado
 *       404:
 *         description: Reserva não encontrada
 */
router.patch('/:id/cancelar', autenticarToken, controller.cancelar);

/**
 * @swagger
 * /reservas/{id}:
 *   delete:
 *     summary: Remove uma reserva
 *     tags:
 *       - Reservas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Reserva removida com sucesso
 *       404:
 *         description: Reserva não encontrada
 */
router.delete('/:id', autenticarToken, autorizarRoles('ADMIN'), controller.remover);

module.exports = router;
