// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// caminho do arquivo onde vamos guardar os usuários
const USERS_DB = path.join(__dirname, '..', 'db', 'users.json');

// garante que o arquivo de usuários existe
if (!fs.existsSync(USERS_DB)) {
  fs.writeFileSync(USERS_DB, '[]', 'utf8');
}

// função utilitária para ler os usuários
function loadUsers() {
  const raw = fs.readFileSync(USERS_DB, 'utf8');
  try { return JSON.parse(raw); }
  catch { return []; }
}

// rota POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'username e password são obrigatórios' });
  }

  const users = loadUsers();
  const user = users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  // payload do token
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  });

  res.json({
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h'
  });
});

module.exports = router;
