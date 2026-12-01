const express = require('express')
const cors = require('cors')
const repo = require('./repository')

const app = express()
app.use(cors())
app.use(express.json())

function validar(body) {
  const { produto, tipo, quantidade, responsavel } = body
  if (!produto || !responsavel) return 'produto e responsavel sao obrigatorios'
  if (tipo !== 'E' && tipo !== 'S') return 'tipo deve ser E ou S'
  if (!Number.isInteger(Number(quantidade)) || Number(quantidade) <= 0) return 'quantidade invalida'
  return null
}

function montar(body) {
  return {
    produto: body.produto,
    tipo: body.tipo,
    quantidade: Number(body.quantidade),
    responsavel: body.responsavel
  }
}

app.get('/movimentacoes', (req, res) => {
  res.json(repo.listar())
})

app.get('/movimentacoes/:id', (req, res) => {
  const item = repo.buscar(Number(req.params.id))
  if (!item) return res.status(404).json({ erro: 'nao encontrado' })
  res.json(item)
})

app.post('/movimentacoes', (req, res) => {
  const erro = validar(req.body)
  if (erro) return res.status(400).json({ erro })
  res.status(201).json(repo.criar(montar(req.body)))
})

app.put('/movimentacoes/:id', (req, res) => {
  const erro = validar(req.body)
  if (erro) return res.status(400).json({ erro })
  const item = repo.atualizar(Number(req.params.id), montar(req.body))
  if (!item) return res.status(404).json({ erro: 'nao encontrado' })
  res.json(item)
})

app.delete('/movimentacoes/:id', (req, res) => {
  if (!repo.remover(Number(req.params.id))) return res.status(404).json({ erro: 'nao encontrado' })
  res.status(204).end()
})

app.listen(3000, () => console.log('api rodando em http://localhost:3000'))
