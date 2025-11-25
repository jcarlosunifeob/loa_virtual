// backend/middleware/authJwt.js
'use strict';
/**
 * Verifica o header Authorization: Bearer <token>
 * - Decodifica e verifica o JWT usando process.env.JWT_SECRET
 * - Em caso de sucesso, anexa req.user = decodedPayload
 * - Em falha, responde 401
 */

const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function authJwt(req, res, next) {
  const authHeader = req.header('authorization') || req.header('Authorization') || '';
  const m = authHeader.match(/^Bearer (.+)$/i);
  if (!m) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }
  const token = m[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // anexar dados do usuário ao request para uso nos handlers
    req.user = decoded;
    return next();
  } catch (err) {
    console.error('authJwt: token inválido/expirado', err && err.message);
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
};
