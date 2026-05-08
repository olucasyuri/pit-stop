/**
 * PIT STOP — Portal do Colaborador
 * Conecta ao mesmo Supabase do site de gestão.
 * Tabelas utilizadas:
 *   colaboradores, pausas, folgas, avisos, avisos_lidos,
 *   folga_solicitacoes, links_uteis
 */

"use strict";

/* ==========================================================================
   1. Supabase
   ========================================================================== */
const SUPABASE_URL      = "https://ffzzkjkhwylbskfxwmfc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_SsEK4XJzo6IUveI6ew1J8w_OJfxxRFk";

const supa = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ==========================================================================
   2. Colaboradores padrão (fallback sem Supabase)
   ========================================================================== */
const COLABORADORES_DEFAULT = [
  { nome: "Amanda",        cargo: "Técnicos",        discord_id: "1142444965092405278", aniversario_mes: 12, aniversario_dia: 19, ativo: true },
  { nome: "Caue",          cargo: "Técnicos",        discord_id: "670371895463378944",  aniversario_mes: 6,  aniversario_dia: 15, ativo: true },
  { nome: "Diniz",         cargo: "Técnicos",        discord_id: "432541657238601744",  aniversario_mes: 8,  aniversario_dia: 1,  ativo: true },
  { nome: "Fabio",         cargo: "Técnicos",        discord_id: "1336014660855533579", aniversario_mes: 2,  aniversario_dia: 4,  ativo: true },
  { nome: "Fabricia",      cargo: "Técnicos",        discord_id: "890702151138021406",  aniversario_mes: 2,  aniversario_dia: 24, ativo: true },
  { nome: "Francisco",     cargo: "Técnicos",        discord_id: "1070554199009525881", aniversario_mes: 1,  aniversario_dia: 18, ativo: true },
  { nome: "Graziele",      cargo: "Técnicos",        discord_id: "1168599593118875682", aniversario_mes: 5,  aniversario_dia: 5,  ativo: true },
  { nome: "Guilherme",     cargo: "Técnicos",        discord_id: "1313890897339093122", aniversario_mes: 2,  aniversario_dia: 17, ativo: true },
  { nome: "Gustavo",       cargo: "Técnicos",        discord_id: "523528133622628352",  aniversario_mes: 2,  aniversario_dia: 19, ativo: true },
  { nome: "Henrique",      cargo: "Técnicos",        discord_id: "124810672306520064",  aniversario_mes: 4,  aniversario_dia: 17, ativo: true },
  { nome: "Jonas",         cargo: "Técnicos",        discord_id: "1475609703139643474", aniversario_mes: null, aniversario_dia: null, ativo: true },
  { nome: "Maicon Felipe", cargo: "Técnicos",        discord_id: "1133910691322011738", aniversario_mes: 10, aniversario_dia: 13, ativo: true },
  { nome: "Maria Fernanda",cargo: "Técnicos",        discord_id: "1367356773136334867", aniversario_mes: 2,  aniversario_dia: 15, ativo: true },
  { nome: "Marlisson",     cargo: "Técnicos",        discord_id: "609024223436079126",  aniversario_mes: null, aniversario_dia: null, ativo: true },
  { nome: "Nanda",         cargo: "Técnicos",        discord_id: "692485650095800441",  aniversario_mes: 8,  aniversario_dia: 22, ativo: true },
  { nome: "Cavalcante",    cargo: "Técnicos",        discord_id: "678613561068486689",  aniversario_mes: 2,  aniversario_dia: 7,  ativo: true },
  { nome: "Ryan",          cargo: "Técnicos",        discord_id: "869769851831476254",  aniversario_mes: null, aniversario_dia: null, ativo: true },
  { nome: "Santos",        cargo: "Técnicos",        discord_id: "1342505957946687559", aniversario_mes: 5,  aniversario_dia: 3,  ativo: true },
  { nome: "Tony",          cargo: "Técnicos",        discord_id: "900053590666780792",  aniversario_mes: 10, aniversario_dia: 29, ativo: true },
  { nome: "Ueslei Reis",   cargo: "Técnicos",        discord_id: "433399243877646338",  aniversario_mes: 6,  aniversario_dia: 16, ativo: true },
  { nome: "Willy",         cargo: "Técnicos",        discord_id: "1079536760876453979", aniversario_mes: 2,  aniversario_dia: 1,  ativo: true },
  { nome: "Fernanda",      cargo: "Gestão Pit Stop", discord_id: "900716792605995028",  aniversario_mes: 11, aniversario_dia: 4,  ativo: true },
  { nome: "Ferreira",      cargo: "Gestão Pit Stop", discord_id: "1228019341472038916", aniversario_mes: 6,  aniversario_dia: 13, ativo: true },
  { nome: "Jannekeli",     cargo: "Gestão Pit Stop", discord_id: "997506399640768522",  aniversario_mes: null, aniversario_dia: null, ativo: true },
  { nome: "Zenaide",       cargo: "Gestão Pit Stop", discord_id: "954327373942243378",  aniversario_mes: 8,  aniversario_dia: 21, ativo: true },
  { nome: "Yuri",          cargo: "Gestão Pit Stop", discord_id: "663106315073093662",  aniversario_mes: 9,  aniversario_dia: 7,  ativo: true },
];

