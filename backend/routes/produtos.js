// backend/routes/produtos.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');
const authJwt = require('../middleware/authJwt');
const requireRole = require('../middleware/requireRole');

const router = express.Router();
const DB_FILE = path.join(__dirname, '../db/store.json');

async function readDB() {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // se não existir ou erro, inicializa
    return { produtos: [] };
  }
}

async function writeDB(data) {
  await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET /api/produtos
router.get('/', async (req, res) => {
  const db = await readDB();
  res.json(db.produtos || []);
});

// GET /api/produtos/:id
router.get('/:id', async (req, res) => {
  const db = await readDB();
  const p = (db.produtos || []).find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Produto não encontrado' });
  res.json(p);
});

// POST /api/produtos
router.post('/', authJwt, requireRole('admin'), async (req, res) => {
  const { nome, descricao, preco, imagem } = req.body || {};
  if (!nome || preco === undefined) return res.status(400).json({ error: 'nome e preco sao obrigatorios' });

  const produto = {
    id: uuidv4(),
    nome,
    descricao: descricao || '',
    preco: Number(preco),
    imagem: imagem || '',
    criadoEm: new Date().toISOString()
  };

  const db = await readDB();
  db.produtos = db.produtos || [];
  db.produtos.push(produto);
  await writeDB(db);

  res.status(201).json(produto);
});

// PUT /api/produtos/:id
router.put('/:id', async (req, res) => {
  const db = await readDB();
  const idx = (db.produtos || []).findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Produto nao encontrado' });

  const produto = db.produtos[idx];
  const { nome, descricao, preco, imagem } = req.body || {};
  produto.nome = nome ?? produto.nome;
  produto.descricao = descricao ?? produto.descricao;
  produto.preco = preco !== undefined ? Number(preco) : produto.preco;
  produto.imagem = imagem ?? produto.imagem;
  produto.atualizadoEm = new Date().toISOString();

  db.produtos[idx] = produto;
  await writeDB(db);

  res.json(produto);
});

// DELETE /api/produtos/:id
router.delete('/:id', async (req, res) => {
  const db = await readDB();
  const idx = (db.produtos || []).findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Produto nao encontrado' });

  const removed = db.produtos.splice(idx, 1);
  await writeDB(db);

  res.json({ removed: removed[0] });
});

module.exports = router;
