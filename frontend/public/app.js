// -------------------- CONFIG DA API --------------------
const API_BASE = (
  typeof window !== 'undefined' &&
  typeof window.API_BASE !== 'undefined' &&
  window.API_BASE
)
  ? String(window.API_BASE).replace(/\/+$/, '') // remove barra no fim se houver
  : 'https://backend-app.redisland-5e72f181.brazilsouth.azurecontainerapps.io';

// Elementos principais da página
const listaEl = document.getElementById('produtos-list') || document.getElementById('catalog');
const form = document.getElementById('form-produto');
const msgEl = document.getElementById('mensagem');

// -------------------- UTILITÁRIOS --------------------
function formatPreco(valor) {
  if (valor == null || isNaN(valor)) return 'R$ 0,00';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function showMessage(texto, tipo = 'ok') {
  if (!msgEl) {
    console[tipo === 'erro' ? 'error' : 'log'](texto);
    return;
  }
  msgEl.textContent = texto;
  msgEl.className = '';           // limpa classes anteriores
  msgEl.classList.add('mensagem', tipo);
  msgEl.style.display = 'block';
  setTimeout(() => {
    msgEl.style.display = 'none';
  }, 3000);
}

// -------------------- CARRINHO --------------------
function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch (e) {
    console.error('Erro ao ler carrinho do localStorage', e);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(produto) {
  const cart = getCart();
  cart.push({
    id: produto.id,
    nome: produto.nome,
    preco: produto.preco,
    imagem: produto.imagem
  });
  saveCart(cart);
  updateCartUI();
  showMessage('Produto adicionado ao carrinho!');
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  updateCartUI();
}

function updateCartUI() {
  // pega o container principal do cart (apenas UM)
  const target = document.querySelector('#cart');
  const cart = getCart();

  // Atualiza contador no header (se existir) - botão superior
  const countTop = document.getElementById('cart-count');
  if (countTop) {
    countTop.textContent = cart.length; // contador simples
  }

  // Atualiza contador no título do card (com parênteses)
  const countTitle = document.getElementById('cart-count-title');
  if (countTitle) {
    countTitle.textContent = `(${cart.length})`;
  }

  // Conteúdo padrão quando vazio
  const emptyHtml = '<p class="muted">Carrinho vazio</p>';

  if (!target) {
    console.warn('Elemento #cart não encontrado na página.');
    return;
  }

  // Limpa conteúdo e preenche com itens
  target.innerHTML = '';
  if (cart.length === 0) {
    target.innerHTML = emptyHtml;
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const info = document.createElement('div');
    info.className = 'cart-item-info';
    info.innerHTML = `
      <strong>${item.nome}</strong>
      <span>${formatPreco(item.preco)}</span>
    `;

    const btnRemove = document.createElement('button');
    btnRemove.type = 'button';
    btnRemove.className = 'btn-sm btn-outline';
    btnRemove.textContent = 'Remover';
    btnRemove.addEventListener('click', () => removeFromCart(index));

    row.appendChild(info);
    row.appendChild(btnRemove);
    target.appendChild(row);

    if (!isNaN(item.preco)) {
      total += Number(item.preco);
    }
  });

  const totalEl = document.createElement('div');
  totalEl.className = 'cart-total';
  totalEl.innerHTML = `<strong>Total:</strong> <span>${formatPreco(total)}</span>`;
  target.appendChild(totalEl);
}

// -------------------- PRODUTOS --------------------
function criarCard(produto) {
  const card = document.createElement('article');
  card.className = 'card';

  const img = document.createElement('img');
  img.alt = produto.nome || 'Produto';
  img.src = produto.imagem || 'https://via.placeholder.com/400x300?text=Produto';
  card.appendChild(img);

  const h3 = document.createElement('h3');
  h3.textContent = produto.nome || 'Produto sem nome';
  card.appendChild(h3);

  const preco = document.createElement('div');
  preco.className = 'preco';
  preco.textContent = formatPreco(produto.preco);
  card.appendChild(preco);

  if (produto.descricao) {
    const desc = document.createElement('p');
    desc.className = 'descricao';
    desc.textContent = produto.descricao;
    card.appendChild(desc);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn';
  btn.textContent = 'Adicionar ao carrinho';
  btn.addEventListener('click', () => addToCart(produto));
  card.appendChild(btn);

  return card;
}

async function carregarProdutos() {
  // Se não existir container de lista na página, não tenta renderizar
  if (!listaEl) {
    console.warn('Nenhum elemento #produtos-list ou #catalog encontrado. Pulando renderização de produtos.');
    return;
  }

  listaEl.innerHTML = '<p class="muted">Carregando produtos...</p>';

  try {
    // >>> AJUSTADO PARA /api/produtos <<<
    const resp = await fetch(`${API_BASE}/api/produtos`);
    if (!resp.ok) {
      throw new Error(`Erro ao buscar produtos: ${resp.status}`);
    }
    const dados = await resp.json();
    const produtos = Array.isArray(dados) ? dados : (dados.items || []);

    if (!Array.isArray(produtos) || produtos.length === 0) {
      listaEl.innerHTML = '<p class="muted">Nenhum produto cadastrado ainda.</p>';
      return;
    }

    listaEl.innerHTML = '';
    produtos.forEach(prod => {
      const card = criarCard(prod);
      listaEl.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    if (listaEl) {
      listaEl.innerHTML = '<p class="erro">Erro ao carregar produtos. Tente novamente mais tarde.</p>';
    }
    showMessage('Erro ao carregar produtos do servidor.', 'erro');
  }
}

// -------------------- FORMULÁRIO ADMIN (opcional) --------------------
async function salvarProduto(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const payload = {
    nome: formData.get('nome'),
    preco: Number(String(formData.get('preco') || '').replace(',', '.')),
    descricao: formData.get('descricao'),
    imagem: formData.get('imagem')
  };

  try {
    // >>> AJUSTADO PARA /api/produtos <<<
    const resp = await fetch(`${API_BASE}/api/produtos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // se tiver API Key, colocar aqui:
        // 'x-api-key': 'SUA_CHAVE_AQUI'
      },
      body: JSON.stringify(payload)
    });

    if (!resp.ok) {
      throw new Error(`Erro ao salvar produto: ${resp.status}`);
    }

    showMessage('Produto salvo com sucesso!');
    form.reset();
    carregarProdutos();
  } catch (err) {
    console.error(err);
    showMessage('Erro ao salvar produto.', 'erro');
  }
}

// -------------------- INICIALIZAÇÃO --------------------
document.addEventListener('DOMContentLoaded', () => {
  // Carrega produtos somente se houver container
  carregarProdutos();
  // Atualiza carrinho (mesmo em páginas sem produtos)
  updateCartUI();

  // Atacha submit do formulário apenas se ele existir na página
  if (form) {
    form.addEventListener('submit', salvarProduto);
  }
});
