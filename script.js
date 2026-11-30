const STORAGE_KEY = "lift-talks-dashboard";

const VERSAO_DADOS = 2;

/* ------------------------------------------------------------------ */
/* Ficha de avaliação                                                  */
/* ------------------------------------------------------------------ */

const ESCALA = {
  1: "Abaixo do esperado",
  2: "Inconsistente",
  3: "Consistente",
  4: "Atende as expectativas",
  5: "Excepcional"
};

const CRITERIOS = [
  {
    id: "tempo",
    nome: "Tempo",
    oQueAvaliar: "Ideal entre 10 e 15 minutos. Nota 5 se ficar dentro do tempo; perde pontos quanto mais se afastar disso.",
    guia: {
      1: "Menos de 6 minutos ou mais de 25 minutos.",
      2: "Entre 6 e 8 minutos, ou entre 20 e 25 minutos.",
      3: "Entre 8 e 9 minutos, ou entre 17 e 20 minutos.",
      4: "Entre 9 e 10 minutos, ou entre 15 e 17 minutos (passou um pouco).",
      5: "Entre 10 e 15 minutos: dentro do tempo ideal."
    }
  },
  {
    id: "slide",
    nome: "Slide",
    oQueAvaliar: "Criatividade e design: pouco texto, uso de imagens, ícones e números em destaque, identidade visual consistente.",
    guia: {
      1: "Sem slides, ou slides só com texto corrido e difíceis de ler.",
      2: "Muito texto e pouca organização visual; o slide é usado como \"cola\".",
      3: "Slides organizados e legíveis, mas no modelo padrão, sem elementos visuais marcantes.",
      4: "Bom design: tópicos curtos, imagens ou ícones e identidade visual consistente.",
      5: "Criativo e marcante: pouco texto, números e ideias-chave em destaque, imagens ou gráficos que se explicam sozinhos."
    }
  },
  {
    id: "fala",
    nome: "Fala",
    oQueAvaliar: "Clareza e segurança; abertura que prende a atenção, sequência lógica e fechamento marcante; poucos vícios de linguagem (\"né\", \"tipo\", \"eh\").",
    guia: {
      1: "Leitura ou fala travada; difícil de acompanhar, sem começo, meio e fim.",
      2: "Muitos vícios de linguagem e pausas; ideias soltas e pouca clareza.",
      3: "Fala clara, mas linear; abertura e fechamento fracos; alguns vícios de linguagem.",
      4: "Fala segura e organizada, com boa abertura ou bom fechamento; poucos vícios.",
      5: "Envolvente: abertura que prende a atenção, sequência lógica, exemplos reais e fechamento marcante; quase sem vícios."
    }
  },
  {
    id: "postura",
    nome: "Postura",
    oQueAvaliar: "De frente para a câmera e a plateia, gestos naturais, contato visual; evita ler os slides de costas.",
    guia: {
      1: "De costas para a câmera e a plateia a maior parte do tempo, lendo a tela.",
      2: "Olha muito para o slide; corpo travado, mãos no bolso ou fora do enquadramento.",
      3: "Alterna entre plateia e slide; postura correta, mas parada.",
      4: "De frente para a câmera e a plateia na maior parte do tempo, com gestos naturais.",
      5: "Presença forte: contato visual constante, gestos que reforçam a fala e sempre bem enquadrado."
    }
  },
  {
    id: "conteudo",
    nome: "Conteúdo",
    oQueAvaliar: "Tema direto, prático e aplicável ao dia a dia da Lift e dos clientes.",
    guia: {
      1: "Tema confuso ou sem relação com o trabalho.",
      2: "Muita teoria e pouca aplicação prática.",
      3: "Tema relevante, mas pouco aprofundado ou sem exemplos.",
      4: "Tema útil, com exemplos práticos.",
      5: "Direto e aplicável: casos reais e dicas que a equipe pode usar no dia seguinte, ligados à Lift e aos clientes."
    }
  }
];

const SITUACOES = {
  agendada: "Ainda vai acontecer",
  ocorreu: "Ocorreu",
  youtube: "Ocorreu · no YouTube",
  cancelada: "Cancelada"
};

// Nota de Tempo pela duração, conforme o guia da ficha.
function notaTempoPorDuracao(min) {
  if (min === null || min === undefined || isNaN(min)) return null;
  if (min >= 10 && min <= 15) return 5;
  if ((min >= 9 && min < 10) || (min > 15 && min <= 17)) return 4;
  if ((min >= 8 && min < 9) || (min > 17 && min <= 20)) return 3;
  if ((min >= 6 && min < 8) || (min > 20 && min <= 25)) return 2;
  return 1;
}

/* ------------------------------------------------------------------ */
/* Datas                                                               */
/* ------------------------------------------------------------------ */

function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isoParaData(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(a, m - 1, d);
}

function dataParaISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatarISO(iso) {
  if (!iso) return "—";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

function brParaISO(br) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((br || "").trim());
  if (!m || m[3] === "0000") return "";
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function diasEntre(isoA, isoB) {
  return Math.round((isoParaData(isoB) - isoParaData(isoA)) / 86400000);
}

// O ciclo é sempre de maio a novembro; só o ano muda.
const PRIMEIRO_ANO = 2026;
let anoCiclo = Math.max(new Date().getFullYear(), PRIMEIRO_ANO);

function cicloAtual() {
  return { inicio: `${anoCiclo}-05-01`, fim: `${anoCiclo}-11-30` };
}

function anosDisponiveis() {
  // Inclui o próximo ano para já poder planejar o ciclo seguinte.
  let ultimo = Math.max(new Date().getFullYear() + 1, PRIMEIRO_ANO);
  dados.apresentacoes.forEach(ap => {
    const ano = Number((ap.data || "").slice(0, 4));
    if (ano > ultimo) ultimo = ano;
  });
  const anos = [];
  for (let a = ultimo; a >= PRIMEIRO_ANO; a--) anos.push(a);
  return anos;
}

/* ------------------------------------------------------------------ */
/* Dados                                                               */
/* ------------------------------------------------------------------ */

function novoId() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function dadosVazios() {
  return {
    versao: VERSAO_DADOS,
    titulo: "Lift Talks",
    empresa: "Lift Contabilidade",
    dataAtualizacao: "",
    apresentacoes: [],
    avaliacoes: [],
    importacoes: []
  };
}

// Converte o formato antigo (ranking + proximas) para o novo.
function normalizar(bruto) {
  const base = dadosVazios();
  if (!bruto || typeof bruto !== "object") return base;

  const dados = {
    ...base,
    titulo: bruto.titulo || base.titulo,
    empresa: bruto.empresa || base.empresa,
    dataAtualizacao: bruto.dataAtualizacao || "",
    apresentacoes: Array.isArray(bruto.apresentacoes) ? bruto.apresentacoes : [],
    avaliacoes: Array.isArray(bruto.avaliacoes) ? bruto.avaliacoes : [],
    importacoes: Array.isArray(bruto.importacoes) ? bruto.importacoes : []
  };

  if (bruto.versao !== VERSAO_DADOS) {
    if (dados.titulo === "Dashboard Lift Talks") dados.titulo = "Lift Talks";
    const hoje = hojeISO();
    if (Array.isArray(bruto.proximas)) {
      bruto.proximas.forEach(p => {
        const iso = brParaISO(p.data);
        if (!iso) return;
        dados.apresentacoes.push({
          id: novoId(),
          data: iso,
          apresentador: (p.nome || "").trim(),
          tema: "",
          situacao: iso < hoje ? "ocorreu" : "agendada",
          youtube: "",
          origem: "migracao"
        });
      });
    }
    // Guarda o ranking antigo (contagem manual) para consulta, sem exibi-lo.
    if (Array.isArray(bruto.ranking)) dados.rankingAnterior = bruto.ranking;
  } else if (bruto.rankingAnterior) {
    dados.rankingAnterior = bruto.rankingAnterior;
  }

  return dados;
}

// Histórico de 2026 (planilha de controle). Entra uma única vez nos dados.
const HISTORICO_2026 = [
  ["2026-05-18", "Tom Gomes", "SCP na prática", "youtube"],
  ["2026-05-18", "Pedro Levi", "Gestão de tempo e produtividade", "youtube"],
  ["2026-05-25", "Felipe Dias", "BPO financeiro", "youtube"],
  ["2026-06-01", "Iury Pires", "Declaração de criptoativos", "youtube"],
  ["2026-06-08", "Lucas Balbino", "Era da IA no trabalho", "youtube"],
  ["2026-06-15", "Leandro Rodrigues", "Reforma tributária", "youtube"],
  ["2026-06-22", "Cristian Weverton", "Ativo imobilizado", "youtube"],
  ["2026-06-29", "Gabriel Marques", "A nova DRE", "youtube"],
  ["2026-07-06", "Cristian Weverton", "Reforma tributária", "youtube"],
  ["2026-07-13", "Pedro Levi", "Proteção de nome empresarial", "youtube"],
  ["2026-07-20", "Iury Pires", "Folha de pagamento na prática", "youtube"],
  ["2026-07-27", "Valéria Campos", "Empréstimo consignado", "youtube"],
  ["2026-08-03", "Felipe Dias", "ICMS", "youtube"],
  ["2026-08-10", "Lucas Balbino", "Inteligência Emocional", "ocorreu"],
  ["2026-08-17", "Leandro Rodrigues", "Comunicação que resolve", "youtube"],
  ["2026-08-24", "Camila Carneiro", "O que é MEI?", "youtube"],
  ["2026-09-08", "Érica Mendes", "Contabilidade básica para não contadores", "ocorreu"],
  ["2026-09-14", "Pedro Levi", "Sociedade Anônima Fechada", "ocorreu"],
  ["2026-09-21", "Cristian Weverton", "DFC", "ocorreu"],
  ["2026-09-21", "Érica Mendes", "Nação Dopamina", "ocorreu"],
  ["2026-09-28", "Lucas Balbino", "O que é SEO?", "ocorreu"],
  ["2026-10-05", "Camila Carneiro", "Seu limite não é seu dinheiro", "ocorreu"],
  ["2026-10-13", "Leandro Rodrigues", "Proteção Patrimonial do Sócio LTDA", "ocorreu"],
  ["2026-11-03", "Pedro Levi", "Viabilidade para Abertura de Empresa", "ocorreu"],
  ["2026-11-09", "Valéria Campos", "Nova NR", "ocorreu"],
  ["2026-11-09", "Lucas Balbino", "Marketing Pessoal", "ocorreu"],
  ["2026-11-23", "Pedro Levi", "Por que empresários odeiam contador", "ocorreu"],
  ["2026-11-30", "Camila Carneiro", "PF X PJ", "ocorreu"]
];

// Aplica importações pendentes. Retorna true se alterou os dados.
function aplicarImportacoes(d) {
  d.importacoes = Array.isArray(d.importacoes) ? d.importacoes : [];
  if (d.importacoes.includes("historico-2026")) return false;

  // O histórico substitui as talks de 2026 que vieram da conversão do formato antigo.
  const comAvaliacao = new Set(d.avaliacoes.map(av => av.apresentacaoId));
  d.apresentacoes = d.apresentacoes.filter(
    ap => !(ap.origem === "migracao" && (ap.data || "").startsWith("2026") && !comAvaliacao.has(ap.id))
  );

  HISTORICO_2026.forEach(([data, apresentador, tema, situacao]) => {
    const existe = d.apresentacoes.some(
      ap => ap.data === data && chaveNome(ap.apresentador) === chaveNome(apresentador)
    );
    if (existe) return;
    d.apresentacoes.push({ id: novoId(), data, apresentador, tema, situacao, youtube: "" });
  });

  d.importacoes.push("historico-2026");
  return true;
}

function carregarLocal() {
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (salvo) return normalizar(salvo);
  } catch (e) {
    /* ignore */
  }
  return dadosVazios();
}

