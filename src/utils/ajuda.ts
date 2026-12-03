export interface TextoAjuda {
  titulo: string;
  texto: string;
}

/** Textos curtos dos pop-ups que abrem ao clicar no nome de cada controle. */
export const AJUDA: Record<string, TextoAjuda> = {
  classePolitica: {
    titulo: 'Classe Política',
    texto:
      'Políticos eleitos que ficam no Palácio da praça. Não produzem nada e são pagos pelo Tesouro: quanto mais políticos e quanto maior o salário, maior o gasto público mensal.',
  },
  polTamanho: {
    titulo: 'Tamanho da classe política',
    texto:
      'Quantos políticos existem, em % da população (0% a 5%). Zerado = Estado de Natureza, sem políticos.',
  },
  polSalario: {
    titulo: 'Salário político vs. privado',
    texto:
      'Quanto um político ganha em relação ao salário médio do setor privado (de -50% até +1000%). Pesa direto no orçamento mensal do governo.',
  },
  funcionalismo: {
    titulo: 'Concurso & Funcionalismo',
    texto:
      'Servidores públicos concursados: têm emprego estável e são pagos pelo Tesouro. Trabalham no Palácio, no posto de saúde e na escola.',
  },
  servMeta: {
    titulo: 'Meta de servidores',
    texto:
      'Percentual da população ativa que o Estado tenta manter como servidor público. Os concursos abrem vagas até atingir a meta.',
  },
  servPremio: {
    titulo: 'Prêmio salarial público',
    texto:
      'Quanto o servidor ganha a mais (ou a menos) que o salário privado. Prêmio positivo atrai gente qualificada e ambiciosa do setor privado; sem prêmio, só desempregados e muito altruístas prestam concurso.',
  },
  programasSociais: {
    titulo: 'Programas Sociais & Previdência',
    texto:
      'Transferências mensais de renda pagas pelo Tesouro: auxílio para os pobres (ou para todos) e aposentadoria para quem passou dos 65 anos.',
  },
  modoSocial: {
    titulo: 'Modo do programa social',
    texto:
      'Desligado: ninguém recebe. Focalizado: só a Base da Pirâmide recebe. RBU (Todos): renda básica universal, todos os cidadãos vivos recebem, o que custa muito mais.',
  },
  beneficio: {
    titulo: 'Valor do benefício',
    texto:
      'Valor mensal do programa social, como % do salário privado médio. Benefício alto ajuda os pobres, mas drena o caixa do governo.',
  },
  previdencia: {
    titulo: 'Aposentadoria estatal',
    texto:
      'Valor que o governo paga todo mês a quem tem 65 anos ou mais, como % do salário privado médio. Sai do fundo do governo federal: se as contribuições não bastam, o Tesouro usa a reserva aplicada no banco e depois se endivida.',
  },
  previdenciaModo: {
    titulo: 'Modelo de previdência',
    texto:
      'Estatal (repartição): quem trabalha hoje paga os aposentados de hoje; o dinheiro vai para o fundo do governo federal, que também pode gastá-lo em outras coisas. Privada (capitalização): cada trabalhador guarda no próprio fundo, aplicado no banco, e recebe de volta depois dos 65. Ambas: as duas ao mesmo tempo. Só quem tem salário formal contribui: autônomos e informais ficam de fora.',
  },
  contribEstatal: {
    titulo: 'Contribuição estatal',
    texto:
      'Parte do salário de cada trabalhador formal (empregados, donos, servidores e políticos) que vai para o governo. Fica aplicada no banco em nome do Tesouro, rende juros e vira crédito para as empresas até ser usada.',
  },
  contribPrivada: {
    titulo: 'Contribuição privada',
    texto:
      'Parte do salário que vai para o fundo individual do próprio trabalhador. O fundo fica no banco, rende juros (e o banco empresta esse dinheiro). A partir dos 65 anos ele é pago aos poucos, dividido pelos meses de vida esperados. Se a pessoa morre, o saldo vai para os herdeiros.',
  },
  servicosPublicos: {
    titulo: 'Investimento em serviços públicos',
    texto:
      'Saúde, educação e infraestrutura saem do caixa do governo. Cada uma tem um efeito diferente na sociedade e aparece como prédio no mapa quando recebe investimento.',
  },
  saude: {
    titulo: 'Saúde pública',
    texto:
      'Aumenta a longevidade: quanto maior o investimento, mais a expectativa de vida dos cidadãos sobe acima da média.',
  },
  educacao: {
    titulo: 'Educação',
    texto:
      'Melhora a habilidade de quem tem menos de 16 anos, o que deixa os adultos de amanhã mais produtivos e mais bem pagos.',
  },
  infra: {
    titulo: 'Infraestrutura',
    texto:
      'Estradas e logística: multiplica a produtividade de todas as empresas, de 1,0x (0%) até 1,45x (100%).',
  },
  imposto: {
    titulo: 'Imposto em cascata',
    texto:
      'Alíquota cobrada em cada elo da cadeia (produtor, atacado e varejo). Como incide três vezes, o efeito no preço final é (1 + alíquota)³. Toda a arrecadação vai para o caixa do governo.',
  },
  imprimir: {
    titulo: 'Imprimir dinheiro',
    texto:
      'Cria +30% da base monetária, mas ninguém recebe de uma vez: o dinheiro vai para o Tesouro, que o gasta aos poucos (60 dias no modo jogo, 150 no realista). Chega primeiro a políticos e servidores, a quem recebe benefício e às empresas com contrato ou crédito do governo. Os preços só sobem conforme esse dinheiro circula: é inflação, mas com quem ganha e quem perde.',
  },
  cantillon: {
    titulo: 'Efeito Cantillon',
    texto:
      'Quem recebe o dinheiro novo primeiro gasta com os preços ainda antigos e sai ganhando. Depois o dinheiro passa de mão em mão, a procura sobe e os preços acompanham. Quem recebe por último, como o assalariado do setor privado, só pega a alta de preços sem ter ganhado nada a mais. A ideia é do economista Richard Cantillon, do século 18. A barra mostra por onde o dinheiro impresso entrou na economia.',
  },
  auxilio: {
    titulo: 'Auxílio emergencial com títulos',
    texto:
      'Emite dívida pública para pagar os cidadãos mais pobres na hora. A dívida cobra juros e existe um teto: 10x a arrecadação mensal.',
  },
  congelamento: {
    titulo: 'Congelamento de preços',
    texto:
      'Trava o preço máximo da comida no varejo no valor médio de agora. Se o custo real de repor a comida na prateleira passar do teto (por inflação ou imposto), os comerciantes param de repor aos poucos; sem pedidos, padarias e fazendas encalham e produzem menos. Aí nasce o mercado negro: as padarias vendem por fora, bem acima do teto e sem imposto, e a fiscalização multa quem pega.',
  },
  bancos: {
    titulo: 'Bancos e juros',
    texto:
      'Os cidadãos guardam no banco o dinheiro que sobra. O banco empresta esse dinheiro a empresários, e quem depositou continua com o saldo: o crédito cria dinheiro novo. O juro é de mercado: sobe quando o banco já emprestou quase tudo ou quando há inflação, e cai quando sobra dinheiro parado. Juro alto faz as pessoas pouparem mais e as empresas tomarem menos crédito; juro baixo faz o contrário.',
  },
  bancoCentral: {
    titulo: 'Banco Central e Selic',
    texto:
      'A Selic é o juro básico da economia. Ela é o piso do juro que os bancos cobram, paga os títulos da dívida pública e puxa o rendimento da poupança. Selic alta deixa o crédito caro e faz as pessoas guardarem mais dinheiro no banco em vez de gastar: sobra menos dinheiro disputando comida na prateleira e os preços sobem menos. O efeito demora meses e custa caro: menos empresas abrem e a dívida do governo fica mais pesada.',
  },
  copom: {
    titulo: 'Quem define a Selic',
    texto:
      'Copom (meta): o Banco Central é independente. A cada reunião ele olha a inflação e ajusta a Selic para levá-la à meta (sobe quando a inflação passa da meta, corta quando fica abaixo). Presidente: você fixa a Selic na mão, inclusive em valores que nenhum Banco Central sério escolheria. Juro livre: ninguém fixa o preço do dinheiro; a taxa básica acompanha o juro natural, que nasce de quanto as pessoas poupam (cada uma com sua impaciência) e de quanto as empresas querem pegar emprestado. Juro abaixo do natural faz obras longas parecerem lucrativas sem poupança para sustentá-las: é o boom artificial da teoria austríaca, que termina em obras abandonadas e falências.',
  },
  selic: {
    titulo: 'Taxa Selic',
    texto:
      'Juro básico ao ano, de 0% a 1000% (a régua acelera depois de 40%, que já é juro de crise; a Argentina chegou a 133% em 2023). O empréstimo dos bancos custa a Selic mais um spread; a poupança paga pelo menos 70% da Selic; a dívida pública rende a Selic. Com a Selic alta, as pessoas deixam menos dinheiro na carteira (só uns 15 dias de comida) e mandam o resto para o banco.',
  },
  ritmoMonetario: {
    titulo: 'Velocidade dos efeitos',
    texto:
      'Rápido (jogo): o Copom se reúne a cada 15 dias, olha a inflação do último mês (anualizada), pode mexer até 5 pontos de uma vez, e bancos e poupadores reagem a cada 10 dias. Bom para ver causa e efeito em poucos minutos. Realista: reunião a cada 45 dias, inflação de 12 meses, passos de até 1,5 ponto e bancos reagindo uma vez por mês. É como no Brasil: a Selic leva de 6 a 12 meses para segurar os preços.',
  },
  metaInflacao: {
    titulo: 'Meta de inflação',
    texto:
      'A inflação anual que o Copom tenta alcançar (no Brasil, 3%). A inflação aqui é medida pelo preço médio da comida, como um IPCA da vila. Meta baixa = Copom mais duro, Selic mais alta.',
  },
  alavancagem: {
    titulo: 'Alavancagem dos bancos',
    texto:
      'Quanto o banco pode emprestar em relação ao dinheiro que guarda. 10x (o padrão, típico de bancos comerciais) = precisa manter 10% dos depósitos no cofre. 1x = não cria dinheiro novo. Alavancagem alta cria mais crédito e mais dinheiro, mas se muita gente sacar ao mesmo tempo o cofre fica vazio: corrida bancária.',
  },
  tempo: {
    titulo: 'Controle do tempo',
    texto:
      'Pausa/Play liga e desliga a simulação. Dia, Semana, Mês e Ano definem quantos dias passam a cada pulso. Em Dia e Semana os cidadãos caminham devagar pelo mapa; em Mês e Ano eles pulam rápido. O multiplicador acelera ou desacelera os pulsos.',
  },
  adicionarMob: {
    titulo: 'Adicionar mob',
    texto:
      'Escolha uma profissão e clique em terra firme no mapa para criar um cidadão adulto ali. Clique em outros pontos para colocar mais. Esc ou o mesmo botão sai do modo.',
  },
  mundos: {
    titulo: 'Salvar e carregar mundos',
    texto:
      'Salva o mundo atual no navegador (ou em arquivo .json) e permite abrir de novo depois. O mapa, os cidadãos, as empresas e todas as políticas voltam como estavam.',
  },
};
