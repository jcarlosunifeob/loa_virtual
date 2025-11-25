// backend/server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

// carregar variáveis de ambiente (se existir .env)
require('dotenv').config();

// rotas existentes
const produtosRouter = require('./routes/produtos');
const authRouter = require('./routes/auth'); // <-- nova rota de auth

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// registrar rota de autenticação (POST /api/auth/login)
app.use('/api/auth', authRouter);

// rota de produtos (GET público, POST protegido depois)
app.use('/api/produtos', produtosRouter);

app.get('/', (req, res) => {
  res.json({ message: 'API Loja Virtual — OK' });
});

app.listen(PORT, () => console.log(`Server on ${PORT}`));
