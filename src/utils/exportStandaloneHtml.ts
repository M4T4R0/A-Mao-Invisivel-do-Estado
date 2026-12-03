export function gerarSimuladorHtmlUnico(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Economia ACE — Mobilidade Social, Demografia e Livre Mercado</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b0f17; --surface: #121824; --border: rgba(148, 163, 184, 0.16);
      --text: #e2e8f0; --muted: #94a3b8; --sky: #38bdf8; --emerald: #10b981; --amber: #f59e0b; --rose: #f43f5e;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: var(--bg); color: var(--text); font-family: "Plus Jakarta Sans", sans-serif; line-height: 1.5; min-height: 100vh; }
    .mono { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    header { border-bottom: 1px solid var(--border); background: rgba(11, 15, 23, 0.92); position: sticky; top: 0; z-index: 30; backdrop-filter: blur(8px); }
    .header-inner { max-width: 1400px; margin: 0 auto; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { font-size: 18px; font-weight: 700; white-space: nowrap; }
    nav { display: flex; gap: 24px; font-size: 13px; color: var(--muted); }
    nav a { color: inherit; text-decoration: none; white-space: nowrap; }
    nav a:hover { color: var(--text); }
    main { max-width: 1400px; margin: 0 auto; padding: 24px; display: flex; flex-direction: column; gap: 24px; }
    .kpi-strip { display: grid; grid-template-columns: repeat(6, 1fr); background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .kpi-cell { padding: 14px 18px; border-right: 1px solid var(--border); }
    .kpi-cell:last-child { border-right: none; }
    .kpi-label { font-size: 12px; color: var(--muted); }
    .kpi-value { font-size: 20px; font-weight: 600; margin-top: 2px; }
    .kpi-sub { font-size: 11px; color: var(--muted); margin-top: 2px; }
    .sandbox-grid { display: grid; grid-template-columns: 1.75fr 1fr; gap: 24px; align-items: start; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .panel-header { padding: 14px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .panel-title { font-size: 15px; font-weight: 600; }
    .panel-sub { font-size: 12px; color: var(--muted); }
    .canvas-wrap { position: relative; height: 450px; width: 100%; background: #163d5c; }
    canvas#societyCanvas { display: block; width: 100%; height: 100%; cursor: pointer; image-rendering: pixelated; }
    .tooltip-card { position: absolute; width: 225px; background: rgba(11, 15, 23, 0.96); border: 1px solid rgba(148, 163, 184, 0.35); border-radius: 8px; padding: 10px; font-size: 12px; pointer-events: none; display: none; z-index: 15; }
    .inspector-card { margin-top: 16px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px 20px; }
    .inspector-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 14px; }
    .family-box { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border); display: grid; grid-template-columns: 1fr 1.6fr; gap: 16px; }
    .rel-btn { padding: 4px 9px; font-size: 11px; background: var(--bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text); text-align: left; }
    .rel-btn:hover { border-color: rgba(56, 189, 248, 0.55); }
    .controls-body { padding: 18px 20px; display: flex; flex-direction: column; gap: 16px; }
    .speed-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; padding: 4px; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; }
    button { font-family: inherit; cursor: pointer; border: none; color: var(--text); background: transparent; border-radius: 6px; transition: background 150ms ease, border-color 150ms ease; }
    .speed-btn { padding: 8px 4px; font-size: 12px; font-weight: 500; }
    .speed-btn:hover { background: rgba(148, 163, 184, 0.12); }
    .speed-btn.active { background: var(--sky); color: #06101d; font-weight: 600; }
    .action-btn { width: 100%; text-align: left; padding: 12px 14px; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .action-btn:hover { border-color: rgba(56, 189, 248, 0.5); background: #141c2b; }
    .action-title { font-size: 13px; font-weight: 600; }
    .action-desc { font-size: 11px; color: var(--muted); }
    .divider { height: 1px; background: var(--border); }
    input[type="range"] { width: 100%; accent-color: var(--sky); cursor: pointer; }
    .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .chart-box { padding: 16px; height: 280px; }
    .logs-list { max-height: 260px; overflow-y: auto; }
    .log-row { padding: 10px 20px; border-bottom: 1px solid var(--border); display: flex; gap: 14px; font-size: 13px; align-items: baseline; }
    .log-row:last-child { border-bottom: none; }
    .log-meta { font-size: 11px; white-space: nowrap; color: var(--muted); }
    .switch-btn { width: 44px; height: 24px; border-radius: 999px; background: #1e293b; border: 1px solid var(--border); position: relative; flex-shrink: 0; }
    .switch-btn.on { background: var(--sky); border-color: var(--sky); }
    .switch-knob { width: 18px; height: 18px; border-radius: 50%; background: #fff; position: absolute; top: 2px; left: 2px; transition: transform 150ms ease; }
    .switch-btn.on .switch-knob { transform: translateX(20px); }
    @media (max-width: 1080px) { .kpi-strip, .inspector-grid { grid-template-columns: repeat(2, 1fr); } .sandbox-grid, .charts-grid, .family-box { grid-template-columns: 1fr; } nav { display: none; } }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="brand">Economia ACE</div>
      <nav>
        <a href="#mapa">Mapa da Praça</a>
        <a href="#governo">Política Fiscal</a>
        <a href="#graficos">Gráficos</a>
        <a href="#noticias">Notícias</a>
      </nav>
      <div class="mono" style="font-size:12px;color:#94a3b8" id="headerDay">Dia 0 · Ano 1 · 60 cidadãos</div>
    </div>
  </header>

  <main>
    <section class="kpi-strip">
      <div class="kpi-cell"><div class="kpi-label">Tempo da Simulação</div><div class="kpi-value mono" id="kpiDia">Dia 0</div><div class="kpi-sub mono" id="kpiEscassez">Ano 1 · Escassez: 0%</div></div>
      <div class="kpi-cell"><div class="kpi-label">População &amp; Natalidade</div><div class="kpi-value mono" style="color:#10b981" id="kpiPop">60 <span style="font-size:12px;font-weight:500;color:#94a3b8" id="kpiNat">Natalidade: 0.0%/ano</span></div><div class="kpi-sub" id="kpiProf">23 Faz. · 34 Art. · 3 Gar. · 0 nasc.</div></div>
      <div class="kpi-cell"><div class="kpi-label">Mercado de Trabalho</div><div class="kpi-value mono" style="color:#c4b5fd" id="kpiSalMed">$0/mês</div><div class="kpi-sub mono" id="kpiDesemp">Desemprego: 0.0% · 0 assal.</div></div>
      <div class="kpi-cell"><div class="kpi-label">Preço Médio da Comida</div><div class="kpi-value mono" style="color:#38bdf8" id="kpiPreco">$11.50</div><div class="kpi-sub" id="kpiVol">0 un. negociadas/dia</div></div>
      <div class="kpi-cell"><div class="kpi-label">Mobilidade &amp; Empresas</div><div class="kpi-value mono" style="color:#38bdf8" id="kpiEmp">3 ativas</div><div class="kpi-sub mono" id="kpiMob">↑0 · ↓0 · 0 falências</div></div>
      <div class="kpi-cell"><div class="kpi-label">Dinheiro em Circulação</div><div class="kpi-value mono" style="color:#f59e0b" id="kpiDinheiro">$0</div><div class="kpi-sub mono" id="kpiDivida">Dívida: $0 · Crédito: $0</div></div>
    </section>

    <section class="sandbox-grid">
      <div>
        <div class="panel" id="mapa">
          <div class="panel-header">
            <div>
              <div class="panel-title">Mapa Pixel Art da Sociedade e Empresas</div>
              <div class="panel-sub">Coroa dourada: Magnatas (Top 1%) · Aura azul: Elite (Top 10%) · Capacete: Garimpeiros · Clique em qualquer cidadão</div>
            </div>
            <div class="mono" style="font-size:12px;color:#cbd5e1" id="tierSummary">Magnatas: 1 · Elite: 5</div>
          </div>
          <div class="canvas-wrap">
            <canvas id="societyCanvas"></canvas>
            <div class="tooltip-card" id="agentTooltip"></div>
          </div>
        </div>
        <div class="inspector-card" id="citizenInspector">
          <div style="font-size:13px;color:#94a3b8">Clique em qualquer cidadão no mapa para ver Dinheiro, Estoque, Tier, Perfil Familiar, Árvore de Filhos/Herdeiros, Genética e Expectativa de Vida.</div>
        </div>
      </div>

      <aside class="panel" id="governo">
        <div class="panel-header"><div><div class="panel-title">Painel de Controle do Governo</div><div class="panel-sub">Leis e políticas em tempo real</div></div></div>
        <div class="controls-body">
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:8px"><span>Período da Simulação</span><span class="mono" style="color:#38bdf8" id="speedLabel">1 dia / pulso</span></div>
            <div class="speed-grid">
              <button class="speed-btn" id="btnPause" onclick="togglePause()">Pausa</button>
              <button class="speed-btn active" id="btn1" onclick="setPeriodo(1)">Dia</button>
              <button class="speed-btn" id="btn7" onclick="setPeriodo(7)">Semana</button>
              <button class="speed-btn" id="btn30" onclick="setPeriodo(30)">Mês</button>
              <button class="speed-btn" id="btn365" onclick="setPeriodo(365)">Ano</button>
            </div>
            <button class="action-btn" style="margin-top:8px;justify-content:center;padding:8px" onclick="stepOneDay()"><span style="font-size:12px">Avançar +1 Dia Manualmente</span></button>
          </div>
          <div class="divider"></div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><label for="taxSlider">Alíquota de Imposto</label><span class="mono" style="color:#38bdf8;font-weight:600" id="taxValue">0%</span></div>
            <input type="range" id="taxSlider" min="0" max="50" value="0" oninput="setTax(this.value)" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-top:4px"><span>0%</span><span class="mono" id="treasuryLabel">Caixa: $0 · Obras: $0</span><span>50%</span></div>
          </div>
          <div class="divider"></div>
          <button class="action-btn" onclick="printMoney()"><div><div class="action-title">Imprimir Dinheiro</div><div class="action-desc">Injeta +$3.000 divididos igualmente sem gerar comida</div></div><span class="mono" style="font-size:12px;color:#38bdf8">+$3.000</span></button>
          <button class="action-btn" onclick="socialProgram()"><div><div class="action-title">Programa Social com Dívida Pública</div><div class="action-desc">Contrai $1.500 de dívida (juros 6% / 30d) para os mais pobres</div></div><span class="mono" style="font-size:12px;color:#f43f5e" id="debtBadge">Dívida $0</span></button>
          <div class="action-btn" style="cursor:default"><div><div class="action-title">Lei de Congelamento de Preços</div><div class="action-desc">Trava o preço máximo da comida em $6.00</div></div><button class="switch-btn" id="freezeSwitch" onclick="toggleFreeze()" aria-label="Alternar congelamento"><span class="switch-knob"></span></button></div>
          <div class="divider"></div>
          <button class="action-btn" style="justify-content:center" onclick="resetSim()"><span style="font-size:12px;font-weight:600">Resetar Simulação (Novo Mapa Aleatório)</span></button>
        </div>
      </aside>
    </section>

    <section class="charts-grid" id="graficos">
      <div class="panel"><div class="panel-header"><div><div class="panel-title">1. Inflação e Preço da Comida</div></div></div><div class="chart-box"><canvas id="inflationChart"></canvas></div></div>
      <div class="panel"><div class="panel-header"><div><div class="panel-title">2. Indicadores Sociais e Monetários</div></div></div><div class="chart-box"><canvas id="socialChart"></canvas></div></div>
      <div class="panel"><div class="panel-header"><div><div class="panel-title">3. Distribuição de Riqueza (Pirâmide Social)</div></div></div><div class="chart-box"><canvas id="wealthChart"></canvas></div></div>
      <div class="panel"><div class="panel-header"><div><div class="panel-title">4. Mobilidade Social e Empresas</div></div></div><div class="chart-box"><canvas id="mobilityChart"></canvas></div></div>
    </section>

    <section class="panel" id="noticias"><div class="panel-header"><div><div class="panel-title">Log de Eventos e Crônicas Econômicas</div></div></div><div class="logs-list" id="logsList"></div></section>
  </main>

  <script>
    const PRIMEIROS = ['Ana','Arthur','Aurora','Beatriz','Bento','Bernardo','Bruno','Caio','Camila','Catarina','Cecília','Clara','Daniel','Davi','Eduardo','Elena','Eloá','Felipe','Fernanda','Gabriel','Gabriela','Gael','Gustavo','Heitor','Helena','Henrique','Inácio','Isabel','João','Joãozinho','Joaquim','Julia','Laura','Leonardo','Lívia','Lorenzo','Lucas','Manuela','Mariana','Mateus','Miguel','Natália','Olívia','Otávio','Paula','Pedro','Rafael','Raul','Renata','Sofia','Theo','Thiago','Tomás','Valentina','Vicente','Vítor'];
    const SOBRENOMES = ['Almeida','Alves','Andrade','Araújo','Barbosa','Barros','Borges','Campos','Cardoso','Carvalho','Castro','Coelho','Costa','Cruz','Dias','Duarte','Fernandes','Ferreira','Fonseca','Freitas','Garcia','Gomes','Lima','Lopes','Machado','Marques','Martins','Melo','Mendes','Monteiro','Moreira','Moura','Nascimento','Nogueira','Nunes','Oliveira','Pereira','Pinto','Ramos','Reis','Ribeiro','Rocha','Rodrigues','Salles','Santana','Santos','Silva','Soares','Souza','Tavares','Teixeira','Vieira'];
    const CASAS_NOME = ['Tenda de Lona','Cabana de Madeira','Casa de Alvenaria','Mansão Nobre'];
    const ORDEM = { 'Base da Pirâmide':0, 'Classe Trabalhadora':1, 'Classe Média Alta':2, 'Elite':3, 'Magnatas':4 };
    const SETOR_NOME = { fazenda_avancada:'Fazenda Avançada', fabrica:'Fábrica de Bens', luxo:'Serviços de Luxo' };
    const PREF_EMP = { fazenda_avancada:['AgroVale','Colheita Real','Granja Dourada'], fabrica:['Manufatura','Indústria','Oficina Central'], luxo:['Casa Nobre','Atelier Imperial','Galeria'] };
    const PELES = ['#FAD7B8','#F5CBA7','#E0AC69','#C68642','#8D5524'];
    const CABELOS = ['#1C1917','#451A03','#78350F','#D97706','#991B1B','#94A3B8'];
    const PRECO_TETO = 6.0;
    const MAX_EST_CONS = 4;
    const MAX_EST_PROD = 10;
    let state, periodo = 1, timer = null, selectedId = null, terrainCache = null;
    let inflationChart, socialChart, wealthChart, mobilityChart;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    function gerarNome(usados) {
      for (let i=0;i<14;i++) { const n = pick(PRIMEIROS)+' '+pick(SOBRENOMES); if (!usados || !usados.has(n)) { usados && usados.add(n); return n; } }
      return pick(PRIMEIROS)+' '+pick(SOBRENOMES)+' '+pick(SOBRENOMES);
    }

    function herdarAttr(a, b) {
      const m = (a + b) / 2;
      return Math.max(5, Math.min(100, Math.round(m + (Math.random() - 0.5) * 34)));
    }

    function posHome(prof, idx, tot, seed) {
      if (prof === 'garimpeiro') {
        const off = (seed % 53) * 0.11;
        const ang = off + (idx / Math.max(1, tot)) * 1.6 - 0.8;
        const rad = 0.37 + Math.random() * 0.07;
        return { x: Math.max(0.10, Math.min(0.90, 0.5 + Math.cos(ang) * rad * 1.10)), y: Math.max(0.11, Math.min(0.89, 0.5 + Math.sin(ang) * rad * 0.88)) };
      }
      const off = prof==='fazendeiro' ? (seed%100)*0.0628 : (seed%77)*0.081;
      const ang = off + (idx/Math.max(1,tot))*Math.PI*2 + (Math.random()-0.5)*0.25;
      const rad = prof==='fazendeiro' ? (0.34+Math.random()*0.10) : (0.20+Math.random()*0.08);
      return { x: Math.max(0.08, Math.min(0.92, 0.5+Math.cos(ang)*rad*1.12)), y: Math.max(0.10, Math.min(0.90, 0.5+Math.sin(ang)*rad*0.90)) };
    }

    function criarAparencia(prof) {
      return {
        pele: pick(PELES), cab: pick(CABELOS),
        roupa: prof==='fazendeiro'?'#15803D':prof==='garimpeiro'?'#475569':'#D97706',
        sec: prof==='fazendeiro'?'#3F6212':prof==='garimpeiro'?'#1E293B':'#78350F',
        ac: prof==='fazendeiro'?(Math.random()<0.6?'chapeu':'nenhum'):prof==='garimpeiro'?'capacete':(Math.random()<0.5?'avental':'boina')
      };
    }

    function criarCidadao(id, prof, idx, tot, seed, usados, idadeAnos, din, com, pBase, gen) {
      const h = posHome(prof, idx, tot, seed);
      const u = (Math.random()+Math.random())/2, desvio = Math.round(-18+u*40);
      const dinheiro = din ?? (80+Math.random()*50);
      return {
        id, nome: gerarNome(usados), profissao: prof,
        ap: criarAparencia(prof),
        nivelCasa: 0, dinheiro, comida: com ?? 2,
        preco_aceitavel: Number((pBase ?? (prof==='fazendeiro'?9.5+Math.random()*3.5:10.5+Math.random()*4.5)).toFixed(2)),
        preco_servico: Number((8+Math.random()*4).toFixed(2)), diasSemComer: 0,
        idadeDias: (idadeAnos ?? (18+Math.floor(Math.random()*19)))*365 + (idadeAnos===0?0:Math.floor(Math.random()*365)),
        expectativaVidaAnos: Number((78*(1+desvio/100)).toFixed(1)), desvioPct: desvio,
        esforco: gen ? gen.esforco : 15+Math.floor(Math.random()*85),
        habilidade: gen ? gen.habilidade : 15+Math.floor(Math.random()*85),
        sorte: Math.floor(Math.random()*101),
        ambicao: gen ? gen.ambicao : Math.floor(Math.random()*101),
        perfilFamiliar: Math.random()<0.5 ? 'Dinastia' : 'Focado',
        paiId: gen ? gen.paiId : null, maeId: gen ? gen.maeId : null, filhosIds: [],
        tier: 'Classe Trabalhadora', tierAnterior: 'Classe Trabalhadora',
        empresaId: null, cargo: 'Autônomo', salarioMensal: 0, adiantamentoCiclo: 0,
        rendaAutonomaCiclo: 0, rendaAutonomaUltimoMes: 0, diasDesempregado: 0, patrimonio: dinheiro,
        ultimoDiaFilho: -400, filhosGerados: 0, vivo: true, causaMorte: '',
        x: h.x, y: h.y, homeX: h.x, homeY: h.y, targetX: h.x, targetY: h.y,
        phase: (id*1.37)%(Math.PI*2), facingRight: Math.random()>0.5, foiMercado: false, ultimaAcao: 'Acampamento inicial'
      };
    }

    function criarEmpresa(id, dono, setor, capProp, emp, pf, salOverride) {
      const sal = salOverride || (setor==='fazenda_avancada'?185:setor==='fabrica'?215:255);
      const pro = Math.round(sal*1.55);
      const e = { id, nome: pick(PREF_EMP[setor])+' '+dono.nome.split(' ')[0], setor, donoId: dono.id, caixa: capProp+emp, dividaBanco: emp, salarioBase: sal, proLabore: pro, precoFator: pf || 1.0, custoAdminMensal: 0, valorMercado: Math.max(120,(capProp+emp)*1.35), receitaCiclo:0, receitaUltimoCiclo:sal*2.5, ciclosPrejuizo:0, vagasAbertas:0, funcs:[], x: Math.max(0.14,Math.min(0.86,dono.homeX+(Math.random()-0.5)*0.05)), y: Math.max(0.14,Math.min(0.86,dono.homeY+(Math.random()-0.5)*0.05)), ativa:true };
      dono.empresaId = id; dono.cargo = 'Dono / CEO'; dono.salarioMensal = pro;
      return e;
    }

    function recalcTiers(atualizarAnt) {
      const vivos = state.cidadaos.filter(c=>c.vivo); if (!vivos.length) return { t1:0,t10:0,ma:0,tr:0,bs:0,sub:0,cai:0 };
      const empMap = new Map(state.empresas.filter(e=>e.ativa).map(e=>[e.id,e]));
      for (const c of vivos) {
        let ve = 0; if (c.empresaId && c.cargo==='Dono / CEO' && empMap.has(c.empresaId)) { const e = empMap.get(c.empresaId); ve = Math.max(0, e.valorMercado - e.dividaBanco); }
        c.patrimonio = Math.max(0, c.dinheiro + ve);
      }
      const ord = [...vivos].sort((a,b)=>a.patrimonio-b.patrimonio), n = ord.length;
      const c1 = Math.max(1, Math.round(n*0.01)), c10 = Math.max(c1+1, Math.round(n*0.10)), cMA = Math.max(1, Math.round(n*0.10)), cBase = Math.floor(n*0.40);
      let s1=0,s10=0,sMA=0,sTr=0,sBs=0,tot=0,sub=0,cai=0;
      for (let i=0;i<n;i++) {
        const c = ord[i]; if (atualizarAnt) c.tierAnterior = c.tier;
        let nt = 'Classe Trabalhadora';
        if (i>=n-c1) { nt='Magnatas'; s1+=c.patrimonio; }
        else if (i>=n-c10) { nt='Elite'; s10+=c.patrimonio; }
        else if (i>=n-c10-cMA) { nt='Classe Média Alta'; sMA+=c.patrimonio; }
        else if (i<cBase) { nt='Base da Pirâmide'; sBs+=c.patrimonio; }
        else { sTr+=c.patrimonio; }
        tot+=c.patrimonio;
        if (atualizarAnt) { const d = ORDEM[nt]-ORDEM[c.tierAnterior]; if (d>0) sub++; else if (d<0) cai++; }
        c.tier = nt;
      }
      const den = Math.max(1, tot);
      return { t1:Number((s1/den*100).toFixed(1)), t10:Number((s10/den*100).toFixed(1)), ma:Number((sMA/den*100).toFixed(1)), tr:Number((sTr/den*100).toFixed(1)), bs:Number((sBs/den*100).toFixed(1)), sub, cai };
    }

    function resetSim() {
      const seed = Math.floor(Math.random()*900000)+100000, usados = new Set(), cidadaos = [];
      let nextId = 1;
      for (let i=0;i<23;i++) cidadaos.push(criarCidadao(nextId++,'fazendeiro',i,23,seed,usados));
      for (let i=0;i<34;i++) cidadaos.push(criarCidadao(nextId++,'artesao',i,34,seed,usados));
      for (let i=0;i<3;i++) cidadaos.push(criarCidadao(nextId++,'garimpeiro',i,3,seed,usados));
      const empresas = []; let nextEmpId = 1;
      const cands = cidadaos.filter(c=>c.profissao!=='garimpeiro').sort((a,b)=>(b.ambicao+b.sorte)-(a.ambicao+a.sorte));
      ['fazenda_avancada','fabrica','luxo'].forEach((setor, idx) => {
        const d = cands[idx]; d.dinheiro+=240; const cp = Math.min(d.dinheiro*0.55,160); d.dinheiro-=cp;
        empresas.push(criarEmpresa(nextEmpId++, d, setor, cp, 220, 1.0));
      });
      for (const e of empresas) {
        const sp = e.setor==='fazenda_avancada'?'fazendeiro':'artesao';
        const cSet = cidadaos.filter(c=>!c.empresaId && c.profissao===sp).sort((a,b)=>(b.sorte+Math.random()*35)-(a.sorte+Math.random()*35));
        for (let v=0;v<4&&cSet.length;v++) { const w = cSet.shift(); w.empresaId=e.id; w.cargo='Operário'; w.salarioMensal=e.salarioBase; w.dinheiro+=Math.round(e.salarioBase*0.35); e.funcs.push(w.id); w.ultimaAcao='Contratado por '+e.nome+' ($'+e.salarioBase+'/mês)'; }
      }
      const livInit = cidadaos.filter(c=>!c.empresaId && c.profissao==='artesao');
      for (let i=0;i<Math.min(4,livInit.length);i++) { livInit[i].cargo='Desempregado'; livInit[i].dinheiro+=60; livInit[i].ultimaAcao='Procurando vaga assalariada'; }
      const assInit = cidadaos.filter(c=>c.empresaId && c.cargo!=='Dono / CEO' && c.cargo!=='Autônomo' && c.cargo!=='Desempregado');
      const salInit = assInit.length ? Math.round(assInit.reduce((s,c)=>s+c.salarioMensal,0)/assInit.length) : 0;
      const desInit = Number(((cidadaos.filter(c=>c.cargo==='Desempregado').length/cidadaos.length)*100).toFixed(1));
      state = { seed, dia:0, cidadaos, empresas, nextId, nextEmpId, mortesFome:0, mortesVelhice:0, nascimentos:0, diasNascimentos:[], taxaNatalidadePct:0, salarioMedio:salInit, taxaDesemp:desInit, totalOuroGarimpado:0, falencias:0, subiram:0, cairam:0, ultSub:0, ultCai:0, imposto:Number(document.getElementById('taxSlider').value||0), caixa:0, totalObras:0, reservaBanco:600, divida:0, credito:empresas.reduce((s,e)=>s+e.dividaBanco,0), congelamento:false, precoMedio:11.5, volume:0, escassezUltima:0, escassezPct:0, historico:[], logs:[{dia:0,tipo:'Demografia',cor:'#10b981',msg:'Sociedade fundada com 60 cidadãos, mercado de trabalho dinâmico (salários mensais por oferta/procura), genética e herança.'}] };
      const d0 = recalcTiers(false);
      const din0 = cidadaos.reduce((s,c)=>s+c.dinheiro,0);
      state.historico.push({ dia:0, preco:11.5, pop:60, mortes:0, dinheiro:din0, divida:0, t1:d0.t1, t10:d0.t10, ma:d0.ma, tr:d0.tr, bs:d0.bs, sub:0, cai:0, emp:3, fal:0 });
      terrainCache=null; selectedId=null; document.getElementById('freezeSwitch').classList.remove('on'); renderAll();
    }

    function addLog(tipo, cor, msg) { state.logs.unshift({ dia:state.dia, tipo, cor, msg }); if (state.logs.length>90) state.logs.length=90; }

    function runOneDay(reg, usados) {
      const vivos = state.cidadaos.filter(c=>c.vivo); if (!vivos.length) return;
      state.dia++;
      const vMap = new Map(vivos.map(c=>[c.id,c])), emps = state.empresas.filter(e=>e.ativa), eMap = new Map(emps.map(e=>[e.id,e]));

      // 1. Price-Reactive Migration, Subsistence Safeguard & Garimpeiro Balancing
      const fazAut = vivos.filter(c=>c.profissao==='fazendeiro'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const artAut = vivos.filter(c=>c.profissao==='artesao'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const garAtv = vivos.filter(c=>c.profissao==='garimpeiro'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const trabCom = vivos.filter(c=>c.profissao==='fazendeiro'&&c.cargo==='Autônomo'&&c.idadeDias>=16*365).length + emps.filter(e=>e.setor==='fazenda_avancada').reduce((s,e)=>s+e.funcs.length,0);
      const razao = trabCom/Math.max(1,vivos.length);
      const escReal = state.escassezUltima >= Math.max(2, Math.round(vivos.length*0.06));
      const altaDem = !state.congelamento && (state.precoMedio>=12.5 || escReal || razao<0.32);

      if (altaDem && artAut.length && (escReal||state.dia%2===0)) {
        artAut.sort((a,b)=>a.dinheiro-b.dinheiro);
        for (let m=0;m<Math.min(2,artAut.length);m++) {
          const mg=artAut[m]; mg.profissao='fazendeiro'; mg.preco_aceitavel=Number(Math.max(6,state.precoMedio*1.02).toFixed(2));
          const nh=posHome('fazendeiro',mg.id,vivos.length,state.seed); mg.homeX=nh.x; mg.homeY=nh.y; mg.ultimaAcao='Migrou para Fazenda';
        }
      } else if (state.precoMedio<=6.2 && state.escassezUltima===0 && razao>0.36 && fazAut.length>8 && state.dia%2===0) {
        fazAut.sort((a,b)=>b.habilidade-a.habilidade);
        const mg=fazAut[0]; mg.profissao='artesao'; mg.preco_aceitavel=Number(Math.max(6,state.precoMedio*1.1).toFixed(2));
        const nh=posHome('artesao',mg.id,vivos.length,state.seed); mg.homeX=nh.x; mg.homeY=nh.y; mg.ultimaAcao='Migrou para Artesanato';
      }

      for (const c of vivos) {
        if (!c.empresaId && c.idadeDias>=16*365 && c.diasSemComer>=1 && c.dinheiro<Math.max(4,state.precoMedio*1.8) && (c.profissao==='artesao'||c.profissao==='garimpeiro'||c.cargo==='Desempregado')) {
          c.cargo='Autônomo'; c.diasDesempregado=0; c.profissao='fazendeiro'; c.ap=criarAparencia('fazendeiro');
          const nh=posHome('fazendeiro',c.id,vivos.length,state.seed); c.homeX=nh.x; c.homeY=nh.y; c.ultimaAcao='Passou a cultivar alimentos para subsistência';
        }
      }

      const dinTotIni = vivos.reduce((s,x)=>s+x.dinheiro,0);
      const dinPerCap = dinTotIni / Math.max(1, vivos.length);
      const minGar = Math.max(2, Math.round(vivos.length*0.04));
      const maxGar = Math.max(3, Math.round(vivos.length*0.06));
      if (state.dia%5===0 && !altaDem && garAtv.length<minGar && artAut.length>2) {
        const cand = artAut.sort((a,b)=>a.dinheiro-b.dinheiro)[0];
        if (cand) { cand.profissao='garimpeiro'; cand.ap=criarAparencia('garimpeiro'); const pg=posHome('garimpeiro',cand.id,Math.max(3,minGar),state.seed); cand.homeX=pg.x; cand.homeY=pg.y; cand.ultimaAcao='Começou a garimpar ouro na serra'; }
      } else if (state.dia%5===0 && (garAtv.length>maxGar || (altaDem && garAtv.length>2))) {
        const mg = garAtv[0];
        if (mg) { mg.profissao=altaDem?'fazendeiro':'artesao'; mg.ap=criarAparencia(mg.profissao); const nh=posHome(mg.profissao,mg.id,vivos.length,state.seed); mg.homeX=nh.x; mg.homeY=nh.y; mg.ultimaAcao='Deixou o garimpo'; }
      }

      // Parental & Community Child Allowance (<16 consume 0.5 food/day)
      const provs = vivos.filter(a=>a.idadeDias>=16*365 && a.dinheiro>state.precoMedio*2.0).sort((a,b)=>b.dinheiro-a.dinheiro);
      let pi=0;
      for (const c of vivos) if (c.idadeDias<16*365 && c.comida<0.8) {
        c.preco_aceitavel=Number(Math.max(c.preco_aceitavel,state.precoMedio*1.35).toFixed(2));
        const pai=c.paiId?vMap.get(c.paiId):null, mae=c.maeId?vMap.get(c.maeId):null;
        const pDir=[pai,mae].filter(Boolean).sort((a,b)=>(b.comida+b.dinheiro)-(a.comida+a.dinheiro))[0];
        if (pDir && pDir.comida>=1.5) { pDir.comida-=0.5; c.comida+=0.5; }
        else if (c.dinheiro<state.precoMedio*1.4 && pDir && pDir.dinheiro>state.precoMedio*1.3) { const mes=Math.min(pDir.dinheiro*0.25, state.precoMedio*1.45); pDir.dinheiro-=mes; c.dinheiro+=mes; }
        else if (c.dinheiro<state.precoMedio*1.4 && provs.length) { const ben=provs[pi%provs.length]; pi++; const mes=Math.min(ben.dinheiro*0.2, state.precoMedio*1.45); if(mes>=1){ben.dinheiro-=mes;c.dinheiro+=mes;} }
      }

      // 2. Production, Garimpo & Diminishing Scale Returns
      let estSim=0, estLux=0; const fabs=[], luxs=[];
      const inc = state.congelamento ? 0.48 : (state.escassezUltima>0||state.precoMedio>=12.5) ? 1.28 : state.precoMedio<=6.5 ? 0.78 : 1.0;
      const fatLiqOuro = dinPerCap<95 ? 1.25 : dinPerCap>155 ? 0.0 : dinPerCap>125 ? 0.4 : 0.85;

      for (const c of vivos) {
        c.foiMercado=false; c.idadeDias++;
        if (c.idadeDias===16*365) { const b=Math.random()<0.70; c.cargo=b?'Desempregado':'Autônomo'; c.diasDesempregado=0; c.ultimaAcao=b?'Completou 16 anos e entrou na fila de empregos':'Completou 16 anos como autônomo'; }
        if (c.cargo==='Desempregado') { c.diasDesempregado++; if (c.diasDesempregado>=90){c.cargo='Autônomo';c.diasDesempregado=0;c.ultimaAcao='Virou autônomo após espera por vaga';} }
        if (!c.empresaId && c.cargo==='Autônomo' && c.profissao==='fazendeiro' && c.idadeDias>=16*365) {
          const fe = c.comida>=2.5?0.25:c.comida>=1.5?0.65:1.02;
          const ep = (0.85+(c.esforco/100)*0.90)*inc*fe;
          const r = 1 + Math.floor(ep) + (Math.random()<(ep-Math.floor(ep))?1:0);
          c.comida = Math.min(MAX_EST_PROD, c.comida+r);
        } else if (!c.empresaId && c.cargo==='Autônomo' && c.profissao==='garimpeiro' && c.idadeDias>=16*365) {
          const ouro = Number(((0.14+(c.esforco/100)*0.18)*fatLiqOuro).toFixed(2));
          if (ouro>0) { c.dinheiro+=ouro; c.rendaAutonomaCiclo+=ouro; state.totalOuroGarimpado+=ouro; c.ultimaAcao='Garimpou +$'+ouro.toFixed(2)+' em ouro'; }
        }
      }
      for (const e of emps) {
        e.funcs = e.funcs.filter(id=>vMap.has(id));
        if (!vMap.has(e.donoId)) { if (e.funcs.length) { const nid=e.funcs.shift(); e.donoId=nid; vMap.get(nid).cargo='Dono / CEO'; vMap.get(nid).salarioMensal=e.proLabore; } else { e.ativa=false; continue; } }
        const mems = [vMap.get(e.donoId), ...e.funcs.map(id=>vMap.get(id))];
        const escPen = mems.length>5 ? Math.max(0.62, 1-(mems.length-5)*0.06) : 1.0;
        let pt=0; for (const m of mems) pt += (0.65+m.esforco/130)*(0.7+m.habilidade/150);
        pt *= escPen;
        if (e.setor==='fazenda_avancada') {
          let cg = Math.max(2, Math.round(pt*2.5*inc));
          for (const m of mems) if (m.comida<1 && cg>0) { m.comida++; cg--; }
          const dAg = vMap.get(e.donoId); dAg.comida = Math.min(Math.max(24, mems.length*4), dAg.comida+cg);
        }
        else if (e.setor==='fabrica') { estSim += Math.max(3, Math.round(pt*2.8)); fabs.push(e); }
        else { estLux += Math.max(2, Math.round(pt*1.9)); luxs.push(e); }
      }

      // 3 & 4. Food Market
      const vend=[], comp=[];
      for (const c of vivos) {
        const exc = Math.floor(c.comida-1);
        if (exc>=1 && (c.profissao==='fazendeiro' || c.comida>MAX_EST_CONS)) {
          const emp = (c.empresaId&&c.cargo==='Dono / CEO')?eMap.get(c.empresaId):null;
          vend.push({ ag:c, emp: emp&&emp.setor==='fazenda_avancada'?emp:null, rest:exc, p: state.congelamento?Math.min(c.preco_aceitavel,PRECO_TETO):c.preco_aceitavel }); c.foiMercado=true;
        } else if (c.comida<1) { comp.push({ ag:c, des:(state.congelamento&&c.dinheiro>PRECO_TETO*2.5)?2:1, got:0 }); c.foiMercado=true; }
      }
      vend.sort((a,b)=>a.p-b.p); comp.sort(()=>Math.random()-0.5);
      let totV=0, totU=0; const taxa = state.imposto/100;
      for (let pass=0;pass<2;pass++) {
        for (const cp of comp) {
          if ((pass===0&&cp.got>=1)||(pass===1&&cp.got>=cp.des)) continue;
          const c=cp.ag; if (c.comida>=MAX_EST_CONS) continue;
          const lim = (!state.congelamento && c.diasSemComer>=2) ? Math.max(c.preco_aceitavel, c.dinheiro*0.65) : c.preco_aceitavel;
          const v=vend.find(x=>x.rest>0 && x.p<=lim && c.dinheiro>=x.p);
          if (v) {
            const p=v.p, imp=p*taxa, liq=p-imp; c.dinheiro-=p;
            if (v.emp){v.emp.caixa+=liq;v.emp.receitaCiclo+=liq;} else {v.ag.dinheiro+=liq;v.ag.rendaAutonomaCiclo+=liq;}
            state.caixa+=imp; c.comida++; v.ag.comida--; v.rest--; cp.got++;
            c.preco_aceitavel = p>c.preco_aceitavel ? Number(p.toFixed(2)) : Number((c.preco_aceitavel*0.94+p*0.06).toFixed(2));
            totV+=p; totU++;
          }
        }
      }
      let sem=0;
      for (const cp of comp) if (!cp.got) { sem++; cp.ag.preco_aceitavel=Number(Math.min(600,cp.ag.preco_aceitavel*1.1).toFixed(2)); cp.ag.ultimaAcao='Sem compra · elevou oferta para $'+cp.ag.preco_aceitavel.toFixed(2); } else cp.ag.ultimaAcao='Comprou comida no mercado';
      for (const v of vend) v.ag.preco_aceitavel = v.rest===0?Number(Math.min(600,v.ag.preco_aceitavel*1.05).toFixed(2)):Number(Math.max(3.5,v.ag.preco_aceitavel*0.9).toFixed(2));

      // 6. Price-Competitive Goods & Artisan/Garimpeiro Crafts (employees budget until Day 30)
      const pMed = totU>0?totV/totU:state.precoMedio;
      const pSimBase = Math.max(7.0, pMed*1.32), pLuxBase = Math.max(16, pMed*2.65);
      const escolherBarata = lista => {
        if (lista.length===1) return lista[0];
        const a=lista[Math.floor(Math.random()*lista.length)], b=lista[Math.floor(Math.random()*lista.length)];
        return a.precoFator<=b.precoFator ? a : b;
      };
      const diasAtePag = state.dia%30===0?1:30-(state.dia%30);
      for (const c of vivos) {
        const res = pMed*(c.empresaId?Math.min(20,diasAtePag+2):3.2);
        if (estSim>0 && fabs.length) {
          const qs = c.tier==='Base da Pirâmide'?1:2;
          for (let i=0;i<qs&&estSim>0;i++) {
            const f=escolherBarata(fabs), pSim=Number((pSimBase*f.precoFator).toFixed(2));
            if (c.dinheiro>res+pSim && Math.random()<(c.tier==='Base da Pirâmide'?0.38:i===0?0.90:0.45)) { const imp=pSim*taxa; c.dinheiro-=pSim; f.caixa+=pSim-imp; f.receitaCiclo+=pSim-imp; state.caixa+=imp; estSim--; }
          }
        }
        if ((c.tier==='Classe Média Alta'||c.tier==='Elite'||c.tier==='Magnatas') && estLux>0 && luxs.length) {
          const q=c.tier==='Magnatas'?3:c.tier==='Elite'?2:1;
          for(let i=0;i<q&&estLux>0;i++) { const l=escolherBarata(luxs), pLux=Number((pLuxBase*l.precoFator).toFixed(2)); if(c.dinheiro>res+pLux*1.2){ const imp=pLux*taxa; c.dinheiro-=pLux; l.caixa+=pLux-imp; l.receitaCiclo+=pLux-imp; state.caixa+=imp; estLux--; } }
        }
      }
      const arts = vivos.filter(c=>(c.profissao==='artesao'||c.profissao==='garimpeiro')&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const clis = vivos.filter(c=>c.dinheiro>pMed*(c.empresaId?Math.min(24,diasAtePag+2):3.0)).sort((a,b)=>b.dinheiro-a.dinheiro);
      for (const a of arts) {
        if (!clis.length) break;
        const sl = Math.max(1, Math.ceil(clis.length*0.8)); let ok=false;
        for (let t=0;t<5;t++) {
          const cli=clis[Math.floor(Math.random()*sl)]; if (!cli||cli.id===a.id) continue;
          const rC=pMed*(cli.empresaId?Math.min(24,diasAtePag+2):2.8), ps=Math.min(cli.dinheiro*0.14, a.preco_servico*(0.75+a.habilidade/170));
          if (cli.dinheiro-ps>=rC && ps>=2) { const imp=ps*taxa; cli.dinheiro-=ps; a.dinheiro+=ps-imp; a.rendaAutonomaCiclo+=ps-imp; state.caixa+=imp; a.preco_servico=Number(Math.min(Math.max(40,pMed*4),a.preco_servico*1.03).toFixed(2)); if(!a.foiMercado){a.foiMercado=true;a.ultimaAcao=(a.profissao==='garimpeiro'?'Gemas/Minério (+$':'Serviço (+$')+(ps-imp).toFixed(2)+')';} ok=true; break; }
        }
        if (!ok) a.preco_servico=Number(Math.max(2.5,a.preco_servico*0.90).toFixed(2));
      }

      // 7. Mid-Month Emergency Vale & Dead-Firm CEO Exit
      for (const e of emps) {
        const d = vMap.get(e.donoId); if (!d) continue;
        const saidas=[];
        for (const fid of e.funcs) {
          const f=vMap.get(fid); if (!f) continue;
          if (f.diasSemComer>=1 && f.dinheiro<pMed*1.6) {
            const vl = Math.min(pMed*3.0, f.salarioMensal*0.25, e.caixa*0.45);
            if (vl>=pMed && e.caixa>=vl) { e.caixa-=vl; f.dinheiro+=vl; f.adiantamentoCiclo+=vl; f.ultimaAcao='Vale emergencial de $'+vl.toFixed(0); }
            else if (f.diasSemComer>=2) { saidas.push(fid); f.empresaId=null; f.cargo='Autônomo'; f.profissao='fazendeiro'; f.adiantamentoCiclo=0; f.salarioMensal=0; const nc=posHome('fazendeiro',f.id,vivos.length,state.seed); f.homeX=nc.x; f.homeY=nc.y; }
          }
        }
        if (saidas.length) e.funcs = e.funcs.filter(id=>!saidas.includes(id));
        if (d.diasSemComer>=1 && d.dinheiro<pMed*1.6) {
          if (e.caixa>=pMed*2.0) { const pv=Math.min(pMed*3.0,e.caixa*0.5); e.caixa-=pv; d.dinheiro+=pv; d.adiantamentoCiclo+=pv; }
          else {
            e.ativa=false; state.falencias++;
            if (e.caixa>0) { if (e.dividaBanco>0) state.reservaBanco+=e.caixa; else d.dinheiro+=e.caixa; e.caixa=0; }
            d.empresaId=null; d.cargo='Autônomo'; d.profissao='fazendeiro'; d.adiantamentoCiclo=0; d.salarioMensal=0;
            const ncd=posHome('fazendeiro',d.id,vivos.length,state.seed); d.homeX=ncd.x; d.homeY=ncd.y; d.ultimaAcao='Encerrou '+e.nome+' sem caixa';
            for (const fid of e.funcs) { const f=vMap.get(fid); if (f) { f.empresaId=null; f.cargo='Desempregado'; f.diasDesempregado=0; f.adiantamentoCiclo=0; f.salarioMensal=0; } }
            e.funcs=[];
          }
        }
      }

      // 8. Government Treasury Recycling (Obras Públicas)
      if (state.caixa >= 5) {
        const g = state.caixa * (state.dia%30===0 ? 0.90 : 0.20);
        if (g >= 2 && vivos.length) {
          state.caixa -= g; state.totalObras += g;
          const cont = [...vivos].sort((a,b)=>(!a.empresaId?-1:1)||a.dinheiro-b.dinheiro).slice(0, Math.min(vivos.length, 20));
          const pg = g / cont.length; cont.forEach(t=>t.dinheiro+=pg);
          if (state.dia%30===0 && g>=40) addLog('Política','#38bdf8','Dia '+state.dia+': Governo investiu $'+g.toFixed(0)+' em obras públicas e salários.');
        }
      }

      // 9. Monthly Cycle: Day-30 Payroll (Employees -> Pró-labore -> Profit) & Dynamic Labor Market
      if (state.dia % 30 === 0) {
        const pisoSobrev = Math.max(55, Math.round(pMed*36));
        for (const c of vivos) { c.rendaAutonomaUltimoMes=Number(c.rendaAutonomaCiclo.toFixed(2)); c.rendaAutonomaCiclo=0; }

        for (const e of emps) {
          if (!e.ativa) continue;
          const d=vMap.get(e.donoId); if (!d) continue;
          if (e.dividaBanco>0) { const j=e.dividaBanco*0.08; e.dividaBanco+=j; if (e.caixa>=j*1.2) { const am=Math.min(e.dividaBanco,Math.max(j,e.caixa*0.22)); e.caixa-=am; e.dividaBanco=Math.max(0,e.dividaBanco-am); state.reservaBanco+=am; } else e.ciclosPrejuizo++; }
          e.receitaUltimoCiclo = e.receitaCiclo;
          e.valorMercado = Math.max(60, e.caixa + Math.max(0,e.receitaCiclo*2.0) + e.funcs.length*40); e.receitaCiclo=0;

          let fAtv = e.funcs.map(id=>vMap.get(id)).filter(Boolean);
          let somaSal = fAtv.reduce((s,f)=>s+Math.max(0,f.salarioMensal-f.adiantamentoCiclo),0);
          if (e.caixa < somaSal) {
            const falta = somaSal - e.caixa;
            if (e.ciclosPrejuizo<2 && e.valorMercado>e.dividaBanco && state.reservaBanco>=falta*0.6) {
              const empEm = Math.min(state.reservaBanco, Math.round(falta*1.15));
              if (empEm>0) { e.caixa+=empEm; e.dividaBanco+=empEm; state.reservaBanco-=empEm; e.ciclosPrejuizo+=0.5; addLog('Empresas','#fcd34d','Dia '+state.dia+': '+e.nome+' tomou empréstimo de $'+empEm+' para folha.'); }
            }
            if (e.caixa<somaSal && fAtv.length) {
              fAtv.sort((a,b)=>(a.esforco+a.habilidade)-(b.esforco+b.habilidade));
              let dem=0;
              while (e.caixa<somaSal && fAtv.length) {
                const dm=fAtv.shift(); somaSal-=Math.max(0,dm.salarioMensal-dm.adiantamentoCiclo);
                dm.empresaId=null; dm.cargo='Desempregado'; dm.diasDesempregado=0; dm.adiantamentoCiclo=0; dm.salarioMensal=0; dm.ultimaAcao='Demitido por falta de caixa em '+e.nome; dem++;
              }
              e.funcs=fAtv.map(f=>f.id);
              if (dem>0) { e.ciclosPrejuizo++; addLog('Empresas','#fcd34d','Dia '+state.dia+': Crise em '+e.nome+' — '+dem+' demitido(s).'); }
            }
          }

          if (e.caixa<12 && e.dividaBanco>0 && e.ciclosPrejuizo>=2) {
            e.ativa=false; state.falencias++; state.reservaBanco+=Math.max(0,e.caixa); e.caixa=0;
            if (d.dinheiro>20){state.reservaBanco+=d.dinheiro-20;d.dinheiro=20;}
            d.nivelCasa=0; d.empresaId=null; d.cargo='Desempregado'; d.diasDesempregado=0; d.adiantamentoCiclo=0; d.salarioMensal=0;
            for (const f of fAtv) { f.empresaId=null; f.cargo='Desempregado'; f.diasDesempregado=0; f.adiantamentoCiclo=0; f.salarioMensal=0; }
            e.funcs=[]; addLog('Empresas','#fcd34d','Dia '+state.dia+': FALÊNCIA de '+e.nome+'; equipe ficou desempregada.'); continue;
          }

          // 1st: Employee Monthly Salaries
          for (const f of fAtv) {
            const liq=Math.max(0,f.salarioMensal-f.adiantamentoCiclo); f.adiantamentoCiclo=0;
            const pg=Math.min(liq, e.caixa);
            if (pg>0) { e.caixa-=pg; f.dinheiro+=pg; f.foiMercado=true; f.ultimaAcao='Salário mensal de $'+pg.toFixed(0)+' ('+e.nome+')'; }
          }
          // 2nd: Owner Pró-Labore (highest salary in firm, keeping minimum hiring buffer)
          const mxF = fAtv.reduce((m,f)=>Math.max(m,f.salarioMensal), e.salarioBase);
          e.proLabore = Math.max(Math.round(mxF*1.40), Math.round(e.salarioBase*1.50)); d.salarioMensal=e.proLabore;
          const pLiq = Math.max(0, e.proLabore-d.adiantamentoCiclo); d.adiantamentoCiclo=0;
          const resMin = fAtv.length===0 ? Math.min(e.caixa*0.48, e.salarioBase*1.15) : Math.min(e.caixa*0.30, somaSal*0.35);
          const dispPro = Math.max(0, e.caixa - resMin);
          if (dispPro>=4 && pLiq>0) { const pPg=Math.min(pLiq, dispPro*0.78); e.caixa-=pPg; d.dinheiro+=pPg; }

          // 3rd: Remaining Net Profit & Merit Promotion
          const resOp = Math.max(60, somaSal*0.85 + Math.min(90, e.salarioBase*0.25));
          if (e.caixa>resOp+15) {
            const exc=e.caixa-resOp, luc=exc*0.78; e.caixa-=luc; d.dinheiro+=luc; e.ciclosPrejuizo=0;
            const pMer=[...fAtv].sort((a,b)=>(b.esforco+b.habilidade)-(a.esforco+a.habilidade));
            if (pMer.length) {
              const ml=pMer[0], capM=Math.max(pisoSobrev, Math.round((e.receitaUltimoCiclo/Math.max(1,fAtv.length+1))*0.85));
              if (ml.esforco+ml.habilidade>=115 && ml.cargo!=='Gerente' && ml.salarioMensal<capM) {
                ml.cargo = ml.cargo==='Aprendiz'?'Operário':ml.cargo==='Operário'?'Especialista':'Gerente';
                ml.salarioMensal = Math.min(capM, Math.round(Math.max(e.salarioBase, ml.salarioMensal*1.12)));
                e.proLabore=Math.max(e.proLabore, Math.round(ml.salarioMensal*1.35)); d.salarioMensal=e.proLabore;
              }
            }
          }

          const nf=e.funcs.length;
          if (nf>=4) { e.custoAdminMensal=Math.round(Math.pow(nf-3,1.75)*Math.max(6,pMed*0.9)); e.precoFator=Number(Math.min(1.36,e.precoFator+0.04).toFixed(2)); }
          else { e.custoAdminMensal=nf>=2?nf*4:0; e.precoFator=Number(Math.max(0.86,e.precoFator-0.02).toFixed(2)); }
          if (e.custoAdminMensal>0 && e.caixa>e.salarioBase*0.65) {
            const pa=Math.min(e.custoAdminMensal, e.caixa*0.22); e.caixa-=pa;
            const prest=vivos.filter(x=>x.id!==e.donoId&&x.idadeDias>=16*365);
            if (prest.length) { const ams=Math.min(6,prest.length), ct=pa/ams; for(let a=0;a<ams;a++) prest[Math.floor(Math.random()*prest.length)].dinheiro+=ct; }
          }
        }

        // Struggling autonomous artisans enter salaried job search
        for (const c of vivos) {
          if (!c.empresaId && c.cargo==='Autônomo' && c.profissao==='artesao' && c.idadeDias>=16*365 && c.rendaAutonomaUltimoMes<pisoSobrev*0.55 && Math.random()<0.22) {
            c.cargo='Desempregado'; c.diasDesempregado=0; c.ultimaAcao='Buscando vaga assalariada';
          }
        }

        // 9b. Dynamic Supply/Demand Labor Market
        const atvM = state.empresas.filter(e=>e.ativa), adM = vivos.filter(c=>c.idadeDias>=16*365);
        const desM = adM.filter(c=>c.cargo==='Desempregado'), txDesM = (desM.length/Math.max(1,adM.length))*100;
        let totVagas = 0;
        for (const e of atvM) {
          const recM = e.receitaUltimoCiclo/Math.max(1,e.funcs.length+1), tetoEc = Math.max(pisoSobrev, Math.round(recM*0.78));
          if (e.salarioBase>tetoEc*1.10 || e.ciclosPrejuizo>0 || (e.funcs.length===0 && e.caixa<e.salarioBase*1.25)) e.salarioBase=Math.max(pisoSobrev, Math.round(e.salarioBase*0.88));
          else e.salarioBase=Math.max(pisoSobrev, e.salarioBase);
          if (e.ciclosPrejuizo<1 && e.caixa>=e.salarioBase*1.25 && e.receitaUltimoCiclo>=e.salarioBase*Math.max(0.75,e.funcs.length*0.72)) {
            const alvo = Math.min(6, Math.floor(e.caixa/Math.max(90,e.salarioBase*1.35)));
            e.vagasAbertas = Math.max(0, alvo - e.funcs.length);
          } else {
            e.vagasAbertas = 0;
            if (e.funcs.length>1 && e.receitaUltimoCiclo<e.salarioBase*e.funcs.length*0.70) {
              const dm = vMap.get(e.funcs.pop());
              if (dm) { dm.empresaId=null; dm.cargo='Desempregado'; dm.diasDesempregado=0; dm.salarioMensal=0; dm.ultimaAcao='Demitido por ajuste em '+e.nome; }
            }
          }
          totVagas += e.vagasAbertas;
        }
        if (txDesM>=4.5 || desM.length>Math.max(1,totVagas*1.15)) {
          for (const e of atvM) if (e.vagasAbertas>0) e.salarioBase=Math.max(pisoSobrev, Math.round(e.salarioBase*0.90));
        }
        const aptosIds = new Set();
        for (const d of desM) if (Math.random() < 0.45 + (d.sorte/100)*0.35) aptosIds.add(d.id);
        const contr = atvM.filter(e=>e.vagasAbertas>0).sort((a,b)=>b.salarioBase-a.salarioBase);
        for (const e of contr) {
          let vr = e.vagasAbertas; if (vr<=0) continue;
          const sp = e.setor==='fazenda_avancada'?'fazendeiro':'artesao';
          const liv = vivos.filter(c=>{
            if (c.empresaId!==null || c.idadeDias<16*365) return false;
            if (c.cargo==='Desempregado') { if (e.setor!=='fazenda_avancada' && c.profissao==='fazendeiro' && razao<0.36) return false; return e.salarioBase>=pisoSobrev && aptosIds.has(c.id); }
            if (c.cargo==='Autônomo' && c.profissao!=='garimpeiro') {
              if (e.setor!=='fazenda_avancada' && c.profissao==='fazendeiro' && razao<0.38) return false;
              const pAtr=Math.max(pisoSobrev,c.rendaAutonomaUltimoMes*1.15);
              return c.profissao===sp ? e.salarioBase>=pAtr*0.92 : e.salarioBase>=pAtr*1.05;
            }
            return false;
          }).sort((a,b)=>((b.cargo==='Desempregado'?40:0)+b.sorte*0.65+b.habilidade*0.35+Math.random()*20)-((a.cargo==='Desempregado'?40:0)+a.sorte*0.65+a.habilidade*0.35+Math.random()*20));
          while (vr>0 && liv.length) {
            const w=liv.shift(); w.empresaId=e.id; w.cargo=w.habilidade>=70?'Operário':'Aprendiz'; w.diasDesempregado=0; w.salarioMensal=e.salarioBase; e.funcs.push(w.id); vr--;
            if (w.dinheiro<pMed*20 && e.caixa>e.salarioBase*1.25) { const ad=Math.min(e.salarioBase*0.40,e.caixa*0.22); if(ad>=10){e.caixa-=ad;w.dinheiro+=ad;} }
            w.ultimaAcao='Contratado por '+e.nome+' ($'+e.salarioBase+'/mês)';
          }
          const dAg = vivos.filter(c=>c.cargo==='Desempregado'&&c.idadeDias>=16*365).length/Math.max(1,adM.length)*100;
          const tetoSus = Math.min(Math.round((e.receitaUltimoCiclo/Math.max(1,e.funcs.length+1))*0.85), Math.round(e.caixa*0.45));
          if (vr>0 && dAg<7.0 && e.caixa>=e.salarioBase*1.45 && tetoSus>e.salarioBase+8) {
            const ns = Math.min(tetoSus, Math.max(e.salarioBase+8, Math.round(e.salarioBase*(1.10+Math.random()*0.05))));
            if (ns>e.salarioBase) {
              e.salarioBase=ns; e.proLabore=Math.max(e.proLabore,Math.round(ns*1.40)); const dn=vMap.get(e.donoId); if(dn) dn.salarioMensal=e.proLabore;
              const alv = vivos.filter(c=>{
                if (c.cargo==='Dono / CEO'||c.idadeDias<16*365||c.empresaId===e.id) return false;
                if (c.empresaId!==null) return ns>=c.salarioMensal*1.15;
                if (c.cargo==='Autônomo'&&c.profissao!=='garimpeiro') { if (e.setor!=='fazenda_avancada'&&c.profissao==='fazendeiro'&&razao<0.38) return false; return ns>=Math.max(pisoSobrev,c.rendaAutonomaUltimoMes*1.15); }
                return false;
              }).sort((a,b)=>(b.habilidade+b.esforco)-(a.habilidade+a.esforco));
              for (let t=0;t<vr&&alv.length;t++) {
                const cd=alv.shift(), vei=cd.empresaId!==null;
                if (vei) { const ea=eMap.get(cd.empresaId); if(ea) ea.funcs=ea.funcs.filter(id=>id!==cd.id); }
                cd.empresaId=e.id; cd.cargo=cd.habilidade>=70?'Operário':'Aprendiz'; cd.diasDesempregado=0; cd.salarioMensal=ns; e.funcs.push(cd.id);
                cd.ultimaAcao=vei?'Trocou para '+e.nome+' por +15% ($'+ns+'/mês)':'Atraído para '+e.nome+' ($'+ns+'/mês)';
              }
            }
          }
          e.vagasAbertas = 0;
        }

        const ativasAg = state.empresas.filter(e=>e.ativa);
        const maxEmp = Math.max(7, Math.round(vivos.length*0.14));
        const haGig = ativasAg.some(e=>e.funcs.length>=4 || e.precoFator>=1.12);
        if (ativasAg.length<maxEmp) {
          const empsC=vivos.filter(c=>c.cargo!=='Dono / CEO'&&(c.empresaId===null||(haGig&&c.habilidade>=58))&&c.profissao!=='garimpeiro'&&c.ambicao>=56&&c.dinheiro>=55&&c.idadeDias>=18*365&&(c.profissao==='artesao'||razao>=0.34)).sort((a,b)=>(b.ambicao+b.dinheiro*0.2)-(a.ambicao+a.dinheiro*0.2));
          if (empsC.length && Math.random()<(haGig?0.78:0.55)) {
            const dn=empsC[0];
            if (dn.empresaId!==null) { const ant=eMap.get(dn.empresaId); if(ant) ant.funcs=ant.funcs.filter(id=>id!==dn.id); dn.empresaId=null; }
            const sts=dn.profissao==='fazendeiro'?['fazenda_avancada','fabrica']:['fabrica','luxo'];
            const st=dn.dinheiro>=150?pick(sts):sts[0], ct=st==='fazenda_avancada'?120:st==='fabrica'?155:200;
            let cp=0, emp=0;
            if (dn.dinheiro>=ct+30) { cp=ct; dn.dinheiro-=cp; }
            else { const nec=Math.round(ct-Math.max(30,dn.dinheiro*0.55)); if (state.reservaBanco>=nec){cp=Math.max(30,dn.dinheiro*0.55);dn.dinheiro-=cp;emp=nec;state.reservaBanco-=emp;} }
            if (cp>0) {
              const sBaseM=Math.max(pisoSobrev, Math.round((state.salarioMedio||pisoSobrev*1.25)*1.05));
              const ne=criarEmpresa(state.nextEmpId++,dn,st,cp,emp,haGig?0.88:0.94,sBaseM); dn.diasDesempregado=0; state.empresas.push(ne);
              addLog('Empresas','#fcd34d','Dia '+state.dia+': '+dn.nome+' abriu '+ne.nome+(haGig?' para competir com preços menores':'')+'.');
            }
          }
        }
        if (state.reservaBanco>600) {
          const ex=state.reservaBanco-600; const pp=vivos.filter(x=>x.tier==='Classe Média Alta'||x.tier==='Elite'||x.tier==='Magnatas'); const rec=pp.length?pp:vivos;
          if(rec.length){state.reservaBanco-=ex; const cota=ex/rec.length; rec.forEach(r=>r.dinheiro+=cota);}
        }
        state.credito = state.empresas.filter(e=>e.ativa).reduce((s,e)=>s+e.dividaBanco,0);
      }

      // 10. Houses
      const pedreiros = vivos.filter(c=>c.profissao==='artesao');
      for (const c of vivos) {
        if (c.comida<1||c.diasSemComer>0) continue;
        const fol=pMed*5.0; let cu=0, pr=null;
        if (c.nivelCasa===0 && (c.dinheiro>=150||ORDEM[c.tier]>=2) && c.dinheiro>=55+fol && Math.random()<0.25){cu=55;pr=1;}
        else if (c.nivelCasa===1 && (c.dinheiro>=250||ORDEM[c.tier]>=3) && c.dinheiro>=105+fol && Math.random()<0.20){cu=105;pr=2;}
        else if (c.nivelCasa===2 && (c.dinheiro>=420||c.tier==='Magnatas') && c.dinheiro>=190+fol && Math.random()<0.16){cu=190;pr=3;}
        if (pr!==null) { c.dinheiro-=cu; c.nivelCasa=pr; const pd=pedreiros.length?pick(pedreiros):pick(vivos); const imp=pedreiros.length?cu*taxa:0; pd.dinheiro+=cu-imp; state.caixa+=imp; }
      }

      // 11. Consumption, Death, Exact Inheritance/Auction & Stratified Demographic Curve
      const falecidosHoje = [];
      for (const c of vivos) {
        const cons = c.idadeDias<16*365 ? 0.5 : 1.0;
        if (c.comida>=cons) { c.comida-=cons; c.diasSemComer=0; }
        else if (c.idadeDias<16*365) {
          const pai=c.paiId?vMap.get(c.paiId):null, mae=c.maeId?vMap.get(c.maeId):null;
          const p=[pai,mae].find(x=>x&&x.vivo&&x.comida>=1.5) || vivos.find(x=>x.vivo&&x.comida>=2&&x.id!==c.id);
          if(p){p.comida-=cons;c.diasSemComer=0;} else c.diasSemComer++;
        } else c.diasSemComer++;
        if (c.diasSemComer>=3) { c.vivo=false; c.causaMorte='fome'; state.mortesFome++; falecidosHoje.push(c); }
        else if (c.idadeDias/365 >= c.expectativaVidaAnos) { c.vivo=false; c.causaMorte='velhice'; state.mortesVelhice++; falecidosHoje.push(c); }
      }

      const sob = state.cidadaos.filter(c=>c.vivo);
      const survMap = new Map(sob.map(s=>[s.id,s]));
      for (const fal of falecidosHoje) {
        const fVivos = fal.filhosIds.map(fid=>survMap.get(fid)).filter(Boolean);
        const empOwned = (fal.empresaId!==null && fal.cargo==='Dono / CEO') ? state.empresas.find(e=>e.ativa&&e.id===fal.empresaId) : null;
        if (fal.empresaId!==null && fal.cargo!=='Dono / CEO') { const ea=state.empresas.find(e=>e.id===fal.empresaId); if(ea) ea.funcs=ea.funcs.filter(id=>id!==fal.id); }

        if (empOwned) {
          if (fVivos.length) {
            const suc=[...fVivos].sort((a,b)=>((b.cargo!=='Dono / CEO'?1:0)-(a.cargo!=='Dono / CEO'?1:0))||((b.ambicao+b.habilidade)-(a.ambicao+a.habilidade)))[0];
            if (suc.empresaId!==null && suc.empresaId!==empOwned.id) { const ea=state.empresas.find(e=>e.id===suc.empresaId); if(ea&&ea.donoId!==suc.id) ea.funcs=ea.funcs.filter(id=>id!==suc.id); }
            empOwned.donoId=suc.id; suc.empresaId=empOwned.id; suc.cargo='Dono / CEO'; suc.salarioMensal=empOwned.proLabore; suc.ultimaAcao='Herdou '+empOwned.nome;
          } else {
            const saud = empOwned.caixa>=Math.max(35,empOwned.salarioBase*0.25) && empOwned.ciclosPrejuizo<2 && empOwned.dividaBanco<empOwned.valorMercado;
            const arr = saud ? sob.filter(x=>x.vivo&&x.cargo!=='Dono / CEO'&&x.profissao!=='garimpeiro'&&x.idadeDias>=18*365&&x.dinheiro>=55+pMed*8).sort((a,b)=>(b.dinheiro+b.ambicao)-(a.dinheiro+a.ambicao))[0] : null;
            if (arr) {
              const lance = Math.min(Math.max(0,arr.dinheiro-pMed*8), arr.dinheiro*0.45, Math.max(40,empOwned.valorMercado*0.45));
              if (lance>=35) {
                arr.dinheiro-=lance; if(arr.empresaId!==null){const ea=state.empresas.find(e=>e.id===arr.empresaId);if(ea)ea.funcs=ea.funcs.filter(id=>id!==arr.id);}
                empOwned.donoId=arr.id; arr.empresaId=empOwned.id; arr.cargo='Dono / CEO'; arr.salarioMensal=empOwned.proLabore;
                if (state.imposto>0) state.caixa+=lance; else if (sob.length) { const dv=lance/sob.length; sob.forEach(s=>s.dinheiro+=dv); }
              } else empOwned.ativa=false;
            } else {
              if (empOwned.caixa>0 && sob.length) { if(empOwned.dividaBanco>0) state.reservaBanco+=empOwned.caixa; else if(state.imposto>0) state.caixa+=empOwned.caixa; else { const dv=empOwned.caixa/sob.length; sob.forEach(s=>s.dinheiro+=dv); } empOwned.caixa=0; }
              for (const fid of empOwned.funcs) { const f=survMap.get(fid); if(f){f.empresaId=null;f.cargo='Desempregado';f.diasDesempregado=0;f.salarioMensal=0;} }
              empOwned.funcs=[]; empOwned.ativa=false;
            }
          }
        }
        if (fal.dinheiro>0) {
          if (fVivos.length) { const ct=fal.dinheiro/fVivos.length; fVivos.forEach(fl=>{fl.dinheiro+=ct;fl.ultimaAcao='Herdou $'+ct.toFixed(0)+' de '+fal.nome;}); }
          else if (state.imposto>0) state.caixa+=fal.dinheiro;
          else if (sob.length) { const arr=[...sob].sort((a,b)=>a.dinheiro-b.dinheiro).slice(0,Math.min(6,sob.length)); const ct=fal.dinheiro/arr.length; arr.forEach(h=>h.dinheiro+=ct); }
          fal.dinheiro=0;
        }
      }

      let vc = sob.length;
      const escPctAtual = comp.length ? (sem / comp.length) * 100 : 0;
      const sobraMerc = vend.reduce((s,v)=>s+v.rest,0);
      if (state.dia%30===0 && vc>=2) {
        const escRM = (sobraMerc===0 && escPctAtual>0) ? escPctAtual : Math.max(0, escPctAtual-20);
        const escF = Math.max(0.05, 1-Math.min(0.95, escRM*0.032));
        const prcF = state.congelamento ? (escPctAtual>15?0.20:0.78) : Math.min(1.25, Math.max(0.15, 12.2/Math.max(6.5, pMed)));
        const sobF = sobraMerc>=Math.max(2, vc*0.05) ? 1.18 : sobraMerc>0 ? 1.02 : 0.65;
        const capF = vc>=120 ? 0.28 : vc>=100 ? 0.58 : vc>=84 ? 0.88 : vc<55 ? 1.38 : 1.08;
        const disp = Math.max(0.04, Math.min(1.55, escF*prcF*sobF*capF));

        const ferts = sob.filter(c=>{ const ia=c.idadeDias/365; return ia>=18&&ia<=45&&c.diasSemComer===0&&c.filhosGerados<7&&state.dia-c.ultimoDiaFilho>=365; }).sort((a,b)=>ORDEM[a.tier]-ORDEM[b.tier]+(Math.random()-0.5)*1.4);
        for (let i=0; i+1<ferts.length && vc<140; i+=2) {
          const p1=ferts[i], p2=ferts[i+1];
          const tDom = ORDEM[p1.tier]>=ORDEM[p2.tier] ? p1.tier : p2.tier;
          let taxaAn = 0.06;
          if (tDom==='Base da Pirâmide') { taxaAn = (escPctAtual>30 && p1.dinheiro<pMed*0.5 && p2.dinheiro<pMed*0.5) ? 0.0 : 0.18; }
          else if (tDom==='Elite'||tDom==='Magnatas') { const pf=ORDEM[p1.tier]>=ORDEM[p2.tier]?p1.perfilFamiliar:p2.perfilFamiliar; taxaAn = pf==='Dinastia'?0.22:0.03; }
          else { const me=(p1.esforco+p2.esforco)/2; taxaAn = 0.06*(1.35-(me/100)*0.85); }

          let chM = (taxaAn/12)*disp;
          if (vc<35 && escPctAtual<15) chM = Math.max(chM, 0.09);
          if (Math.random()<chM) {
            const d1=Math.min(p1.dinheiro*0.10,20), d2=Math.min(p2.dinheiro*0.10,20), dote=d1+d2;
            p1.dinheiro-=d1; p2.dinheiro-=d2; p1.ultimoDiaFilho=state.dia; p2.ultimoDiaFilho=state.dia; p1.filhosGerados++; p2.filhosGerados++;
            const va=state.cidadaos.filter(x=>x.vivo), pf=va.filter(x=>x.profissao==='fazendeiro').length/Math.max(1,va.length);
            const np=pf<0.40?'fazendeiro':Math.random()<0.44?'fazendeiro':'artesao';
            const novo=criarCidadao(state.nextId++,np,Math.floor(Math.random()*30),30,state.seed,usados,0,dote,1.5,pMed,{esforco:herdarAttr(p1.esforco,p2.esforco),habilidade:herdarAttr(p1.habilidade,p2.habilidade),ambicao:herdarAttr(p1.ambicao,p2.ambicao),paiId:p1.id,maeId:p2.id});
            p1.filhosIds.push(novo.id); p2.filhosIds.push(novo.id);
            state.cidadaos.push(novo); state.diasNascimentos.push(state.dia); vc++; state.nascimentos++;
          }
        }
      }

      if (state.cidadaos.length>260) {
        const vk=state.cidadaos.filter(c=>c.vivo), mk=state.cidadaos.filter(c=>!c.vivo).slice(-120);
        state.cidadaos=[...mk,...vk];
      }
      if (state.empresas.length>45) state.empresas=state.empresas.filter(e=>e.ativa);

      const vivosAg = state.cidadaos.filter(c=>c.vivo);
      for (const c of vivosAg) {
        if (c.foiMercado) { const a=Math.random()*Math.PI*2, r=0.02+Math.random()*0.10; c.targetX=0.5+Math.cos(a)*r*1.1; c.targetY=0.5+Math.sin(a)*r*0.92; }
        else if (c.empresaId && eMap.has(c.empresaId) && Math.random()<0.65) { const e=eMap.get(c.empresaId); c.targetX=e.x+(Math.random()-0.5)*0.04; c.targetY=e.y+(Math.random()-0.5)*0.04; }
        else { c.targetX=c.homeX; c.targetY=c.homeY; }
      }
      if (state.dia%30===0 && state.divida>0) state.divida*=1.06;
      const ehMes = state.dia%30===0, dist = recalcTiers(ehMes);
      if (ehMes) { state.ultSub=dist.sub; state.ultCai=dist.cai; state.subiram+=dist.sub; state.cairam+=dist.cai; }

      state.diasNascimentos = state.diasNascimentos.filter(d=>d>state.dia-730);
      const jan = Math.max(1, Math.min(730, state.dia));
      state.taxaNatalidadePct = state.dia>=30 ? Number((((state.diasNascimentos.length/jan)*365/Math.max(1,vivosAg.length))*100).toFixed(1)) : 0;

      const adForca = vivosAg.filter(c=>c.idadeDias>=16*365);
      const assVivos = adForca.filter(c=>c.empresaId && c.cargo!=='Dono / CEO' && c.cargo!=='Autônomo' && c.cargo!=='Desempregado');
      const desVivos = adForca.filter(c=>c.cargo==='Desempregado');
      state.salarioMedio = assVivos.length ? Math.round(assVivos.reduce((s,c)=>s+c.salarioMensal,0)/assVivos.length) : 0;
      state.taxaDesemp = adForca.length ? Number(((desVivos.length/adForca.length)*100).toFixed(1)) : 0;

      state.precoMedio = Number(pMed.toFixed(2)); state.volume=totU; state.escassezUltima=sem; state.escassezPct=comp.length?Math.round(sem/comp.length*100):0;
      if (reg) {
        const din = vivosAg.reduce((s,c)=>s+c.dinheiro,0);
        state.historico.push({ dia:state.dia, preco:state.precoMedio, pop:vivosAg.length, mortes:state.mortesFome, dinheiro:din, divida:state.divida, t1:dist.t1, t10:dist.t10, ma:dist.ma, tr:dist.tr, bs:dist.bs, sub:state.ultSub, cai:state.ultCai, emp:state.empresas.filter(e=>e.ativa).length, fal:state.falencias });
        if (state.historico.length>240) state.historico.shift();
      }
    }

    function stepDays(q) { const u=new Set(state.cidadaos.map(x=>x.nome)), sp=q<=7?1:q<=30?5:30; for (let i=1;i<=q;i++) runOneDay(i===q||i%sp===0,u); renderAll(); }
    function setPeriodo(p) { periodo=p; if (timer) clearInterval(timer); document.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active')); if (p===0) { document.getElementById('btnPause').classList.add('active'); document.getElementById('speedLabel').textContent='Pausado'; } else { document.getElementById('btn'+p).classList.add('active'); document.getElementById('speedLabel').textContent=p+' dias/pulso'; timer=setInterval(()=>stepDays(p),800); } }
    function togglePause() { setPeriodo(periodo===0?1:0); }
    function stepOneDay() { if (periodo!==0) setPeriodo(0); stepDays(1); }
    function setTax(v) { state.imposto=Number(v); document.getElementById('taxValue').textContent=v+'%'; renderAll(); }
    function printMoney() { const v=state.cidadaos.filter(c=>c.vivo); if (!v.length) return; v.forEach(c=>c.dinheiro+=3000/v.length); recalcTiers(false); addLog('Inflação','#f59e0b','Dia '+state.dia+': Impressão de $3.000.'); renderAll(); }
    function socialProgram() { const v=state.cidadaos.filter(c=>c.vivo).sort((a,b)=>a.dinheiro-b.dinheiro); if (!v.length) return; const n=Math.max(1,Math.ceil(v.length*0.35)); for (let i=0;i<n;i++) v[i].dinheiro+=1500/n; state.divida+=1500; recalcTiers(false); addLog('Política','#38bdf8','Dia '+state.dia+': Programa Social ($1.500 dívida).'); renderAll(); }
    function toggleFreeze() { state.congelamento=!state.congelamento; document.getElementById('freezeSwitch').classList.toggle('on',state.congelamento); renderAll(); }
    function selectCid(id) { selectedId=id; renderInspector(); }

    function hash2d(ix,iy,seed){let n=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(seed,1442695041);n=(n^(n>>>13))>>>0;n=Math.imul(n,1274126177)>>>0;return((n^(n>>>16))>>>0)/4294967295;}
    function buildTerrain(seed,w,h){const off=document.createElement('canvas');off.width=w;off.height=h;const ctx=off.getContext('2d');const t=8,cols=Math.ceil(w/t),rows=Math.ceil(h/t),cx=cols*0.5,cy=rows*0.5,pr=Math.min(cols,rows)*0.14;for(let ty=0;ty<rows;ty++)for(let tx=0;tx<cols;tx++){const d=Math.hypot((tx-cx)/(cols*0.48),(ty-cy)/(rows*0.46)),dp=Math.hypot(tx-cx,ty-cy),r=hash2d(tx,ty,seed);ctx.fillStyle=dp<=pr?'#6B6661':d>0.92?'#163D5C':d>0.82?'#D4B06A':r>0.5?'#498E38':'#3F7E31';ctx.fillRect(tx*t,ty*t,t,t);}ctx.fillStyle='#38BDF8';ctx.fillRect(w*0.5-6,h*0.5-6,12,12);return off;}
    function drawHouse(ctx,hx,hy,nv,tier){const x=Math.floor(hx),y=Math.floor(hy),ef=tier==='Magnatas'?3:(tier==='Elite'&&nv<2)?2:nv;ctx.fillStyle=ef===0?'#A3A375':ef===1?'#78350F':ef===2?'#CBD5E1':'#F8FAFC';ctx.fillRect(x-6-ef*2,y-4-ef,12+ef*4,8+ef*2);ctx.fillStyle=ef===3?'#F59E0B':ef===2?'#DC2626':'#92400E';ctx.fillRect(x-7-ef*2,y-7-ef,14+ef*4,4);}
    function drawCompany(ctx,ex,ey,e){const x=Math.floor(ex),y=Math.floor(ey);ctx.fillStyle=e.setor==='fazenda_avancada'?'#991B1B':e.setor==='fabrica'?'#7C2D12':'#6D28D9';ctx.fillRect(x-12,y-8,24,14);ctx.fillStyle='#FACC15';ctx.fillRect(x-8,y-3,4,4);ctx.fillRect(x+4,y-3,4,4);}
    function drawCitizen(ctx,px,py,c,hi){const x=Math.floor(px),y=Math.floor(py);if(c.tier==='Magnatas'){ctx.strokeStyle='#FACC15';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+8,12,5,0,0,Math.PI*2);ctx.stroke();}else if(c.tier==='Elite'){ctx.strokeStyle='#38BDF8';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y+8,10,4,0,0,Math.PI*2);ctx.stroke();}ctx.fillStyle=c.tier==='Magnatas'?'#7E22CE':c.tier==='Elite'?'#0369A1':c.ap.roupa;ctx.fillRect(x-6,y-4,12,8);ctx.fillStyle=c.ap.pele;ctx.fillRect(x-5,y-12,10,8);if(c.tier==='Magnatas'){ctx.fillStyle='#FACC15';ctx.fillRect(x-6,y-16,12,3);}else if(c.ap.ac==='capacete'){ctx.fillStyle='#EAB308';ctx.fillRect(x-6,y-15,12,4);ctx.fillStyle='#FEF08A';ctx.fillRect(x-2,y-15,3,2);}if(hi){ctx.strokeStyle='#38BDF8';ctx.strokeRect(x-10,y-18,20,28);}}

    function renderInspector() {
      const box=document.getElementById('citizenInspector'), c=selectedId?state.cidadaos.find(x=>x.id===selectedId):null;
      if (!c) { box.innerHTML='<div style="font-size:13px;color:#94a3b8">Clique em qualquer cidadão no mapa para ver Dinheiro, Estoque, Vínculo de Trabalho, Salário, Tier, Perfil Familiar, Árvore de Filhos e Expectativa de Vida.</div>'; return; }
      const emp = c.empresaId ? state.empresas.find(e=>e.id===c.empresaId) : null;
      const profTxt = c.profissao==='fazendeiro'?'Fazendeiro Autônomo':c.profissao==='garimpeiro'?'Garimpeiro Autônomo':'Artesão Autônomo';
      const vincTxt = c.cargo==='Desempregado' ? '<span style="color:#f43f5e">Desempregado · Procurando vaga</span>' : (c.cargo==='Dono / CEO' && emp) ? '<span style="color:#fcd34d">Empresário (Dono / CEO)</span> · '+emp.nome+' ('+SETOR_NOME[emp.setor]+')' : (emp ? '<span style="color:#38bdf8">Empregado ('+c.cargo+')</span> · '+emp.nome+' ('+SETOR_NOME[emp.setor]+')' : '<span style="color:#10b981">'+profTxt+'</span>');
      const salBox = c.cargo==='Desempregado' ? '<div class="mono" style="font-size:18px;color:#f43f5e">Desempregado</div><div class="mono" style="font-size:11px;color:#94a3b8">Há '+c.diasDesempregado+'d sem vaga · Comida: '+c.comida.toFixed(1)+' un.</div>' : (emp ? '<div class="mono" style="font-size:18px;color:#38bdf8">$'+c.salarioMensal+'/mês</div><div class="mono" style="font-size:11px;color:#94a3b8">'+(c.cargo==='Dono / CEO'?'Pró-labore':c.cargo)+' · '+emp.nome+' · Comida: '+c.comida.toFixed(1)+' un.</div>' : '<div class="mono" style="font-size:18px;color:#10b981">Autônomo</div><div class="mono" style="font-size:11px;color:#94a3b8">Renda mês ant.: $'+c.rendaAutonomaUltimoMes.toFixed(0)+' · Comida: '+c.comida.toFixed(1)+' un.</div>');
      const perfilTxt = (c.tier==='Elite'||c.tier==='Magnatas') ? ' · <span style="color:#f59e0b">Perfil '+(c.perfilFamiliar==='Dinastia'?'Dinastia (22%/ano)':'Focado (3%/ano)')+'</span>' : '';
      const pai = c.paiId ? state.cidadaos.find(x=>x.id===c.paiId) : null;
      const mae = c.maeId ? state.cidadaos.find(x=>x.id===c.maeId) : null;
      const filhos = (c.filhosIds||[]).map(id=>state.cidadaos.find(x=>x.id===id)).filter(Boolean);
      const paisHtml = (pai||mae) ? [pai,mae].filter(Boolean).map(p=>'<button class="rel-btn" onclick="selectCid('+p.id+')">'+p.nome+' ('+Math.floor(p.idadeDias/365)+'a'+(p.vivo?'':' · falecido')+')</button>').join(' ') : '<span style="font-size:11px;color:#94a3b8">Geração fundadora</span>';
      const filhosHtml = filhos.length ? filhos.map(f=>'<button class="rel-btn" onclick="selectCid('+f.id+')">'+f.nome+' · '+Math.floor(f.idadeDias/365)+'a · <span class="mono">$'+f.dinheiro.toFixed(0)+'</span>'+(f.vivo?'':' (falecido)')+'</button>').join(' ') : '<span style="font-size:11px;color:#94a3b8">Nenhum filho registrado</span>';

      box.innerHTML='<div><strong>'+c.nome+'</strong> · <span style="color:#38bdf8">'+c.tier+'</span>'+perfilTxt+(!c.vivo?' · <span style="color:#f43f5e">Falecido ('+c.causaMorte+')</span>':'')+'<div style="font-size:12px;color:#94a3b8">'+vincTxt+' · '+CASAS_NOME[c.nivelCasa]+'</div></div>'
        +'<div class="inspector-grid"><div><div style="font-size:11px;color:#94a3b8">Dinheiro em Conta</div><div class="mono" style="font-size:18px;color:#f59e0b">$'+c.dinheiro.toFixed(2)+'</div><div class="mono" style="font-size:11px;color:#94a3b8">Patrimônio: $'+c.patrimonio.toFixed(0)+'</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Vínculo &amp; Salário</div>'+salBox+'</div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Genética &amp; Sorte (0–100)</div><div class="mono" style="font-size:12px">Esf:'+c.esforco+' Hab:'+c.habilidade+' Amb:'+c.ambicao+' Sor:'+c.sorte+'</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Expectativa de Vida</div><div class="mono" style="font-size:16px;color:#10b981">'+Math.floor(c.idadeDias/365)+' / '+c.expectativaVidaAnos+'a</div></div></div>'
        +'<div class="family-box"><div><div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Pais (Origem Genética)</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+paisHtml+'</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8;margin-bottom:4px">Filhos &amp; Herdeiros ('+filhos.length+')</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+filhosHtml+'</div></div></div>';
    }

    function renderAll() {
      const vivos=state.cidadaos.filter(c=>c.vivo), din=vivos.reduce((s,c)=>s+c.dinheiro,0), ano=Math.floor(state.dia/365)+1;
      const faz=vivos.filter(c=>c.profissao==='fazendeiro').length, gar=vivos.filter(c=>c.profissao==='garimpeiro').length, art=vivos.length-faz-gar;
      const ass=vivos.filter(c=>c.empresaId&&c.cargo!=='Dono / CEO'&&c.cargo!=='Autônomo'&&c.cargo!=='Desempregado').length;
      document.getElementById('headerDay').textContent='Dia '+state.dia+' · Ano '+ano+' · '+vivos.length+' vivos';
      document.getElementById('kpiDia').textContent='Dia '+state.dia; document.getElementById('kpiEscassez').textContent='Ano '+ano+' · Escassez: '+state.escassezPct+'%';
      document.getElementById('kpiPop').innerHTML=vivos.length+' <span style="font-size:12px;font-weight:500;color:#94a3b8">Natalidade: '+state.taxaNatalidadePct.toFixed(1)+'%/ano</span>';
      document.getElementById('kpiProf').textContent=faz+' Faz. · '+art+' Art. · '+gar+' Gar. · '+state.nascimentos+' nasc.';
      document.getElementById('kpiSalMed').textContent=state.salarioMedio>0?'$'+state.salarioMedio+'/mês':'—';
      document.getElementById('kpiDesemp').textContent='Desemprego: '+state.taxaDesemp.toFixed(1)+'% · '+ass+' assal.';
      document.getElementById('kpiPreco').textContent='$'+state.precoMedio.toFixed(2); document.getElementById('kpiVol').textContent=state.volume+' un. negociadas/dia';
      document.getElementById('kpiEmp').textContent=state.empresas.filter(e=>e.ativa).length+' ativas';
      document.getElementById('kpiMob').textContent='↑'+state.subiram+' · ↓'+state.cairam+' · '+state.falencias+' falências';
      document.getElementById('kpiDinheiro').textContent='$'+din.toFixed(0);
      document.getElementById('kpiDivida').textContent='Dívida: $'+state.divida.toFixed(0)+' · Crédito: $'+state.credito.toFixed(0);
      document.getElementById('treasuryLabel').textContent='Caixa: $'+state.caixa.toFixed(0)+' · Obras: $'+state.totalObras.toFixed(0);
      document.getElementById('debtBadge').textContent='Dívida $'+state.divida.toFixed(0);
      document.getElementById('tierSummary').textContent='Magnatas: '+vivos.filter(c=>c.tier==='Magnatas').length+' · Elite: '+vivos.filter(c=>c.tier==='Elite').length;
      document.getElementById('logsList').innerHTML=state.logs.map(l=>'<div class="log-row"><span class="log-meta mono">Dia '+l.dia+' · <span style="color:'+l.cor+'">'+l.tipo+'</span></span><span>'+l.msg+'</span></div>').join('');
      renderInspector();
      if (inflationChart) {
        const lb=state.historico.map(h=>'Dia '+h.dia);
        inflationChart.data.labels=lb; inflationChart.data.datasets[0].data=state.historico.map(h=>h.preco); inflationChart.update('none');
        socialChart.data.labels=lb; socialChart.data.datasets[0].data=state.historico.map(h=>h.pop); socialChart.data.datasets[1].data=state.historico.map(h=>h.mortes); socialChart.data.datasets[2].data=state.historico.map(h=>h.dinheiro); socialChart.data.datasets[3].data=state.historico.map(h=>h.divida); socialChart.update('none');
        wealthChart.data.labels=lb; wealthChart.data.datasets[0].data=state.historico.map(h=>h.t1); wealthChart.data.datasets[1].data=state.historico.map(h=>h.t10); wealthChart.data.datasets[2].data=state.historico.map(h=>h.ma); wealthChart.data.datasets[3].data=state.historico.map(h=>h.tr); wealthChart.data.datasets[4].data=state.historico.map(h=>h.bs); wealthChart.update('none');
        mobilityChart.data.labels=lb; mobilityChart.data.datasets[0].data=state.historico.map(h=>h.sub); mobilityChart.data.datasets[1].data=state.historico.map(h=>h.cai); mobilityChart.data.datasets[2].data=state.historico.map(h=>h.emp); mobilityChart.data.datasets[3].data=state.historico.map(h=>h.fal); mobilityChart.update('none');
      }
    }

    function initCharts() {
      Chart.defaults.color='#94a3b8';
      inflationChart=new Chart(document.getElementById('inflationChart'),{type:'line',data:{labels:[],datasets:[{label:'Preço ($)',data:[],borderColor:'#38bdf8',pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false}});
      socialChart=new Chart(document.getElementById('socialChart'),{type:'line',data:{labels:[],datasets:[{label:'Pop',data:[],borderColor:'#10b981',pointRadius:0,yAxisID:'y'},{label:'Mortes',data:[],borderColor:'#f43f5e',pointRadius:0,yAxisID:'y'},{label:'Dinheiro',data:[],borderColor:'#f59e0b',pointRadius:0,yAxisID:'y1'},{label:'Dívida',data:[],borderColor:'#a78bfa',pointRadius:0,yAxisID:'y1'}]},options:{responsive:true,maintainAspectRatio:false,animation:false,scales:{y:{type:'linear',position:'left'},y1:{type:'linear',position:'right',grid:{drawOnChartArea:false}}}}});
      wealthChart=new Chart(document.getElementById('wealthChart'),{type:'line',data:{labels:[],datasets:[{label:'Top 1%',data:[],borderColor:'#FACC15',pointRadius:0},{label:'Elite 10%',data:[],borderColor:'#38BDF8',pointRadius:0},{label:'Média Alta',data:[],borderColor:'#A78BFA',pointRadius:0},{label:'Trabalhadora',data:[],borderColor:'#10B981',pointRadius:0},{label:'Base 40%',data:[],borderColor:'#94A3B8',pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false,scales:{y:{beginAtZero:true,max:100}}}});
      mobilityChart=new Chart(document.getElementById('mobilityChart'),{type:'line',data:{labels:[],datasets:[{label:'Subiram',data:[],borderColor:'#10B981',pointRadius:0},{label:'Caíram',data:[],borderColor:'#F43F5E',pointRadius:0},{label:'Empresas',data:[],borderColor:'#F59E0B',pointRadius:0},{label:'Falências',data:[],borderColor:'#94A3B8',pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false}});
    }

    function loopCanvas() {
      const cv=document.getElementById('societyCanvas'), r=cv.parentElement.getBoundingClientRect(), w=Math.max(320,Math.floor(r.width)), h=Math.max(360,Math.floor(r.height));
      if (cv.width!==w||cv.height!==h) { cv.width=w; cv.height=h; terrainCache=null; }
      const ctx=cv.getContext('2d'); if (!terrainCache) terrainCache=buildTerrain(state.seed,w,h); ctx.drawImage(terrainCache,0,0);
      for (const c of state.cidadaos) if (c.vivo) drawHouse(ctx,c.homeX*w,c.homeY*h,c.nivelCasa,c.tier);
      for (const e of state.empresas) if (e.ativa) drawCompany(ctx,e.x*w,e.y*h,e);
      for (const c of state.cidadaos) if (c.vivo) { c.x+=(c.targetX-c.x)*0.065; c.y+=(c.targetY-c.y)*0.065; drawCitizen(ctx,c.x*w,c.y*h,c,c.id===selectedId); }
      requestAnimationFrame(loopCanvas);
    }

    document.getElementById('societyCanvas').addEventListener('click', e => {
      const r=e.target.getBoundingClientRect(), mx=e.clientX-r.left, my=e.clientY-r.top;
      let hit=null, md=20;
      for (const c of state.cidadaos) if (c.vivo) { const d=Math.hypot(mx-c.x*r.width,my-c.y*r.height); if (d<md) { md=d; hit=c.id; } }
      selectedId=hit; renderInspector();
    });

    initCharts(); resetSim(); setPeriodo(1); requestAnimationFrame(loopCanvas);
  </script>
</body>
</html>`;
}

export function baixarSimuladorHtml(): void {
  const html = gerarSimuladorHtmlUnico();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'simulador.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
