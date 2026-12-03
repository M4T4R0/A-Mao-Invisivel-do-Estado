export function gerarSimuladorHtmlUnico(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Economia ACE — Cadeia Produtiva em 3 Elos, Impostos e Inflação</title>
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
    .mode-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 4px; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; }
    .fin-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 16px 20px; }
    .fin-card { padding: 10px 12px; border-radius: 8px; background: var(--bg); border: 1px solid var(--border); }
    @media (max-width: 1080px) { .kpi-strip, .inspector-grid, .fin-grid { grid-template-columns: repeat(2, 1fr); } .sandbox-grid, .charts-grid, .family-box { grid-template-columns: 1fr; } nav { display: none; } }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="brand">Economia ACE</div>
      <nav>
        <a href="#mapa">Mapa da Praça</a>
        <a href="#governo">Estado &amp; Políticas</a>
        <a href="#financas">Finanças Públicas</a>
        <a href="#graficos">Gráficos</a>
        <a href="#noticias">Notícias</a>
      </nav>
      <div class="mono" style="font-size:12px;color:#94a3b8" id="headerDay">Dia 0 · Ano 1 · 60 cidadãos</div>
    </div>
  </header>

  <main>
    <section class="kpi-strip">
      <div class="kpi-cell"><div class="kpi-label">Tempo da Simulação</div><div class="kpi-value mono" id="kpiDia">Dia 0</div><div class="kpi-sub mono" id="kpiEscassez">Ano 1 · Escassez: 0%</div></div>
      <div class="kpi-cell"><div class="kpi-label">População &amp; Fecundidade</div><div class="kpi-value mono" style="color:#10b981" id="kpiPop">60 <span style="font-size:12px;font-weight:500;color:#94a3b8" id="kpiTfr">3.20 f/m · Rep. 2.1</span></div><div class="kpi-sub" id="kpiProf">20 Faz · 25 Art · 12 Com · 3 Gar</div></div>
      <div class="kpi-cell"><div class="kpi-label">Mercado de Trabalho</div><div class="kpi-value mono" style="color:#c4b5fd" id="kpiSalMed">$0/mês</div><div class="kpi-sub mono" id="kpiDesemp">Desemprego: 0.0% · 0 assal.</div></div>
      <div class="kpi-cell"><div class="kpi-label">Comida na Prateleira (Elo 3)</div><div class="kpi-value mono" style="color:#38bdf8" id="kpiPreco">$4.35</div><div class="kpi-sub" id="kpiVol">0 vend./dia · 98 em estoque</div></div>
      <div class="kpi-cell"><div class="kpi-label">Mobilidade &amp; Empresas</div><div class="kpi-value mono" style="color:#38bdf8" id="kpiEmp">7 ativas</div><div class="kpi-sub mono" id="kpiMob">↑0 · ↓0 · 0 falências</div></div>
      <div class="kpi-cell"><div class="kpi-label">Dinheiro em Circulação</div><div class="kpi-value mono" style="color:#f59e0b" id="kpiDinheiro">$0</div><div class="kpi-sub mono" id="kpiDivida">Dívida: $0 · Crédito: $0</div></div>
    </section>

    <section class="sandbox-grid">
      <div>
        <div class="panel" id="mapa">
          <div class="panel-header">
            <div>
              <div class="panel-title">Mapa da Cadeia Produtiva (3 Elos) e Praça Central</div>
              <div class="panel-sub">Amarelo: Elo 1 → Elo 2 · Azul: Elo 2 → Elo 3 · Verde: Varejo · Palácio, Saúde, Escola &amp; Infra</div>
            </div>
            <div class="mono" style="font-size:12px;color:#cbd5e1" id="tierSummary">Magnatas: 1 · Elite: 5</div>
          </div>
          <div class="canvas-wrap">
            <canvas id="societyCanvas"></canvas>
          </div>
        </div>
        <div class="inspector-card" id="citizenInspector">
          <div style="font-size:13px;color:#94a3b8">Clique em qualquer cidadão no mapa para ver Elo na Cadeia, Cargo, Altruísmo, Benefícios e Patrimônio.</div>
        </div>
      </div>

      <aside class="panel" id="governo">
        <div class="panel-header"><div><div class="panel-title">Estado &amp; Políticas Públicas</div><div class="panel-sub">Base em Estado de Natureza quando zerado</div></div></div>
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
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Classe Política (% pop.)</span><span class="mono" style="color:#fda4af" id="polSizeVal">0.0%</span></div>
            <input type="range" id="polSizeSlider" min="0" max="5" step="0.5" value="0" oninput="setPoliticaConfig()" />
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:8px 0 4px"><span>Salário Político (vs. Privado)</span><span class="mono" style="color:#fcd34d" id="polWageVal">+0%</span></div>
            <input type="range" id="polWageSlider" min="-50" max="1000" step="10" value="0" oninput="setPoliticaConfig()" />
          </div>
          <div class="divider"></div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Meta Funcionalismo (% ativos)</span><span class="mono" style="color:#7dd3fc" id="servMetaVal">0%</span></div>
            <input type="range" id="servMetaSlider" min="0" max="40" step="1" value="0" oninput="setServConfig()" />
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:8px 0 4px"><span>Prêmio Salarial Público</span><span class="mono" style="color:#6ee7b7" id="servPremVal">+0%</span></div>
            <input type="range" id="servPremSlider" min="-30" max="100" step="5" value="0" oninput="setServConfig()" />
          </div>
          <div class="divider"></div>
          <div>
            <div style="font-size:12px;margin-bottom:6px">Programa Social &amp; Previdência</div>
            <div class="mode-grid">
              <button class="speed-btn active" id="modeOff" onclick="setModoSocial('desligado')">Desligado</button>
              <button class="speed-btn" id="modeFoc" onclick="setModoSocial('focalizado')">Focalizado</button>
              <button class="speed-btn" id="modeRbu" onclick="setModoSocial('rbu')">RBU</button>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:8px 0 4px"><span>Benefício (% Sal. Privado)</span><span class="mono" style="color:#fcd34d" id="socBenVal">0%</span></div>
            <input type="range" id="socBenSlider" min="0" max="100" step="5" value="0" oninput="setSocBen(this.value)" />
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:8px 0 4px"><span>Previdência (+65 anos)</span><span class="mono" style="color:#c4b5fd" id="prevVal">0%</span></div>
            <input type="range" id="prevSlider" min="0" max="100" step="5" value="0" oninput="setServicosPublicos()" />
          </div>
          <div class="divider"></div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>Saúde Pública</span><span class="mono" style="color:#6ee7b7" id="saudeVal">0%</span></div>
            <input type="range" id="saudeSlider" min="0" max="100" step="5" value="0" oninput="setServicosPublicos()" />
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:6px 0 4px"><span>Educação Pública (&lt;16a)</span><span class="mono" style="color:#67e8f9" id="eduVal">0%</span></div>
            <input type="range" id="eduSlider" min="0" max="100" step="5" value="0" oninput="setServicosPublicos()" />
            <div style="display:flex;justify-content:space-between;font-size:12px;margin:6px 0 4px"><span>Infraestrutura</span><span class="mono" style="color:#a5b4fc" id="infraVal">0%</span></div>
            <input type="range" id="infraSlider" min="0" max="100" step="5" value="0" oninput="setServicosPublicos()" />
          </div>
          <div class="divider"></div>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><label for="taxSlider">Imposto em Cascata (por Elo)</label><span class="mono" style="color:#38bdf8;font-weight:600" id="taxValue">0%</span></div>
            <input type="range" id="taxSlider" min="0" max="150" value="0" oninput="setTax(this.value)" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-top:4px"><span>0%</span><span class="mono" id="treasuryLabel">Efeito 3 Elos: 1.0x · Caixa: $0</span><span>150%</span></div>
          </div>
          <button class="action-btn" onclick="printMoney()"><div><div class="action-title">Imprimir Dinheiro (+30%)</div><div class="action-desc" id="printDesc">Injeta +30% da base monetária e eleva lances</div></div><span class="mono" style="font-size:12px;color:#38bdf8">+30%</span></button>
          <button class="action-btn" onclick="socialProgram()"><div><div class="action-title">Auxílio Emergencial c/ Títulos</div><div class="action-desc">Emite $1.500 (acima de 10x arrec. imprime moeda p/ juros)</div></div><span class="mono" style="font-size:12px;color:#f43f5e" id="debtBadge">Dívida $0</span></button>
          <div class="action-btn" style="cursor:default"><div><div class="action-title">Congelamento de Preços</div><div class="action-desc">Trava o preço máximo na prateleira em $6.00</div></div><button class="switch-btn" id="freezeSwitch" onclick="toggleFreeze()" aria-label="Alternar congelamento"><span class="switch-knob"></span></button></div>
          <div class="divider"></div>
          <button class="action-btn" style="justify-content:center" onclick="resetSim()"><span style="font-size:12px;font-weight:600">Resetar Simulação (Estado de Natureza)</span></button>
        </div>
      </aside>
    </section>

    <section class="panel" id="financas">
      <div class="panel-header">
        <div><div class="panel-title">Finanças Públicas &amp; Orçamento do Estado</div><div class="panel-sub">1º Políticos &amp; Servidores · 2º Sociais &amp; Previdência · 3º Saúde, Educação &amp; Infra · Juros 6%</div></div>
        <div class="mono" style="font-size:12px;color:#cbd5e1" id="finMeta">Sem ciclo fechado</div>
      </div>
      <div class="kpi-strip" style="border:none;border-radius:0;border-bottom:1px solid var(--border)">
        <div class="kpi-cell"><div class="kpi-label">Arrecadação (Mês)</div><div class="kpi-value mono" style="color:#38bdf8" id="finArrec">$0</div></div>
        <div class="kpi-cell"><div class="kpi-label">Gastos Totais</div><div class="kpi-value mono" id="finGastos">$0</div></div>
        <div class="kpi-cell"><div class="kpi-label">Déficit / Superávit</div><div class="kpi-value mono" id="finSaldo">$0</div></div>
        <div class="kpi-cell"><div class="kpi-label">Dívida &amp; Juros (6%)</div><div class="kpi-value mono" style="color:#f43f5e" id="finDivida">$0</div></div>
        <div class="kpi-cell"><div class="kpi-label">Políticos &amp; Servidores</div><div class="kpi-value mono" style="color:#fcd34d" id="finQuadro">0 + 0</div></div>
        <div class="kpi-cell"><div class="kpi-label">Beneficiários &amp; Apos.</div><div class="kpi-value mono" style="color:#10b981" id="finBenef">0 + 0</div></div>
      </div>
      <div class="fin-grid" id="finBreakdown"></div>
    </section>

    <section class="charts-grid" id="graficos">
      <div class="panel"><div class="panel-header"><div><div class="panel-title">1. Inflação e Efeito Cascata nos 3 Elos</div></div></div><div class="chart-box"><canvas id="inflationChart"></canvas></div></div>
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
    const SETOR_NOME = { fazenda_avancada:'Fazenda Avançada (Elo 1)', padaria:'Padaria / Alimentos (Elo 2)', fabrica:'Fábrica de Bens (Elo 2)', luxo:'Atelier de Luxo (Elo 2)', mercado:'Loja / Mercado (Elo 3)' };
    const PREF_EMP = { fazenda_avancada:['AgroVale','Colheita Real','Granja Dourada'], padaria:['Padaria Central','Moinho Dourado','Fornada Real'], fabrica:['Manufatura','Indústria','Oficina Central'], luxo:['Casa Nobre','Atelier Imperial','Galeria'], mercado:['Mercado Central','Empório da Praça','Armazém'] };
    const PELES = ['#FAD7B8','#F5CBA7','#E0AC69','#C68642','#8D5524'];
    const CABELOS = ['#1C1917','#451A03','#78350F','#D97706','#991B1B','#94A3B8'];
    const PRECO_TETO = 6.0;
    let state, periodo = 1, timer = null, selectedId = null, terrainCache = null;
    let inflationChart, socialChart, wealthChart, mobilityChart;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    function calcPreco(custo, margem, aliq) {
      const base = Math.max(0.5, custo) * (1 + Math.max(0.02, margem));
      const taxa = Math.max(0, aliq / 100);
      const imp = base * taxa;
      return { preco: Number((base + imp).toFixed(2)), base, imp };
    }
    function avgCost(estAnt, cstAnt, qNov, cstNov) {
      const tot = estAnt + qNov;
      return tot <= 0 ? cstNov : Number(((estAnt*cstAnt + qNov*cstNov)/tot).toFixed(2));
    }
    function gerarNome(usados) {
      for (let i=0;i<14;i++) { const n = pick(PRIMEIROS)+' '+pick(SOBRENOMES); if (!usados || !usados.has(n)) { usados && usados.add(n); return n; } }
      return pick(PRIMEIROS)+' '+pick(SOBRENOMES)+' '+pick(SOBRENOMES);
    }
    function herdarAttr(a, b, origemBase) {
      if (origemBase) {
        if (Math.random() < 0.18) return Math.max(5, Math.min(100, Math.round(72 + Math.random() * 26)));
        return Math.max(5, Math.min(100, Math.round((a+b)/2 + (Math.random()-0.5)*66)));
      }
      return Math.max(5, Math.min(100, Math.round((a+b)/2 + (Math.random()-0.5)*34)));
    }

    function posHome(prof, idx, tot, seed) {
      if (prof === 'garimpeiro') {
        const off = (seed%53)*0.11, ang = off+(idx/Math.max(1,tot))*1.6-0.8, rad = 0.37+Math.random()*0.07;
        return { x: Math.max(0.10,Math.min(0.90,0.5+Math.cos(ang)*rad*1.10)), y: Math.max(0.11,Math.min(0.89,0.5+Math.sin(ang)*rad*0.88)) };
      }
      if (prof === 'comerciante') {
        const off = (seed%61)*0.095, ang = off+(idx/Math.max(1,tot))*Math.PI*2+(Math.random()-0.5)*0.22, rad = 0.125+Math.random()*0.035;
        return { x: Math.max(0.32,Math.min(0.68,0.5+Math.cos(ang)*rad*1.08)), y: Math.max(0.32,Math.min(0.68,0.5+Math.sin(ang)*rad*0.95)) };
      }
      const off = prof==='fazendeiro' ? (seed%100)*0.0628 : (seed%77)*0.081;
      const ang = off + (idx/Math.max(1,tot))*Math.PI*2 + (Math.random()-0.5)*0.25;
      const rad = prof==='fazendeiro' ? (0.34+Math.random()*0.10) : (0.21+Math.random()*0.08);
      return { x: Math.max(0.08, Math.min(0.92, 0.5+Math.cos(ang)*rad*1.12)), y: Math.max(0.10, Math.min(0.90, 0.5+Math.sin(ang)*rad*0.90)) };
    }
    function posLoja(idx, tot, seed) {
      const ang = (seed%43)*0.14 + 0.35 + (idx/Math.max(1,tot))*Math.PI*2;
      return { x: Math.max(0.37,Math.min(0.63,0.5+Math.cos(ang)*0.088*1.15)), y: Math.max(0.37,Math.min(0.63,0.5+Math.sin(ang)*0.088*0.96)) };
    }

    function criarAparencia(prof) {
      return {
        pele: pick(PELES), cab: pick(CABELOS),
        roupa: prof==='fazendeiro'?'#15803D':prof==='garimpeiro'?'#475569':prof==='comerciante'?'#0284C7':'#D97706',
        sec: prof==='fazendeiro'?'#3F6212':prof==='garimpeiro'?'#1E293B':prof==='comerciante'?'#0F172A':'#78350F',
        ac: prof==='fazendeiro'?'chapeu':prof==='garimpeiro'?'capacete':prof==='comerciante'?'avental':'boina'
      };
    }

    function criarCidadao(id, prof, idx, tot, seed, usados, idadeAnos, din, com, pBase, gen) {
      const h = posHome(prof, idx, tot, seed);
      const u = (Math.random()+Math.random())/2, desvio = Math.round(-18+u*40);
      const dinheiro = din ?? (prof==='comerciante'?(120+Math.random()*50):(85+Math.random()*50));
      return {
        id, nome: gerarNome(usados), profissao: prof, ap: criarAparencia(prof),
        nivelCasa: 0, dinheiro, comida: com ?? 2.5,
        graos: prof==='fazendeiro'?8:0, minerio: prof==='garimpeiro'?3:0,
        estoqueLojaComida: prof==='comerciante'?5:0, custoLojaComida: 3.6,
        estoqueLojaBens: prof==='comerciante'?2:0, custoLojaBens: 6.4,
        custoUnitario: prof==='fazendeiro'?1.65:prof==='garimpeiro'?2.1:3.6, margemLucro: 0.15,
        preco_aceitavel: Number((pBase ?? (prof==='fazendeiro'?6.0+Math.random()*2.0:6.8+Math.random()*2.5)).toFixed(2)),
        preco_servico: Number((7+Math.random()*3).toFixed(2)), diasSemComer: 0,
        idadeDias: (idadeAnos ?? (18+Math.floor(Math.random()*19)))*365 + (idadeAnos===0?0:Math.floor(Math.random()*365)),
        expectativaBaseAnos: Number((78*(1+desvio/100)).toFixed(1)),
        expectativaVidaAnos: Number((78*(1+desvio/100)).toFixed(1)), desvioPct: desvio,
        esforco: gen ? gen.esforco : 15+Math.floor(Math.random()*85),
        habilidade: gen ? gen.habilidade : 15+Math.floor(Math.random()*85),
        sorte: Math.floor(Math.random()*101), ambicao: gen ? gen.ambicao : Math.floor(Math.random()*101),
        altruismo: gen ? gen.altruismo : Math.floor(Math.random()*101),
        sexo: gen && gen.sexo ? gen.sexo : (Math.random()<0.5 ? 'F' : 'M'),
        perfilFamiliar: Math.random()<0.5 ? 'Dinastia' : 'Focado',
        paiId: gen ? gen.paiId : null, maeId: gen ? gen.maeId : null, filhosIds: [],
        tier: 'Classe Trabalhadora', tierAnterior: 'Classe Trabalhadora',
        tierNascimento: gen && gen.tierNascimento ? gen.tierNascimento : 'Classe Trabalhadora',
        notificouSelfMade: false,
        empresaId: null, cargo: 'Autônomo', salarioMensal: 0, adiantamentoCiclo: 0,
        beneficioSocialMes: 0, beneficioPrevidenciaMes: 0,
        rendaAutonomaCiclo: 0, rendaAutonomaUltimoMes: 180, diasDesempregado: 0, patrimonio: dinheiro,
        ultimoDiaFilho: -400, filhosGerados: 0, vivo: true, causaMorte: '',
        x: h.x, y: h.y, homeX: h.x, homeY: h.y, targetX: h.x, targetY: h.y,
        foiMercado: false, comprouHoje: false, ultimaAcao: 'Acampamento inicial'
      };
    }

    function criarEmpresa(id, dono, setor, capProp, emp, seed, idxLoja, pf, salOverride) {
      const sal = salOverride || (setor==='fazenda_avancada'?185:setor==='padaria'?195:setor==='mercado'?200:setor==='fabrica'?215:255);
      const pro = Math.round(sal*1.55);
      const pos = setor==='mercado' ? posLoja(idxLoja, Math.max(3,idxLoja+1), seed) : { x: Math.max(0.14,Math.min(0.86,dono.homeX+(Math.random()-0.5)*0.05)), y: Math.max(0.14,Math.min(0.86,dono.homeY+(Math.random()-0.5)*0.05)) };
      const e = {
        id, nome: pick(PREF_EMP[setor])+' '+dono.nome.split(' ')[0], setor, donoId: dono.id,
        caixa: capProp+emp, dividaBanco: emp, salarioBase: sal, proLabore: pro, precoFator: pf || 1.0,
        custoAdminMensal: 0, valorMercado: Math.max(120,(capProp+emp)*1.35),
        receitaCiclo:0, receitaUltimoCiclo:sal*2.5, ciclosPrejuizo:0, vagasAbertas:0, funcs:[],
        x: pos.x, y: pos.y, ativa:true,
        estoqueInsumo: setor==='padaria'?20:setor==='fabrica'?12:setor==='luxo'?8:0,
        custoInsumoMedio: setor==='padaria'?1.85:2.5,
        estoqueProduto: setor==='fazenda_avancada'?18:setor==='padaria'?24:setor==='mercado'?24:setor==='fabrica'?12:8,
        custoUnitario: setor==='fazenda_avancada'?1.65:setor==='padaria'?3.15:setor==='mercado'?3.65:setor==='fabrica'?5.4:9.2,
        estoqueBens: setor==='mercado'?10:0, custoUnitarioBens: 6.4, margemLucro: 0.15, encalheDias: 0
      };
      dono.empresaId = id; dono.cargo = 'Dono / CEO'; dono.salarioMensal = pro;
      if (setor==='mercado') { dono.profissao='comerciante'; dono.ap=criarAparencia('comerciante'); }
      return e;
    }

    function calcMetaFecundidade(mulher, precoAtual, escPct) {
      const v = ((mulher.id * 37) % 100) / 100;
      const vivos = state.cidadaos.filter(c=>c.vivo);
      const dinPC = vivos.reduce((s,c)=>s+c.dinheiro,0) / Math.max(1, vivos.length);
      const indMon = Math.max(1.0, dinPC / Math.max(80, state.dinheiroPerCapitaBase || 110));
      const pReal = precoAtual / Math.max(1, indMon);
      const crise = escPct >= 15 || pReal >= 7.2 || (state.congelamento && escPct >= 10);
      if (mulher.tier === 'Base da Pirâmide') {
        if (mulher.habilidade >= 65) return Number((1.5 + v * 0.5).toFixed(2));
        if (mulher.habilidade >= 48) return Number(((4.5 - ((mulher.habilidade - 48) / 17) * 2.7) + v * 0.6).toFixed(2));
        if (mulher.habilidade < 20 || crise) return Number((7.0 + v * 4.0).toFixed(2));
        return Number((4.0 + v * 2.0).toFixed(2));
      }
      if (mulher.tier === 'Elite' || mulher.tier === 'Magnatas') {
        return mulher.perfilFamiliar === 'Dinastia' ? Number((4.0 + v * 3.0).toFixed(2)) : (v < 0.45 ? 0 : 1);
      }
      const fEsf = 1 - Math.max(0, Math.min(1, mulher.esforco / 100));
      return Number((1.4 + fEsf * 0.4 + v * 0.1).toFixed(2));
    }

    function calcTaxaFecundidade(vivos, precoAtual, escPct) {
      const mF = vivos.filter(c => c.sexo==='F' && c.idadeDias/365>=18 && c.idadeDias/365<=45);
      const grp = mF.length ? mF : vivos.filter(c=>c.sexo==='F');
      if (!grp.length) return 0;
      const soma = grp.reduce((s,m)=>s+Math.max(m.filhosGerados, calcMetaFecundidade(m, precoAtual, escPct)),0);
      return Number((soma / grp.length).toFixed(2));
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
        if (atualizarAnt) {
          const d = ORDEM[nt]-ORDEM[c.tierAnterior]; if (d>0) sub++; else if (d<0) cai++;
          if (c.tierNascimento==='Base da Pirâmide' && !c.notificouSelfMade && (nt==='Elite'||nt==='Magnatas')) {
            c.notificouSelfMade = true;
            addLog('Mobilidade','#34d399','Dia '+state.dia+': Circulação das Elites ("Self-Made") — '+c.nome+', nascido(a) na Base, alcançou '+nt+'!');
          }
        }
        c.tier = nt;
      }
      const den = Math.max(1, tot);
      return { t1:Number((s1/den*100).toFixed(1)), t10:Number((s10/den*100).toFixed(1)), ma:Number((sMA/den*100).toFixed(1)), tr:Number((sTr/den*100).toFixed(1)), bs:Number((sBs/den*100).toFixed(1)), sub, cai };
    }

    function resetSim() {
      const seed = Math.floor(Math.random()*900000)+100000, usados = new Set(), cidadaos = [];
      let nextId = 1;
      for (let i=0;i<20;i++) cidadaos.push(criarCidadao(nextId++,'fazendeiro',i,20,seed,usados));
      for (let i=0;i<25;i++) cidadaos.push(criarCidadao(nextId++,'artesao',i,25,seed,usados));
      for (let i=0;i<12;i++) cidadaos.push(criarCidadao(nextId++,'comerciante',i,12,seed,usados));
      for (let i=0;i<3;i++) cidadaos.push(criarCidadao(nextId++,'garimpeiro',i,3,seed,usados));
      const empresas = []; let nextEmpId = 1, lojaIdx = 0;
      ['fazenda_avancada','padaria','padaria','padaria','fabrica','luxo','mercado','mercado','mercado'].forEach(setor => {
        const pref = setor==='fazenda_avancada'?'fazendeiro':setor==='mercado'?'comerciante':'artesao';
        const d = cidadaos.filter(c=>!c.empresaId&&c.profissao===pref).sort((a,b)=>(b.ambicao+b.sorte)-(a.ambicao+a.sorte))[0];
        if (!d) return; d.dinheiro+=240; const cp = Math.min(d.dinheiro*0.55,170); d.dinheiro-=cp;
        empresas.push(criarEmpresa(nextEmpId++, d, setor, cp, 220, seed, setor==='mercado'?lojaIdx++:0, 1.0));
      });
      for (const e of empresas) {
        const vg = (e.setor==='padaria'||e.setor==='fazenda_avancada')?3:e.setor==='mercado'?1:2;
        const sp = e.setor==='fazenda_avancada'?'fazendeiro':e.setor==='mercado'?'comerciante':'artesao';
        const cSet = cidadaos.filter(c=>!c.empresaId && c.profissao===sp).sort((a,b)=>(b.sorte+Math.random()*35)-(a.sorte+Math.random()*35));
        for (let v=0;v<vg&&cSet.length;v++) { const w = cSet.shift(); w.empresaId=e.id; w.cargo='Operário'; w.salarioMensal=e.salarioBase; w.dinheiro+=Math.round(e.salarioBase*0.35); e.funcs.push(w.id); w.ultimaAcao='Contratado por '+e.nome; }
      }
      const livInit = cidadaos.filter(c=>!c.empresaId && c.profissao==='artesao');
      for (let i=0;i<Math.min(4,livInit.length);i++) { livInit[i].cargo='Desempregado'; livInit[i].dinheiro+=60; livInit[i].ultimaAcao='Procurando vaga'; }
      const assInit = cidadaos.filter(c=>c.empresaId && c.cargo!=='Dono / CEO' && c.cargo!=='Autônomo' && c.cargo!=='Desempregado');
      const salInit = assInit.length ? Math.round(assInit.reduce((s,c)=>s+c.salarioMensal,0)/assInit.length) : 0;
      const desInit = Number(((cidadaos.filter(c=>c.cargo==='Desempregado').length/cidadaos.length)*100).toFixed(1));
      const din0 = cidadaos.reduce((s,c)=>s+c.dinheiro,0);
      const dinPC0 = Math.max(80, din0 / Math.max(1, cidadaos.length));
      state = { seed, dia:0, cidadaos, empresas, nextId, nextEmpId, mortesFome:0, mortesVelhice:0, nascimentos:0, diasNascimentos:[], taxaNatalidadePct:0, taxaFecundidade:3.2, dinheiroPerCapitaBase:dinPC0, ultimoDiaImigracao:-999, salarioMedio:salInit, salarioMedioPrivado:salInit||195, taxaDesemp:desInit, totalOuroGarimpado:0, falencias:0, subiram:0, cairam:0, ultSub:0, ultCai:0, imposto:Number(document.getElementById('taxSlider').value||0), caixa:0, arrecCiclo:0, arrecUltMes:0, totalObras:0, reservaBanco:600, divida:0, credito:empresas.reduce((s,e)=>s+e.dividaBanco,0), congelamento:false, tamanhoPoliticaPct:Number(document.getElementById('polSizeSlider').value||0), salarioPoliticoPct:Number(document.getElementById('polWageSlider').value||0), metaFuncionalismoPct:Number(document.getElementById('servMetaSlider').value||0), premioPublicoPct:Number(document.getElementById('servPremSlider').value||0), modoSocial:'desligado', beneficioSocialPct:Number(document.getElementById('socBenSlider').value||0), previdenciaPct:Number(document.getElementById('prevSlider').value||0), saudePct:Number(document.getElementById('saudeSlider').value||0), eduPct:Number(document.getElementById('eduSlider').value||0), infraPct:Number(document.getElementById('infraSlider').value||0), ultimoDiaEleicao:-999, orcamento:{dia:0,arrec:0,pol:0,serv:0,soc:0,prev:0,saude:0,edu:0,infra:0,juros:0,total:0,saldo:0,divMes:0,impMes:0,nPol:0,nServ:0,nSoc:0,nPrev:0}, precoMedio:4.35, precoGraos:1.95, precoAtacado:3.65, estoqueLojas:98, volume:0, escassezUltima:0, escassezPct:0, rotas:[], historico:[], logs:[{dia:0,tipo:'Demografia',cor:'#10b981',msg:'Sociedade fundada no Estado de Natureza com cadeia produtiva em 3 elos.'}] };
      const d0 = recalcTiers(false);
      let jCnt = 0;
      for (const c of state.cidadaos) {
        c.tierNascimento = c.tier;
        if (c.tier === 'Base da Pirâmide') c.habilidade = Math.max(12, Math.min(42, Math.round(12 + (c.habilidade/100)*30)));
        if (c.cargo !== 'Dono / CEO' && jCnt < 6 && c.id % 9 === 0) { c.idadeDias = (16 + (jCnt%2))*365 + Math.floor(Math.random()*180); jCnt++; }
      }
      state.taxaFecundidade = calcTaxaFecundidade(state.cidadaos, state.precoMedio, 0);
      state.historico.push({ dia:0, preco:4.35, graos:1.95, atac:3.65, pop:60, mortes:0, dinheiro:din0, divida:0, t1:d0.t1, t10:d0.t10, ma:d0.ma, tr:d0.tr, bs:d0.bs, sub:0, cai:0, emp:empresas.length, fal:0 });
      terrainCache=null; selectedId=null; document.getElementById('freezeSwitch').classList.remove('on'); renderAll();
    }

    function addLog(tipo, cor, msg) { state.logs.unshift({ dia:state.dia, tipo, cor, msg }); if (state.logs.length>90) state.logs.length=90; }

    function runOneDay(reg, usados) {
      const vivos = state.cidadaos.filter(c=>c.vivo); if (!vivos.length) return;
      state.dia++; state.rotas=[];
      const vMap = new Map(vivos.map(c=>[c.id,c])), emps = state.empresas.filter(e=>e.ativa), eMap = new Map(emps.map(e=>[e.id,e]));

      const dinTotIni = vivos.reduce((s,x)=>s+x.dinheiro,0), dinPerCap = dinTotIni/Math.max(1,vivos.length);
      const indMon = Math.max(0.85, dinPerCap / Math.max(80, state.dinheiroPerCapitaBase || 110));
      const fatLiqOuro = dinPerCap<state.dinheiroPerCapitaBase*0.72 ? 1.25 : dinPerCap>state.dinheiroPerCapitaBase*1.15 ? 0.0 : dinPerCap>state.dinheiroPerCapitaBase*0.96 ? 0.35 : 0.85;
      const pressMon = indMon;
      const infraFator = 1 + 0.45 * (state.infraPct / 100);
      const fatorCasc = Math.pow(1 + Math.max(0, state.imposto)/100, 3);
      const precoEquil = 4.4 * indMon * fatorCasc;
      const sinalAlta = state.precoMedio > precoEquil * 1.20;
      const assPrivCalc = vivos.filter(c=>c.idadeDias>=16*365&&c.empresaId&&c.cargo!=='Dono / CEO'&&c.cargo!=='Político'&&c.cargo!=='Servidor Público'&&c.cargo!=='Autônomo'&&c.cargo!=='Desempregado');
      const salPrivBase = assPrivCalc.length ? Math.max(80, Math.round(assPrivCalc.reduce((s,c)=>s+c.salarioMensal,0)/assPrivCalc.length)) : Math.max(120, Math.round(195 * Math.max(0.85, indMon)));
      state.salarioMedioPrivado = salPrivBase;
      const custoTrab1 = Math.min(2.45 * indMon, Math.max(1.55 * indMon, ((salPrivBase||195)/30)*0.30));

      const fazAut = vivos.filter(c=>c.profissao==='fazendeiro'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const artAut = vivos.filter(c=>c.profissao==='artesao'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const comAut = vivos.filter(c=>c.profissao==='comerciante'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const garAtv = vivos.filter(c=>c.profissao==='garimpeiro'&&!c.empresaId&&c.cargo==='Autônomo'&&c.idadeDias>=16*365);
      const mercs = emps.filter(e=>e.setor==='mercado');
      const trabCom = fazAut.length + emps.filter(e=>e.setor==='fazenda_avancada').reduce((s,e)=>s+e.funcs.length+1,0);
      const razao = trabCom/Math.max(1,vivos.length);
      const escReal = state.escassezUltima >= Math.max(2, Math.round(vivos.length*0.06));
      if ((razao<0.20 || escReal || sinalAlta) && artAut.length) {
        const qtdM = sinalAlta || escReal ? Math.min(3, artAut.length) : 1;
        const cands = [...artAut].sort((a,b)=>a.dinheiro-b.dinheiro);
        for (let k=0;k<qtdM;k++){const mg=cands[k]; mg.profissao='fazendeiro'; mg.ap=criarAparencia('fazendeiro'); mg.custoUnitario=Number((1.65*indMon).toFixed(2)); const nh=posHome('fazendeiro',mg.id,vivos.length,state.seed); mg.homeX=nh.x; mg.homeY=nh.y; mg.ultimaAcao='Migrou para Grãos (Elo 1)';}
      } else if (razao>0.32 && !escReal && !sinalAlta && fazAut.length>6 && state.dia%3===0) {
        const mg=[...fazAut].sort((a,b)=>b.dinheiro-a.dinheiro)[0];
        if (mg){mg.profissao='artesao';mg.ap=criarAparencia('artesao');const nh=posHome('artesao',mg.id,vivos.length,state.seed);mg.homeX=nh.x;mg.homeY=nh.y;mg.ultimaAcao='Migrou para Artesão';}
      } else if (comAut.length+mercs.length < Math.max(5,Math.round(vivos.length*0.14)) && artAut.length>2 && state.dia%3===0) {
        const mg=artAut.sort((a,b)=>b.dinheiro-a.dinheiro)[0];
        if (mg && mg.dinheiro>state.precoAtacado*3) { mg.profissao='comerciante'; mg.ap=criarAparencia('comerciante'); const nh=posHome('comerciante',mg.id,8,state.seed); mg.homeX=nh.x; mg.homeY=nh.y; mg.ultimaAcao='Abriu banca na praça (Elo 3)'; }
      }
      for (const c of vivos) {
        if (!c.empresaId && c.idadeDias>=16*365 && c.diasSemComer>=2 && (c.cargo!=='Desempregado'||c.diasDesempregado>=45) && c.dinheiro<Math.max(4,state.precoMedio*1.1) && c.profissao!=='fazendeiro') {
          c.cargo='Autônomo'; c.diasDesempregado=0; c.profissao='fazendeiro'; c.ap=criarAparencia('fazendeiro');
          const nh=posHome('fazendeiro',c.id,vivos.length,state.seed); c.homeX=nh.x; c.homeY=nh.y;
        }
        if (c.idadeDias<16*365 && c.comida<0.8) {
          const p=[c.paiId?vMap.get(c.paiId):null, c.maeId?vMap.get(c.maeId):null].filter(Boolean).sort((a,b)=>(b.comida+b.dinheiro)-(a.comida+a.dinheiro))[0];
          if (p && p.comida>=1.5){p.comida-=0.5;c.comida+=0.5;}
          else if (p && p.profissao==='fazendeiro' && p.graos>=2){p.graos--;c.comida+=1;}
          else { const falt=Math.max(0,Math.max(4.5,state.precoMedio*1.35)-c.dinheiro); if (falt>0.1 && p && p.dinheiro>falt+state.precoMedio*1.1){p.dinheiro-=falt;c.dinheiro+=falt;} }
        }
      }

      function removerDeEmp(c) {
        if (!c.empresaId) return;
        const em = eMap.get(c.empresaId);
        if (em) {
          if (c.cargo==='Dono / CEO' && em.donoId===c.id) {
            em.funcs = em.funcs.filter(id=>id!==c.id && vMap.has(id));
            if (em.funcs.length) { const nid=em.funcs.shift(); em.donoId=nid; vMap.get(nid).cargo='Dono / CEO'; vMap.get(nid).salarioMensal=em.proLabore; }
            else em.ativa=false;
          } else em.funcs = em.funcs.filter(id=>id!==c.id);
        }
        c.empresaId=null; c.adiantamentoCiclo=0; c.diasDesempregado=0;
      }

      // Phase 2: Politicians & Concurso Publico
      const adultos18 = vivos.filter(c=>c.idadeDias>=18*365);
      const metaPol = state.tamanhoPoliticaPct>0 ? Math.max(1, Math.round(vivos.length*(state.tamanhoPoliticaPct/100))) : 0;
      const salPol = Math.max(20, Math.round(salPrivBase*(1+state.salarioPoliticoPct/100)));
      const polAtuais = vivos.filter(c=>c.cargo==='Político');
      if (metaPol===0 && polAtuais.length) { polAtuais.forEach(p=>{p.cargo='Autônomo';p.salarioMensal=0;}); }
      else if (metaPol>0 && (state.dia-state.ultimoDiaEleicao>=90 || polAtuais.length!==metaPol)) {
        state.ultimoDiaEleicao = state.dia;
        if (polAtuais.length > metaPol) { polAtuais.sort((a,b)=>a.ambicao-b.ambicao).slice(0,polAtuais.length-metaPol).forEach(p=>{p.cargo='Autônomo';p.salarioMensal=0;}); }
        else if (polAtuais.length < metaPol) {
          const vagas = metaPol - polAtuais.length;
          const cand = adultos18.filter(c=>c.cargo!=='Político'&&c.cargo!=='Servidor Público').sort((a,b)=>(b.ambicao*1.3+b.sorte*0.5)-(a.ambicao*1.3+a.sorte*0.5));
          for (let i=0;i<vagas&&i<cand.length;i++) { removerDeEmp(cand[i]); cand[i].cargo='Político'; cand[i].salarioMensal=salPol; cand[i].ultimaAcao='Eleito Político ($'+salPol+'/mês)'; }
        }
        vivos.filter(c=>c.cargo==='Político').forEach(p=>p.salarioMensal=salPol);
      }

      const ativos16 = vivos.filter(c=>c.idadeDias>=16*365);
      const metaServ = state.metaFuncionalismoPct>0 ? Math.max(1, Math.round(ativos16.length*(state.metaFuncionalismoPct/100))) : 0;
      const salServ = Math.max(30, Math.round(salPrivBase*(1+state.premioPublicoPct/100)));
      const servAtuais = vivos.filter(c=>c.cargo==='Servidor Público');
      if (metaServ===0 && servAtuais.length) { servAtuais.forEach(s=>{s.cargo='Autônomo';s.salarioMensal=0;}); }
      else if (servAtuais.length>metaServ) { servAtuais.sort((a,b)=>a.habilidade-b.habilidade).slice(0,servAtuais.length-metaServ).forEach(s=>{s.cargo='Autônomo';s.salarioMensal=0;}); }
      else if (servAtuais.length<metaServ && state.dia%5===0) {
        const vagas = metaServ - servAtuais.length;
        const cand = adultos18.filter(c=>{
          if (c.cargo==='Político'||c.cargo==='Servidor Público') return false;
          if (state.premioPublicoPct>0) return (c.habilidade+c.ambicao)>=95 || c.cargo==='Desempregado' || c.altruismo>=60;
          return c.altruismo>=65 || c.cargo==='Desempregado' || c.tier==='Base da Pirâmide';
        }).sort((a,b)=>(b.habilidade+b.sorte*0.4)-(a.habilidade+a.sorte*0.4));
        for (let i=0;i<vagas&&i<cand.length;i++) { removerDeEmp(cand[i]); cand[i].cargo='Servidor Público'; cand[i].salarioMensal=salServ; cand[i].ultimaAcao='Aprovado em Concurso ($'+salServ+'/mês)'; }
      }
      vivos.filter(c=>c.cargo==='Servidor Público').forEach(s=>s.salarioMensal=salServ);

      const multUrg = (sinalAlta || escReal) ? 1.28 : 1.0;
      for (const c of vivos) {
        c.foiMercado=false; c.comprouHoje=false; c.idadeDias++;
        if (state.eduPct>0 && c.idadeDias<18*365 && state.dia%30===0) {
          const g = (c.tier==='Base da Pirâmide'?2.4:1.1)*(state.eduPct/100);
          c.habilidade = Math.min(98, Math.round(c.habilidade + g));
        }
        if (c.idadeDias===16*365) { const b=Math.random()<0.70; c.cargo=b?'Desempregado':'Autônomo'; c.diasDesempregado=0; }
        if (c.cargo==='Desempregado') { c.diasDesempregado++; if (c.diasDesempregado>=90){c.cargo='Autônomo';c.diasDesempregado=0;} }
        if (!c.empresaId && c.cargo==='Autônomo' && c.profissao==='fazendeiro' && c.idadeDias>=16*365) {
          c.custoUnitario = Number((custoTrab1*(1.08-(c.habilidade/100)*0.20)).toFixed(2));
          const fe = c.graos>=28?0.45:c.graos>=16?0.85:1.15;
          c.graos = Math.min(42, c.graos + Math.max(3, Math.round((4.5+(c.esforco/100)*2.5)*fe*multUrg)));
        } else if (!c.empresaId && c.cargo==='Autônomo' && c.profissao==='garimpeiro' && c.idadeDias>=16*365) {
          c.custoUnitario = Number((custoTrab1*1.25).toFixed(2));
          c.minerio = Math.min(12, c.minerio + (Math.random()<0.7?2:1));
          const ouro = Number(((0.10+(c.esforco/100)*0.14)*fatLiqOuro).toFixed(2));
          if (ouro>0) { c.dinheiro+=ouro; c.rendaAutonomaCiclo+=ouro; state.totalOuroGarimpado+=ouro; }
        }
      }

      for (const e of emps) {
        e.funcs = e.funcs.filter(id=>vMap.has(id));
        if (!vMap.has(e.donoId)) { if (e.funcs.length) { const nid=e.funcs.shift(); e.donoId=nid; vMap.get(nid).cargo='Dono / CEO'; vMap.get(nid).salarioMensal=e.proLabore; } else { e.ativa=false; continue; } }
        if (e.setor==='fazenda_avancada') {
          const mems=[vMap.get(e.donoId),...e.funcs.map(id=>vMap.get(id))].filter(Boolean);
          if (!mems.length) continue;
          const esc=mems.length>5?Math.max(0.65,1-(mems.length-5)*0.05):1.0;
          let pt=0; for(const m of mems) pt+=(0.80+m.esforco/115)*(0.80+m.habilidade/135); pt*=esc*infraFator*multUrg;
          const g=Math.min(Math.max(0,Math.max(42,mems.length*12)-e.estoqueProduto), Math.max(6,Math.round(pt*6.5)));
          if (g>0) {
            const fd=(e.proLabore+e.funcs.reduce((s,id)=>s+(vMap.get(id)?.salarioMensal||0),0))/30;
            e.custoUnitario=avgCost(e.estoqueProduto,e.custoUnitario,g,Math.max(1.60*indMon,Math.min(2.55*indMon,fd/Math.max(5,pt*6.5))));
            e.estoqueProduto+=g;
          }
        }
      }

      // B2B Stage 1 (Elo 1 -> Elo 2)
      const ofGr=[], ofMin=[];
      for (const c of vivos) {
        if (!c.empresaId&&c.cargo==='Autônomo'&&c.profissao==='fazendeiro'&&c.graos>=1) ofGr.push({tipo:'graos',ag:c,emp:null,ini:c.graos,rest:c.graos,...calcPreco(c.custoUnitario,c.margemLucro,state.imposto)});
        else if (!c.empresaId&&c.cargo==='Autônomo'&&c.profissao==='garimpeiro'&&c.minerio>=1) ofMin.push({tipo:'minerio',ag:c,emp:null,ini:c.minerio,rest:c.minerio,...calcPreco(c.custoUnitario,c.margemLucro,state.imposto)});
      }
      for (const e of emps) if (e.ativa&&e.setor==='fazenda_avancada'&&e.estoqueProduto>=1&&vMap.has(e.donoId)) ofGr.push({tipo:'graos',ag:vMap.get(e.donoId),emp:e,ini:e.estoqueProduto,rest:e.estoqueProduto,...calcPreco(e.custoUnitario,e.margemLucro,state.imposto)});
      ofGr.sort((a,b)=>a.preco-b.preco+(Math.random()-0.5)*0.22); ofMin.sort((a,b)=>a.preco-b.preco);

      let sGV=0, sGU=0;
      const emp2 = emps.filter(e=>e.ativa&&vMap.has(e.donoId)&&(e.setor==='padaria'||e.setor==='fabrica'||e.setor==='luxo'));
      for (const e of emp2) {
        const mc = e.funcs.length+1;
        if (e.estoqueProduto >= Math.max(24, mc*10)) { e.encalheDias++; continue; }
        const need = Math.max(0, Math.floor((e.setor==='padaria'?Math.max(20,mc*9):Math.max(8,mc*4))-e.estoqueInsumo));
        const lst = e.setor==='padaria' ? ofGr : (ofMin.length?ofMin:ofGr);
        for (let k=0;k<need;k++) {
          const of=lst.find(o=>o.rest>=1&&e.caixa>=o.preco); if(!of) break;
          e.caixa-=of.preco; e.custoInsumoMedio=avgCost(e.estoqueInsumo,e.custoInsumoMedio,1,of.preco); e.estoqueInsumo++;
          if (of.emp){of.emp.caixa+=of.base;of.emp.receitaCiclo+=of.base;of.emp.estoqueProduto=Math.max(0,of.emp.estoqueProduto-1);}
          else {of.ag.dinheiro+=of.base;of.ag.rendaAutonomaCiclo+=of.base;if(of.tipo==='graos')of.ag.graos--;else of.ag.minerio--;}
          of.rest--; state.caixa+=of.imp; state.arrecCiclo+=of.imp;
          if (of.tipo==='graos'){sGV+=of.preco;sGU++;}
          if (state.rotas.filter(r=>r.t==='ins').length<7) state.rotas.push({fx:of.emp?of.emp.x:of.ag.homeX,fy:of.emp?of.emp.y:of.ag.homeY,tx:e.x,ty:e.y,t:'ins'});
        }
      }
      const maxM1 = Math.min(1.65, 0.65+Math.max(0,indMon-1)*0.45);
      for (const o of [...ofGr,...ofMin]) {
        const vend=o.ini-o.rest, sr=vend/Math.max(1,o.ini), cur=o.emp?o.emp.margemLucro:o.ag.margemLucro;
        let nm = cur;
        if (o.rest===0 && vend>0) nm = Math.min(maxM1, cur+(indMon>1.15?0.05:0.03));
        else if (o.rest>=5 && sr<0.50) {
          const ct = 0.10 + Math.min(0.10, (1-sr)*0.12);
          nm = Math.max(0.02, (1+cur)*(1-ct)-1);
          if (o.emp) o.emp.custoUnitario = Number(Math.max(1.60*indMon, o.emp.custoUnitario*0.90+custoTrab1*0.10).toFixed(2));
        }
        if (o.emp) o.emp.margemLucro=Number(nm.toFixed(3)); else o.ag.margemLucro=Number(nm.toFixed(3));
      }

      // Elo 2 Transformation
      for (const e of emp2) {
        const mems=[vMap.get(e.donoId),...e.funcs.map(id=>vMap.get(id))].filter(Boolean);
        if (!mems.length) continue;
        const esc=mems.length>6?Math.max(0.68,1-(mems.length-6)*0.04):1.0;
        let pt=0; for(const m of mems) pt+=(0.80+m.esforco/115)*(0.80+m.habilidade/135); pt*=esc*infraFator*(e.setor==='padaria'?multUrg:1.0);
        const cap = e.setor==='padaria'?Math.max(10,Math.round(pt*6.8)):e.setor==='fabrica'?Math.max(3,Math.round(pt*2.8)):Math.max(2,Math.round(pt*2.0));
        const q = Math.min(Math.max(0,Math.round(Math.max(28,mems.length*11)*infraFator)-e.estoqueProduto), cap, Math.floor(e.estoqueInsumo));
        if (q>=1) {
          const fd=(e.proLabore+e.funcs.reduce((s,id)=>s+(vMap.get(id)?.salarioMensal||0),0))/30;
          e.custoUnitario=avgCost(e.estoqueProduto,e.custoUnitario,q,e.custoInsumoMedio+Math.max(1.45*indMon,Math.min(2.7*indMon,fd/Math.max(5,cap))));
          e.estoqueProduto+=q; e.estoqueInsumo-=q;
        }
      }

      // B2B Stage 2 (Elo 2 -> Elo 3)
      const ofPad=[], ofFab=[];
      for (const e of emp2) if (e.estoqueProduto>=1) {
        const o={emp:e,ini:Math.floor(e.estoqueProduto),rest:Math.floor(e.estoqueProduto),...calcPreco(e.custoUnitario,e.margemLucro,state.imposto)};
        if (e.setor==='padaria') ofPad.push(o); else ofFab.push(o);
      }
      ofPad.sort((a,b)=>a.preco-b.preco); ofFab.sort((a,b)=>a.preco-b.preco);
      let sAV=0, sAU=0;
      const demLoja = vivos.length / Math.max(1, mercs.length + comAut.length);
      for (const l of mercs) {
        const need=Math.max(0,Math.floor(Math.max(10,Math.round(demLoja*1.25*infraFator))-l.estoqueProduto));
        for (let k=0;k<need;k++) {
          const of=ofPad.find(o=>o.rest>=1&&l.caixa>=o.preco&&(!state.congelamento||o.preco<=PRECO_TETO)); if(!of) break;
          l.caixa-=of.preco; l.custoUnitario=avgCost(l.estoqueProduto,l.custoUnitario,1,of.preco+0.38*indMon); l.estoqueProduto++;
          of.emp.caixa+=of.base; of.emp.receitaCiclo+=of.base; of.emp.estoqueProduto--; of.rest--;
          state.caixa+=of.imp; state.arrecCiclo+=of.imp; sAV+=of.preco; sAU++;
          if (k===0&&state.rotas.filter(r=>r.t==='ata').length<7) state.rotas.push({fx:of.emp.x,fy:of.emp.y,tx:l.x,ty:l.y,t:'ata'});
        }
        const needB=Math.max(0,Math.floor(Math.max(4,(l.funcs.length+1)*5)-l.estoqueBens));
        for (let k=0;k<needB;k++) {
          const of=ofFab.find(o=>o.rest>=1&&l.caixa>=o.preco*1.15); if(!of) break;
          l.caixa-=of.preco; l.custoUnitarioBens=avgCost(l.estoqueBens,l.custoUnitarioBens,1,of.preco); l.estoqueBens++;
          of.emp.caixa+=of.base; of.emp.receitaCiclo+=of.base; of.emp.estoqueProduto--; of.rest--;
          state.caixa+=of.imp; state.arrecCiclo+=of.imp;
        }
      }
      for (const c of comAut) {
        const need=Math.max(0,Math.floor(Math.max(4,Math.round(demLoja*1.05))-c.estoqueLojaComida));
        for (let k=0;k<need;k++) {
          const of=ofPad.find(o=>o.rest>=1&&c.dinheiro>=o.preco+state.precoMedio&&(!state.congelamento||o.preco<=PRECO_TETO)); if(!of) break;
          c.dinheiro-=of.preco; c.custoLojaComida=avgCost(c.estoqueLojaComida,c.custoLojaComida,1,of.preco+0.34*indMon); c.estoqueLojaComida++;
          of.emp.caixa+=of.base; of.emp.receitaCiclo+=of.base; of.emp.estoqueProduto--; of.rest--;
          state.caixa+=of.imp; state.arrecCiclo+=of.imp; sAV+=of.preco; sAU++; c.foiMercado=true;
          if (k===0&&state.rotas.filter(r=>r.t==='ata').length<7) state.rotas.push({fx:of.emp.x,fy:of.emp.y,tx:c.homeX,ty:c.homeY,t:'ata'});
        }
      }
      const maxM2 = Math.min(1.85, 0.75+Math.max(0,indMon-1)*0.50);
      for (const o of [...ofPad,...ofFab]) {
        const vend=o.ini-o.rest, tv=vend/Math.max(1,o.ini), mc=o.emp.funcs.length+1;
        if (o.rest===0&&vend>0){o.emp.margemLucro=Number(Math.min(maxM2,o.emp.margemLucro+(indMon>1.15?0.055:0.035)).toFixed(3));o.emp.encalheDias=Math.max(0,o.emp.encalheDias-1);}
        else if (tv>=0.52){o.emp.encalheDias=Math.max(0,o.emp.encalheDias-1);}
        else if (o.rest>=4){
          const ct=0.10+Math.min(0.10,(1-tv)*0.12);
          o.emp.margemLucro=Number(Math.max(0.02,(1+o.emp.margemLucro)*(1-ct)-1).toFixed(3));
          if(o.rest>=mc*3&&tv<0.45){o.emp.encalheDias++; const crp=Math.max(2.95*indMon,(o.emp.custoInsumoMedio||1.75*indMon)+1.45*indMon); if(o.emp.setor==='padaria'&&o.emp.custoUnitario>crp*1.15)o.emp.custoUnitario=Number((o.emp.custoUnitario*0.88+crp*0.12).toFixed(2));}
        }
      }

      // B2C Retail Market (Elo 3 -> Citizens)
      const vend=[]; const taxa=Math.max(0,state.imposto/100);
      for (const l of mercs) if (l.estoqueProduto>=1 && vMap.has(l.donoId)) {
        const c=calcPreco(l.custoUnitario,l.margemLucro,state.imposto), p=state.congelamento?Math.min(c.preco,PRECO_TETO):c.preco, b=p/(1+taxa);
        vend.push({ag:vMap.get(l.donoId),emp:l,x:l.x,y:l.y,ini:Math.floor(l.estoqueProduto),rest:Math.floor(l.estoqueProduto),p:Number(p.toFixed(2)),b,imp:p-b});
      }
      for (const c of comAut) if (c.estoqueLojaComida>=1) {
        const cl=calcPreco(c.custoLojaComida,c.margemLucro,state.imposto), p=state.congelamento?Math.min(cl.preco,PRECO_TETO):cl.preco, b=p/(1+taxa);
        vend.push({ag:c,emp:null,x:c.homeX,y:c.homeY,ini:Math.floor(c.estoqueLojaComida),rest:Math.floor(c.estoqueLojaComida),p:Number(p.toFixed(2)),b,imp:p-b});
      }
      vend.sort((a,b)=>a.p-b.p);
      const comp=[]; for (const c of vivos) if (c.comida<1) {
        if (c.profissao==='fazendeiro'&&!c.empresaId&&c.graos>=2&&c.dinheiro<state.precoMedio*1.25){c.graos--;c.comida++;c.ultimaAcao='Consumiu grãos';continue;}
        comp.push({ag:c,des:(state.congelamento&&c.dinheiro>PRECO_TETO*2.5)?2:1,got:0}); c.foiMercado=true;
      }
      comp.sort(()=>Math.random()-0.5);

      let totV=0, totU=0;
      for (let pass=0;pass<2;pass++) for (const cp of comp) {
        if ((pass===0&&cp.got>=1)||(pass===1&&cp.got>=cp.des)) continue;
        const c=cp.ag; if (c.comida>=4) continue;
        const fc = c.diasSemComer>=2?0.85:c.diasSemComer>=1?0.52:0.30;
        const lim = state.congelamento ? Math.min(PRECO_TETO,c.dinheiro) : Math.max(c.preco_aceitavel, c.dinheiro*fc);
        const v=vend.find(x=>x.rest>=1&&x.p<=lim&&c.dinheiro>=x.p);
        if (v) {
          c.dinheiro-=v.p; c.comida++; c.comprouHoje=true;
          c.preco_aceitavel = v.p>c.preco_aceitavel ? Number(v.p.toFixed(2)) : Number((c.preco_aceitavel*0.92+v.p*0.08).toFixed(2));
          if (v.emp){v.emp.caixa+=v.b;v.emp.receitaCiclo+=v.b;v.emp.estoqueProduto--;}
          else {v.ag.dinheiro+=v.b;v.ag.rendaAutonomaCiclo+=v.b;v.ag.estoqueLojaComida--;}
          state.caixa+=v.imp; state.arrecCiclo+=v.imp; v.rest--; cp.got++;
          cp.lx=v.x; cp.ly=v.y; totV+=v.p; totU++;
          if (state.rotas.filter(r=>r.t==='var').length<8&&Math.random()<0.35) state.rotas.push({fx:v.x,fy:v.y,tx:c.homeX,ty:c.homeY,t:'var'});
        }
      }
      let sem=0;
      for (const cp of comp) {
        if (!cp.got){ sem++; const teto=Math.max(12*indMon*fatorCasc,cp.ag.dinheiro*0.65); cp.ag.preco_aceitavel=Number(Math.min(teto,Math.max(cp.ag.preco_aceitavel*1.08,cp.ag.dinheiro*0.40)).toFixed(2)); cp.ag.ultimaAcao='Sem compra · teto $'+cp.ag.preco_aceitavel.toFixed(2); }
        else { cp.ag.ultimaAcao='Comprou na praça'; if(cp.lx!==undefined){cp.ag.targetX=cp.lx+(Math.random()-0.5)*0.025;cp.ag.targetY=cp.ly+(Math.random()-0.5)*0.025;} }
      }
      const maxM3 = Math.min(2.10, 0.90+Math.max(0,indMon-1)*0.55);
      const medL = comp.length ? comp.reduce((s,cp)=>s+Math.max(cp.ag.preco_aceitavel,cp.ag.dinheiro*0.30),0)/comp.length : state.precoMedio;
      const crV = Math.max(3.50*indMon, state.precoAtacado||3.65*indMon);
      for (const v of vend) {
        const vendU=v.ini-v.rest, tv=vendU/Math.max(1,v.ini), gap=medL>v.p*1.15?0.09:0.04, boost=indMon>1.15?Math.max(0.08,gap):gap;
        if (v.rest===0&&vendU>0){ if(v.emp){v.emp.margemLucro=Number(Math.min(maxM3,v.emp.margemLucro+boost).toFixed(3));v.emp.encalheDias=Math.max(0,v.emp.encalheDias-1);} else v.ag.margemLucro=Number(Math.min(maxM3,v.ag.margemLucro+boost).toFixed(3)); }
        else if (tv>=0.55){ if(medL>v.p*1.25&&indMon>1.12){if(v.emp)v.emp.margemLucro=Number(Math.min(maxM3,v.emp.margemLucro+0.04).toFixed(3));else v.ag.margemLucro=Number(Math.min(maxM3,v.ag.margemLucro+0.04).toFixed(3));} if(v.emp)v.emp.encalheDias=Math.max(0,v.emp.encalheDias-1); }
        else if (v.rest>=3){
          const ct=0.10+Math.min(0.10,(1-tv)*0.12);
          if(v.emp){v.emp.margemLucro=Number(Math.max(0.02,(1+v.emp.margemLucro)*(1-ct)-1).toFixed(3));if(v.rest>=4&&v.emp.custoUnitario>crV*1.15)v.emp.custoUnitario=Number((v.emp.custoUnitario*0.88+crV*0.12).toFixed(2));if(v.rest>=6&&tv<0.45)v.emp.encalheDias++;}
          else {v.ag.margemLucro=Number(Math.max(0.02,(1+v.ag.margemLucro)*(1-ct)-1).toFixed(3));if(v.ag.custoLojaComida>crV*1.15)v.ag.custoLojaComida=Number((v.ag.custoLojaComida*0.88+crV*0.12).toFixed(2));}
        }
      }

      const pMed = totU>0?totV/totU : (vend.length?vend.reduce((s,v)=>s+v.p,0)/vend.length:state.precoMedio);
      state.precoGraos = Number((sGU>0?sGV/sGU:(ofGr.length?ofGr.reduce((s,o)=>s+o.preco,0)/ofGr.length:state.precoGraos)).toFixed(2));
      state.precoAtacado = Number((sAU>0?sAV/sAU:(ofPad.length?ofPad.reduce((s,o)=>s+o.preco,0)/ofPad.length:state.precoAtacado)).toFixed(2));

      // Retail Goods
      const dap = state.dia%30===0?1:30-(state.dia%30);
      for (const c of vivos) {
        if (c.idadeDias<16*365) continue;
        const res=pMed*(c.empresaId?Math.min(20,dap+2):3.2);
        const lj=mercs.find(m=>m.estoqueBens>=1); if(!lj) break;
        const cb=calcPreco(lj.custoUnitarioBens,lj.margemLucro,state.imposto);
        if (c.dinheiro>res+cb.preco*1.1 && Math.random()<(c.tier==='Base da Pirâmide'?0.28:0.65)) {
          c.dinheiro-=cb.preco; lj.caixa+=cb.base; lj.receitaCiclo+=cb.base; lj.estoqueBens--; state.caixa+=cb.imp; state.arrecCiclo+=cb.imp;
        }
      }

      // Day 30 Priority Public Budget, Payroll & Debt Rollover
      if (state.dia%30===0) {
        const arrecMes = Number(state.arrecCiclo.toFixed(2));
        state.arrecUltMes = arrecMes; state.arrecCiclo = 0;
        for (const c of vivos){c.rendaAutonomaUltimoMes=Number(c.rendaAutonomaCiclo.toFixed(2));c.rendaAutonomaCiclo=0;c.beneficioSocialMes=0;c.beneficioPrevidenciaMes=0;}
        for (const e of emps) {
          if (!e.ativa) continue; const d=vMap.get(e.donoId); if(!d) continue;
          if (e.dividaBanco>0) { const j=e.dividaBanco*0.08; e.dividaBanco+=j; if(e.caixa>=j*1.2){const am=Math.min(e.dividaBanco,Math.max(j,e.caixa*0.22));e.caixa-=am;e.dividaBanco=Math.max(0,e.dividaBanco-am);state.reservaBanco+=am;}else e.ciclosPrejuizo++; }
          e.receitaUltimoCiclo=e.receitaCiclo; e.valorMercado=Math.max(60,e.caixa+Math.max(0,e.receitaCiclo*2)+e.funcs.length*40); e.receitaCiclo=0;
          let fAtv=e.funcs.map(id=>vMap.get(id)).filter(Boolean);
          let soma=fAtv.reduce((s,f)=>s+Math.max(0,f.salarioMensal-f.adiantamentoCiclo),0);
          if (fAtv.length>0 && ((e.encalheDias>=3&&(e.receitaUltimoCiclo<soma*1.65||state.imposto>=70))||(state.imposto>=80&&e.estoqueProduto>=(fAtv.length+1)*5))) {
            const cort=Math.max(1,Math.ceil(fAtv.length*0.50)); fAtv.sort((a,b)=>(a.esforco+a.habilidade)-(b.esforco+b.habilidade));
            for (let k=0;k<cort&&fAtv.length;k++){const dm=fAtv.shift();soma-=dm.salarioMensal;dm.empresaId=null;dm.cargo='Desempregado';dm.diasDesempregado=0;dm.salarioMensal=0;dm.ultimaAcao='Demitido por encalhe em '+e.nome;}
            e.funcs=fAtv.map(f=>f.id); e.encalheDias=0; addLog('Empresas','#fcd34d','Dia '+state.dia+': Estoques encalhados — '+e.nome+' demitiu '+cort+' por falta de pedidos.');
          }
          if (e.caixa<soma && fAtv.length) {
            fAtv.sort((a,b)=>(a.esforco+a.habilidade)-(b.esforco+b.habilidade));
            while(e.caixa<soma&&fAtv.length){const dm=fAtv.shift();soma-=dm.salarioMensal;dm.empresaId=null;dm.cargo='Desempregado';dm.diasDesempregado=0;dm.salarioMensal=0;e.ciclosPrejuizo++;}
            e.funcs=fAtv.map(f=>f.id);
          }
          if (e.caixa<12&&e.dividaBanco>0&&e.ciclosPrejuizo>=2&&e.estoqueProduto<3){e.ativa=false;state.falencias++;d.empresaId=null;d.cargo='Desempregado';for(const f of fAtv){f.empresaId=null;f.cargo='Desempregado';f.salarioMensal=0;}e.funcs=[];continue;}
          for (const f of fAtv){const pg=Math.min(f.salarioMensal,e.caixa);e.caixa-=pg;f.dinheiro+=pg;}
          const capitalGiro = e.setor==='mercado'||e.setor==='padaria' ? Math.max(45,e.funcs.length*20) : 0;
          const resOp=Math.max(60,soma*0.85,capitalGiro); if(e.caixa>resOp+15){const luc=(e.caixa-resOp)*0.78;e.caixa-=luc;d.dinheiro+=luc;e.ciclosPrejuizo=0;}
        }

        const valBenefSoc = state.modoSocial==='desligado' ? 0 : Math.round(salPrivBase*(state.beneficioSocialPct/100));
        const valPrev = Math.round(salPrivBase*(state.previdenciaPct/100));

        // Reservation wage hiring filter
        for (const e of emps) {
          if (!e.ativa) continue;
          if (state.imposto<75&&e.ciclosPrejuizo<1&&e.encalheDias<3&&e.caixa>=e.salarioBase*1.25&&e.receitaUltimoCiclo>=e.salarioBase*Math.max(0.75,e.funcs.length*0.72)) {
            const vg=Math.max(0,Math.min(6,Math.floor(e.caixa/Math.max(90,e.salarioBase*1.35)))-e.funcs.length);
            const liv=vivos.filter(c=>!c.empresaId&&c.idadeDias>=16*365&&c.cargo==='Desempregado'&&!(valBenefSoc>0 && e.salarioBase<valBenefSoc*0.95));
            for(let k=0;k<vg&&liv.length;k++){const w=liv.shift();w.empresaId=e.id;w.cargo='Operário';w.salarioMensal=e.salarioBase;e.funcs.push(w.id);}
          }
        }

        // Priority State Disbursement
        const polList=vivos.filter(c=>c.cargo==='Político'), servList=vivos.filter(c=>c.cargo==='Servidor Público');
        let gPol=0,gServ=0,gSoc=0,gPrev=0,gSaude=0,gEdu=0,gInfra=0;
        for (const p of polList){p.dinheiro+=salPol;p.salarioMensal=salPol;gPol+=salPol;}
        for (const s of servList){s.dinheiro+=salServ;s.salarioMensal=salServ;gServ+=salServ;}
        const benSocList = state.modoSocial==='rbu' ? vivos : state.modoSocial==='focalizado' ? vivos.filter(c=>c.tier==='Base da Pirâmide') : [];
        if (valBenefSoc>0) for (const b of benSocList){b.dinheiro+=valBenefSoc;b.beneficioSocialMes=valBenefSoc;gSoc+=valBenefSoc;}
        const aposList = valPrev>0 ? vivos.filter(c=>c.idadeDias>=65*365) : [];
        if (valPrev>0) for (const a of aposList){a.dinheiro+=valPrev;a.beneficioPrevidenciaMes=valPrev;gPrev+=valPrev;}

        const baseServ = Math.max(arrecMes*0.35, vivos.length*salPrivBase*0.08);
        if (state.saudePct>0){gSaude=Math.round(baseServ*(state.saudePct/100)*0.40);}
        if (state.eduPct>0){gEdu=Math.round(baseServ*(state.eduPct/100)*0.35);}
        if (state.infraPct>0){gInfra=Math.round(baseServ*(state.infraPct/100)*0.45); const dest=vivos.slice(0,Math.min(16,vivos.length)); if(dest.length){const cota=gInfra/dest.length;dest.forEach(d=>d.dinheiro+=cota);}}

        const jurosMes = state.divida>0 ? Number((state.divida*0.06).toFixed(2)) : 0;
        const totGastos = gPol+gServ+gSoc+gPrev+gSaude+gEdu+gInfra+jurosMes;
        const temEstado = totGastos > 0 || state.divida > 0;
        let divMes = 0, impMes = 0;

        if (temEstado) {
          state.caixa -= totGastos;
          if (state.caixa < 0) {
            const def = Math.abs(state.caixa); state.caixa = 0;
            const dinCirc = vivos.reduce((s,c)=>s+c.dinheiro,0);
            const tetoDiv = arrecMes>0 ? Math.max(1500,arrecMes*10) : Math.max(3000,dinCirc*0.5);
            const espaco = Math.max(0, tetoDiv - state.divida);
            divMes = Math.min(def, espaco); state.divida += divMes;
            impMes = Math.max(0, def - divMes);
            if (impMes > 0 && vivos.length) {
              const pc = impMes / vivos.length;
              vivos.forEach(c=>{const ant=Math.max(10,c.dinheiro);c.dinheiro+=pc;c.preco_aceitavel=Number(Math.min(50000,c.preco_aceitavel*Math.min(1.35,1+(pc/ant)*0.65)).toFixed(2));});
              addLog('Inflação','#f59e0b','Dia '+state.dia+': Teto da dívida (10x) atingido — Tesouro imprimiu +$'+impMes.toFixed(0)+' p/ fechar contas.');
            }
          }
        } else if (state.caixa >= 5) {
          const g = state.caixa*0.75; state.caixa-=g; state.totalObras+=g;
          const cont=[...vivos].sort((a,b)=>(!a.empresaId?-1:1)||a.dinheiro-b.dinheiro).slice(0,Math.min(vivos.length,24));
          if(cont.length){const pg=g/cont.length;cont.forEach(t=>t.dinheiro+=pg);}
        }

        state.orcamento = { dia:state.dia, arrec:arrecMes, pol:gPol, serv:gServ, soc:gSoc, prev:gPrev, saude:gSaude, edu:gEdu, infra:gInfra, juros:jurosMes, total:totGastos, saldo:arrecMes-totGastos, divMes, impMes, nPol:polList.length, nServ:servList.length, nSoc:benSocList.length, nPrev:aposList.length };
      }

      // Consumption & Deaths
      const falecidos=[];
      const limFome = state.saudePct>=50 ? 4 : 3;
      for (const c of vivos) {
        const cons=c.idadeDias<16*365?0.5:1.0;
        if (c.comida>=cons){c.comida-=cons;c.diasSemComer=0;}
        else if (c.profissao==='fazendeiro'&&c.graos>=1){c.graos--;c.diasSemComer=0;}
        else if (c.idadeDias<16*365){
          const p=[c.paiId?vMap.get(c.paiId):null,c.maeId?vMap.get(c.maeId):null].filter(Boolean);
          const pc=p.find(x=>x.comida>=1.0)||vivos.find(x=>x.vivo&&x.comida>=1.5&&x.id!==c.id);
          const pg=p.find(x=>x.profissao==='fazendeiro'&&x.graos>=2)||vivos.find(x=>x.vivo&&x.profissao==='fazendeiro'&&x.graos>=4);
          if (pc){pc.comida-=cons;c.diasSemComer=0;} else if (pg){pg.graos--;c.diasSemComer=0;} else if (state.eduPct>=30||state.saudePct>=30){c.diasSemComer=0;} else c.diasSemComer++;
        }
        else if (c.cargo==='Desempregado'&&c.diasSemComer>=2){const dr=vivos.find(p=>p.vivo&&p.profissao==='fazendeiro'&&p.graos>=5);if(dr){dr.graos--;c.diasSemComer=1;}else c.diasSemComer++;}
        else c.diasSemComer++;
        if (c.diasSemComer>=limFome){c.vivo=false;c.causaMorte='fome';state.mortesFome++;falecidos.push(c);}
        else if (c.idadeDias/365>=c.expectativaVidaAnos){c.vivo=false;c.causaMorte='velhice';state.mortesVelhice++;falecidos.push(c);}
      }
      const sob=state.cidadaos.filter(c=>c.vivo), survMap=new Map(sob.map(s=>[s.id,s]));
      for (const f of falecidos) {
        if (f.empresaId&&f.cargo!=='Dono / CEO'){const ea=state.empresas.find(e=>e.id===f.empresaId);if(ea)ea.funcs=ea.funcs.filter(id=>id!==f.id);}
        const fv=f.filhosIds.map(id=>survMap.get(id)).filter(Boolean);
        if (f.dinheiro>0) {
          if (fv.length){const ct=f.dinheiro/fv.length;fv.forEach(fl=>fl.dinheiro+=ct);}
          else if (sob.length){const ct=f.dinheiro/sob.length;sob.forEach(s=>s.dinheiro+=ct);}
          f.dinheiro=0;
        }
      }

      // Real TFR Birth Loop & Anti-Extinction (<30)
      let vivosCount = sob.length;
      const escPctNow = comp.length ? (sem/comp.length)*100 : 0;
      if (state.dia%30===0 && vivosCount>=2) {
        const capF = vivosCount>=135?0.25:vivosCount>=115?0.55:vivosCount>=95?0.85:vivosCount<45?1.38:1.05;
        const mF = sob.filter(c=>c.sexo==='F'&&c.idadeDias/365>=18&&c.idadeDias/365<=45&&c.diasSemComer<2&&c.filhosGerados<11&&state.dia-c.ultimoDiaFilho>=330).sort(()=>Math.random()-0.5);
        const pDisp = sob.filter(c=>c.sexo==='M'&&c.idadeDias>=18*365&&c.diasSemComer<2).sort(()=>Math.random()-0.5);
        for (let i=0;i<mF.length&&vivosCount<145;i++) {
          const mae=mF[i], pai=pDisp[i%Math.max(1,pDisp.length)]||sob.find(x=>x.id!==mae.id&&x.idadeDias>=18*365)||mae;
          const meta = calcMetaFecundidade(mae, pMed, escPctNow);
          if (mae.filhosGerados >= meta) continue;
          const rest = Math.max(0, meta - mae.filhosGerados), anosR = Math.max(2, 45 - mae.idadeDias/365);
          const fFome = (mae.tier!=='Base da Pirâmide'&&escPctNow>35&&mae.comida<0.5)?0.30:1.0;
          let ch = (Math.min(0.85, rest/anosR)/12)*capF*fFome;
          if (vivosCount<35 && mae.diasSemComer===0) ch = Math.max(ch, 0.10);
          if (Math.random()<ch) {
            const dM=Math.min(mae.dinheiro*0.08,18), dP=pai.id!==mae.id?Math.min(pai.dinheiro*0.08,18):0;
            mae.dinheiro-=dM; if(dP>0)pai.dinheiro-=dP;
            mae.ultimoDiaFilho=state.dia; mae.filhosGerados++; if(pai.id!==mae.id){pai.ultimoDiaFilho=state.dia;pai.filhosGerados++;}
            const oB = mae.tier==='Base da Pirâmide'||pai.tier==='Base da Pirâmide';
            const nP = Math.random()<0.42?'fazendeiro':Math.random()<0.35?'comerciante':'artesao';
            const filho = criarCidadao(state.nextId++, nP, Math.floor(Math.random()*30), 30, state.seed, usados, 0, dM+dP, 1.5, pMed, {
              esforco:herdarAttr(mae.esforco,pai.esforco,oB), habilidade:herdarAttr(mae.habilidade,pai.habilidade,oB),
              ambicao:herdarAttr(mae.ambicao,pai.ambicao,oB), altruismo:herdarAttr(mae.altruismo,pai.altruismo,oB),
              paiId:pai.id!==mae.id?pai.id:null, maeId:mae.id, sexo:Math.random()<0.5?'F':'M', tierNascimento:mae.tier
            });
            mae.filhosIds.push(filho.id); if(pai.id!==mae.id)pai.filhosIds.push(filho.id);
            state.cidadaos.push(filho); state.diasNascimentos.push(state.dia); state.nascimentos++; vivosCount++;
          }
        }
      }
      if (vivosCount<30 && state.dia-state.ultimoDiaImigracao>=15) {
        const qtd = Math.min(8, 32-vivosCount), profs=['fazendeiro','artesao','comerciante','fazendeiro'];
        for (let k=0;k<qtd;k++) {
          const im = criarCidadao(state.nextId++, profs[k%4], k, qtd, state.seed, usados, 18+(k%9), Math.max(120,Math.round(state.dinheiroPerCapitaBase*1.1)), 2.5, pMed, {
            esforco:45+Math.floor(Math.random()*45), habilidade:40+Math.floor(Math.random()*45), ambicao:40+Math.floor(Math.random()*50), altruismo:35+Math.floor(Math.random()*50),
            paiId:null, maeId:null, sexo:k%2===0?'F':'M', tierNascimento:'Classe Trabalhadora'
          });
          im.ultimaAcao='Chegou de barco (Imigração anti-extinção)'; state.cidadaos.push(im); vivosCount++;
        }
        state.ultimoDiaImigracao=state.dia;
        addLog('Demografia','#10b981','Dia '+state.dia+': Trava Anti-Extinção (< 30 hab.) — barco trouxe '+qtd+' imigrantes.');
      }

      // Visual Targets
      const vivosAg=state.cidadaos.filter(c=>c.vivo);
      for (const c of vivosAg) {
        if (c.comprouHoje) { if(Math.hypot(c.targetX-0.5,c.targetY-0.5)>0.18){const a=Math.random()*Math.PI*2,r=0.03+Math.random()*0.08;c.targetX=0.5+Math.cos(a)*r*1.1;c.targetY=0.5+Math.sin(a)*r*0.92;} }
        else if (c.cargo==='Político'||c.cargo==='Servidor Público') { c.targetX=0.5+(Math.random()-0.5)*0.06; c.targetY=0.38+(Math.random()-0.5)*0.04; }
        else if (c.foiMercado&&c.profissao==='comerciante'){if(c.empresaId&&eMap.has(c.empresaId)){const l=eMap.get(c.empresaId);c.targetX=l.x+(Math.random()-0.5)*0.025;c.targetY=l.y+(Math.random()-0.5)*0.025;}else{c.targetX=c.homeX;c.targetY=c.homeY;}}
        else if (c.empresaId&&eMap.has(c.empresaId)&&Math.random()<0.7){const e=eMap.get(c.empresaId);c.targetX=e.x+(Math.random()-0.5)*0.035;c.targetY=e.y+(Math.random()-0.5)*0.035;}
        else {c.targetX=c.homeX;c.targetY=c.homeY;}
      }

      const ehMes=state.dia%30===0, dist=recalcTiers(ehMes);
      if (ehMes){state.ultSub=dist.sub;state.ultCai=dist.cai;state.subiram+=dist.sub;state.cairam+=dist.cai;}
      const adF=vivosAg.filter(c=>c.idadeDias>=16*365), assV=adF.filter(c=>c.empresaId&&c.cargo!=='Dono / CEO'&&c.cargo!=='Autônomo'&&c.cargo!=='Desempregado'), desV=adF.filter(c=>c.cargo==='Desempregado');
      state.salarioMedio=assV.length?Math.round(assV.reduce((s,c)=>s+c.salarioMensal,0)/assV.length):0;
      state.taxaDesemp=adF.length?Number(((desV.length/adF.length)*100).toFixed(1)):0;
      state.estoqueLojas=mercs.reduce((s,m)=>s+Math.floor(m.estoqueProduto),0)+comAut.reduce((s,c)=>s+Math.floor(c.estoqueLojaComida),0);
      state.precoMedio=Number(pMed.toFixed(2)); state.volume=totU; state.escassezUltima=sem; state.escassezPct=comp.length?Math.round(sem/comp.length*100):0;
      state.taxaFecundidade=calcTaxaFecundidade(vivosAg, state.precoMedio, state.escassezPct);

      if (reg) {
        const din=vivosAg.reduce((s,c)=>s+c.dinheiro,0);
        state.historico.push({dia:state.dia,preco:state.precoMedio,graos:state.precoGraos,atac:state.precoAtacado,pop:vivosAg.length,mortes:state.mortesFome,dinheiro:din,divida:state.divida,t1:dist.t1,t10:dist.t10,ma:dist.ma,tr:dist.tr,bs:dist.bs,sub:state.ultSub,cai:state.ultCai,emp:emps.length,fal:state.falencias});
        if (state.historico.length>240) state.historico.shift();
      }
    }

    function stepDays(q){const u=new Set(state.cidadaos.map(x=>x.nome)),sp=q<=7?1:q<=30?5:30;for(let i=1;i<=q;i++)runOneDay(i===q||i%sp===0,u);renderAll();}
    function setPeriodo(p){periodo=p;if(timer)clearInterval(timer);document.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active'));if(p===0){document.getElementById('btnPause').classList.add('active');document.getElementById('speedLabel').textContent='Pausado';}else{document.getElementById('btn'+p).classList.add('active');document.getElementById('speedLabel').textContent=p+' dias/pulso';timer=setInterval(()=>stepDays(p),800);}}
    function togglePause(){setPeriodo(periodo===0?1:0);}
    function stepOneDay(){if(periodo!==0)setPeriodo(0);stepDays(1);}
    function setTax(v){state.imposto=Number(v);document.getElementById('taxValue').textContent=v+'%';renderAll();}
    function setPoliticaConfig(){state.tamanhoPoliticaPct=Number(document.getElementById('polSizeSlider').value);state.salarioPoliticoPct=Number(document.getElementById('polWageSlider').value);document.getElementById('polSizeVal').textContent=state.tamanhoPoliticaPct.toFixed(1)+'%';document.getElementById('polWageVal').textContent=(state.salarioPoliticoPct>=0?'+':'')+state.salarioPoliticoPct+'%';renderAll();}
    function setServConfig(){state.metaFuncionalismoPct=Number(document.getElementById('servMetaSlider').value);state.premioPublicoPct=Number(document.getElementById('servPremSlider').value);document.getElementById('servMetaVal').textContent=state.metaFuncionalismoPct+'%';document.getElementById('servPremVal').textContent=(state.premioPublicoPct>=0?'+':'')+state.premioPublicoPct+'%';renderAll();}
    function setModoSocial(m){state.modoSocial=m;document.getElementById('modeOff').classList.toggle('active',m==='desligado');document.getElementById('modeFoc').classList.toggle('active',m==='focalizado');document.getElementById('modeRbu').classList.toggle('active',m==='rbu');renderAll();}
    function setSocBen(v){state.beneficioSocialPct=Number(v);document.getElementById('socBenVal').textContent=v+'%';renderAll();}
    function setServicosPublicos(){state.previdenciaPct=Number(document.getElementById('prevSlider').value);state.saudePct=Number(document.getElementById('saudeSlider').value);state.eduPct=Number(document.getElementById('eduSlider').value);state.infraPct=Number(document.getElementById('infraSlider').value);document.getElementById('prevVal').textContent=state.previdenciaPct+'%';document.getElementById('saudeVal').textContent=state.saudePct+'%';document.getElementById('eduVal').textContent=state.eduPct+'%';document.getElementById('infraVal').textContent=state.infraPct+'%';state.cidadaos.forEach(c=>{c.expectativaVidaAnos=Number((c.expectativaBaseAnos*(1+0.16*(state.saudePct/100))).toFixed(1));});renderAll();}
    function printMoney(){const v=state.cidadaos.filter(c=>c.vivo);if(!v.length)return;const tot=v.reduce((s,c)=>s+c.dinheiro,0),inj=Math.max(300,tot*0.30),pc=inj/v.length;v.forEach(c=>{const a=Math.max(10,c.dinheiro);c.dinheiro+=pc;c.preco_aceitavel=Number(Math.min(50000,Math.max(c.preco_aceitavel*1.18,c.preco_aceitavel*Math.min(1.75,1+(pc/a)*0.85))).toFixed(2));});recalcTiers(false);addLog('Inflação','#f59e0b','Dia '+state.dia+': Impressão +30% (+$'+inj.toFixed(0)+') elevou lances dos compradores.');renderAll();}
    function socialProgram(){const v=state.cidadaos.filter(c=>c.vivo).sort((a,b)=>a.dinheiro-b.dinheiro);if(!v.length)return;const n=Math.max(1,Math.ceil(v.length*0.35));for(let i=0;i<n;i++)v[i].dinheiro+=1500/n;state.divida+=1500;recalcTiers(false);addLog('Política','#38bdf8','Dia '+state.dia+': Auxílio Emergencial ($1.500 dívida).');renderAll();}
    function toggleFreeze(){state.congelamento=!state.congelamento;document.getElementById('freezeSwitch').classList.toggle('on',state.congelamento);renderAll();}
    function selectCid(id){selectedId=id;renderInspector();}

    function hash2d(ix,iy,seed){let n=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(seed,1442695041);n=(n^(n>>>13))>>>0;n=Math.imul(n,1274126177)>>>0;return((n^(n>>>16))>>>0)/4294967295;}
    function buildTerrain(seed,w,h){const off=document.createElement('canvas');off.width=w;off.height=h;const ctx=off.getContext('2d');const t=8,cols=Math.ceil(w/t),rows=Math.ceil(h/t),cx=cols*0.5,cy=rows*0.5,pr=Math.min(cols,rows)*0.14;for(let ty=0;ty<rows;ty++)for(let tx=0;tx<cols;tx++){const d=Math.hypot((tx-cx)/(cols*0.48),(ty-cy)/(rows*0.46)),dp=Math.hypot(tx-cx,ty-cy),r=hash2d(tx,ty,seed);ctx.fillStyle=dp<=pr?'#6B6661':d>0.92?'#163D5C':d>0.82?'#D4B06A':r>0.5?'#498E38':'#3F7E31';ctx.fillRect(tx*t,ty*t,t,t);}ctx.fillStyle='#38BDF8';ctx.fillRect(w*0.5-6,h*0.5-6,12,12);return off;}
    function drawCivic(ctx,w,h){
      if(state.infraPct>=15){const cx=Math.floor(w*0.5),cy=Math.floor(h*0.5);ctx.fillStyle='#475569';ctx.fillRect(cx-6,h*0.15,12,h*0.7);ctx.fillRect(w*0.15,cy-5,w*0.7,10);}
      if(state.tamanhoPoliticaPct>0||state.metaFuncionalismoPct>0){const px=Math.floor(w*0.5),py=Math.floor(h*0.36);ctx.fillStyle='#E2E8F0';ctx.fillRect(px-14,py-7,28,14);ctx.fillStyle='#991B1B';ctx.fillRect(px-16,py-11,32,4);ctx.fillStyle='#FACC15';ctx.fillRect(px-6,py-14,12,3);}
      if(state.saudePct>=15){const hx=Math.floor(w*0.38),hy=Math.floor(h*0.44);ctx.fillStyle='#F8FAFC';ctx.fillRect(hx-10,hy-7,20,12);ctx.fillStyle='#EF4444';ctx.fillRect(hx-1,hy-5,2,6);ctx.fillRect(hx-3,hy-3,6,2);}
      if(state.eduPct>=15){const ex=Math.floor(w*0.62),ey=Math.floor(h*0.44);ctx.fillStyle='#F59E0B';ctx.fillRect(ex-10,ey-7,20,12);ctx.fillStyle='#0F766E';ctx.fillRect(ex-11,ey-10,22,3);}
    }
    function drawHouse(ctx,hx,hy,nv,tier){const x=Math.floor(hx),y=Math.floor(hy),ef=tier==='Magnatas'?3:(tier==='Elite'&&nv<2)?2:nv;ctx.fillStyle=ef===0?'#A3A375':ef===1?'#78350F':ef===2?'#CBD5E1':'#F8FAFC';ctx.fillRect(x-6-ef*2,y-4-ef,12+ef*4,8+ef*2);ctx.fillStyle=ef===3?'#F59E0B':ef===2?'#DC2626':'#92400E';ctx.fillRect(x-7-ef*2,y-7-ef,14+ef*4,4);}
    function drawCompany(ctx,ex,ey,e){const x=Math.floor(ex),y=Math.floor(ey);if(e.setor==='mercado'){ctx.fillStyle='#0F766E';ctx.fillRect(x-12,y-7,24,13);for(let i=0;i<6;i++){ctx.fillStyle=i%2===0?'#0EA5E9':'#F8FAFC';ctx.fillRect(x-13+i*4.5,y-12,4.5,5);}ctx.fillStyle='#FACC15';ctx.fillRect(x-8,y-2,5,3);}else if(e.setor==='padaria'){ctx.fillStyle='#B45309';ctx.fillRect(x-12,y-8,24,14);ctx.fillStyle='#FDE047';ctx.fillRect(x-8,y-3,5,4);}else{ctx.fillStyle=e.setor==='fazenda_avancada'?'#991B1B':e.setor==='fabrica'?'#7C2D12':'#6D28D9';ctx.fillRect(x-12,y-8,24,14);ctx.fillStyle='#FACC15';ctx.fillRect(x-8,y-3,4,4);ctx.fillRect(x+4,y-3,4,4);}}
    function drawCitizen(ctx,px,py,c,hi){const x=Math.floor(px),y=Math.floor(py);if(c.tier==='Magnatas'){ctx.strokeStyle='#FACC15';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+8,12,5,0,0,Math.PI*2);ctx.stroke();}ctx.fillStyle=c.cargo==='Político'?'#0F172A':c.cargo==='Servidor Público'?'#0369A1':c.tier==='Magnatas'?'#7E22CE':c.tier==='Elite'?'#0369A1':c.ap.roupa;ctx.fillRect(x-6,y-4,12,8);if(c.cargo==='Político'){ctx.fillStyle='#E11D48';ctx.fillRect(x-4,y-4,8,3);ctx.fillStyle='#1E293B';ctx.fillRect(x-5,y-17,10,5);}else if(c.cargo==='Servidor Público'){ctx.fillStyle='#0F766E';ctx.fillRect(x-6,y-15,12,3);}ctx.fillStyle=c.ap.pele;ctx.fillRect(x-5,y-12,10,8);if(hi){ctx.strokeStyle='#38BDF8';ctx.strokeRect(x-10,y-18,20,28);}}

    function renderInspector() {
      const box=document.getElementById('citizenInspector'), c=selectedId?state.cidadaos.find(x=>x.id===selectedId):null;
      if (!c) { box.innerHTML='<div style="font-size:13px;color:#94a3b8">Clique em qualquer cidadão no mapa para inspecionar Elo na Cadeia, Cargo, Altruísmo, Benefícios e Patrimônio.</div>'; return; }
      const emp = c.empresaId ? state.empresas.find(e=>e.id===c.empresaId) : null;
      const cst = emp ? emp.custoUnitario : (c.profissao==='comerciante'?c.custoLojaComida:c.custoUnitario);
      const mrg = emp ? emp.margemLucro : c.margemLucro;
      const prc = calcPreco(cst, mrg, state.imposto).preco;
      const selfMadeTag = (c.tierNascimento==='Base da Pirâmide' && (c.tier==='Elite'||c.tier==='Magnatas')) ? ' · <span style="color:#34d399">Self-Made (Origem: Base)</span>' : '';
      const perfilDesc = (c.tier==='Elite'||c.tier==='Magnatas') ? (c.perfilFamiliar==='Dinastia'?'Dinastia (4-7 f/m)':'Focado (0-1 f/m)') : c.perfilFamiliar;
      box.innerHTML='<div><strong>'+c.nome+'</strong> · '+(c.sexo==='F'?'Mulher':'Homem')+' · <span style="color:#38bdf8">'+c.tier+'</span>'+selfMadeTag+' · '+c.cargo+(emp?' ('+emp.nome+' - '+SETOR_NOME[emp.setor]+')':'')+'</div>'
        +'<div class="inspector-grid"><div><div style="font-size:11px;color:#94a3b8">Dinheiro</div><div class="mono" style="font-size:18px;color:#f59e0b">$'+c.dinheiro.toFixed(2)+'</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Salário / Preço c/ Imp.</div><div class="mono" style="font-size:13px;color:#10b981">'+(c.salarioMensal>0?'$'+c.salarioMensal+'/mês':'Custo $'+cst.toFixed(2)+' · $'+prc.toFixed(2))+'</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Atributos &amp; Filhos</div><div class="mono" style="font-size:12px">Esf:'+c.esforco+' Hab:'+c.habilidade+' Alt:'+c.altruismo+' · '+c.filhosGerados+' f. ('+perfilDesc+')</div></div>'
        +'<div><div style="font-size:11px;color:#94a3b8">Benefícios / Ação</div><div style="font-size:12px">+$'+(c.beneficioSocialMes+c.beneficioPrevidenciaMes)+' · '+c.ultimaAcao+'</div></div></div>';
    }

    function renderAll() {
      const vivos=state.cidadaos.filter(c=>c.vivo), din=vivos.reduce((s,c)=>s+c.dinheiro,0), ano=Math.floor(state.dia/365)+1;
      const faz=vivos.filter(c=>c.profissao==='fazendeiro').length, gar=vivos.filter(c=>c.profissao==='garimpeiro').length, com=vivos.filter(c=>c.profissao==='comerciante').length, art=vivos.length-faz-gar-com;
      const ass=vivos.filter(c=>c.empresaId&&c.cargo!=='Dono / CEO'&&c.cargo!=='Autônomo'&&c.cargo!=='Desempregado').length;
      const polV=vivos.filter(c=>c.cargo==='Político').length, servV=vivos.filter(c=>c.cargo==='Servidor Público').length;
      const fc=Math.pow(1+state.imposto/100,3).toFixed(1), inj=Math.max(300,din*0.30);
      document.getElementById('headerDay').textContent='Dia '+state.dia+' · Ano '+ano+' · '+vivos.length+' vivos';
      document.getElementById('kpiDia').textContent='Dia '+state.dia; document.getElementById('kpiEscassez').textContent='Ano '+ano+' · Escassez: '+state.escassezPct+'%';
      const tfrCor = state.taxaFecundidade >= 2.1 ? '#34d399' : '#fbbf24';
      document.getElementById('kpiPop').innerHTML=vivos.length+' <span style="font-size:12px;font-weight:500;color:'+tfrCor+'">'+state.taxaFecundidade.toFixed(2)+' f/m · Rep. 2.1</span>';
      document.getElementById('kpiProf').textContent=faz+' Faz · '+art+' Art · '+com+' Com · '+gar+' Gar';
      document.getElementById('kpiSalMed').textContent=state.salarioMedio>0?'$'+state.salarioMedio+'/mês':'—';
      document.getElementById('kpiDesemp').textContent='Desemp.: '+state.taxaDesemp.toFixed(1)+'% · '+ass+' priv · '+(polV+servV)+' públ';
      document.getElementById('kpiPreco').textContent='$'+state.precoMedio.toFixed(2); document.getElementById('kpiVol').textContent=state.volume+' vend./dia · '+state.estoqueLojas+' em estoque';
      document.getElementById('kpiEmp').textContent=state.empresas.filter(e=>e.ativa).length+' ativas';
      document.getElementById('kpiMob').textContent='↑'+state.subiram+' · ↓'+state.cairam+' · '+state.falencias+' falências';
      document.getElementById('kpiDinheiro').textContent='$'+din.toFixed(0);
      document.getElementById('kpiDivida').textContent='Dívida: $'+state.divida.toFixed(0)+' · Crédito: $'+state.credito.toFixed(0);
      document.getElementById('treasuryLabel').textContent='Efeito 3 Elos: '+fc+'x · Caixa: $'+state.caixa.toFixed(0);
      document.getElementById('printDesc').textContent='Injeta +$'+(inj).toFixed(0)+' (+30% da base) e eleva lances';
      document.getElementById('debtBadge').textContent='Dívida $'+state.divida.toFixed(0);
      document.getElementById('tierSummary').textContent='Magnatas: '+vivos.filter(c=>c.tier==='Magnatas').length+' · Elite: '+vivos.filter(c=>c.tier==='Elite').length;
      const o=state.orcamento;
      document.getElementById('finMeta').textContent=o.dia>0?'Ciclo Dia '+o.dia+' · Caixa: $'+state.caixa.toFixed(0):'Estado de Natureza';
      document.getElementById('finArrec').textContent='$'+o.arrec.toFixed(0);
      document.getElementById('finGastos').textContent='$'+o.total.toFixed(0);
      document.getElementById('finSaldo').textContent=(o.saldo>=0?'+$':'-$')+Math.abs(o.saldo).toFixed(0);
      document.getElementById('finSaldo').style.color=o.saldo>=0?'#10b981':'#f43f5e';
      document.getElementById('finDivida').textContent='$'+state.divida.toFixed(0)+' (Juros $'+o.juros.toFixed(0)+')';
      document.getElementById('finQuadro').textContent=polV+' Pol · '+servV+' Serv';
      document.getElementById('finBenef').textContent=o.nSoc+' Soc · '+o.nPrev+' Apos';
      document.getElementById('finBreakdown').innerHTML=[['1º Políticos',o.pol],['1º Servidores',o.serv],['2º Sociais',o.soc],['2º Previdência',o.prev],['3º Saúde',o.saude],['3º Educação',o.edu],['3º Infraestrutura',o.infra],['Juros Dívida',o.juros]].map(x=>'<div class="fin-card"><div style="font-size:11px;color:#94a3b8">'+x[0]+'</div><div class="mono" style="font-size:15px;font-weight:600">$'+Number(x[1]).toFixed(0)+'</div></div>').join('');
      document.getElementById('logsList').innerHTML=state.logs.map(l=>'<div class="log-row"><span class="log-meta mono">Dia '+l.dia+' · <span style="color:'+l.cor+'">'+l.tipo+'</span></span><span>'+l.msg+'</span></div>').join('');
      renderInspector();
      if (inflationChart) {
        const lb=state.historico.map(h=>'Dia '+h.dia);
        inflationChart.data.labels=lb; inflationChart.data.datasets[0].data=state.historico.map(h=>h.preco); inflationChart.data.datasets[1].data=state.historico.map(h=>h.atac); inflationChart.data.datasets[2].data=state.historico.map(h=>h.graos); inflationChart.update('none');
        socialChart.data.labels=lb; socialChart.data.datasets[0].data=state.historico.map(h=>h.pop); socialChart.data.datasets[1].data=state.historico.map(h=>h.mortes); socialChart.data.datasets[2].data=state.historico.map(h=>h.dinheiro); socialChart.data.datasets[3].data=state.historico.map(h=>h.divida); socialChart.update('none');
        wealthChart.data.labels=lb; wealthChart.data.datasets[0].data=state.historico.map(h=>h.t1); wealthChart.data.datasets[1].data=state.historico.map(h=>h.t10); wealthChart.data.datasets[2].data=state.historico.map(h=>h.ma); wealthChart.data.datasets[3].data=state.historico.map(h=>h.tr); wealthChart.data.datasets[4].data=state.historico.map(h=>h.bs); wealthChart.update('none');
        mobilityChart.data.labels=lb; mobilityChart.data.datasets[0].data=state.historico.map(h=>h.sub); mobilityChart.data.datasets[1].data=state.historico.map(h=>h.cai); mobilityChart.data.datasets[2].data=state.historico.map(h=>h.emp); mobilityChart.data.datasets[3].data=state.historico.map(h=>h.fal); mobilityChart.update('none');
      }
    }

    function initCharts() {
      Chart.defaults.color='#94a3b8';
      inflationChart=new Chart(document.getElementById('inflationChart'),{type:'line',data:{labels:[],datasets:[{label:'Varejo (Elo 3)',data:[],borderColor:'#38bdf8',pointRadius:0},{label:'Atacado (Elo 2)',data:[],borderColor:'#f59e0b',borderDash:[4,3],pointRadius:0},{label:'Grãos (Elo 1)',data:[],borderColor:'#10b981',borderDash:[2,3],pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false}});
      socialChart=new Chart(document.getElementById('socialChart'),{type:'line',data:{labels:[],datasets:[{label:'Pop',data:[],borderColor:'#10b981',pointRadius:0,yAxisID:'y'},{label:'Mortes',data:[],borderColor:'#f43f5e',pointRadius:0,yAxisID:'y'},{label:'Dinheiro',data:[],borderColor:'#f59e0b',pointRadius:0,yAxisID:'y1'},{label:'Dívida',data:[],borderColor:'#a78bfa',pointRadius:0,yAxisID:'y1'}]},options:{responsive:true,maintainAspectRatio:false,animation:false,scales:{y:{type:'linear',position:'left'},y1:{type:'linear',position:'right',grid:{drawOnChartArea:false}}}}});
      wealthChart=new Chart(document.getElementById('wealthChart'),{type:'line',data:{labels:[],datasets:[{label:'Top 1%',data:[],borderColor:'#FACC15',pointRadius:0},{label:'Elite 10%',data:[],borderColor:'#38BDF8',pointRadius:0},{label:'Média Alta',data:[],borderColor:'#A78BFA',pointRadius:0},{label:'Trabalhadora',data:[],borderColor:'#10B981',pointRadius:0},{label:'Base 40%',data:[],borderColor:'#94A3B8',pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false,scales:{y:{beginAtZero:true,max:100}}}});
      mobilityChart=new Chart(document.getElementById('mobilityChart'),{type:'line',data:{labels:[],datasets:[{label:'Subiram',data:[],borderColor:'#10B981',pointRadius:0},{label:'Caíram',data:[],borderColor:'#F43F5E',pointRadius:0},{label:'Empresas',data:[],borderColor:'#F59E0B',pointRadius:0},{label:'Falências',data:[],borderColor:'#94A3B8',pointRadius:0}]},options:{responsive:true,maintainAspectRatio:false,animation:false}});
    }

    function loopCanvas(time) {
      const cv=document.getElementById('societyCanvas'), r=cv.parentElement.getBoundingClientRect(), w=Math.max(320,Math.floor(r.width)), h=Math.max(360,Math.floor(r.height));
      if (cv.width!==w||cv.height!==h) { cv.width=w; cv.height=h; terrainCache=null; }
      const ctx=cv.getContext('2d'); if (!terrainCache) terrainCache=buildTerrain(state.seed,w,h); ctx.drawImage(terrainCache,0,0);
      drawCivic(ctx,w,h);
      for (const c of state.cidadaos) if (c.vivo) drawHouse(ctx,c.homeX*w,c.homeY*h,c.nivelCasa,c.tier);
      for (const e of state.empresas) if (e.ativa) drawCompany(ctx,e.x*w,e.y*h,e);
      const pulse=(time*0.0014)%1;
      state.rotas.forEach((rt,idx)=>{ctx.save();ctx.beginPath();ctx.setLineDash([4,4]);ctx.strokeStyle=rt.t==='ins'?'rgba(250,204,21,0.36)':rt.t==='ata'?'rgba(56,189,248,0.45)':'rgba(16,185,129,0.25)';ctx.moveTo(rt.fx*w,rt.fy*h);ctx.lineTo(rt.tx*w,rt.ty*h);ctx.stroke();ctx.restore();const k=(pulse+idx*0.17)%1;ctx.fillStyle=rt.t==='ins'?'#FACC15':rt.t==='ata'?'#38BDF8':'#10B981';ctx.fillRect(rt.fx*w+(rt.tx-rt.fx)*w*k-2,rt.fy*h+(rt.ty-rt.fy)*h*k-2,4,4);});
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
