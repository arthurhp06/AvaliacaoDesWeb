const API = 'http://localhost:3000/movimentacoes'

const form = document.getElementById('form')
const lista = document.getElementById('lista')
const mensagem = document.getElementById('mensagem')
const campos = ['id', 'produto', 'tipo', 'quantidade', 'responsavel']
const el = {}
campos.forEach(c => el[c] = document.getElementById(c))

function mostrar(texto, cor) {
  mensagem.textContent = texto
  mensagem.style.color = cor
  setTimeout(() => mensagem.textContent = '', 3000)
}

async function carregarSaldos() {
  const resp = await fetch('http://localhost:3000/saldos')
  const dados = await resp.json()
  const tbody = document.getElementById('saldos')
  if (dados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Nenhum produto em estoque</td></tr>'
    return
  }
  tbody.innerHTML = dados.map(s => `
    <tr>
      <td>${s.produto}</td>
      <td>${s.entradas}</td>
      <td>${s.saidas}</td>
      <td><strong>${s.saldo}</strong></td>
    </tr>`).join('')
}

async function carregar() {
  try {
    const resp = await fetch(API)
    const dados = await resp.json()
    carregarSaldos()
    lista.innerHTML = ''
    if (dados.length === 0) {
      lista.innerHTML = '<tr><td colspan="6">Nenhuma movimentação cadastrada</td></tr>'
      return
    }
    dados.forEach(m => {
      const tr = document.createElement('tr')
      tr.innerHTML = `
        <td>${m.id}</td>
        <td>${m.produto}</td>
        <td><span class="tag ${m.tipo}">${m.tipo === 'E' ? 'Entrada' : 'Saída'}</span></td>
        <td>${m.quantidade}</td>
        <td>${m.responsavel}</td>
        <td><div class="acoes">
          <button class="editar" onclick="editar(${m.id})">Editar</button>
          <button class="excluir" onclick="excluir(${m.id})">Excluir</button>
        </div></td>`
      lista.appendChild(tr)
    })
  } catch {
    mostrar('erro ao conectar com a api', 'red')
  }
}

form.addEventListener('submit', async e => {
  e.preventDefault()
  const corpo = {
    produto: el.produto.value,
    tipo: el.tipo.value,
    quantidade: Number(el.quantidade.value),
    responsavel: el.responsavel.value
  }
  const id = el.id.value
  const resp = await fetch(id ? `${API}/${id}` : API, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo)
  })
  if (!resp.ok) {
    const erro = await resp.json()
    return mostrar(erro.erro, 'red')
  }
  mostrar(id ? 'movimentação atualizada' : 'movimentação cadastrada', 'green')
  limpar()
  carregar()
})

async function editar(id) {
  const resp = await fetch(`${API}/${id}`)
  const m = await resp.json()
  campos.forEach(c => el[c].value = m[c])
  document.getElementById('titulo-form').textContent = 'Editar movimentação #' + id
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function excluir(id) {
  if (!confirm('deseja excluir essa movimentação?')) return
  const resp = await fetch(`${API}/${id}`, { method: 'DELETE' })
  if (!resp.ok) {
    const erro = await resp.json()
    return mostrar(erro.erro, 'red')
  }
  mostrar('movimentação excluída', 'green')
  carregar()
}

function limpar() {
  form.reset()
  el.id.value = ''
  document.getElementById('titulo-form').textContent = 'Nova movimentação'
}

document.getElementById('cancelar').addEventListener('click', limpar)

carregar()
