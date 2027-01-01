import { baixarCsv, data, el, falhou, formatar, grafico, tabela, ultimo } from './comum.js'

const conteudo = document.getElementById('conteudo')

function cartao({ nome, unidade, fonte, url, coletado_em, valores }, cidades) {
  const [[codigo], ...outras] = cidades // a primeira é a cidade do painel
  const anos = valores[codigo]
  const ano = ultimo(anos)
  const rodape = el('p', { class: 'menor' }, 'Fonte: ', el('a', { href: url }, fonte), `. Coletado em ${data(coletado_em)}.`)
  if (!ano) return el('section', { class: 'cartao' }, el('h2', {}, nome), el('p', {}, 'A fonte não publicou este dado para a cidade.'), rodape)
  const medida = ['reais', '%'].includes(unidade) ? '' : `${unidade}, `
  return el('section', { class: 'cartao' }, el('h2', {}, nome), el('p', { class: 'valor' }, formatar(anos[ano], unidade)), el('p', { class: 'menor' }, `${medida}em ${ano}.`),
    // Só compara no mesmo ano: anos diferentes enganariam.
    ...outras.map(([c, outra]) => el('p', { class: 'menor' }, `${outra}: ${valores[c][ano] === undefined ? `sem dado em ${ano}` : formatar(valores[c][ano], unidade)}`)),
    grafico(anos, unidade, nome),
    tabela('Ver por ano', ['Ano', ...cidades.map(([, n]) => n)], Object.keys(anos).sort().reverse().map((a) =>
      el('tr', {}, el('th', { scope: 'row' }, a), ...cidades.map(([c]) => el('td', {}, valores[c][a] === undefined ? '-' : formatar(valores[c][a], unidade)))))),
    rodape)
}

try {
  const r = await fetch('dados.json')
  if (!r.ok) throw new Error(`dados.json: ${r.status}`)
  const { cidades, indicadores } = await r.json()
  const nome = `${cidades[0][1]} em Dados`
  document.title = nome
  for (const id of ['titulo', 'marca']) document.getElementById(id).textContent = nome
  conteudo.replaceChildren(...Object.values(indicadores).map((i) => cartao(i, cidades)))
  const csv = document.getElementById('csv')
  csv.hidden = false
  csv.addEventListener('click', () => baixarCsv('cidade-em-dados', ['Cidade', 'Indicador', 'Unidade', 'Ano', 'Valor', 'Fonte', 'Coletado em'],
    Object.values(indicadores).flatMap((i) => cidades.flatMap(([c, cidade]) => Object.entries(i.valores[c]).map(([a, v]) =>
      [cidade, i.nome, i.unidade, a, String(v).replace('.', ','), i.fonte, data(i.coletado_em)])))))
} catch (erro) {
  falhou(conteudo, erro)
}
