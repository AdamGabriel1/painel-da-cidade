import assert from 'node:assert/strict'
import { test } from 'node:test'
import { caminho, formatar, paraCsv, ultimo } from '../site/comum.js'

test('buraco nos dados quebra a linha', () => assert.equal(caminho([[1, 0, 0, 0], [2, 0, 1, 0], [9, 0, 2, 0]]), 'M0.0 0.0L1.0 0.0M2.0 0.0'))
test('reais mudam de escala', () => assert.deepEqual([2.5e9, 3e6, 5e5].map((v) => formatar(v, 'reais')), ['R$ 2,5 bi', 'R$ 3 mi', 'R$ 500 mil']))
test('último ano', () => assert.equal(ultimo({ 2020: 1, 2019: 2 }), '2020'))
test('CSV escapa separador e aspas', () => assert.match(paraCsv(['a'], [['x;"y"']]), /"x;""y"""/))