/* ==========================================================================
   3. Estado global
   ========================================================================== */
let colaboradores  = [];
let pausas         = {};      // { nome: { entrada, pausa_10_1, pausa_20, pausa_10_2, saida } }
let folgas         = [];
let avisos         = [];      // { id, titulo, mensagem, canal, criado_em, criado_por }
let avisosLidos    = new Set(); // ids lidos pelo colaborador atual
let solicitacoes   = [];      // folga_solicitacoes do colaborador atual
let links          = [];
let notificacoes   = [];      // notificações privadas do colaborador atual
let notificacoesChannel = null;
let meAtual        = null;    // colaborador logado
let bdayMes        = new Date().getMonth() + 1;
let turnoFiltro    = "todos";

/* ==========================================================================
   4. Utilitários
   ========================================================================== */
const $  = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function initials(nome) {
  const p = (nome ?? "").trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? "")).toUpperCase() || "?";
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function formatDate(iso) {
  if (!iso) return "";
  const [y,m,d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function nomesMeses() {
  return ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
}

function agora() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}

function dataBR() {
  return new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}

/* ==========================================================================
   5. Login / identificação (com senha por colaborador)
   ========================================================================== */

// Senhas armazenadas localmente por colaborador (chave: pitstop_senha_<nome>)
// Primeira vez: colaborador escolhe a própria senha
// Depois: precisa digitar a senha cadastrada

function getSenha(nome) {
  return localStorage.getItem(`pitstop_senha_${nome}`);
}
function setSenha(nome, senha) {
  localStorage.setItem(`pitstop_senha_${nome}`, senha);
}

function populaSelectLogin() {
  const sel = $("select-colab");
  const lista = [...colaboradores].filter(c => c.ativo !== false).sort((a,b) => a.nome.localeCompare(b.nome));
  lista.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.nome;
    opt.textContent = c.nome; // apenas o nome, sem cargo
    sel.appendChild(opt);
  });

  // Atualiza o campo de senha ao trocar de seleção
  sel.addEventListener("change", atualizarCampoSenha);
  atualizarCampoSenha();
}

function atualizarCampoSenha() {
  const nome = $("select-colab").value;
  const label = $("label-senha");
  const inputSenha = $("input-senha");
  const inputConfirm = $("input-senha-confirm");
  const labelConfirm = $("label-senha-confirm");

  if (!nome) {
    label.style.display = "none";
    inputSenha.style.display = "none";
    inputConfirm.style.display = "none";
    labelConfirm.style.display = "none";
    return;
  }

  const senhaExiste = !!getSenha(nome);
  label.style.display = "block";
  inputSenha.style.display = "block";
  inputSenha.value = "";

  if (senhaExiste) {
    // Login normal
    label.textContent = "Senha";
    inputSenha.placeholder = "Digite sua senha";
    inputConfirm.style.display = "none";
    labelConfirm.style.display = "none";
  } else {
    // Primeiro acesso: escolher senha
    label.textContent = "Criar sua senha (primeiro acesso)";
    inputSenha.placeholder = "Crie uma senha";
    labelConfirm.style.display = "block";
    inputConfirm.style.display = "block";
    inputConfirm.value = "";
  }
}

function entrar() {
  const nome = $("select-colab").value;
  if (!nome) { toast("Selecione seu nome"); return; }

  const senha = $("input-senha").value.trim();
  if (!senha) { toast("Digite sua senha"); return; }

  const senhaExiste = getSenha(nome);

  if (senhaExiste) {
    // Valida senha
    if (senha !== senhaExiste) {
      toast("Senha incorreta. Tente novamente.");
      $("input-senha").value = "";
      return;
    }
  } else {
    // Primeiro acesso: confirmar senha
    const confirm = $("input-senha-confirm").value.trim();
    if (!confirm) { toast("Confirme sua senha"); return; }
    if (senha !== confirm) { toast("As senhas não coincidem"); return; }
    if (senha.length < 4) { toast("Senha deve ter ao menos 4 caracteres"); return; }
    setSenha(nome, senha);
    toast("Senha criada com sucesso!");
  }

  meAtual = colaboradores.find(c => c.nome === nome);
  if (!meAtual) return;
  localStorage.setItem("pitstop_colab", nome);
  $("modal-login").classList.remove("active");
  $("nav-avatar").textContent = initials(nome);
  $("nav-nome").textContent = nome;
  carregarPagina();
}

