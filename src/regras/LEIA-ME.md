# Regras do jogo

Os números da economia ficam nestes arquivos JSON. O motor lê tudo pelo objeto `R`
(`import { R } from '../regras'`), por exemplo `R.familias.tetoSecundarioRenda`.

| Arquivo | O que guarda |
| --- | --- |
| economia.json | Produtividade da comida e ganho de escala das equipes |
| familias.json | Orçamento em cascata, necessidades e cesta do custo de vida |
| autonomos.json | Agricultor, pescador e garimpeiro por conta própria (colheita, estoque, custo) |
| setores.json | Rendimento, atendimentos e energia por setor |
| capital.json | Tipos de máquina e investimento das empresas |
| investimento.json | Como as empresas decidem, financiam e tocam essas obras |
| moradia.json | Casas, prédios e construção |
| lazer.json | Bares, teatros, jornais e rádios |
| banco.json | Banco Central, Selic e crédito |
| governo.json | Impressão de moeda, programa social e limites da política fiscal |
| populacao.json | Começo do mundo |
| comercio-exterior.json | Preços mundiais, frete externo, tarifas e combustível |
| transporte.json | Frete, caminhões, ônibus, carros, postos, velocidade a pé, o que é "perto" e estradas |
| energia.json | Usina e consumo de energia |
| empresas.json | Dono que só administra, concessionária, exportadora e porto (barcos dos pescadores) |

## Como mudar um número

Edite o JSON. Com `npm run dev` aberto, o jogo recarrega sozinho.

## Como criar um número novo

1. Ponha o valor no JSON do grupo.
2. Ponha o tipo na interface `Regras` em `esquema.ts`.
3. Ponha a descrição e os limites no `ESQUEMA`, no mesmo arquivo.
4. Rode `npm run regras:validar` (o build também roda e não publica se falhar).

## Mundos salvos

Cada mundo guarda só os números que mudou em relação ao padrão (`regrasAjustes`).
O resto acompanha estes arquivos, então uma recalibração chega também aos mundos salvos.

## Mudanças que não devem mexer na economia

`npm run teste:referencia` roda 2 mundos com semente fixa por 10 anos e compara número a
número com `scripts/referencia.json`. Se a mudança é de propósito (recalibrar), grave de novo
com `npm run teste:referencia -- --gravar`.
