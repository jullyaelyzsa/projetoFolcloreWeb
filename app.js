const API = 'http://localhost:3001/personagens';
const CHAVE_FAVORITOS = 'mitica:favoritos';
const REGIOES = ['Todas', 'Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
let dados = [], busca = '', regiao = 'Todas';
const app = document.getElementById('app');

/* ---------- tema claro/escuro ---------- */
const CHAVE_TEMA = 'mitica:tema';
const botaoTema = document.getElementById('tema-toggle');
function atualizarControleTema() {
  if (document.documentElement.dataset.theme !== 'light') {
    document.documentElement.dataset.theme = 'dark';
  }
  const claro = document.documentElement.dataset.theme === 'light';
  const rotulo = claro ? 'Ativar modo escuro' : 'Ativar modo claro';
  botaoTema.setAttribute('aria-label', rotulo);
  botaoTema.setAttribute('aria-pressed', String(claro));
  botaoTema.title = rotulo;
  botaoTema.querySelector('span').textContent = claro ? '☾' : '☀';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', claro ? '#f4f1e9' : '#101114');
}
atualizarControleTema();
botaoTema.addEventListener('click', () => {
  const tema = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = tema;
  try { localStorage.setItem(CHAVE_TEMA, tema); } catch {}
  atualizarControleTema();
});

const modelo = id => document.getElementById(id).content.cloneNode(true);
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- favoritos (localStorage) ---------- */
function lerFavoritos() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch { return []; }
}
const gravarFavoritos = ids => {
  try { localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(ids)); } catch {}
};
const ehFavorito = id => lerFavoritos().includes(id);
function alternarFavorito(id) {
  const lista = lerFavoritos();
  gravarFavoritos(lista.includes(id) ? lista.filter(x => x !== id) : [...lista, id]);
}

/* ---------- regras que aparecem em mais de um lugar ---------- */
const textoBotaoFavorito = salvo => (salvo ? '♥ Favoritado' : '♡ Favoritar');

function atualizarBotaoFavorito(botao, p) {
  const salvo = ehFavorito(p.id);
  botao.textContent = textoBotaoFavorito(salvo);
  botao.classList.toggle('off', salvo);
  botao.setAttribute('aria-pressed', String(salvo));
  botao.setAttribute('aria-label', `${salvo ? 'Desfavoritar' : 'Favoritar'} ${p.nome}`);
}

function preencherImagem(img, p) {
  img.alt = p.nome;
  if (!p.imagem) {
    img.src = criarIlustracao(p);
    return;
  }
  img.addEventListener('error', () => {
    img.src = criarIlustracao(p);
  }, { once: true });
  img.src = p.imagem;
}

