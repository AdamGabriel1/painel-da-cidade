"""Gera site/dados.json com os números da cidade escolhida em cidade.json.

  python gerar.py

A fonte que falhar mantém o dado anterior, e o script termina com erro dizendo qual foi.
"""
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

from dados_municipais import INDICADORES, ErroDados, exigir, municipios

RAIZ = Path(__file__).parent
ANOS_RECEITA = 5
# Os dois primeiros números do código do IBGE dizem o estado.
ESTADOS = dict(zip("11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53".split(),
                   "RO AC AM RR PA AP TO MA PI CE RN PB PE AL SE BA MG ES RJ SP PR SC RS MS MT GO DF".split()))


def ler_escolha(texto):
    """Confere o que a pessoa escreveu em cidade.json e explica o erro em português."""
    try:
        escolha = json.loads(texto)
    except json.JSONDecodeError as erro:
        raise ErroDados(f"cidade.json está com erro de escrita na linha {erro.lineno}: confira aspas e vírgulas") from erro
    exigir(isinstance(escolha, dict) and "codigo" in escolha, 'cidade.json precisa ter "codigo"')
    codigos = [str(c) for c in [escolha["codigo"], *escolha.get("comparar", [])]]
    for c in codigos:
        exigir(re.fullmatch(r"\d{7}", c), f'"{c}" não é um código do IBGE: ele tem 7 números')
    exigir(len(set(codigos)) == len(codigos), "cidade.json tem cidade repetida")
    exigir(len(codigos) <= 6, "compare com no máximo 5 cidades")
    return codigos


def nomes(codigos):
    achados = {}
    for estado in {c[:2] for c in codigos}:
        exigir(estado in ESTADOS, f"nenhum estado começa com {estado}: confira o código")
        achados |= municipios(ESTADOS[estado])
    for c in codigos:
        exigir(c in achados, f"o IBGE não conhece a cidade {c}")
    return {c: achados[c] for c in codigos}


def main():
    codigos = ler_escolha((RAIZ / "cidade.json").read_text("utf-8"))
    cidades, hoje, arquivo = nomes(codigos), date.today(), RAIZ / "site" / "dados.json"
    antigo = json.loads(arquivo.read_text("utf-8")) if arquivo.exists() else None
    # Trocou de cidade: o dado antigo é de outro lugar e não serve de reserva.
    antigos = antigo["indicadores"] if antigo and [c for c, _ in antigo["cidades"]] == codigos else {}

    def coletar(nome):
        i = INDICADORES[nome]
        extra = [range(hoje.year - ANOS_RECEITA, hoje.year)] if nome == "receita" else []
        try:
            valores = i.coletar(codigos, *extra)
        except Exception as erro:  # uma fonte fora do ar não derruba as outras
            print(f"ERRO em {nome}: {type(erro).__name__}: {erro}", file=sys.stderr, flush=True)
            return nome, None
        print(f"{nome}: pronto", flush=True)
        return nome, {"nome": i.nome, "unidade": i.unidade, "fonte": i.fonte, "url": i.url, "coletado_em": hoje.isoformat(), "valores": valores}

    with ThreadPoolExecutor(4) as fila:
        novos = dict(fila.map(coletar, INDICADORES))
    prontos = {n: novos[n] or antigos.get(n) for n in INDICADORES}
    exigir(any(prontos.values()), "nenhum dado coletado")
    arquivo.write_text(json.dumps({"cidades": list(cidades.items()),  # lista: o navegador reordenaria chaves numéricas
                                    "indicadores": {n: d for n, d in prontos.items() if d}},
                                  ensure_ascii=False, separators=(",", ":")) + "\n", "utf-8")
    falhas = [n for n, d in novos.items() if not d]
    exigir(not falhas, f"falharam: {', '.join(falhas)}")


if __name__ == "__main__":
    try:
        main()
    except (ErroDados, OSError) as erro:
        sys.exit(f"ERRO: {erro}")
