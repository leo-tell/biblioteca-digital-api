/**
 * Middleware responsável por registrar informações básicas
 * de cada requisição recebida pela API.
 */

function requestLogger(req, res, next) {
  const inicio = Date.now();

  res.on('finish', () => {
    const duracao = Date.now() - inicio;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duracao}ms)`
    );
  });

  return next();
}

module.exports = requestLogger;
