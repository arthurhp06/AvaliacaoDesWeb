const express = require('express')
const cors = require('cors')
const repo = require('./repository')

const app = express()
app.use(cors())
app.use(express.json())

function validar(body) {
  const { produto, tipo, quantidade, responsavel } = body
  if (!produto || !produto.trim() || !responsavel) return 'produto e responsavel sao obrigatorios'
  if (tipo !== 'E' && tipo !== 'S') return 'tipo deve ser E ou S'
  if (!Number.isInteger(Number(quantidade)) || Number(quantidade) <= 0) return 'quantidade invalida'
  return null
}

function montar(body) {
  return {
    produto: body.produto.trim(),
    tipo: body.tipo,
    quantidade: Number(body.quantidade),
    responsavel: body.responsavel
  }
}

app.get('/movimentacoes', (req, res) => {
  res.json(repo.listar())
})

app.get('/saldos', (req, res) => {
  res.json(repo.saldos())
})

app.get('/movimentacoes/:id', (req, res) => {
  const item = repo.buscar(Number(req.params.id))
  if (!item) return res.status(404).json({ erro: 'nao encontrado' })
  res.json(item)
})

app.post('/movimentacoes', (req, res) => {
  const erro = validar(req.body)
  if (erro) return res.status(400).json({ erro })
  const r = repo.criar(montar(req.body))
  if (r.erro) return res.status(400).json({ erro: r.erro })
  res.status(201).json(r.item)
})

app.put('/movimentacoes/:id', (req, res) => {
  const erro = validar(req.body)
  if (erro) return res.status(400).json({ erro })
  const r = repo.atualizar(Number(req.params.id), montar(req.body))
  if (!r) return res.status(404).json({ erro: 'nao encontrado' })
  if (r.erro) return res.status(400).json({ erro: r.erro })
  res.json(r.item)
})

app.delete('/movimentacoes/:id', (req, res) => {
  const r = repo.remover(Number(req.params.id))
  if (!r) return res.status(404).json({ erro: 'nao encontrado' })
  if (r.erro) return res.status(400).json({ erro: r.erro })
  res.status(204).end()
})

const porta = process.env.PORT || 3000
app.listen(porta, () => console.log('api rodando em http://localhost:' + porta))