function sair() {
  localStorage.removeItem("pitstop_colab");
  meAtual = null;
  $("modal-login").classList.add("active");
  // Limpa o select
  const sel = $("select-colab");
  while (sel.options.length > 1) sel.remove(1);
  populaSelectLogin();
  // Esconde campos de senha
  atualizarCampoSenha();
}

/* ==========================================================================
   6. Tabs de navegação
   ========================================================================== */
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected","true");
    const tab = btn.dataset.tab;
    $(`page-${tab}`).classList.add("active");
    if (tab === "aniversarios") renderAniversarios();
    if (tab === "avisos") renderAvisos();
    if (tab === "folgas") renderFolgas();
    if (tab === "pausas") renderPausas();
    if (tab === "links") renderLinks();
  });
});

// Filtro de turno
document.querySelectorAll(".turno-filter .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".turno-filter .pill").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    turnoFiltro = btn.dataset.turno;
    renderPausas();
  });
});

/* ==========================================================================
   7. Carregamento de dados do Supabase
   ========================================================================== */
async function carregarDados() {
  if (!supa) {
    colaboradores = COLABORADORES_DEFAULT;
    populaSelectLogin();
    return;
  }

  try {
    const [
      { data: colabs },
      { data: pausasData },
      { data: folgasData },
      { data: avisosData },
      { data: linksData },
    ] = await Promise.all([
      supa.from("colaboradores").select("*").order("nome"),
      supa.from("pausas").select("*"),
      supa.from("folgas").select("*").order("data_folga"),
      supa.from("avisos").select("*").order("criado_em", { ascending: false }),
      supa.from("links_uteis").select("*").order("ordem"),
    ]);

    colaboradores = (colabs && colabs.length) ? colabs : COLABORADORES_DEFAULT;
    pausas = {};
    (pausasData ?? []).forEach(row => { pausas[row.colaborador_nome] = row; });
    folgas = (folgasData ?? []).filter(f => (f.data_folga ?? f.data ?? "") >= todayISO());
    avisos = avisosData ?? [];
    links  = linksData ?? [];

  } catch(e) {
    console.warn("Supabase offline, usando dados padrão.", e);
    colaboradores = COLABORADORES_DEFAULT;
  }

  populaSelectLogin();
}

async function carregarLidos() {
  if (!supa || !meAtual) return;
  try {
    const { data } = await supa.from("avisos_lidos")
      .select("aviso_id")
      .eq("colaborador_nome", meAtual.nome);
    avisosLidos = new Set((data ?? []).map(r => r.aviso_id));
  } catch(e) { console.warn(e); }
}

async function carregarSolicitacoes() {
  if (!supa || !meAtual) return;
  try {
    const { data } = await supa.from("folga_solicitacoes")
      .select("*")
      .eq("colaborador_nome", meAtual.nome)
      .order("criado_em", { ascending: false });
    solicitacoes = data ?? [];
  } catch(e) { console.warn(e); }
}

async function carregarPagina() {
  await Promise.all([carregarLidos(), carregarSolicitacoes(), carregarNotificacoes()]);
  renderPausas();
  renderBadgeAvisos();
  iniciarPollingAvisos();
  iniciarRealtimeNotificacoes();
  renderBadgeNotificacoes();
  renderNotificacoesRecentes();
}

/* ==========================================================================
   8. PAUSAS
   ========================================================================== */
function getTurno(entrada) {
  if (!entrada) return "tarde";
  const [h] = entrada.split(":").map(Number);
  return h < 13 ? "manha" : "tarde";
}

