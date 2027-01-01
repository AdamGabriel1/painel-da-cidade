# Painel da sua cidade

Modelo de site com 14 números públicos de qualquer cidade do Brasil: população, PIB, receita da prefeitura, IDEB, água, esgoto e outros, sempre com a fonte. É gratuito e não precisa saber programar.

## Como fazer o da sua cidade

1. Entre na sua conta do GitHub e, nesta página, clique em **Use this template > Create a new repository**. Dê um nome, como `parintins-em-dados`, e deixe **Public**.
2. No seu repositório, abra **Settings > Pages** e, em **Source**, escolha **GitHub Actions**.
3. Ache o código da sua cidade em <https://www.ibge.gov.br/explica/codigos-dos-municipios.php>. Ele tem 7 números.
4. Abra o arquivo `cidade.json`, clique no lápis, troque o `codigo` e as cidades de `comparar` (até 5) e clique em **Commit changes**.
5. Espere alguns minutos e veja a aba **Actions**. Quando ficar verde, o site está em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Se ficar vermelho, clique na execução: o erro diz, em português, o que corrigir. O site se atualiza sozinho todo dia 7. O GitHub pausa a atualização automática de repositórios parados há 60 dias; ele avisa por e-mail e basta reativar.

## No computador

Requer Python 3.11 ou mais novo.

```sh
pip install -r requirements.txt
python gerar.py
python -m http.server -d site 8000
python -m unittest discover tests && node --test "tests/*.test.js"
```

## Limitações

- Os números vêm da biblioteca `dados_municipais`, do [Amazonas em Dados](https://github.com/AdamGabriel1/amazonas-em-dados). A versão está fixada em `requirements.txt`.
- Não há escolas uma a uma, rios nem telefones. Para um painel mais completo, veja o [Maués em Dados](https://github.com/AdamGabriel1/maues-em-dados).
- A receita só aparece nos anos em que a prefeitura enviou a declaração ao Tesouro.

Código MIT. Os dados pertencem a cada fonte.
