// app.js - enhanced for styled frontend
// API_BASE is substituted by environment injection at runtime by container entrypoint if present
const API_BASE = (typeof API_BASE !== 'undefined' && API_BASE) ? API_BASE : 'https://backend-app.redisland-5e72f181.brazilsouth.azurecontainerapps.io/api';

const listaEl = document.getElementById('produtos-list');
const form = document.getElementById('form-produto');
const msgEl = document.getElementById('mensagem');

function criarCard(produto){
  const card=document.createElement('article');
  card.className='card';
  const img = document.createElement('img');
  img.alt = produto.nome || 'Produto';
  img.src = produto.imagem || 'https://via.placeholder.com/400x300?text=Produto';
  card.appendChild(img);
  const h3 = document.createElement('h3'); h3.textContent = produto.nome; card.appendChild(h3);
  const preco = document.createElement('div'); preco.className='preco'; preco.textContent = formatPreco(produto.preco||0); card.appendChild(preco);
  const desc = document.createElement('p'); desc.className='descricao'; desc.textContent = produto.descricao||''; card.appendChild(desc);
  const btn = document.createElement('button'); btn.textContent='Adicionar ao carrinho'; btn.onclick = ()=> addToCart(produto); card.appendChild(btn);
  return card;
}

async function carregarProdutos(){
  listaEl.innerHTML='<p class="loading">Carregando...</p>';
  try{
    const r = await fetch(`${API_BASE}/produtos`);
    if(r.status===304){
      // force reload if needed
      const r2 = await fetch(`${API_BASE}/produtos?cachebuster=${Math.random()}`);
      const produtos = await r2.json();
      renderProdutos(produtos);
      return;
    }
    if(!r.ok) throw new Error('Falha ao carregar');
    const produtos = await r.json();
    renderProdutos(produtos);
  }catch(e){
    listaEl.innerHTML='<p class="error">Erro ao carregar.</p>';
    console.error(e);
  }
}

function renderProdutos(produtos){
  listaEl.innerHTML='';
  if(!produtos || produtos.length===0){
    listaEl.innerHTML='<p class="error">Nenhum produto encontrado.</p>';
    return;
  }
  produtos.forEach(p=> listaEl.appendChild(criarCard(p)));
}

function addToCart(produto){
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  cart.push(produto);
  localStorage.setItem('cart', JSON.stringify(cart));
  alert('Produto adicionado ao carrinho');
}

if(form){
  form.addEventListener('submit', async (ev)=>{
    ev.preventDefault();
    const nome = document.getElementById('nome').value.trim();
    const preco = document.getElementById('preco').value.trim();
    const descricao = document.getElementById('descricao').value.trim();
    if(!nome||!preco){ msgEl.textContent='Preencha nome e preço'; return; }
    try{
      const r = await fetch(`${API_BASE}/produtos`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({nome,preco:parseFloat(preco),descricao})
      });
      if(r.ok){ msgEl.textContent='Produto adicionado!'; form.reset(); carregarProdutos(); }
      else{ msgEl.textContent='Erro ao adicionar.'; }
    }catch(err){
      msgEl.textContent='Erro ao adicionar.';
      console.error(err);
    }
  });
}

// Inicializa
carregarProdutos();
