/**
 * Middleware responsável por tratar rotas não encontradas na aplicação.
 */

function notFoundMiddleware(req, res, next) {
  return res.status(404).json({
    mensagem: 'Recurso não encontrado.'
  });
}

module.exports = notFoundMiddleware;
