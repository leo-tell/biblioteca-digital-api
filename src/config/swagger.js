/**
 * Configuração da documentação da API utilizando Swagger (OpenAPI 3).
 */

const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Biblioteca Digital API',
    version: '1.0.0',
    description:
      'API REST para gerenciamento de uma biblioteca digital, incluindo usuários, autores, livros, empréstimos e reservas.'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Ambiente de desenvolvimento'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nome: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['ADMIN', 'USER'] }
        }
      },
      Autor: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          nome: { type: 'string' },
          bio: { type: 'string' },
          dataNascimento: { type: 'string', format: 'date' }
        }
      },
      Livro: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          titulo: { type: 'string' },
          descricao: { type: 'string' },
          anoPublicacao: { type: 'integer' },
          isbn: { type: 'string' },
          status: {
            type: 'string',
            enum: ['DISPONIVEL', 'EMPRESTADO', 'RESERVADO']
          },
          autorId: { type: 'integer' }
        }
      },
      Emprestimo: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          usuarioId: { type: 'integer' },
          livroId: { type: 'integer' },
          dataEmprestimo: { type: 'string', format: 'date-time' },
          dataPrevistaDevolucao: { type: 'string', format: 'date-time' },
          dataDevolucaoReal: { type: 'string', format: 'date-time' },
          status: {
            type: 'string',
            enum: ['ATIVO', 'DEVOLVIDO', 'ATRASADO']
          }
        }
      },
      Reserva: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          usuarioId: { type: 'integer' },
          livroId: { type: 'integer' },
          dataReserva: { type: 'string', format: 'date-time' },
          status: {
            type: 'string',
            enum: ['ATIVA', 'CANCELADA', 'ATENDIDA']
          }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'senha'],
        properties: {
          email: { type: 'string', format: 'email' },
          senha: { type: 'string', format: 'password' }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['nome', 'email', 'senha'],
        properties: {
          nome: { type: 'string' },
          email: { type: 'string', format: 'email' },
          senha: { type: 'string', format: 'password' }
        }
      },
      EmprestimoCreateRequest: {
        type: 'object',
        required: ['livroId', 'dataPrevistaDevolucao'],
        properties: {
          livroId: { type: 'integer' },
          dataPrevistaDevolucao: { type: 'string', format: 'date-time' }
        }
      },
      ReservaCreateRequest: {
        type: 'object',
        required: ['livroId'],
        properties: {
          livroId: { type: 'integer' }
        }
      },
      LivroCreateRequest: {
        type: 'object',
        required: ['titulo', 'autorId'],
        properties: {
          titulo: { type: 'string' },
          descricao: { type: 'string' },
          anoPublicacao: { type: 'integer' },
          isbn: { type: 'string' },
          autorId: { type: 'integer' }
        }
      },
      AutorCreateRequest: {
        type: 'object',
        required: ['nome'],
        properties: {
          nome: { type: 'string' },
          bio: { type: 'string' },
          dataNascimento: { type: 'string', format: 'date' }
        }
      }
    }
  }
};

const options = {
  swaggerDefinition,
  apis: ['src/routes/*.js']
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
