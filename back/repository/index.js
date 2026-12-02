let movimentacoes = []
let proximoId = 1

function chave(produto) {
  return produto.trim().toLowerCase()
}

function listar() {
  return movimentacoes
}

function buscar(id) {
  return movimentacoes.find(m => m.id === id)
}

// percorre na ordem e acha o primeiro produto que ficaria negativo
function verificar(lista) {
  const saldo = {}
  for (const m of lista) {
    const k = chave(m.produto)
    saldo[k] = (saldo[k] || 0) + (m.tipo === 'E' ? m.quantidade : -m.quantidade)
    if (saldo[k] < 0) return m.produto
  }
  return null
}

function saldos() {
  const resultado = {}
  for (const m of movimentacoes) {
    const k = chave(m.produto)
    if (!resultado[k]) resultado[k] = { produto: m.produto.trim(), entradas: 0, saidas: 0, saldo: 0 }
    if (m.tipo === 'E') resultado[k].entradas += m.quantidade
    else resultado[k].saidas += m.quantidade
    resultado[k].saldo = resultado[k].entradas - resultado[k].saidas
  }
  return Object.values(resultado)
}

// cada operacao simula a lista nova antes de salvar
function criar(dados) {
  const nova = { id: proximoId, ...dados }
  const problema = verificar([...movimentacoes, nova])
  if (problema) return { erro: `estoque insuficiente de ${problema}` }
  proximoId++
  movimentacoes.push(nova)
  return { item: nova }
}

function atualizar(id, dados) {
  if (!buscar(id)) return null
  const nova = movimentacoes.map(m => m.id === id ? { ...dados, id } : m)
  const problema = verificar(nova)
  if (problema) return { erro: `alteracao deixaria o estoque de ${problema} negativo` }
  movimentacoes = nova
  return { item: buscar(id) }
}

function remover(id) {
  if (!buscar(id)) return null
  const nova = movimentacoes.filter(m => m.id !== id)
  const problema = verificar(nova)
  if (problema) return { erro: `exclusao deixaria o estoque de ${problema} negativo` }
  movimentacoes = nova
  return { ok: true }
}

module.exports = { listar, buscar, criar, atualizar, remover, saldos }
