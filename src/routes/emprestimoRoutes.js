// src/routes/emprestimoRoutes.js
/**
 * Rotas responsáveis pelo gerenciamento de empréstimos de livros.
 */

const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/emprestimoController');
const { autenticarToken, autorizarRoles } = require('../middlewares/authMiddleware');
const { validarRequest } = require('../middlewares/validationMiddleware');

const router = express.Router();

/**
 * @swagger
 * /emprestimos:
 *   post:
 *     summary: Cria um novo empréstimo de livro
 *     tags:
 *       - Empréstimos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EmprestimoCreateRequest'
 *     responses:
 *       201:
 *         description: Empréstimo criado com sucesso
 *       400:
 *         description: Dados inválidos ou regra de negócio violada
 *       404:
 *         description: Livro não encontrado
 */
router.post(
  '/',
  autenticarToken,
  [
    body('livroId').isInt().withMessage('livroId deve ser um inteiro.'),
    body('dataPrevistaDevolucao')
      .notEmpty()
      .withMessage('dataPrevistaDevolucao é obrigatória.')
  ],
  validarRequest,
  controller.criar
);

/**
 * @swagger
 * /emprestimos:
 *   get:
 *     summary: Lista empréstimos conforme o perfil do usuário
 *     tags:
 *       - Empréstimos
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de empréstimos retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Emprestimo'
 */
router.get('/', autenticarToken, controller.listar);

/**
 * @swagger
 * /emprestimos/{id}:
 *   get:
 *     summary: Busca um empréstimo pelo identificador
 *     tags:
 *       - Empréstimos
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
 *         description: Empréstimo encontrado
 *       403:
 *         description: Acesso não autorizado
 *       404:
 *         description: Empréstimo não encontrado
 */
router.get('/:id', autenticarToken, controller.buscarPorId);

/**
 * @swagger
 * /emprestimos/{id}/devolver:
 *   patch:
 *     summary: Registra a devolução de um empréstimo
 *     tags:
 *       - Empréstimos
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
 *         description: Devolução registrada com sucesso
 *       400:
 *         description: Empréstimo não está ativo
 *       403:
 *         description: Acesso não autorizado
 *       404:
 *         description: Empréstimo não encontrado
 */
router.patch('/:id/devolver', autenticarToken, controller.devolver);

/**
 * @swagger
 * /emprestimos/{id}:
 *   delete:
 *     summary: Remove um empréstimo
 *     tags:
 *       - Empréstimos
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
 *         description: Empréstimo removido com sucesso
 *       404:
 *         description: Empréstimo não encontrado
 */
router.delete('/:id', autenticarToken, autorizarRoles('ADMIN'), controller.remover);

module.exports = router;
