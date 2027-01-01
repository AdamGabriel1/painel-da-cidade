import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

RAIZ = Path(__file__).parent.parent
sys.path.insert(0, str(RAIZ))
import gerar


class Escolha(unittest.TestCase):
    def test_aceita_numero_ou_texto(self):
        self.assertEqual(gerar.ler_escolha('{"codigo": 1302900, "comparar": ["1301902"]}'), ["1302900", "1301902"])

    def test_explica_cada_erro(self):
        for texto, trecho in (('{"codigo": "1302900",}', "linha 1"), ("{}", '"codigo"'), ('{"codigo": "130290"}', "7 números"),
                              ('{"codigo": "1302900", "comparar": ["1302900"]}', "repetida")):
            with self.assertRaisesRegex(gerar.ErroDados, trecho):
                gerar.ler_escolha(texto)

    def test_cidade_que_nao_existe(self):
        with patch.object(gerar, "municipios", lambda uf: {"1302900": "Maués"}), self.assertRaisesRegex(gerar.ErroDados, "não conhece"):
            gerar.nomes(["1399999"])

    def test_estado_vai_pela_sigla(self):
        with patch.object(gerar, "municipios", lambda uf: {"4314902": "Porto Alegre"} if uf == "RS" else {}):
            self.assertEqual(gerar.nomes(["4314902"]), {"4314902": "Porto Alegre"})
        self.assertEqual(len(gerar.ESTADOS), 27)
        with self.assertRaisesRegex(gerar.ErroDados, "nenhum estado"):
            gerar.nomes(["9914902"])


class Dados(unittest.TestCase):
    @unittest.skipUnless((RAIZ / "site" / "dados.json").exists(), "rode python gerar.py")
    def test_dados_sao_das_cidades_escolhidas(self):
        doc = json.loads((RAIZ / "site" / "dados.json").read_text("utf-8"))
        codigos = gerar.ler_escolha((RAIZ / "cidade.json").read_text("utf-8"))
        self.assertEqual([c for c, _ in doc["cidades"]], codigos)
        self.assertGreaterEqual(len(doc["indicadores"]), 10)
        for i in doc["indicadores"].values():
            self.assertEqual(set(i["valores"]), set(codigos))


if __name__ == "__main__":
    unittest.main()
