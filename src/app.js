/**
 * Configuração principal da aplicação Express.
 * Responsável por registrar middlewares globais e rotas.
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/authRoutes');
const livroRoutes = require('./routes/livroRoutes');
const autorRoutes = require('./routes/autorRoutes');
const emprestimoRoutes = require('./routes/emprestimoRoutes');
const reservaRoutes = require('./routes/reservaRoutes');

const requestLogger = require('./middlewares/requestLogger');
const notFoundMiddleware = require('./middlewares/notFoundMiddleware');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Rota de verificação de disponibilidade da API
app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    message: 'API Biblioteca Digital em execução'
  });
});

// Documentação Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas de autenticação
app.use('/auth', authRoutes);

// Rotas de autores
app.use('/autores', autorRoutes);

// Rotas de livros
app.use('/livros', livroRoutes);

// Rotas de empréstimos
app.use('/emprestimos', emprestimoRoutes);

// Rotas de reservas
app.use('/reservas', reservaRoutes);

// Middleware para rotas não encontradas
app.use(notFoundMiddleware);

// Middleware de tratamento global de erros
app.use(errorHandler);

module.exports = app;