function renderPausas() {
  $("pausas-data").textContent = dataBR();

  // Minha pausa destacada
  const minha = meAtual ? pausas[meAtual.nome] : null;
  const wrap  = $("minha-pausa-wrap");

  if (minha && minha.entrada) {
    const now = agora();
    const slots = minha.entrada < "13:00"
      ? [
          { label:"Entrada",  key:"entrada",    time: minha.entrada },
          { label:"1ª Pausa", key:"pausa_10_1", time: minha.pausa_10_1 },
          { label:"Almoço",   key:"pausa_20",   time: minha.pausa_20 },
          { label:"2ª Pausa", key:"pausa_10_2", time: minha.pausa_10_2 },
          { label:"Saída",    key:"saida",      time: minha.saida },
        ]
      : [
          { label:"Entrada",  key:"entrada",    time: minha.entrada },
          { label:"1ª Pausa", key:"pausa_10_1", time: minha.pausa_10_1 },
          { label:"2ª Pausa", key:"pausa_10_2", time: minha.pausa_10_2 },
          { label:"Saída",    key:"saida",      time: minha.saida },
        ];

    const proxIdx = slots.findIndex(s => s.time && s.time > now);
    const slotsHtml = slots.map((s, i) => {
      const isNext = i === proxIdx;
      return `<div class="slot-item${isNext?" next":""}">
        <span class="slot-label">${esc(s.label)}</span>
        <strong class="slot-time">${esc(s.time || "--:--")}</strong>
        ${isNext ? `<span class="next-badge">PRÓXIMA</span>` : ""}
      </div>`;
    }).join("");

    wrap.innerHTML = `<div class="minha-pausa-card">
      <div class="minha-pausa-avatar">${initials(meAtual.nome)}</div>
      <div class="minha-pausa-info">
        <h3>Minha pausa de hoje</h3>
        <p>${esc(meAtual.cargo)}</p>
      </div>
      <div class="minha-pausa-slots">${slotsHtml}</div>
    </div>`;
  } else {
    wrap.innerHTML = `<div class="minha-pausa-card" style="opacity:.55;">
      <div class="minha-pausa-avatar">${meAtual ? initials(meAtual.nome) : "?"}</div>
      <div class="minha-pausa-info">
        <h3>Sem pausa cadastrada hoje</h3>
        <p>Aguarde a gestão lançar os horários.</p>
      </div>
    </div>`;
  }

  // Lista completa — oculta, colaborador vê apenas a própria pausa
  const container = $("pausas-list");
  container.innerHTML = ""; // limpa — seção de equipe não é exibida ao colaborador
}

function slotHtml(label, time) {
  const vazio = !time;
  return `<div class="pausa-slot${vazio?" sem-dados":""}">
    <span>${esc(label)}</span>
    <strong>${esc(time || "--:--")}</strong>
  </div>`;
}

/* ==========================================================================
   9. ANIVERSÁRIOS
   ========================================================================== */
function renderMesNav() {
  const meses = nomesMeses();
  const nav   = $("month-nav");
  nav.innerHTML = meses.map((m, i) =>
    `<button class="month-btn${(i+1)===bdayMes?" active":""}" data-mes="${i+1}">${m}</button>`
  ).join("");
  nav.querySelectorAll(".month-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      bdayMes = Number(btn.dataset.mes);
      renderAniversarios();
    });
  });
}

function renderAniversarios() {
  renderMesNav();
  const hoje  = new Date();
  const dHoje = hoje.getDate();
  const mHoje = hoje.getMonth() + 1;

  // Spotlight: aniversários nos próximos 7 dias
  const spotlight = $("bday-spotlight");
  const proximos  = colaboradores.filter(c => {
    if (!c.aniversario_mes || !c.aniversario_dia) return false;
    const diff = diasAteAniversario(c.aniversario_mes, c.aniversario_dia);
    return diff >= 0 && diff <= 7;
  }).sort((a,b) => diasAteAniversario(a.aniversario_mes, a.aniversario_dia) - diasAteAniversario(b.aniversario_mes, b.aniversario_dia));

  if (proximos.length) {
    spotlight.innerHTML = proximos.map(c => {
      const isHoje = c.aniversario_mes === mHoje && c.aniversario_dia === dHoje;
      return `<div class="bday-spotlight-card${isHoje?" hoje":""}">
        <div class="bday-spotlight-avatar">${initials(c.nome)}</div>
        <div class="bday-spotlight-nome">${esc(c.nome)}</div>
        <div class="bday-spotlight-data">🎂 ${c.aniversario_dia}/${String(c.aniversario_mes).padStart(2,"0")}</div>
        ${isHoje ? `<span class="bday-hoje-badge">HOJE!</span>` : ""}
      </div>`;
    }).join("");
    spotlight.style.display = "";
  } else {
    spotlight.innerHTML = "";
    spotlight.style.display = "none";
  }

  // Grid do mês selecionado
  const doMes = colaboradores
    .filter(c => c.aniversario_mes === bdayMes && c.aniversario_dia)
    .sort((a,b) => a.aniversario_dia - b.aniversario_dia);

  const mesesNomes = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  $("bday-mes-label").textContent = `🎂 Aniversariantes de ${mesesNomes[bdayMes-1]}`;

  const grid = $("bday-list");
  if (!doMes.length) {
    grid.innerHTML = `<p class="bday-empty" style="grid-column:1/-1">Nenhum aniversário em ${mesesNomes[bdayMes-1]}.</p>`;
    return;
  }

  grid.innerHTML = doMes.map(c => {
    const isHoje = c.aniversario_mes === mHoje && c.aniversario_dia === dHoje;
    return `<div class="bday-card" style="${isHoje?"border-color:var(--gold);":""}">
      <div class="bday-avatar" style="${isHoje?"background:var(--gold);color:#111;":""}">${initials(c.nome)}</div>
      <div>
        <div class="bday-nome">${esc(c.nome)}</div>
        <div class="bday-data">Dia ${c.aniversario_dia} · ${esc(c.cargo)}</div>
      </div>
    </div>`;
  }).join("");
}

