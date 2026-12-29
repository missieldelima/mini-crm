const STORAGE_KEY = "super_crm_leads_v1";
const ETAPAS = ["Novo", "Em contato", "Proposta", "Fechado", "Perdido"];

let leads = carregarLeads();

// --- Elementos ---
const navBtns = document.querySelectorAll(".nav-btn");
const views = document.querySelectorAll(".view");
const buscaGlobal = document.getElementById("buscaGlobal");

// Filtros
const filtros = {
  pais: document.getElementById("fPais"),
  estado: document.getElementById("fEstado"),
  cidade: document.getElementById("fCidade"),
  bairro: document.getElementById("fBairro"),
  rua: document.getElementById("fRua"),
  nicho: document.getElementById("fNicho"),
  idadeMin: document.getElementById("fIdadeMin"),
  idadeMax: document.getElementById("fIdadeMax"),
  genero: document.getElementById("fGenero"),
  estadoCivil: document.getElementById("fEstadoCivil"),
  etapa: document.getElementById("fEtapa"),
};

// Modal e Form
const modalLead = document.getElementById("modalLead");
const formLead = document.getElementById("formLead");
const modalTitulo = document.getElementById("modalTitulo");

// --- Armazenamento ---
function carregarLeads() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function salvarLeads() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

// --- Navegação ---
navBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const viewId = btn.dataset.view;
    navBtns.forEach((b) => b.classList.remove("active"));
    views.forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`view-${viewId}`).classList.add("active");
    renderizarTudo();
  });
});

// --- Filtragem ---
function obterLeadsFiltrados() {
  const termo = buscaGlobal.value.trim().toLowerCase();
  const pais = filtros.pais.value.trim().toLowerCase();
  const estado = filtros.estado.value.trim().toLowerCase();
  const cidade = filtros.cidade.value.trim().toLowerCase();
  const bairro = filtros.bairro.value.trim().toLowerCase();
  const rua = filtros.rua.value.trim().toLowerCase();
  const nicho = filtros.nicho.value.trim().toLowerCase();
  const idadeMin = filtros.idadeMin.value
    ? Number(filtros.idadeMin.value)
    : null;
  const idadeMax = filtros.idadeMax.value
    ? Number(filtros.idadeMax.value)
    : null;
  const genero = filtros.genero.value;
  const estadoCivil = filtros.estadoCivil.value;
  const etapa = filtros.etapa.value;

  return leads.filter((lead) => {
    const textoGeral = [
      lead.nome,
      lead.empresa,
      lead.email,
      lead.telefone,
      lead.cidade,
      lead.bairro,
      lead.nicho,
      lead.keywords,
    ]
      .join(" ")
      .toLowerCase();

    if (termo && !textoGeral.includes(termo)) return false;
    if (pais && !(lead.pais || "").toLowerCase().includes(pais)) return false;
    if (estado && !(lead.estado || "").toLowerCase().includes(estado))
      return false;
    if (cidade && !(lead.cidade || "").toLowerCase().includes(cidade))
      return false;
    if (bairro && !(lead.bairro || "").toLowerCase().includes(bairro))
      return false;
    if (rua && !(lead.rua || "").toLowerCase().includes(rua)) return false;
    if (nicho && !(lead.nicho || "").toLowerCase().includes(nicho))
      return false;
    if (genero && lead.genero !== genero) return false;
    if (estadoCivil && lead.estadoCivil !== estadoCivil) return false;
    if (etapa && lead.etapa !== etapa) return false;

    const idade = lead.idade ? Number(lead.idade) : null;
    if (idadeMin !== null && (idade === null || idade < idadeMin)) return false;
    if (idadeMax !== null && (idade === null || idade > idadeMax)) return false;

    return true;
  });
}