let dados = carregarLocal();

/* ------------------------------------------------------------------ */
/* Firebase (Firestore)                                                */
/* ------------------------------------------------------------------ */

// Todos os dados ficam num único documento: lift_talks/main, campo "data".
let docRef = null;

function firebaseConfigurado() {
  const c = window.FIREBASE_CONFIG;
  return !!(window.firebase && c && c.apiKey && c.projectId);
}

if (firebaseConfigurado()) {
  firebase.initializeApp(window.FIREBASE_CONFIG);
  docRef = firebase.firestore().collection("lift_talks").doc("main");
}

// Só grava na nuvem depois de ter lido a nuvem com sucesso.
// Assim, uma falha de rede ao abrir a página nunca sobrescreve
// os dados reais com os dados locais.
let servidorSincronizado = false;

// Retorna { ok: true, data } quando o servidor respondeu (data = null se ainda
// não há registro) ou { ok: false } quando não foi possível ler.
async function carregarDoServidor() {
  if (!docRef) return { ok: false };
  try {
    const snap = await docRef.get({ source: "server" });
    return { ok: true, data: snap.exists ? snap.data().data || null : null };
  } catch (e) {
    console.error("Não foi possível carregar do servidor.", e);
    return { ok: false };
  }
}

// O Firestore não aceita "undefined"; o JSON remove esses campos.
function paraFirestore(obj) {
  return JSON.parse(JSON.stringify(obj));
}

