// src/routes/livroRoutes.js
/**
 * Rotas responsáveis pelo gerenciamento de livros.
 */

const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/livroController');
const { autenticarToken, autorizarRoles } = require('../middlewares/authMiddleware');
const { validarRequest } = require('../middlewares/validationMiddleware');

const router = express.Router();

/**
 * @swagger
 * /livros:
 *   get:
 *     summary: Lista todos os livros
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de livros retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Livro'
 */
router.get('/', autenticarToken, controller.listar);

/**
 * @swagger
 * /livros/{id}:
 *   get:
 *     summary: Busca um livro pelo identificador
 *     tags:
 *       - Livros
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
 *         description: Livro encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Livro'
 *       404:
 *         description: Livro não encontrado
 */
router.get('/:id', autenticarToken, controller.buscarPorId);

/**
 * @swagger
 * /livros:
 *   post:
 *     summary: Cria um novo livro
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LivroCreateRequest'
 *     responses:
 *       201:
 *         description: Livro criado com sucesso
 *       400:
 *         description: Dados inválidos ou autor não encontrado
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Não autorizado
 */
router.post(
  '/',
  autenticarToken,
  autorizarRoles('ADMIN'),
  [
    body('titulo').notEmpty().withMessage('Título é obrigatório.'),
    body('autorId').isInt().withMessage('autorId deve ser um inteiro.')
  ],
  validarRequest,
  controller.criar
);

/**
 * @swagger
 * /livros/{id}:
 *   put:
 *     summary: Atualiza os dados de um livro
 *     tags:
 *       - Livros
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LivroCreateRequest'
 *     responses:
 *       200:
 *         description: Livro atualizado com sucesso
 *       404:
 *         description: Livro ou autor não encontrado
 */
router.put(
  '/:id',
  autenticarToken,
  autorizarRoles('ADMIN'),
  [
    body('titulo').optional().notEmpty().withMessage('Título não pode ser vazio.'),
    body('autorId').optional().isInt().withMessage('autorId deve ser um inteiro.')
  ],
  validarRequest,
  controller.atualizar
);

/**
 * @swagger
 * /livros/{id}:
 *   delete:
 *     summary: Remove um livro
 *     tags:
 *       - Livros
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
 *         description: Livro removido com sucesso
 *       404:
 *         description: Livro não encontrado
 */
router.delete('/:id', autenticarToken, autorizarRoles('ADMIN'), controller.remover);

module.exports = router;
