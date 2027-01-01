// Funções do painel. As de cálculo têm teste em tests/comum.test.js.
const SVG = 'http://www.w3.org/2000/svg'

/** Cria um elemento. Textos entram como texto, nunca como HTML. */
export function el(nome, atributos = {}, ...filhos) {
  const no = ['svg', 'g', 'path', 'line', 'text', 'title'].includes(nome) ? document.createElementNS(SVG, nome) : document.createElement(nome)
  for (const [k, v] of Object.entries(atributos)) k.startsWith('on') ? no.addEventListener(k.slice(2), v) : no.setAttribute(k, v)
  no.append(...filhos)
  return no
}

export const data = (iso) => iso.split('-').reverse().join('/')
export const ultimo = (anos) => Object.keys(anos).sort().at(-1)

export function formatar(valor, unidade) {
  const n = (v, casas = 0) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas })
  if (unidade === 'reais') return valor >= 1e9 ? `R$ ${n(valor / 1e9, 1)} bi` : valor >= 1e6 ? `R$ ${n(valor / 1e6, 1)} mi` : `R$ ${n(valor / 1e3)} mil`
  if (unidade === '%') return `${n(valor, 1)}%`
  return n(valor, 1)
}

/** Trechos contínuos: um buraco nos dados vira buraco na linha, não uma reta inventada. */
export function caminho(pontos, passo = 1) {
  return pontos.map(([x, y, px, py], i) => `${i && x - pontos[i - 1][0] <= passo ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('')
}

export function grafico(anos, unidade, nome) {
  const pares = Object.entries(anos).map(([a, v]) => [Number(a), v])
  if (pares.length < 2) return ''
  const [L, A] = [320, 110]
  const [x0, x1] = [pares[0][0], pares.at(-1)[0]]
  const topo = Math.max(...pares.map((p) => p[1])) || 1
  const pontos = pares.map(([a, v]) => [a, v, ((a - x0) / (x1 - x0)) * L, A - (v / topo) * A])
  // O IDEB sai a cada dois anos: só um intervalo maior que esse quebra a linha.
  return el('svg', { viewBox: `-4 -18 ${L + 8} ${A + 38}`, role: 'img', 'aria-label': `${nome}, de ${x0} a ${x1}. Valores na tabela.` },
    el('line', { x1: 0, x2: L, y1: A, y2: A, class: 'grade-y' }), el('line', { x1: 0, x2: L, y1: 0, y2: 0, class: 'grade-y' }),
    el('path', { d: caminho(pontos, 2), class: 'traco' }),
    el('text', { x: 0, y: -5 }, formatar(topo, unidade)), el('text', { x: 0, y: A + 17 }, String(x0)),
    el('text', { x: L, y: A + 17, 'text-anchor': 'end' }, String(x1)))
}

export function tabela(titulo, colunas, linhas) {
  return el('details', {}, el('summary', {}, titulo), el('div', { class: 'rolagem', tabindex: 0, role: 'region', 'aria-label': titulo },
    el('table', {}, el('thead', {}, el('tr', {}, ...colunas.map((c) => el('th', { scope: 'col' }, c)))),
      el('tbody', {}, ...linhas))))
}

export function paraCsv(colunas, linhas) {
  const campo = (c) => (/[;"\n]/.test(String(c)) ? `"${String(c).replaceAll('"', '""')}"` : String(c))
  return '\uFEFF' + [colunas, ...linhas].map((l) => l.map(campo).join(';')).join('\r\n') + '\r\n'
}

export function baixarCsv(arquivo, colunas, linhas) {
  const url = URL.createObjectURL(new Blob([paraCsv(colunas, linhas)], { type: 'text/csv;charset=utf-8' }))
  el('a', { href: url, download: `${arquivo}.csv` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function falhou(onde, erro) {
  console.error(erro)
  onde.replaceChildren(el('div', { role: 'alert' }, el('p', {}, 'Não foi possível carregar os dados. Verifique a conexão e recarregue a página.')))
}
