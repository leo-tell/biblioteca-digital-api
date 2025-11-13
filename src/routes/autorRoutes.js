// src/routes/autorRoutes.js
/**
 * Rotas responsáveis pelo gerenciamento de autores.
 */

const express = require('express');
const { body } = require('express-validator');
const controller = require('../controllers/autorController');
const { autenticarToken, autorizarRoles } = require('../middlewares/authMiddleware');
const { validarRequest } = require('../middlewares/validationMiddleware');

const router = express.Router();

/**
 * @swagger
 * /autores:
 *   get:
 *     summary: Lista todos os autores
 *     tags:
 *       - Autores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de autores retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Autor'
 */
router.get('/', autenticarToken, controller.listar);

/**
 * @swagger
 * /autores/{id}:
 *   get:
 *     summary: Busca um autor pelo identificador
 *     tags:
 *       - Autores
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
 *         description: Autor encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Autor'
 *       404:
 *         description: Autor não encontrado
 */
router.get('/:id', autenticarToken, controller.buscarPorId);

/**
 * @swagger
 * /autores:
 *   post:
 *     summary: Cria um novo autor
 *     tags:
 *       - Autores
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AutorCreateRequest'
 *     responses:
 *       201:
 *         description: Autor criado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Não autorizado
 */
router.post(
  '/',
  autenticarToken,
  autorizarRoles('ADMIN'),
  [body('nome').notEmpty().withMessage('Nome do autor é obrigatório.')],
  validarRequest,
  controller.criar
);

/**
 * @swagger
 * /autores/{id}:
 *   put:
 *     summary: Atualiza os dados de um autor
 *     tags:
 *       - Autores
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
 *             $ref: '#/components/schemas/AutorCreateRequest'
 *     responses:
 *       200:
 *         description: Autor atualizado com sucesso
 *       404:
 *         description: Autor não encontrado
 */
router.put(
  '/:id',
  autenticarToken,
  autorizarRoles('ADMIN'),
  [body('nome').optional().notEmpty().withMessage('Nome não pode ser vazio.')],
  validarRequest,
  controller.atualizar
);

/**
 * @swagger
 * /autores/{id}:
 *   delete:
 *     summary: Remove um autor
 *     tags:
 *       - Autores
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
 *         description: Autor removido com sucesso
 *       404:
 *         description: Autor não encontrado
 */
router.delete('/:id', autenticarToken, autorizarRoles('ADMIN'), controller.remover);

module.exports = router;
