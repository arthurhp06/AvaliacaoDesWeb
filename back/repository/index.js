let movimentacoes = []
let proximoId = 1

function listar() {
  return movimentacoes
}

function buscar(id) {
  return movimentacoes.find(m => m.id === id)
}

function criar(dados) {
  const nova = { id: proximoId++, ...dados }
  movimentacoes.push(nova)
  return nova
}

function atualizar(id, dados) {
  const item = buscar(id)
  if (!item) return null
  Object.assign(item, dados, { id })
  return item
}

function remover(id) {
  const tamanho = movimentacoes.length
  movimentacoes = movimentacoes.filter(m => m.id !== id)
  return movimentacoes.length < tamanho
}

module.exports = { listar, buscar, criar, atualizar, remover }