function diasAteAniversario(mes, dia) {
  const hoje = new Date();
  const ano  = hoje.getFullYear();
  let prox   = new Date(ano, mes - 1, dia);
  if (prox < hoje) prox = new Date(ano + 1, mes - 1, dia);
  return Math.round((prox - hoje) / 86400000);
}

/* ==========================================================================
   10. FOLGAS
   ========================================================================== */
function renderFolgas() {
  // Minhas solicitações
  const minhas = $("minhas-solicit");
  if (!solicitacoes.length) {
    minhas.innerHTML = `<p class="list-empty">Nenhuma solicitação enviada.</p>`;
  } else {
    minhas.innerHTML = solicitacoes.map(s => {
      const status = s.status ?? "pendente";
      const tipo   = s.tipo ?? "folga";
      return `<div class="folga-item">
        <div class="folga-avatar" style="${avatarColor(tipo)}">${tipoIcon(tipo)}</div>
        <div>
          <div class="folga-nome">${tipoLabel(tipo)} · ${formatDate(s.data_inicio)}${s.data_fim && s.data_fim !== s.data_inicio ? " a "+formatDate(s.data_fim) : ""}</div>
          <div class="folga-detalhe">${esc(s.motivo ?? "Sem motivo informado")}</div>
        </div>
        <span class="folga-tag ${status}">${statusLabel(status)}</span>
      </div>`;
    }).join("");
  }

  // Férias e folgas do colaborador logado lançadas pela gestão
  const lista = $("folgas-list");
  const minhasFolgas = folgas
    .filter(f => f.colaborador_nome === meAtual?.nome || f.colaborador === meAtual?.nome)
    .sort((a,b) => (a.data_folga ?? a.data ?? "").localeCompare(b.data_folga ?? b.data ?? ""));

  if (!minhasFolgas.length) {
    lista.innerHTML = `<p class="list-empty">Nenhuma ausência registrada pela gestão.</p>`;
    return;
  }

  lista.innerHTML = minhasFolgas.map(f => {
    const status = String(f.status ?? "");
    const isFerias = status.includes("ferias") || status.includes("férias") || f.tipo === "ferias";
    const tipo   = isFerias ? "ferias" : "folga";
    const data   = f.data_folga ?? f.data ?? "";
    const dataFimStr = f.data_fim && f.data_fim !== data ? ` até ${formatDate(f.data_fim)}` : "";
    return `<div class="folga-item">
      <div class="folga-avatar" style="${isFerias ? "background:var(--green-dim);color:var(--green);" : "background:var(--blue-dim);color:var(--blue);"}">${isFerias ? "🌴" : "📅"}</div>
      <div>
        <div class="folga-nome">${formatDate(data)}${dataFimStr}</div>
        <div class="folga-detalhe">${f.motivo ? esc(f.motivo) : (isFerias ? "Férias" : "Folga agendada")}</div>
      </div>
      <span class="folga-tag ${tipo}">${tipo === "ferias" ? "Férias" : "Folga"}</span>
    </div>`;
  }).join("");
}

function avatarColor(tipo) {
  return tipo === "troca" ? "background:var(--orange-dim);color:var(--orange);"
       : tipo === "ferias" ? "background:var(--green-dim);color:var(--green);"
       : "background:var(--blue-dim);color:var(--blue);";
}
function tipoIcon(tipo) {
  return tipo === "troca" ? "⇄" : tipo === "ferias" ? "🌴" : "📅";
}
function tipoLabel(tipo) {
  return tipo === "troca" ? "Troca de horário" : tipo === "ferias" ? "Férias" : "Folga";
}
function statusLabel(s) {
  return { pendente:"Pendente", aprovada:"Aprovada", recusada:"Recusada" }[s] ?? s;
}