function escaparXml(texto) {
  return String(texto).replace(/[&<>"']/g, caractere => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[caractere]);
}

function criarIlustracao(p) {
  const cor = /^#[\da-f]{6}$/i.test(p.cor || '') ? p.cor : '#e5b85c';
  const nome = String(p.nome || 'Lenda');
  const tamanhoNome = Math.min(12, Math.max(8, 220 / nome.length));
  const cenarios = {
    Norte: '<path d="M0 235 Q48 187 97 231 T193 219 T320 231 V320 H0Z" fill="#174c3d"/><path d="M0 265 Q62 234 124 263 T250 253 T320 267 V320 H0Z" fill="#28785b"/><path d="M12 91 Q42 47 73 91 M240 78 Q270 35 301 78" fill="none" stroke="#92c89a" stroke-width="8" stroke-linecap="round"/>',
    Nordeste: '<circle cx="266" cy="72" r="30" fill="#ffd47a" opacity=".8"/><path d="M0 238 Q73 192 147 232 T320 225 V320 H0Z" fill="#98623f"/><path d="M0 263 Q72 231 148 259 T320 250 V320 H0Z" fill="#c18a56"/><path d="M35 220 Q60 176 85 220 M245 214 Q268 171 291 214" fill="none" stroke="#627449" stroke-width="7" stroke-linecap="round"/>',
    'Centro-Oeste': '<circle cx="266" cy="72" r="27" fill="#ffd47a" opacity=".75"/><path d="M0 230 Q50 208 101 230 T202 225 T320 232 V320 H0Z" fill="#726239"/><path d="M0 259 Q65 238 130 260 T260 252 T320 264 V320 H0Z" fill="#9b783d"/><path d="M32 258v-38m-9 12 9-12 9 12m195 37v-43m-10 14 10-14 10 14" stroke="#d6b66e" stroke-width="4" fill="none" stroke-linecap="round"/>',
    Sudeste: '<path d="M0 240 72 153l46 48 65-93 66 91 35-45 36 52v114H0Z" fill="#3c5960"/><path d="M0 254 76 189l54 45 64-67 62 68 39-41 25 25v101H0Z" fill="#507868"/><path d="M24 268h18v-31h18v31h18v-44h19v44h18" fill="none" stroke="#b1a27b" stroke-width="5"/>',
    Sul: '<path d="M0 240 Q75 206 148 236 T320 226 V320 H0Z" fill="#34564c"/><path d="M0 263 Q80 235 156 264 T320 251 V320 H0Z" fill="#52745a"/><path d="M40 204 62 148l22 56zm29 0 23-63 23 63zm154 8 25-66 25 66z" fill="#24483e"/><path d="M62 204v28m30-28v28m156-22v27" stroke="#8c704b" stroke-width="5"/>'
  };
  const cenario = cenarios[p.regiao] || cenarios.Norte;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
    <defs>
      <linearGradient id="ceu" x2="0" y2="1"><stop stop-color="${cor}"/><stop offset="1" stop-color="#172522"/></linearGradient>
      <radialGradient id="aura"><stop stop-color="#fff1c9" stop-opacity=".8"/><stop offset="1" stop-color="#fff1c9" stop-opacity="0"/></radialGradient>
      <pattern id="pontilhado" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".16"/></pattern>
      <filter id="sombra" x="-.5" y="-.5" width="2" height="2"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#101114" flood-opacity=".5"/></filter>
    </defs>
    <rect width="320" height="320" rx="28" fill="url(#ceu)"/>
    <rect width="320" height="320" rx="28" fill="url(#pontilhado)"/>
    <circle cx="160" cy="147" r="112" fill="url(#aura)"/>
    <path d="M24 71q7-9 14 0t14 0m202 24q6-8 12 0t12 0M48 124l4-9 4 9 9 4-9 4-4 9-4-9-9-4zm205-24 3-7 3 7 7 3-7 3-3 7-3-7-7-3z" fill="#ffe5a0" opacity=".8"/>
    ${cenario}
    <circle cx="160" cy="154" r="67" fill="#18201d" fill-opacity=".72" stroke="#fff1c9" stroke-opacity=".72" stroke-width="2"/>
    <circle cx="160" cy="154" r="59" fill="none" stroke="${cor}" stroke-opacity=".9" stroke-width="2" stroke-dasharray="2 7"/>
    <text x="160" y="161" text-anchor="middle" dominant-baseline="middle" font-family="'Segoe UI Emoji','Noto Color Emoji',sans-serif" font-size="82" filter="url(#sombra)">${escaparXml(p.emoji || '✦')}</text>
    <path d="M34 281q126 20 252 0" fill="none" stroke="#f4d99e" stroke-opacity=".65" stroke-width="2"/>
    <text x="160" y="294" text-anchor="middle" font-family="Georgia,serif" font-size="${tamanhoNome}" font-weight="bold" letter-spacing="1.5" fill="#fff4dd">${escaparXml(nome)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function preencherLista(ul, itens, criar, mensagemVazia) {
  ul.replaceChildren();
  if (!itens.length) {
    const li = document.createElement('li');
    li.className = 'vazio';
    li.textContent = mensagemVazia;
    ul.append(li);
    return;
  }
  ul.append(...itens.map(criar));
}

/* ---------- peças (cada uma clona um <template>) ---------- */
function criarCard(p) {
  const f = modelo('modelo-card');
  f.querySelector('.card').dataset.r = p.regiao;
  f.querySelector('.emoji').textContent = p.emoji;
  preencherImagem(f.querySelector('img'), p);
  const link = f.querySelector('h3 a');
  link.textContent = p.nome;
  link.href = `#/personagem/${encodeURIComponent(p.id)}`;
  f.querySelector('.tag').textContent = p.regiao;
  return f;
}

function criarFavorito(p) {
  const f = modelo('modelo-favorito');
  const link = f.querySelector('a');
  link.textContent = `${p.emoji} ${p.nome}`;
  link.href = `#/personagem/${encodeURIComponent(p.id)}`;
  const botao = f.querySelector('button');
  botao.setAttribute('aria-label', `Remover ${p.nome} dos favoritos`);
  botao.addEventListener('click', () => { alternarFavorito(p.id); renderizarFavoritos(); });
  return f;
}

/* ---------- telas ---------- */
function atualizarLista() {
  const q = norm(busca);
  const itens = dados.filter(p => (regiao === 'Todas' || p.regiao === regiao) &&
    (norm(p.nome).includes(q) || norm(p.regiao).includes(q)));
  preencherLista(document.getElementById('lista'), itens, criarCard, 'Nenhuma lenda encontrada.');
}

function telaLista() {
  const f = modelo('modelo-lista');
  f.getElementById('total').textContent = `✦ ${dados.length} lendas catalogadas`;
  const chips = f.getElementById('chips');
  REGIOES.forEach(r => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (r === regiao ? ' on' : '');
    b.textContent = r;
    b.setAttribute('aria-pressed', String(r === regiao));
    b.addEventListener('click', () => {
      regiao = r;
      chips.querySelectorAll('.chip').forEach(c => {
        const selecionado = c.textContent === r;
        c.classList.toggle('on', selecionado);
        c.setAttribute('aria-pressed', String(selecionado));
      });
      atualizarLista();
    });
    chips.append(b);
  });
  app.replaceChildren(f);
  atualizarLista();
}

function telaDetalhe(id) {
  const p = dados.find(x => String(x.id) === id);
  if (!p) { location.hash = '#/'; return; }
  const f = modelo('modelo-detalhe');
  f.querySelector('.det').dataset.r = p.regiao;
  f.querySelector('.emoji').textContent = p.emoji;
  preencherImagem(f.querySelector('img'), p);
  f.querySelector('h1').textContent = p.nome;
  f.querySelector('.meta').textContent = `${p.tipo} · ${p.regiao} · ${p.origem}`;
  const botao = f.querySelector('.btn');
  atualizarBotaoFavorito(botao, p);
  botao.addEventListener('click', () => { alternarFavorito(p.id); atualizarBotaoFavorito(botao, p); });
  f.querySelector('.sinopse').textContent = p.sinopse;
  const historia = f.querySelector('.historia');
  p.historia.split('\n\n').forEach(texto => {
    const par = document.createElement('p');
    par.textContent = texto;
    historia.append(par);
  });
  const parecidas = p.semelhantes.map(i => dados.find(x => x.id === i)).filter(Boolean);
  preencherLista(f.querySelector('.parecidas'), parecidas, criarCard, 'Ainda não há histórias parecidas.');
  app.replaceChildren(f);
  document.title = `${p.nome} · Mítica`;
}

function renderizarFavoritos() {
  const itens = lerFavoritos().map(id => dados.find(x => x.id === id)).filter(Boolean);
  preencherLista(document.getElementById('lista-fav'), itens, criarFavorito, 'Você ainda não favoritou nenhuma lenda.');
}

function telaFavoritos() {
  app.replaceChildren(modelo('modelo-favoritos'));
  renderizarFavoritos();
}

function rotear() {
  const h = location.hash;
  document.title = 'Mítica · Bestiário do folclore brasileiro';
  if (h.startsWith('#/personagem/')) {
    try {
      telaDetalhe(decodeURIComponent(h.split('/')[2]));
    } catch {
      location.hash = '#/';
      return;
    }
  } else if (h === '#/favoritos') telaFavoritos();
  else telaLista();
  window.scrollTo(0, 0);
}

/* ---------- eventos e carga dos dados ---------- */
document.getElementById('busca').addEventListener('input', e => {
  busca = e.target.value;
  if (document.getElementById('lista')) atualizarLista(); else location.hash = '#/';
});
window.addEventListener('hashchange', rotear);

fetch(API).then(r => {
  if (!r.ok) throw new Error(`API respondeu com ${r.status}`);
  return r.json();
})
  .catch(erroApi => {
    console.warn('Não foi possível carregar a API. Tentando o banco local.', erroApi);
    return fetch('./db.json').then(r => {
    if (!r.ok) throw new Error(`Banco local respondeu com ${r.status}`);
    return r.json();
    }).then(j => j.personagens);
  })
  .then(d => { dados = d; rotear(); })
  .catch(() => {
    const p = document.createElement('p');
    p.className = 'vazio';
    p.textContent = 'Não foi possível carregar os personagens. Verifique se o arquivo db.json está disponível ou execute npm run api.';
    app.replaceChildren(p);
  });