// --- Renderização ---
function renderizarDashboard() {
  document.getElementById("kpiTotal").textContent = leads.length;
  document.getElementById("kpiNovo").textContent = leads.filter(
    (l) => l.etapa === "Novo",
  ).length;
  document.getElementById("kpiContato").textContent = leads.filter(
    (l) => l.etapa === "Em contato",
  ).length;
  document.getElementById("kpiProposta").textContent = leads.filter(
    (l) => l.etapa === "Proposta",
  ).length;
  document.getElementById("kpiFechado").textContent = leads.filter(
    (l) => l.etapa === "Fechado",
  ).length;

  const container = document.getElementById("resumoNichos");
  if (leads.length === 0) {
    container.innerHTML =
      'Nenhum lead cadastrado ainda. Use "+ Novo Lead" ou carregue os dados de demonstração em Configurações.';
    return;
  }

  const contagem = {};
  leads.forEach((l) => {
    const n = (l.nicho || "Sem nicho").trim();
    contagem[n] = (contagem[n] || 0) + 1;
  });

  container.innerHTML = Object.entries(contagem)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([nicho, qtd]) =>
        `<div class="nicho-item"><strong>${nicho}</strong><span>${qtd} lead(s)</span></div>`,
    )
    .join("");
}

function renderizarTabela() {
  const filtrados = obterLeadsFiltrados();
  const tbody = document.getElementById("tabelaLeads");
  document.getElementById("contadorResultados").textContent =
    `${filtrados.length} resultado(s)`;

  if (filtrados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted">Nenhum lead encontrado com os filtros atuais.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtrados
    .map((lead) => {
      const badgeClass = `badge-${(lead.etapa || "Novo").split(" ")[0]}`;
      const local =
        [lead.cidade, lead.estado].filter(Boolean).join(" - ") || "—";
      const telLimpo = (lead.telefone || "").replace(/\D/g, "");
      const waBtn = telLimpo
        ? `<a class="btn-sm" href="https://wa.me/55${telLimpo}" target="_blank" title="Abrir WhatsApp">WA</a>`
        : "";

      return `
      <tr>
        <td>
          <strong>${lead.nome}</strong>
          <div class="muted">${lead.empresa || "—"}</div>
        </td>
        <td>
          <div>${lead.telefone || "—"}</div>
          <div class="muted">${lead.email || "—"}</div>
        </td>
        <td>
          <div>${local}</div>
          <div class="muted">${lead.bairro || ""}</div>
        </td>
        <td>${lead.nicho || "—"}</td>
        <td><span class="badge ${badgeClass}">${lead.etapa}</span></td>
        <td>
          <div class="actions">
            ${waBtn}
            <button class="btn-sm" onclick="editarLead('${lead.id}')">Editar</button>
            <button class="btn-sm" onclick="excluirLead('${lead.id}')">Excluir</button>
          </div>
        </td>
      </tr>
    `;
    })
    .join("");
}

function renderizarKanban() {
  const board = document.getElementById("kanbanBoard");
  const filtrados = obterLeadsFiltrados();

  board.innerHTML = ETAPAS.map((etapa) => {
    const daColuna = filtrados.filter((l) => l.etapa === etapa);
    const cards = daColuna
      .map(
        (lead) => `
      <div class="kanban-card">
        <strong>${lead.nome}</strong>
        <div class="muted">${lead.empresa || lead.nicho || "—"}</div>
        <div class="muted">${lead.cidade || ""} ${lead.telefone ? "• " + lead.telefone : ""}</div>
        <select onchange="mudarEtapa('${lead.id}', this.value)">
          ${ETAPAS.map((op) => `<option value="${op}" ${op === lead.etapa ? "selected" : ""}>${op}</option>`).join("")}
        </select>
      </div>
    `,
      )
      .join("");

    return `
      <div class="kanban-col">
        <h3><span>${etapa}</span><span>${daColuna.length}</span></h3>
        ${cards || '<div class="muted">Sem leads</div>'}
      </div>
    `;
  }).join("");
}

function renderizarSelectIA() {
  const select = document.getElementById("iaSelectLead");
  if (leads.length === 0) {
    select.innerHTML = '<option value="">Cadastre um lead primeiro</option>';
    return;
  }
  select.innerHTML = leads
    .map(
      (l) =>
        `<option value="${l.id}">${l.nome} ${l.empresa ? "(" + l.empresa + ")" : ""} — ${l.nicho || "Sem nicho"}</option>`,
    )
    .join("");
}

function renderizarTudo() {
  renderizarDashboard();
  renderizarTabela();
  renderizarKanban();
  renderizarSelectIA();
}

// --- Modal (Criar / Editar) ---
function abrirModal(lead = null) {
  formLead.reset();
  if (lead) {
    modalTitulo.textContent = "Editar Lead";
    document.getElementById("leadId").value = lead.id;
    document.getElementById("lNome").value = lead.nome || "";
    document.getElementById("lEmpresa").value = lead.empresa || "";
    document.getElementById("lTelefone").value = lead.telefone || "";
    document.getElementById("lEmail").value = lead.email || "";
    document.getElementById("lSite").value = lead.site || "";
    document.getElementById("lNicho").value = lead.nicho || "";
    document.getElementById("lPais").value = lead.pais || "Brasil";
    document.getElementById("lEstado").value = lead.estado || "";
    document.getElementById("lCidade").value = lead.cidade || "";
    document.getElementById("lBairro").value = lead.bairro || "";
    document.getElementById("lRua").value = lead.rua || "";
    document.getElementById("lIdade").value = lead.idade || "";
    document.getElementById("lGenero").value = lead.genero || "";
    document.getElementById("lEstadoCivil").value = lead.estadoCivil || "";
    document.getElementById("lEtapa").value = lead.etapa || "Novo";
    document.getElementById("lKeywords").value = lead.keywords || "";
  } else {
    modalTitulo.textContent = "Novo Lead";
    document.getElementById("leadId").value = "";
    document.getElementById("lPais").value = "Brasil";
    document.getElementById("lEtapa").value = "Novo";
  }
  modalLead.classList.remove("hidden");
}

function fecharModal() {
  modalLead.classList.add("hidden");
}

document
  .getElementById("btnNovoLead")
  .addEventListener("click", () => abrirModal());
document
  .getElementById("btnFecharModal")
  .addEventListener("click", fecharModal);
document
  .getElementById("btnCancelarModal")
  .addEventListener("click", fecharModal);

formLead.addEventListener("submit", (e) => {
  e.preventDefault();
  const idExistente = document.getElementById("leadId").value;
  const dados = {
    id: idExistente || String(Date.now()),
    nome: document.getElementById("lNome").value.trim(),
    empresa: document.getElementById("lEmpresa").value.trim(),
    telefone: document.getElementById("lTelefone").value.trim(),
    email: document.getElementById("lEmail").value.trim(),
    site: document.getElementById("lSite").value.trim(),
    nicho: document.getElementById("lNicho").value.trim(),
    pais: document.getElementById("lPais").value.trim(),
    estado: document.getElementById("lEstado").value.trim(),
    cidade: document.getElementById("lCidade").value.trim(),
    bairro: document.getElementById("lBairro").value.trim(),
    rua: document.getElementById("lRua").value.trim(),
    idade: document.getElementById("lIdade").value,
    genero: document.getElementById("lGenero").value,
    estadoCivil: document.getElementById("lEstadoCivil").value,
    etapa: document.getElementById("lEtapa").value,
    keywords: document.getElementById("lKeywords").value.trim(),
  };

  if (idExistente) {
    leads = leads.map((l) => (l.id === idExistente ? dados : l));
  } else {
    leads.unshift(dados);
  }

  salvarLeads();
  fecharModal();
  renderizarTudo();
});

window.editarLead = function (id) {
  const lead = leads.find((l) => l.id === id);
  if (lead) abrirModal(lead);
};

window.excluirLead = function (id) {
  if (!confirm("Deseja realmente excluir este lead?")) return;
  leads = leads.filter((l) => l.id !== id);
  salvarLeads();
  renderizarTudo();
};

window.mudarEtapa = function (id, novaEtapa) {
  leads = leads.map((l) => (l.id === id ? { ...l, etapa: novaEtapa } : l));
  salvarLeads();
  renderizarTudo();
};

// --- Eventos de Busca e Filtro ---
buscaGlobal.addEventListener("input", renderizarTudo);
Object.values(filtros).forEach((el) =>
  el.addEventListener("input", renderizarTudo),
);

document.getElementById("btnLimparFiltros").addEventListener("click", () => {
  buscaGlobal.value = "";
  Object.values(filtros).forEach((el) => (el.value = ""));
  renderizarTudo();
});

// --- Gerador de Mensagens (IA / Templates) ---
document.getElementById("btnGerarMsg").addEventListener("click", () => {
  const id = document.getElementById("iaSelectLead").value;
  const tipo = document.getElementById("iaTipoMsg").value;
  const lead = leads.find((l) => l.id === id);
  if (!lead) return;

  const empresaTxt = lead.empresa ? ` da ${lead.empresa}` : "";
  const localTxt = lead.cidade ? ` em ${lead.cidade}` : "";
  const nichoTxt = lead.nicho ? lead.nicho.toLowerCase() : "seu segmento";

  let msg = "";
  if (tipo === "whatsapp") {
    msg = `Olá, ${lead.nome}! Tudo bem?\n\nVi o trabalho${empresaTxt}${localTxt} no ramo de ${nichoTxt} e queria te fazer uma pergunta rápida: vocês estão buscando formas de atrair mais clientes qualificados este mês?\n\nSe fizer sentido, te mostro uma ideia prática em 2 minutos.`;
  } else if (tipo === "email") {
    msg = `Assunto: Ideia para gerar mais oportunidades${empresaTxt}\n\nOlá, ${lead.nome},\n\nAcompanho empresas de ${nichoTxt}${localTxt} e notei um ótimo potencial de crescimento para${empresaTxt || " o seu negócio"}.\n\nEstruturei uma estratégia simples de captação e organização de leads que pode aumentar a taxa de conversão sem complicação.\n\nPodemos conversar rapidamente esta semana?\n\nAbraços!`;
  } else {
    msg = `Oi, ${lead.nome}! Passando só para dar um toque sobre a mensagem anterior.\n\nAinda faz sentido conversarmos sobre como escalar os resultados de ${nichoTxt}${empresaTxt}? Fico à disposição!`;
  }

  document.getElementById("iaResultado").value = msg;
});

document.getElementById("btnCopiarMsg").addEventListener("click", () => {
  const texto = document.getElementById("iaResultado").value;
  if (!texto) return;
  navigator.clipboard.writeText(texto);
  alert("Mensagem copiada!");
});

// --- Exportação CSV e JSON ---
document.getElementById("btnExportarCsv").addEventListener("click", () => {
  const filtrados = obterLeadsFiltrados();
  if (filtrados.length === 0) return alert("Nenhum lead para exportar.");

  const cabecalho = [
    "Nome",
    "Empresa",
    "Telefone",
    "Email",
    "Site",
    "Nicho",
    "Pais",
    "Estado",
    "Cidade",
    "Bairro",
    "Rua",
    "Idade",
    "Genero",
    "Estado Civil",
    "Etapa",
    "Palavras-chave",
  ];
  const linhas = filtrados.map((l) =>
    [
      l.nome,
      l.empresa,
      l.telefone,
      l.email,
      l.site,
      l.nicho,
      l.pais,
      l.estado,
      l.cidade,
      l.bairro,
      l.rua,
      l.idade,
      l.genero,
      l.estadoCivil,
      l.etapa,
      l.keywords,
    ]
      .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
      .join(","),
  );

  const csv = "\uFEFF" + [cabecalho.join(","), ...linhas].join("\n");
  baixarArquivo(csv, "leads-super-crm.csv", "text/csv;charset=utf-8;");
});

document.getElementById("btnExportarJson").addEventListener("click", () => {
  baixarArquivo(
    JSON.stringify(leads, null, 2),
    "backup-super-crm.json",
    "application/json",
  );
});

function baixarArquivo(conteudo, nome, tipo) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

// --- Dados de Demonstração ---
document.getElementById("btnCarregarDemo").addEventListener("click", () => {
  const demos = [
    {
      id: "d1",
      nome: "Ana Paula Costa",
      empresa: "Clínica DermaVida",
      telefone: "11991234567",
      email: "contato@dermavida.com.br",
      site: "instagram.com/dermavida",
      nicho: "Clínica Médica",
      pais: "Brasil",
      estado: "SP",
      cidade: "Guarulhos",
      bairro: "Centro",
      rua: "Rua Dom Pedro II",
      idade: "38",
      genero: "Feminino",
      estadoCivil: "Casado(a)",
      etapa: "Novo",
      keywords: "dermatologia, estetica, b2b",
    },
    {
      id: "d2",
      nome: "Carlos Mendes",
      empresa: "TechNova Sistemas",
      telefone: "11988776655",
      email: "carlos@technova.io",
      site: "technova.io",
      nicho: "Tecnologia",
      pais: "Brasil",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Bela Vista",
      rua: "Av. Paulista",
      idade: "31",
      genero: "Masculino",
      estadoCivil: "Solteiro(a)",
      etapa: "Em contato",
      keywords: "saas, software, ti",
    },
    {
      id: "d3",
      nome: "Fernanda Lima",
      empresa: "Studio Belle",
      telefone: "11977665544",
      email: "fernanda@studiobelle.com",
      site: "instagram.com/studiobelle",
      nicho: "Estética",
      pais: "Brasil",
      estado: "SP",
      cidade: "Guarulhos",
      bairro: "Bonsucesso",
      rua: "Av. Juscelino",
      idade: "29",
      genero: "Feminino",
      estadoCivil: "Solteiro(a)",
      etapa: "Proposta",
      keywords: "beleza, clinica, local",
    },
    {
      id: "d4",
      nome: "Roberto Alves",
      empresa: "EcoMetais SP",
      telefone: "11966554433",
      email: "roberto@ecometais.com.br",
      site: "ecometais.com.br",
      nicho: "Reciclagem",
      pais: "Brasil",
      estado: "SP",
      cidade: "Diadema",
      bairro: "Piraporinha",
      rua: "Av. Fagundes de Oliveira",
      idade: "46",
      genero: "Masculino",
      estadoCivil: "Casado(a)",
      etapa: "Fechado",
      keywords: "industria, sucata, b2b",
    },
    {
      id: "d5",
      nome: "Juliana Rocha",
      empresa: "Rocha Contabilidade",
      telefone: "21995544332",
      email: "juliana@rochacontabil.com",
      site: "rochacontabil.com",
      nicho: "Contabilidade",
      pais: "Brasil",
      estado: "RJ",
      cidade: "Rio de Janeiro",
      bairro: "Botafogo",
      rua: "Rua Voluntários da Pátria",
      idade: "42",
      genero: "Feminino",
      estadoCivil: "Divorciado(a)",
      etapa: "Novo",
      keywords: "b2b, financeiro, imposto",
    },
  ];

  leads = [...demos, ...leads];
  salvarLeads();
  renderizarTudo();
  alert(
    "5 leads de demonstração carregados! Confira o Dashboard, a Prospecção e o Kanban.",
  );
});

document.getElementById("btnLimparTudo").addEventListener("click", () => {
  if (!confirm("Tem certeza que deseja apagar TODOS os leads?")) return;
  leads = [];
  salvarLeads();
  renderizarTudo();
});

// Inicializar
renderizarTudo();