/* Modal de solicitação */
function abrirModalSolicit(tipo) {
  $("modal-solicit-title").textContent = tipo === "troca" ? "Trocar Horário" : "Solicitar Folga";

  const hoje = todayISO();
  const body = tipo === "troca"
    ? `<label>Data da troca</label>
       <input type="date" id="sol-data" min="${hoje}" value="${hoje}" />
       <label>Horário pretendido</label>
       <input type="time" id="sol-horario" />
       <label>Motivo / Justificativa</label>
       <textarea id="sol-motivo" rows="3" placeholder="Explique o motivo da troca..."></textarea>
       <button class="btn btn-gold" onclick="enviarSolicit('troca')">Enviar solicitação</button>`
    : `<label>Data da folga</label>
       <input type="date" id="sol-data" min="${hoje}" value="${hoje}" />
       <label>Data fim (férias/folga longa — opcional)</label>
       <input type="date" id="sol-data-fim" min="${hoje}" />
       <label>Motivo</label>
       <textarea id="sol-motivo" rows="3" placeholder="Explique o motivo..."></textarea>
       <button class="btn btn-gold" onclick="enviarSolicit('folga')">Enviar solicitação</button>`;

  $("modal-solicit-body").innerHTML = body;
  $("modal-solicit").classList.add("active");
}

window.enviarSolicit = async function(tipo) {
  if (!meAtual) return;
  const data  = $("sol-data")?.value;
  const motivo = $("sol-motivo")?.value.trim();
  const dataFim = $("sol-data-fim")?.value || data;
  if (!data) { toast("Selecione a data"); return; }

  const solicit = {
    colaborador_nome: meAtual.nome,
    tipo,
    data_inicio: data,
    data_fim: dataFim,
    motivo: motivo || null,
    status: "pendente",
    criado_em: new Date().toISOString(),
  };

  if (supa) {
    try {
      const { error } = await supa.from("folga_solicitacoes").insert(solicit);
      if (error) throw error;
      toast("Solicitação enviada com sucesso!");
    } catch(e) {
      toast("Erro ao salvar. Tente novamente.");
      console.error(e);
      return;
    }
  } else {
    toast("Solicitação registrada localmente.");
  }

  solicitacoes.unshift(solicit);
  $("modal-solicit").classList.remove("active");
  renderFolgas();
};


/* ==========================================================================
   10.1 NOTIFICAÇÕES PRIVADAS — Supabase Realtime
   ========================================================================== */

async function carregarNotificacoes() {
  if (!supa || !meAtual) return;
  try {
    const { data, error } = await supa
      .from("notificacoes")
      .select("*")
      .eq("colaborador_nome", meAtual.nome)
      .order("criado_em", { ascending: false })
      .limit(50);

    if (error) throw error;
    notificacoes = data ?? [];
  } catch(e) {
    console.warn("[notificacoes] erro ao carregar", e);
  }
}

function totalNotificacoesNaoLidas() {
  return notificacoes.filter(n => !n.lida).length;
}

function renderBadgeNotificacoes() {
  const total = totalNotificacoesNaoLidas();
  const badgeTopo = $("badge-notificacoes");
  if (badgeTopo) {
    badgeTopo.textContent = total;
    badgeTopo.style.display = total > 0 ? "" : "none";
  }
}

function tipoNotificacaoIcon(tipo) {
  return ({
    feedback: "💬",
    pausa: "⏱️",
    ferias: "🏖️",
    folga: "📅",
    aviso: "📣",
  })[tipo] || "🔔";
}

function renderNotificacoesRecentes() {
  const container = $("notificacoes-list");
  if (!container) return;

  if (!notificacoes.length) {
    container.innerHTML = `<div class="avisos-empty">Nenhuma notificação privada até agora.</div>`;
    return;
  }

  container.innerHTML = notificacoes.map(n => {
    const data = n.criado_em
      ? new Date(n.criado_em).toLocaleDateString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" })
      : "";
    return `<div class="aviso-card${n.lida ? " lido" : " nao-lido"}">
      <div class="aviso-header">
        <div class="aviso-meta">
          ${!n.lida ? `<span class="aviso-nao-lido-dot"></span>` : ""}
          <span class="aviso-canal">${tipoNotificacaoIcon(n.tipo)} ${esc(n.tipo)}</span>
          <span class="aviso-data">${esc(data)}</span>
        </div>
      </div>
      <div class="aviso-titulo">${esc(n.titulo)}</div>
      <div class="aviso-msg">${esc(n.mensagem ?? "")}</div>
      <div class="aviso-footer">
        ${!n.lida
          ? `<button class="btn btn-green" onclick="marcarNotificacaoLida('${esc(n.id)}')">✓ Marcar como lida</button>`
          : `<span style="color:var(--green);font-size:13px;font-weight:600;">✓ Lida</span>`}
      </div>
    </div>`;
  }).join("");
}

