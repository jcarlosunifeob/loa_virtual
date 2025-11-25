// backend/middleware/requireRole.js
'use strict';
/**
 * Gera um middleware que exige que req.user.role === role
 * Uso: app.post('/x', authJwt, requireRole('admin'), handler)
 */

module.exports = function requireRole(role) {
  return function (req, res, next) {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Acesso negado' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Permissão insuficiente' });
    }
    next();
  };
};
