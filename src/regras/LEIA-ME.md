# Regras do jogo

Os números da economia ficam nestes arquivos JSON. O motor lê tudo pelo objeto `R`
(`import { R } from '../regras'`), por exemplo `R.familias.tetoSecundarioRenda`.

| Arquivo | O que guarda |
| --- | --- |
| economia.json | Produtividade da comida e ganho de escala das equipes |
| familias.json | Orçamento em cascata, necessidades e cesta do custo de vida |
| autonomos.json | Agricultor, pescador e garimpeiro por conta própria (colheita, estoque, custo) |
| atacado.json | Compras entre empresas (lojas, bancas, restaurantes, padarias, fábricas) e margens de produtores e fornecedores |
| varejo.json | Comida e bens vendidos às famílias: lances, margens e reserva antes de comprar |
| empresas.json | Ciclo mensal das empresas: vale, salário-base, folha, dívidas, falência, pró-labore, lucro, promoção, burocracia, crédito e vagas |
| saude.json | Saúde individual (opcional): alvo de saúde, doenças, mortalidade, surtos |
| crime.json | Crime e segurança (opcional): propensão, polícia, roubo e custo |
| casais.json | Casamento (opcional): quem se casa, cartório, ajuda entre cônjuges e separação |
| social.json | Dinâmica social (opcional): satisfação, protestos, greves, emigração, tensão e revolta |
| vida.json | Obra da casa própria, fome e morte, herança, capacidade do território, nascimentos e imigração |
| mundo.json | Eleição, concurso público, migração entre ofícios, apoio às crianças, ouro, custo do trabalho primário e orçamento público |
| iniciais.json | Valores iniciais de cidadãos novos e empresas novas (salário, estoque, custo, margem) |
| setores.json | Rendimento, atendimentos e energia por setor |
| capital.json | Tipos de máquina e investimento das empresas |
| investimento.json | Como as empresas decidem, financiam e tocam essas obras |
| moradia.json | Casas, prédios e construção |
| lazer.json | Tavernas e teatros |
| banco.json | Banco Central, Selic e crédito |
| governo.json | Impressão de moeda, programa social e limites da política fiscal |
| populacao.json | Começo do mundo |
| comercio-exterior.json | Preços mundiais, frete externo, tarifas e combustível |
| transporte.json | Frete, caminhões, ônibus, carros e postos |
| energia.json | Usina e consumo de energia |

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

## Papéis dos setores (`setores.json` → `papeis`)
O motor não pergunta "este setor é a padaria?" nos pontos de classificação; pergunta o papel: `papelDoSetor(setor).servico`, `.fabricaBens`, `.varejoAlimento`, `.fornecedorAlimento`, `.agendaPorTempo`. Para um setor novo que se comporte como um existente, basta marcar os papéis dele no JSON (e acrescentar o nome ao tipo `SetorEmpresa`). Comportamentos específicos de um setor (receita de produção, regras próprias) ainda estão no código.