function mostrarPopupNotificacao(n) {
  const popup = $("notification-popup");
  if (!popup) {
    toast(`🔔 ${n.titulo}`);
    return;
  }

  popup.innerHTML = `
    <button class="notification-popup-close" onclick="this.parentElement.classList.remove('show')" aria-label="Fechar">✕</button>
    <strong>${tipoNotificacaoIcon(n.tipo)} ${esc(n.titulo)}</strong>
    <p>${esc(n.mensagem ?? "Confira os detalhes no portal.")}</p>
  `;
  popup.classList.add("show");
  setTimeout(() => popup.classList.remove("show"), 7000);
}

async function marcarNotificacaoLida(id) {
  const item = notificacoes.find(n => n.id === id);
  if (!item || item.lida) return;
  item.lida = true;

  if (supa) {
    try {
      const { error } = await supa.from("notificacoes").update({ lida: true, lida_em: new Date().toISOString() }).eq("id", id);
      if (error) throw error;
    } catch(e) {
      console.warn("[notificacoes] erro ao marcar lida", e);
    }
  }

  renderBadgeNotificacoes();
  renderBadgeAvisos();
  renderNotificacoesRecentes();
}
window.marcarNotificacaoLida = marcarNotificacaoLida;

function iniciarRealtimeNotificacoes() {
  if (!supa || !meAtual || notificacoesChannel) return;

  notificacoesChannel = supa
    .channel(`pitstop:notificacoes:${meAtual.nome}`)
    .on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "notificacoes",
      filter: `colaborador_nome=eq.${meAtual.nome}`,
    }, async (payload) => {
      const n = payload.new;
      notificacoes.unshift(n);
      renderBadgeNotificacoes();
      renderBadgeAvisos();
      renderNotificacoesRecentes();
      mostrarPopupNotificacao(n);

      if (n.tipo === "pausa") {
        await carregarDados();
        renderPausas();
      }

      if (["folga", "ferias"].includes(n.tipo)) {
        await carregarDados();
        renderFolgas();
      }
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") console.info("[Realtime] notificações privadas ativas");
    });
}

/* ==========================================================================
   11. AVISOS (com polling para integração Discord)
   ========================================================================== */

// Polling: atualiza avisos a cada 60s para capturar mensagens do Discord
let _avisosPollingId = null;
function iniciarPollingAvisos() {
  if (_avisosPollingId) return;
  _avisosPollingId = setInterval(async () => {
    if (!supa || !meAtual) return;
    try {
      const { data } = await supa.from("avisos").select("*").order("criado_em", { ascending: false });
      if (!data) return;
      const idsAntes = new Set(avisos.map(a => a.id));
      avisos = data;
      // Verifica se chegaram avisos novos para atualizar badge
      const temNovos = data.some(a => !idsAntes.has(a.id));
      renderBadgeAvisos();
      // Se a aba de avisos estiver ativa, re-renderiza
      if (document.querySelector(".tab[data-tab='avisos']")?.classList.contains("active")) {
        renderAvisos();
      }
      if (temNovos) {
        const naolidos = data.filter(a => !avisosLidos.has(a.id)).length;
        if (naolidos > 0 && !document.querySelector(".tab[data-tab='avisos']")?.classList.contains("active")) {
          toast(`📣 Novo aviso recebido!`);
        }
      }
    } catch(e) { /* silencioso */ }
  }, 60000); // 60 segundos
}
function renderBadgeAvisos() {
  const avisosNaoLidos = avisos.filter(a => !avisosLidos.has(a.id)).length;
  const total = avisosNaoLidos + totalNotificacoesNaoLidas();
  const badge = $("badge-avisos");
  if (badge) {
    if (total > 0) {
      badge.textContent = total;
      badge.style.display = "";
    } else {
      badge.style.display = "none";
    }
  }
  renderBadgeNotificacoes();
}

function renderAvisos() {
  renderNotificacoesRecentes();
  const container = $("avisos-list");
  if (!avisos.length) {
    container.innerHTML = `<div class="avisos-empty">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      Nenhum aviso publicado ainda.
    </div>`;
    return;
  }

  container.innerHTML = avisos.map(a => {
    const lido = avisosLidos.has(a.id);
    const data = a.criado_em ? new Date(a.criado_em).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}) : "";
    const lidos = a.lidos_count ?? 0;
    return `<div class="aviso-card${lido?" lido":" nao-lido"}" id="aviso-${esc(a.id)}">
      <div class="aviso-header">
        <div class="aviso-meta">
          ${!lido ? `<span class="aviso-nao-lido-dot"></span>` : ""}
          <span class="aviso-canal">${esc(a.canal ?? "Avisos")}</span>
          <span class="aviso-data">${esc(data)}</span>
        </div>
      </div>
      <div class="aviso-titulo">${esc(a.titulo)}</div>
      <div class="aviso-msg">${esc(a.mensagem ?? "")}</div>
      <div class="aviso-footer">
        <span class="aviso-lidos-count">✓ ${lidos} leitura${lidos !== 1 ? "s" : ""}</span>
        ${!lido
          ? `<button class="btn btn-green" onclick="marcarLido('${esc(a.id)}')">✓ Marcar como lido</button>`
          : `<span style="color:var(--green);font-size:13px;font-weight:600;">✓ Lido</span>`}
      </div>
    </div>`;
  }).join("");
}

