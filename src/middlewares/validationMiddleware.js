/**
 * Middleware responsável por consolidar os erros de validação
 * do express-validator e retornar respostas padronizadas.
 */

const { validationResult } = require('express-validator');

function validarRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      mensagem: 'Erro de validação dos dados enviados.',
      erros: errors.array().map((err) => ({
        campo: err.param,
        mensagem: err.msg
      }))
    });
  }

  return next();
}

module.exports = {
  validarRequest
};
