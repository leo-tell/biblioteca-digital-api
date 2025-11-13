/**
 * Middlewares relacionados à autenticação e autorização.
 * Responsáveis por validar tokens JWT e controlar acesso a recursos.
 */

const jwt = require('jsonwebtoken');

/**
 * Valida a presença e a integridade do token JWT enviado no cabeçalho Authorization.
 */
function autenticarToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ mensagem: 'Token de autenticação não informado.' });
  }

  const [tipo, token] = authHeader.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensagem: 'Formato de token inválido.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = {
      id: payload.id,
      email: payload.email,
      role: payload.role
    };
    return next();
  } catch (error) {
    return res.status(401).json({ mensagem: 'Token inválido ou expirado.' });
  }
}

/**
 * Middleware para restringir acesso por perfil de usuário.
 * Exemplo de uso: apenas usuários com role "ADMIN" em determinadas rotas.
 */
function autorizarRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.role)) {
      return res.status(403).json({ mensagem: 'Acesso não autorizado para este perfil.' });
    }
    return next();
  };
}

module.exports = {
  autenticarToken,
  autorizarRoles
};
