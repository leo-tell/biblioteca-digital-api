/**
 * Middleware de tratamento global de erros.
 * Centraliza a resposta para exceções não tratadas.
 */

function errorHandler(err, req, res, next) {
  console.error('Erro não tratado:', err);

  return res.status(500).json({
    mensagem: 'Erro interno no servidor.'
  });
}

module.exports = errorHandler;