window.marcarLido = async function(id) {
  if (!meAtual || avisosLidos.has(id)) return;
  avisosLidos.add(id);

  if (supa) {
    try {
      await supa.from("avisos_lidos").insert({
        aviso_id: id,
        colaborador_nome: meAtual.nome,
        lido_em: new Date().toISOString(),
      });
      // Incrementa lidos_count no aviso
      const aviso = avisos.find(a => a.id === id);
      if (aviso) {
        await supa.from("avisos").update({ lidos_count: (aviso.lidos_count ?? 0) + 1 }).eq("id", id);
        aviso.lidos_count = (aviso.lidos_count ?? 0) + 1;
      }
    } catch(e) { console.warn(e); }
  }

  renderAvisos();
  renderBadgeAvisos();
  toast("Aviso marcado como lido!");
};

$("btn-marcar-todos").addEventListener("click", async () => {
  const naoLidos = avisos.filter(a => !avisosLidos.has(a.id));
  for (const a of naoLidos) {
    await window.marcarLido(a.id);
  }

  const notifNaoLidas = notificacoes.filter(n => !n.lida);
  for (const n of notifNaoLidas) {
    await marcarNotificacaoLida(n.id);
  }
});

/* ==========================================================================
   12. LINKS ÚTEIS
   ========================================================================== */

// Links padrão quando não há dados no Supabase
const LINKS_DEFAULT = [
  { titulo: "FAQ — Dúvidas frequentes", descricao: "Respostas às principais perguntas do setor.", url: "#", icone: "❓", ordem: 1 },
  { titulo: "Procedimentos operacionais", descricao: "Manual de processos e fluxos do PIT STOP.", url: "#", icone: "📋", ordem: 2 },
  { titulo: "Portal RH", descricao: "Acesse benefícios, holerites e documentos.", url: "#", icone: "👤", ordem: 3 },
  { titulo: "Treinamentos", descricao: "Materiais de capacitação e cursos disponíveis.", url: "#", icone: "🎓", ordem: 4 },
];

function renderLinks() {
  const grid = $("links-grid");
  const lista = links.length ? links : LINKS_DEFAULT;

  if (!lista.length) {
    grid.innerHTML = `<p class="empty-state" style="grid-column:1/-1">Nenhum link cadastrado ainda.</p>`;
    return;
  }

  grid.innerHTML = lista.map(l => `
    <a class="link-card" href="${esc(l.url ?? "#")}" target="_blank" rel="noopener">
      <div class="link-icon">${esc(l.icone ?? "🔗")}</div>
      <div>
        <div class="link-titulo">${esc(l.titulo)}</div>
        <div class="link-desc">${esc(l.descricao ?? "")}</div>
      </div>
      <svg class="link-external" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
    </a>`).join("");
}

/* ==========================================================================
   13. Eventos de modais
   ========================================================================== */
$("btn-entrar").addEventListener("click", entrar);
$("select-colab").addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
$("input-senha")?.addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
$("input-senha-confirm")?.addEventListener("keydown", e => { if (e.key === "Enter") entrar(); });
$("btn-sair").addEventListener("click", sair);
$("btn-close-solicit").addEventListener("click", () => $("modal-solicit").classList.remove("active"));
$("modal-solicit").addEventListener("click", e => { if (e.target === $("modal-solicit")) $("modal-solicit").classList.remove("active"); });

$("btn-solicitar-folga").addEventListener("click", () => abrirModalSolicit("folga"));
$("btn-solicitar-troca").addEventListener("click", () => abrirModalSolicit("troca"));

/* ==========================================================================
   14. Inicialização
   ========================================================================== */
async function init() {
  await carregarDados();

  // Tenta relogar automaticamente
  const salvo = localStorage.getItem("pitstop_colab");
  if (salvo) {
    const colab = colaboradores.find(c => c.nome === salvo);
    if (colab) {
      meAtual = colab;
      $("modal-login").classList.remove("active");
      $("nav-avatar").textContent = initials(colab.nome);
      $("nav-nome").textContent = colab.nome;
      await carregarPagina();
    }
  }

  renderPausas();
}

init();
