// backend/scripts/createAdmin.js
'use strict';
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const USERS_FILE = path.join(__dirname, '..', 'db', 'users.json');

async function main() {
  const username = process.argv[2];
  const password = process.argv[3];

  if (!username || !password) {
    console.error('Uso: node createAdmin.js <username> <password>');
    process.exit(1);
  }

  // garante pasta db
  const dbDir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

  let users = [];
  if (fs.existsSync(USERS_FILE)) {
    try {
      users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
    } catch (e) {
      console.error('Erro ao ler users.json — criando novo arquivo.');
      users = [];
    }
  }

  if (users.find(u => u.username === username)) {
    console.error('Usuário já existe!');
    process.exit(1);
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = {
    id: uuidv4(),
    username,
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  users.push(user);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  console.log(`Usuário admin criado: ${username}`);
  console.log(`Arquivo salvo em: ${USERS_FILE}`);
}

main().catch(err => {
  console.error('Erro:', err);
  process.exit(1);
});