async function salvarNoServidor() {
  if (!servidorSincronizado || !docRef) return;
  try {
    await docRef.set({
      data: paraFirestore(dados),
      atualizadoEm: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (e) {
    console.error("Não foi possível salvar no servidor.", e);
    mostrarAviso("Não foi possível gravar a última alteração no banco de dados. Verifique a conexão e recarregue a página.");
  }
}

function mostrarAviso(texto) {
  const banner = document.getElementById("offlineBanner");
  if (texto) banner.textContent = texto;
  banner.hidden = false;
}

let timerServidor;
function salvar(imediato = false) {
  dados.dataAtualizacao = formatarISO(hojeISO());
  document.getElementById("updateDate").textContent = dados.dataAtualizacao;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
  } catch (e) {
    console.error("Não foi possível salvar no armazenamento do navegador.", e);
  }
  clearTimeout(timerServidor);
  if (imediato) {
    timerServidor = null;
    salvarNoServidor();
  } else {
    timerServidor = setTimeout(() => {
      timerServidor = null;
      salvarNoServidor();
    }, 500);
  }
}

window.addEventListener("beforeunload", () => {
  if (timerServidor) {
    clearTimeout(timerServidor);
    salvarNoServidor();
  }
});

/* ---------------- Tempo real: alterações de outras pessoas ---------------- */

let remotoPendente = null;

function editandoAgora() {
  const el = document.activeElement;
  if (!el || el === document.body) return false;
  return el.matches("input, textarea, select, [contenteditable='true']");
}

function aplicarRemoto() {
  if (!remotoPendente) return;
  if (editandoAgora() || timerServidor) return; // aplica quando a pessoa terminar
  const novo = normalizar(remotoPendente);
  remotoPendente = null;
  if (JSON.stringify(novo) === JSON.stringify(dados)) return;
  dados = novo;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
  } catch (e) {
    /* ignore */
  }
  renderizar();
}

document.addEventListener("focusout", () => setTimeout(aplicarRemoto, 150));
setInterval(aplicarRemoto, 2000);

function ouvirAlteracoes() {
  if (!docRef) return;
  docRef.onSnapshot(
    snap => {
      if (snap.metadata.hasPendingWrites || !snap.exists) return;
      const remoto = snap.data().data;
      if (!remoto) return;
      remotoPendente = remoto;
      aplicarRemoto();
    },
    e => console.error("Falha ao acompanhar alterações em tempo real.", e)
  );
}

/* ------------------------------------------------------------------ */
/* Cálculos                                                            */
/* ------------------------------------------------------------------ */

function escapar(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function chaveNome(nome) {
  return (nome || "").trim().toLocaleLowerCase("pt-BR");
}

function realizada(ap) {
  return ap.situacao === "ocorreu" || ap.situacao === "youtube";
}

function noCiclo(ap) {
  const { inicio, fim } = cicloAtual();
  return ap.data && ap.data >= inicio && ap.data <= fim;
}

function mediaAvaliacao(av) {
  const notas = CRITERIOS.map(c => Number(av.notas?.[c.id])).filter(n => n >= 1 && n <= 5);
  if (notas.length === 0) return null;
  return notas.reduce((s, n) => s + n, 0) / notas.length;
}

function avaliacoesDe(apId) {
  return dados.avaliacoes.filter(av => av.apresentacaoId === apId);
}

// Média de uma apresentação = média das médias de cada avaliador.
function mediaApresentacao(apId) {
  const medias = avaliacoesDe(apId).map(mediaAvaliacao).filter(m => m !== null);
  if (medias.length === 0) return null;
  return medias.reduce((s, m) => s + m, 0) / medias.length;
}

function formatarNota(n) {
  return n === null || n === undefined ? "—" : n.toFixed(2).replace(".", ",");
}

// Posição com empate (1, 2, 2, 4...).
function comPosicoes(lista, valor) {
  let posicao = 0;
  let anterior = null;
  return lista.map((item, i) => {
    const v = valor(item);
    if (anterior === null || v !== anterior) {
      posicao = i + 1;
      anterior = v;
    }
    return { ...item, posicao };
  });
}

function rankingFormiga() {
  const mapa = new Map();
  dados.apresentacoes
    .filter(ap => realizada(ap) && noCiclo(ap) && ap.apresentador.trim())
    .forEach(ap => {
      const k = chaveNome(ap.apresentador);
      const atual = mapa.get(k) || { nome: ap.apresentador.trim(), pontos: 0 };
      atual.pontos += 1;
      mapa.set(k, atual);
    });
  const lista = [...mapa.values()].sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR"));
  return comPosicoes(lista, i => i.pontos);
}

function rankingAguia() {
  const mapa = new Map();
  dados.apresentacoes
    .filter(ap => realizada(ap) && noCiclo(ap) && ap.apresentador.trim())
    .forEach(ap => {
      const media = mediaApresentacao(ap.id);
      if (media === null) return;
      const k = chaveNome(ap.apresentador);
      const atual = mapa.get(k) || { nome: ap.apresentador.trim(), medias: [] };
      atual.medias.push(media);
      mapa.set(k, atual);
    });
  const lista = [...mapa.values()]
    .map(p => ({ nome: p.nome, talks: p.medias.length, media: p.medias.reduce((s, m) => s + m, 0) / p.medias.length }))
    .sort((a, b) => b.media - a.media || b.talks - a.talks || a.nome.localeCompare(b.nome, "pt-BR"));
  return comPosicoes(lista, i => Math.round(i.media * 100));
}

function apresentacoesOrdenadas() {
  return [...dados.apresentacoes].sort((a, b) => (a.data || "9999").localeCompare(b.data || "9999"));
}

/* ------------------------------------------------------------------ */
/* Navegação                                                           */
/* ------------------------------------------------------------------ */

const PAGINAS = ["ranking", "visao-geral", "calendario", "avaliacoes"];

function paginaAtual() {
  const h = location.hash.replace("#", "");
  return PAGINAS.includes(h) ? h : "ranking";
}

function mostrarPagina() {
  const atual = paginaAtual();
  PAGINAS.forEach(p => {
    document.getElementById(`page-${p}`).hidden = p !== atual;
  });
  document.querySelectorAll(".nav-item").forEach(a => {
    a.classList.toggle("active", a.dataset.page === atual);
    if (a.dataset.page === atual) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  renderizar();
}

window.addEventListener("hashchange", mostrarPagina);

/* ------------------------------------------------------------------ */
/* Renderização                                                        */
/* ------------------------------------------------------------------ */

function linhaVazia(colunas, texto) {
  return `<tr><td colspan="${colunas}" class="empty">${texto}</td></tr>`;
}

function medalha(posicao) {
  return `<span class="rank-top ${posicao <= 3 ? `pos-${posicao}` : ""}">${posicao}</span>`;
}

function renderizarCabecalho() {
  document.getElementById("title").textContent = dados.titulo;
  document.getElementById("company").textContent = dados.empresa;
  document.getElementById("updateDate").textContent = dados.dataAtualizacao || "—";
  document.getElementById("cycleChip").textContent =
    `Ciclo ${anoCiclo} · maio a novembro`;
  document.title = dados.titulo;
}

function renderizarRanking() {
  document.getElementById("rankingSub").textContent =
    `Ciclo ${anoCiclo} · de ${formatarISO(cicloAtual().inicio)} a ${formatarISO(cicloAtual().fim)}`;

  const aguia = rankingAguia();
  document.getElementById("aguiaBody").innerHTML = aguia.length
    ? aguia
        .map(
          p => `
        <tr>
          <td class="rank-col">${medalha(p.posicao)}</td>
          <td>${escapar(p.nome)}</td>
          <td>
            <div class="score">
              <span class="score-value">${formatarNota(p.media)}</span>
              <span class="score-track"><span class="score-bar" style="width:${(p.media / 5) * 100}%"></span></span>
            </div>
          </td>
          <td class="num">${p.talks}</td>
        </tr>`
        )
        .join("")
    : linhaVazia(4, "Nenhuma apresentação avaliada neste ciclo. Registre na página Avaliações.");

  const formiga = rankingFormiga();
  document.getElementById("formigaBody").innerHTML = formiga.length
    ? formiga
        .map(
          p => `
        <tr>
          <td class="rank-col">${medalha(p.posicao)}</td>
          <td>${escapar(p.nome)}</td>
          <td class="num count-col">${p.pontos}</td>
        </tr>`
        )
        .join("")
    : linhaVazia(3, "Nenhuma apresentação realizada neste ciclo. Marque no Calendário.");
}

function renderizarVisaoGeral() {
  const { inicio, fim } = cicloAtual();
  document.getElementById("cicloAno").innerHTML = anosDisponiveis()
    .map(a => `<option value="${a}" ${a === anoCiclo ? "selected" : ""}>${a}</option>`)
    .join("");
  document.getElementById("cicloPeriodo").textContent = `${formatarISO(inicio)} a ${formatarISO(fim)}`;

  const hoje = hojeISO();
  const total = Math.max(diasEntre(inicio, fim) + 1, 1);
  const decorridos = Math.min(Math.max(diasEntre(inicio, hoje) + 1, 0), total);
  const pct = Math.round((decorridos / total) * 100);
  document.getElementById("cicloBar").style.width = `${pct}%`;
  let label;
  if (hoje < inicio) label = `O ciclo começa em ${diasEntre(hoje, inicio)} dia(s).`;
  else if (hoje > fim) label = "Ciclo encerrado.";
  else label = `Dia ${decorridos} de ${total} · ${pct}% do ciclo · faltam ${total - decorridos} dia(s)`;
  document.getElementById("cicloLabel").textContent = label;

  const doCiclo = dados.apresentacoes.filter(noCiclo);
  const feitas = doCiclo.filter(realizada).sort((a, b) => b.data.localeCompare(a.data));
  const agendadas = dados.apresentacoes.filter(ap => ap.situacao === "agendada" && ap.data && ap.data >= hoje);
  const noYoutube = doCiclo.filter(ap => ap.situacao === "youtube").length;
  const medias = feitas.map(ap => mediaApresentacao(ap.id)).filter(m => m !== null);
  const mediaGeral = medias.length ? medias.reduce((s, m) => s + m, 0) / medias.length : null;

  const kpis = [
    { valor: feitas.length, rotulo: "Talks feitas no ciclo" },
    { valor: agendadas.length, rotulo: "Ainda vão acontecer" },
    { valor: noYoutube, rotulo: "Publicadas no YouTube" },
    { valor: formatarNota(mediaGeral), rotulo: "Média geral das avaliações" }
  ];
  document.getElementById("kpis").innerHTML = kpis
    .map(k => `<div class="kpi"><span class="kpi-value">${k.valor}</span><span class="kpi-label">${k.rotulo}</span></div>`)
    .join("");

  const proximas = apresentacoesOrdenadas()
    .filter(ap => ap.situacao === "agendada" && ap.data && ap.data >= hoje)
    .slice(0, 8);
  document.getElementById("proximasBody").innerHTML = proximas.length
    ? proximas
        .map(
          ap => `
        <tr>
          <td class="date-col">${formatarISO(ap.data)}</td>
          <td>${escapar(ap.apresentador) || "<span class='muted'>A definir</span>"}</td>
          <td>${escapar(ap.tema) || "<span class='muted'>—</span>"}</td>
        </tr>`
        )
        .join("")
    : linhaVazia(3, "Nenhuma apresentação agendada.");

  document.getElementById("feitasBody").innerHTML = feitas.length
    ? feitas
        .map(
          ap => `
        <tr>
          <td class="date-col">${formatarISO(ap.data)}</td>
          <td>${escapar(ap.apresentador)}</td>
          <td>${escapar(ap.tema) || "<span class='muted'>—</span>"}${
            ap.situacao === "youtube" ? ` ${linkYoutube(ap)}` : ""
          }</td>
          <td class="num">${formatarNota(mediaApresentacao(ap.id))}</td>
        </tr>`
        )
        .join("")
    : linhaVazia(4, "Nenhuma talk realizada neste ciclo.");
}

function linkYoutube(ap) {
  const url = (ap.youtube || "").trim();
  if (/^https?:\/\//i.test(url)) {
    return `<a class="yt-badge" href="${escapar(url)}" target="_blank" rel="noopener">YouTube</a>`;
  }
  return `<span class="yt-badge">YouTube</span>`;
}

function renderizarCalendario() {
  const nomes = [...new Set(dados.apresentacoes.map(ap => ap.apresentador.trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "pt-BR")
  );
  document.getElementById("listaApresentadores").innerHTML = nomes.map(n => `<option value="${escapar(n)}">`).join("");

  const lista = apresentacoesOrdenadas();
  const tbody = document.getElementById("calendarioBody");
  if (lista.length === 0) {
    tbody.innerHTML = linhaVazia(7, 'Nenhuma apresentação cadastrada. Clique em "+ Nova apresentação".');
    return;
  }
  const hoje = hojeISO();
  tbody.innerHTML = lista
    .map(ap => {
      const qtd = avaliacoesDe(ap.id).length;
      const atrasada = ap.situacao === "agendada" && ap.data && ap.data < hoje;
      return `
        <tr data-id="${ap.id}" class="sit-${ap.situacao}${noCiclo(ap) ? "" : " fora-ciclo"}">
          <td><input type="date" class="cell-input" data-field="data" value="${escapar(ap.data)}"></td>
          <td><input type="text" class="cell-input" data-field="apresentador" list="listaApresentadores" value="${escapar(ap.apresentador)}" placeholder="Apresentador"></td>
          <td><input type="text" class="cell-input" data-field="tema" value="${escapar(ap.tema)}" placeholder="Tema da talk"></td>
          <td>
            <select class="cell-input status-select status-${ap.situacao}" data-field="situacao">
              ${Object.entries(SITUACOES)
                .map(([v, t]) => `<option value="${v}" ${v === ap.situacao ? "selected" : ""}>${t}</option>`)
                .join("")}
            </select>
            ${atrasada ? '<span class="warn" title="A data já passou">data já passou</span>' : ""}
          </td>
          <td><input type="url" class="cell-input" data-field="youtube" value="${escapar(ap.youtube)}" placeholder="https://youtube.com/..." ${
            ap.situacao === "youtube" ? "" : "disabled"
          }></td>
          <td class="num">
            ${realizada(ap) ? `<a class="link-avaliar" href="#avaliacoes" data-avaliar="${ap.id}">${qtd ? `${qtd} · avaliar` : "avaliar"}</a>` : `<span class="muted">${qtd || "—"}</span>`}
          </td>
          <td class="actions-col"><button type="button" class="btn-delete" title="Excluir apresentação" aria-label="Excluir apresentação">×</button></td>
        </tr>`;
    })
    .join("");
}

/* ------------------------- Avaliações ------------------------------ */

let editandoAvaliacaoId = null;
let notasForm = {};

function renderizarCriteriosForm() {
  document.getElementById("criteria").innerHTML = CRITERIOS.map(
    c => `
      <div class="criterion" data-crit="${c.id}">
        <div class="criterion-head">
          <strong>${c.nome}</strong>
          <span class="criterion-desc">${escapar(c.oQueAvaliar)}</span>
        </div>
        <div class="score-picker" role="radiogroup" aria-label="Nota de ${c.nome}">
          ${[1, 2, 3, 4, 5]
            .map(
              n => `<button type="button" class="score-btn" role="radio" aria-checked="false" data-nota="${n}" title="${n} · ${ESCALA[n]}: ${escapar(c.guia[n])}">${n}</button>`
            )
            .join("")}
        </div>
        <p class="criterion-guide" id="guide-${c.id}">Escolha uma nota de 1 a 5.</p>
      </div>`
  ).join("");

  document.getElementById("guideBody").innerHTML = CRITERIOS.map(
    c => `
      <div class="guide-block">
        <h4>${c.nome}</h4>
        <table>
          <tbody>
            ${[1, 2, 3, 4, 5]
              .map(n => `<tr class="g-${n}"><td class="g-nota">${n} · ${ESCALA[n]}</td><td>${escapar(c.guia[n])}</td></tr>`)
              .join("")}
          </tbody>
        </table>
      </div>`
  ).join("");
}

function definirNota(critId, nota) {
  if (nota) notasForm[critId] = nota;
  else delete notasForm[critId];
  const bloco = document.querySelector(`.criterion[data-crit="${critId}"]`);
  bloco.querySelectorAll(".score-btn").forEach(b => {
    const ativo = Number(b.dataset.nota) === nota;
    b.classList.toggle("selected", ativo);
    b.setAttribute("aria-checked", ativo ? "true" : "false");
  });
  const crit = CRITERIOS.find(c => c.id === critId);
  document.getElementById(`guide-${critId}`).textContent = nota
    ? `${nota} · ${ESCALA[nota]}: ${crit.guia[nota]}`
    : critId === "tempo"
      ? "Preencha a duração para calcular, ou escolha uma nota."
      : "Escolha uma nota de 1 a 5.";
  atualizarTotalForm();
}

function atualizarTotalForm() {
  const notas = CRITERIOS.map(c => notasForm[c.id]).filter(Boolean);
  const total = notas.reduce((s, n) => s + n, 0);
  document.getElementById("formTotal").textContent = notas.length
    ? `Total ${total}/25 · média ${formatarNota(total / notas.length)}`
    : "";
}

function opcoesApresentacao(selecionada) {
  const lista = apresentacoesOrdenadas()
    .filter(ap => realizada(ap) || ap.id === selecionada)
    .reverse();
  if (lista.length === 0) {
    return '<option value="">Nenhuma apresentação realizada. Marque "Ocorreu" no Calendário.</option>';
  }
  return (
    '<option value="">Selecione a apresentação…</option>' +
    lista
      .map(
        ap =>
          `<option value="${ap.id}" ${ap.id === selecionada ? "selected" : ""}>${formatarISO(ap.data)} · ${escapar(
            ap.apresentador || "Sem apresentador"
          )}${ap.tema ? ` · ${escapar(ap.tema)}` : ""}</option>`
      )
      .join("")
  );
}

function limparFormulario(apresentacaoId = "") {
  editandoAvaliacaoId = null;
  notasForm = {};
  document.getElementById("fApresentacao").innerHTML = opcoesApresentacao(apresentacaoId);
  document.getElementById("fAvaliador").value = "";
  document.getElementById("fDuracao").value = "";
  document.getElementById("fFortes").value = "";
  document.getElementById("fMelhorar").value = "";
  document.getElementById("formError").textContent = "";
  document.getElementById("formTitle").textContent = "Nova avaliação";
  document.getElementById("btnCancelar").hidden = true;
  CRITERIOS.forEach(c => definirNota(c.id, null));
}

function carregarNoFormulario(av) {
  editandoAvaliacaoId = av.id;
  notasForm = {};
  document.getElementById("fApresentacao").innerHTML = opcoesApresentacao(av.apresentacaoId);
  document.getElementById("fAvaliador").value = av.avaliador || "";
  document.getElementById("fDuracao").value = av.duracao ?? "";
  document.getElementById("fFortes").value = av.pontosFortes || "";
  document.getElementById("fMelhorar").value = av.melhorar || "";
  document.getElementById("formError").textContent = "";
  document.getElementById("formTitle").textContent = "Editando avaliação";
  document.getElementById("btnCancelar").hidden = false;
  CRITERIOS.forEach(c => definirNota(c.id, Number(av.notas?.[c.id]) || null));
  document.getElementById("evalForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderizarAvaliacoes() {
  const select = document.getElementById("fApresentacao");
  const selecionada = select.value;
  select.innerHTML = opcoesApresentacao(selecionada);

  const porId = new Map(dados.apresentacoes.map(ap => [ap.id, ap]));
  const lista = [...dados.avaliacoes].sort((a, b) => {
    const da = porId.get(a.apresentacaoId)?.data || "";
    const db = porId.get(b.apresentacaoId)?.data || "";
    return db.localeCompare(da);
  });

  const tbody = document.getElementById("avaliacoesBody");
  if (lista.length === 0) {
    tbody.innerHTML = linhaVazia(11, "Nenhuma avaliação registrada.");
    return;
  }
  tbody.innerHTML = lista
    .map(av => {
      const ap = porId.get(av.apresentacaoId);
      const comentarios = [
        av.pontosFortes ? `Pontos fortes: ${av.pontosFortes}` : "",
        av.melhorar ? `O que melhorar: ${av.melhorar}` : ""
      ]
        .filter(Boolean)
        .join("\n");
      return `
        <tr data-id="${av.id}" ${comentarios ? `title="${escapar(comentarios)}"` : ""}>
          <td class="date-col">${ap ? formatarISO(ap.data) : "—"}</td>
          <td>${ap ? escapar(ap.apresentador) : "<span class='muted'>Apresentação excluída</span>"}</td>
          <td>${ap ? escapar(ap.tema) || "<span class='muted'>—</span>" : ""}</td>
          <td>${escapar(av.avaliador)}</td>
          ${CRITERIOS.map(c => `<td class="num nota nota-${av.notas?.[c.id] || 0}">${av.notas?.[c.id] ?? "—"}</td>`).join("")}
          <td class="num count-col">${formatarNota(mediaAvaliacao(av))}</td>
          <td class="actions-col actions-wide">
            <button type="button" class="btn-edit" title="Editar avaliação" aria-label="Editar avaliação">Editar</button>
            <button type="button" class="btn-delete" title="Excluir avaliação" aria-label="Excluir avaliação">×</button>
          </td>
        </tr>`;
    })
    .join("");
}

function renderizar() {
  renderizarCabecalho();
  const atual = paginaAtual();
  if (atual === "ranking") renderizarRanking();
  if (atual === "visao-geral") renderizarVisaoGeral();
  if (atual === "calendario") renderizarCalendario();
  if (atual === "avaliacoes") renderizarAvaliacoes();
}

/* ------------------------------------------------------------------ */
/* Eventos                                                             */
/* ------------------------------------------------------------------ */

// Cabeçalho editável
["title", "company"].forEach(id => {
  const el = document.getElementById(id);
  const campo = id === "title" ? "titulo" : "empresa";
  el.addEventListener("input", () => {
    dados[campo] = el.textContent.trim();
    salvar();
  });
  el.addEventListener("blur", () => {
    if (!dados[campo]) dados[campo] = id === "title" ? "Lift Talks" : "Lift Contabilidade";
    salvar();
    renderizarCabecalho();
  });
  el.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      el.blur();
    }
  });
});

// Ciclo
document.getElementById("cicloAno").addEventListener("change", e => {
  anoCiclo = Number(e.target.value);
  renderizar();
});

// Calendário
document.getElementById("btnAddApresentacao").addEventListener("click", () => {
  const ordenadas = apresentacoesOrdenadas().filter(ap => ap.data);
  let data = hojeISO();
  if (ordenadas.length) {
    const ultima = isoParaData(ordenadas[ordenadas.length - 1].data);
    ultima.setDate(ultima.getDate() + 7);
    if (dataParaISO(ultima) > data) data = dataParaISO(ultima);
  }
  const nova = { id: novoId(), data, apresentador: "", tema: "", situacao: "agendada", youtube: "" };
  dados.apresentacoes.push(nova);
  salvar(true);
  renderizar();
  const input = document.querySelector(`#calendarioBody tr[data-id="${nova.id}"] [data-field="apresentador"]`);
  if (input) input.focus();
});

const calendarioBody = document.getElementById("calendarioBody");

function apresentacaoDaLinha(el) {
  const tr = el.closest("tr[data-id]");
  return tr ? dados.apresentacoes.find(ap => ap.id === tr.dataset.id) : null;
}

calendarioBody.addEventListener("input", e => {
  const campo = e.target.dataset.field;
  const ap = apresentacaoDaLinha(e.target);
  if (!ap || !campo || campo === "data" || campo === "situacao") return;
  ap[campo] = e.target.value;
  salvar();
});

calendarioBody.addEventListener("change", e => {
  const campo = e.target.dataset.field;
  const ap = apresentacaoDaLinha(e.target);
  if (!ap || !campo) return;
  if (campo === "data") {
    if (!e.target.value) return renderizar();
    ap.data = e.target.value;
  } else if (campo === "situacao") {
    ap.situacao = e.target.value;
  } else {
    ap[campo] = e.target.value.trim();
  }
  salvar(true);
  if (campo === "data" || campo === "situacao") renderizar();
});

calendarioBody.addEventListener("click", e => {
  const avaliar = e.target.closest("[data-avaliar]");
  if (avaliar) {
    e.preventDefault();
    location.hash = "#avaliacoes";
    limparFormulario(avaliar.dataset.avaliar);
    return;
  }
  const btn = e.target.closest(".btn-delete");
  if (!btn) return;
  const ap = apresentacaoDaLinha(btn);
  if (!ap) return;
  const qtd = avaliacoesDe(ap.id).length;
  const msg = `Excluir a apresentação de ${formatarISO(ap.data)}${ap.apresentador ? ` (${ap.apresentador})` : ""}?` +
    (qtd ? `\n\nAs ${qtd} avaliação(ões) dela também serão excluídas.` : "");
  if (!confirm(msg)) return;
  dados.apresentacoes = dados.apresentacoes.filter(x => x.id !== ap.id);
  dados.avaliacoes = dados.avaliacoes.filter(av => av.apresentacaoId !== ap.id);
  salvar(true);
  renderizar();
});

// Avaliações
document.getElementById("criteria").addEventListener("click", e => {
  const btn = e.target.closest(".score-btn");
  if (!btn) return;
  const critId = btn.closest(".criterion").dataset.crit;
  const nota = Number(btn.dataset.nota);
  definirNota(critId, notasForm[critId] === nota ? null : nota);
});

document.getElementById("fDuracao").addEventListener("input", e => {
  const min = e.target.value === "" ? null : Number(e.target.value);
  definirNota("tempo", notaTempoPorDuracao(min));
});

document.getElementById("btnCancelar").addEventListener("click", () => limparFormulario());

document.getElementById("evalForm").addEventListener("submit", e => {
  e.preventDefault();
  const erro = document.getElementById("formError");
  const apresentacaoId = document.getElementById("fApresentacao").value;
  const avaliador = document.getElementById("fAvaliador").value.trim();
  const faltando = CRITERIOS.filter(c => !notasForm[c.id]).map(c => c.nome);

  if (!apresentacaoId) return (erro.textContent = "Selecione a apresentação.");
  if (!avaliador) return (erro.textContent = "Informe o avaliador.");
  if (faltando.length) return (erro.textContent = `Falta dar nota em: ${faltando.join(", ")}.`);

  const duracaoTexto = document.getElementById("fDuracao").value;
  const registro = {
    id: editandoAvaliacaoId || novoId(),
    apresentacaoId,
    avaliador,
    duracao: duracaoTexto === "" ? null : Number(duracaoTexto),
    notas: { ...notasForm },
    pontosFortes: document.getElementById("fFortes").value.trim(),
    melhorar: document.getElementById("fMelhorar").value.trim(),
    criadoEm: new Date().toISOString()
  };

  if (editandoAvaliacaoId) {
    const i = dados.avaliacoes.findIndex(av => av.id === editandoAvaliacaoId);
    if (i >= 0) {
      registro.criadoEm = dados.avaliacoes[i].criadoEm || registro.criadoEm;
      dados.avaliacoes[i] = registro;
    } else {
      dados.avaliacoes.push(registro);
    }
  } else {
    dados.avaliacoes.push(registro);
  }

  salvar(true);
  limparFormulario();
  renderizar();
});

document.getElementById("avaliacoesBody").addEventListener("click", e => {
  const tr = e.target.closest("tr[data-id]");
  if (!tr) return;
  const av = dados.avaliacoes.find(x => x.id === tr.dataset.id);
  if (!av) return;
  if (e.target.closest(".btn-edit")) {
    carregarNoFormulario(av);
  } else if (e.target.closest(".btn-delete")) {
    if (!confirm(`Excluir a avaliação de ${av.avaliador}?`)) return;
    dados.avaliacoes = dados.avaliacoes.filter(x => x.id !== av.id);
    if (editandoAvaliacaoId === av.id) limparFormulario();
    salvar(true);
    renderizar();
  }
});

/* ------------------------------------------------------------------ */
/* Início                                                              */
/* ------------------------------------------------------------------ */

async function iniciar() {
  renderizarCriteriosForm();
  limparFormulario();
  mostrarPagina();

  const resposta = await carregarDoServidor();

  if (resposta.ok && resposta.data) {
    dados = normalizar(resposta.data);
    servidorSincronizado = true;
    const importou = aplicarImportacoes(dados);
    // Grava de volta só se converteu o formato antigo ou importou o histórico.
    if (importou || resposta.data.versao !== VERSAO_DADOS) salvar(true);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
  } else if (resposta.ok) {
    // Servidor respondeu e ainda não existe registro: cria o primeiro.
    servidorSincronizado = true;
    aplicarImportacoes(dados);
    salvar(true);
  } else {
    if (aplicarImportacoes(dados)) salvar();
    // Não foi possível ler a nuvem: mostra o aviso e não grava nada nela.
    mostrarAviso(
      firebaseConfigurado()
        ? null
        : "Banco de dados ainda não configurado (firebase-config.js). As alterações ficam só neste navegador."
    );
  }

  if (servidorSincronizado) ouvirAlteracoes();

  limparFormulario(document.getElementById("fApresentacao").value);
  renderizar();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciar);
} else {
  iniciar();
}
