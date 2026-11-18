/* =========================================================
   CONTROLE DE MANUTENÇÃO CCB - PAINEL CENTRAL E ORDENS
   Armazenamento local separado por congregação.
   Migra os registros antigos da chave mvp_ordens_servico_v1
   para a Central de Alexânia (070002), sem apagar a chave antiga.
========================================================= */

const RESPONSAVEIS = ["ADEMILSON","AILSON","ANTONIO","CLAUDIOMAR","DANIEL","EGMAR","ELSON","LUCIANO","MARCOS","MATIAS","MOACIR","UILSON","VILMAR"];
const CHAVE_ANTIGA = "mvp_ordens_servico_v1";
const PREFIXO = "ccb_manutencao_";

const IGREJAS = [
  { id:"070002", codigo:"BR 07-0002", nome:"ALEXÂNIA - CENTRO", descricao:"Central" },
  { id:"070318", codigo:"BR 07-0318", nome:"DISTRITO OLHOS D'ÁGUA", descricao:"Olhos d'Água" },
  { id:"070329", codigo:"BR 07-0329", nome:"FAZENDA LAJE RIO DO OURO", descricao:"Fazenda Laje Rio do Ouro" },
  { id:"070401", codigo:"BR 07-0401", nome:"FAZENDA FUNIL", descricao:"Fazenda Funil" },
  { id:"070125", codigo:"BR 07-0125", nome:"FAZENDA SANTO ANDRÉ", descricao:"Fazenda Santo André" },
  { id:"070681", codigo:"BR 07-0681", nome:"MORADA DO SOL", descricao:"Morada do Sol" },
  { id:"070702", codigo:"BR 07-0702", nome:"CONGREGAÇÃO 07", descricao:"Nova congregação 07" },
  { id:"070703", codigo:"BR 07-0703", nome:"CONGREGAÇÃO 08", descricao:"Nova congregação 08" },
  { id:"070704", codigo:"BR 07-0704", nome:"CONGREGAÇÃO 09", descricao:"Nova congregação 09" },
  { id:"070705", codigo:"BR 07-0705", nome:"CONGREGAÇÃO 10", descricao:"Nova congregação 10" },
  { id:"070706", codigo:"BR 07-0706", nome:"CONGREGAÇÃO 11", descricao:"Nova congregação 11" }
];

const DADOS_INICIAIS_CENTRAL = [
  {id:1,numero:1,dataAbertura:"2026-08-01",descricao:"SALÃO (CORRIMÃO SOLTO)",responsavel:"ADEMILSON",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-09-09"},
  {id:2,numero:2,dataAbertura:"2026-08-01",descricao:"BANH. MASC. (LUZES QUEIMADAS)",responsavel:"ANTONIO",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-03"},
  {id:3,numero:3,dataAbertura:"2026-08-01",descricao:"BANH. FEM. - PCD (TORNEIRA ESTRAGADA)",responsavel:"MARCOS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-04"},
  {id:4,numero:4,dataAbertura:"2026-08-01",descricao:"BANH. MASC. VESTIÁRIO (TOMADA DANDO CURTO)",responsavel:"MATIAS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-05"},
  {id:5,numero:5,dataAbertura:"2026-08-01",descricao:"SUPORTE DO ÁLCOOL DANIFICADO - ÁTRIO CENTRAL LADO IRMÃOS",responsavel:"LUCIANO",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-10-05"},
  {id:6,numero:6,dataAbertura:"2026-08-01",descricao:"CANTINA (BANCOS DAS MESAS COM DEFEITO)",responsavel:"MOACIR",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-10-05"},
  {id:7,numero:7,dataAbertura:"2026-08-01",descricao:"SALÃO (VERIFICAR DISJUNTOR DO PRIMEIRO PIÃO)",responsavel:"MARCOS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-09-26"},
  {id:8,numero:8,dataAbertura:"2026-08-01",descricao:"RECOLORIR LETRAS DE FRENTE À IGREJA",responsavel:"ADEMILSON",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-09"},
  {id:9,numero:9,dataAbertura:"2026-08-01",descricao:"PORTA DOS ARMÁRIOS - FUNDO BÍBLICO TRAVANDO",responsavel:"MARCOS",concluida:"NÃO",status:"ATRASADA",dataConclusao:""},
  {id:10,numero:10,dataAbertura:"2026-08-01",descricao:"FECHADURA DA PORTA DE VIDRO DO ANEXO DANIFICADA",responsavel:"MARCOS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-11"},
  {id:11,numero:11,dataAbertura:"2026-08-01",descricao:"SUPORTE DE PAPEL DO FRALDÁRIO DANIFICADO",responsavel:"LUCIANO",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-10-05"},
  {id:12,numero:12,dataAbertura:"2026-08-01",descricao:"SALÃO (VIDRO DA JANELA QUEBRADO - LADO DAS IRMÃS)",responsavel:"MARCOS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-08-13"},
  {id:13,numero:13,dataAbertura:"2026-08-29",descricao:"TAPETES DA IGREJA ESTÃO DANIFICADOS",responsavel:"ELSON",concluida:"NÃO",status:"ATRASADA",dataConclusao:""},
  {id:14,numero:14,dataAbertura:"2026-08-28",descricao:"CÂMERA DO ESTACIONAMENTO IRMÃOS DANIFICADA",responsavel:"MARCOS",concluida:"SIM",status:"CONCLUÍDA",dataConclusao:"2026-10-05"},
  {id:15,numero:15,dataAbertura:"2026-09-26",descricao:"PORTA DO BANHEIRO FEMININO - MAÇANETA DANIFICADA",responsavel:"ADEMILSON",concluida:"NÃO",status:"ATRASADA",dataConclusao:""},
  {id:16,numero:16,dataAbertura:"2026-09-26",descricao:"SUPORTE DE APOIO DE BÍBLIA DO BANCO LADO DAS IRMÃS ESTÁ SOLTO",responsavel:"MOACIR",concluida:"NÃO",status:"ATRASADA",dataConclusao:""}
];

const $ = id => document.getElementById(id);
const chaveIgreja = id => `${PREFIXO}${id}`;

function lerJSON(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch (erro) {
    console.error(`Não foi possível ler ${chave}:`, erro);
    return padrao;
  }
}

function salvarOrdens(id, ordens) {
  localStorage.setItem(chaveIgreja(id), JSON.stringify(ordens));
}

/* Migração segura: só ocorre se a chave antiga existir e a Central
   ainda não tiver sido criada. A chave antiga não é removida. */
function migrarDadosAntigos() {
  const chaveCentral = chaveIgreja("070002");
  if (localStorage.getItem(chaveCentral)) return;

  const antigos = lerJSON(CHAVE_ANTIGA, null);
  if (Array.isArray(antigos)) {
    salvarOrdens("070002", antigos);
  } else {
    salvarOrdens("070002", DADOS_INICIAIS_CENTRAL);
  }
}

function carregarOrdens(id) {
  const dados = lerJSON(chaveIgreja(id), []);
  return Array.isArray(dados) ? dados : [];
}

function escapar(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

function formatarData(data) {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function obterIgreja(id) {
  return IGREJAS.find(igreja => igreja.id === id);
}

/* ---------------- PAINEL CENTRAL ---------------- */

function iniciarPainel() {
  migrarDadosAntigos();

  const lista = $("listaIgrejas");
  const busca = $("buscaIgreja");

  function renderizarIgrejas() {
    const termo = (busca?.value || "").toLocaleLowerCase("pt-BR");
    const filtradas = IGREJAS.filter(i =>
      `${i.codigo} ${i.nome} ${i.descricao}`.toLocaleLowerCase("pt-BR").includes(termo)
    );

    lista.innerHTML = filtradas.map(igreja => {
      const ordens = carregarOrdens(igreja.id);
      const concluidas = ordens.filter(o => o.status === "CONCLUÍDA").length;
      const pendentes = ordens.filter(o => o.status !== "CONCLUÍDA").length;

      return `
        <article class="church-card">
          <div class="church-card-top">
            <div class="church-icon" aria-hidden="true">⌂</div>
            <div>
              <h3>${escapar(igreja.nome)}</h3>
              <div class="church-code">${escapar(igreja.codigo)} · ${escapar(igreja.descricao)}</div>
            </div>
          </div>
          <div class="church-metrics">
            <span><strong>${ordens.length}</strong> ordens</span>
            <span><strong>${concluidas}</strong> concluídas</span>
            <span><strong>${pendentes}</strong> pendentes</span>
          </div>
          <a class="btn btn-primary" href="igreja.html?igreja=${encodeURIComponent(igreja.id)}">Acessar congregação →</a>
        </article>`;
    }).join("");

    if (!filtradas.length) {
      lista.innerHTML = `<div class="empty-state"><strong>Nenhuma congregação encontrada</strong><p class="muted">Tente outro termo de busca.</p></div>`;
    }
  }

  function renderizarResumoGeral() {
    const total = IGREJAS.reduce((soma, igreja) => soma + carregarOrdens(igreja.id).length, 0);
    const concluidas = IGREJAS.reduce((soma, igreja) =>
      soma + carregarOrdens(igreja.id).filter(o => o.status === "CONCLUÍDA").length, 0);
    $("totalOSGeral").textContent = total;
    $("concluidasGeral").textContent = concluidas;
    $("pendentesGeral").textContent = total - concluidas;
    $("totalIgrejas").textContent = IGREJAS.length;
  }

  busca?.addEventListener("input", renderizarIgrejas);
  renderizarResumoGeral();
  renderizarIgrejas();
}

/* ---------------- PÁGINA DA CONGREGAÇÃO ---------------- */

function iniciarPaginaIgreja() {
  migrarDadosAntigos();

  const parametros = new URLSearchParams(window.location.search);
  const igrejaId = parametros.get("igreja") || "070002";
  const igreja = obterIgreja(igrejaId);

  if (!igreja) {
    document.querySelector("main").innerHTML = `
      <section class="panel empty-state">
        <strong>Congregação não encontrada</strong>
        <p class="muted">Volte ao painel central e selecione uma congregação válida.</p>
        <a class="btn btn-primary" href="index.html">Voltar ao painel</a>
      </section>`;
    return;
  }

  document.title = `${igreja.nome} | Controle de Manutenção`;
  $("nomeIgreja").textContent = igreja.nome;
  $("codigoIgreja").textContent = `${igreja.codigo} · ${igreja.descricao} — cadastre, acompanhe e atualize as atividades de manutenção.`;

  let ordens = carregarOrdens(igrejaId);
  const modal = $("modalOS");

  function salvar() {
    salvarOrdens(igrejaId, ordens);
  }

  function preencherResponsaveis() {
    $("responsavel").innerHTML = RESPONSAVEIS.map(n => `<option value="${n}">${n}</option>`).join("");
    $("filtroResponsavel").innerHTML =
      '<option value="">Todos os responsáveis</option>' +
      RESPONSAVEIS.map(n => `<option value="${n}">${n}</option>`).join("");
  }

  function renderizar() {
    const termo = $("busca").value.toLocaleLowerCase("pt-BR");
    const status = $("filtroStatus").value;
    const responsavel = $("filtroResponsavel").value;
    const conclusao = $("filtroConclusao").value;

    const filtradas = ordens.filter(o => {
      const texto = `${o.numero} ${o.descricao} ${o.observacoes || ""} ${o.responsavel}`.toLocaleLowerCase("pt-BR");
      return texto.includes(termo)
        && (!status || o.status === status)
        && (!responsavel || o.responsavel === responsavel)
        && (!conclusao || o.concluida === conclusao);
    }).sort((a, b) => Number(a.numero) - Number(b.numero));

    $("totalOS").textContent = ordens.length;
    $("concluidas").textContent = ordens.filter(o => o.status === "CONCLUÍDA").length;
    $("andamento").textContent = ordens.filter(o => o.status === "EM ANDAMENTO").length;
    $("pendentes").textContent = ordens.filter(o => o.status !== "CONCLUÍDA").length;
    $("contadorLista").textContent = `${filtradas.length} registro(s)`;
    $("vazio").hidden = filtradas.length > 0;

    $("tabelaOS").innerHTML = filtradas.map(o => {
      const classe = o.status === "EM ANDAMENTO" ? "EM-ANDAMENTO" : o.status.replace("/", "\\/");
      return `<tr>
        <td>#${escapar(o.numero)}</td>
        <td>${formatarData(o.dataAbertura)}</td>
        <td><div class="description">${escapar(o.descricao)}</div>
          ${o.observacoes ? `<span class="observation"><b>Obs.:</b> ${escapar(o.observacoes)}</span>` : ""}
        </td>
        <td>${escapar(o.responsavel)}</td>
        <td class="${o.concluida === "SIM" ? "yes" : "no"}">${escapar(o.concluida)}</td>
        <td><span class="status ${classe}">${escapar(o.status)}</span></td>
        <td>${formatarData(o.dataConclusao)}</td>
        <td><div class="row-actions">
          <button type="button" class="mini-btn" data-editar="${o.id}">Editar</button>
          <button type="button" class="mini-btn delete" data-excluir="${o.id}">Excluir</button>
        </div></td>
      </tr>`;
    }).join("");
  }

  function abrirNova() {
    $("formOS").reset();
    $("osId").value = "";
    $("tituloModal").textContent = "Nova ordem de serviço";
    $("numero").value = ordens.reduce((maior, o) => Math.max(maior, Number(o.numero) || 0), 0) + 1;
    $("dataAbertura").value = new Date().toISOString().slice(0, 10);
    $("status").value = "ABERTA";
    $("concluida").value = "NÃO";
    modal.showModal();
  }

  function editar(id) {
    const ordem = ordens.find(o => Number(o.id) === id);
    if (!ordem) return;

    $("tituloModal").textContent = `Editar ordem #${ordem.numero}`;
    $("osId").value = ordem.id;
    $("numero").value = ordem.numero;
    $("dataAbertura").value = ordem.dataAbertura || "";
    $("descricao").value = ordem.descricao || "";
    $("observacoes").value = ordem.observacoes || "";
    $("responsavel").value = ordem.responsavel || RESPONSAVEIS[0];
    $("status").value = ordem.status || "ABERTA";
    $("concluida").value = ordem.concluida || "NÃO";
    $("dataConclusao").value = ordem.dataConclusao || "";
    modal.showModal();
  }

  $("formOS").addEventListener("submit", event => {
    event.preventDefault();

    const id = $("osId").value ? Number($("osId").value) : Date.now();
    const concluida = $("concluida").value;
    let statusAtual = $("status").value;
    let dataConclusao = $("dataConclusao").value;

    if (concluida === "SIM") {
      statusAtual = "CONCLUÍDA";
      if (!dataConclusao) dataConclusao = new Date().toISOString().slice(0, 10);
    } else if (statusAtual === "CONCLUÍDA") {
      statusAtual = "EM ANDAMENTO";
    }

    const registro = {
      id,
      numero: Number($("numero").value),
      dataAbertura: $("dataAbertura").value,
      descricao: $("descricao").value.trim(),
      observacoes: $("observacoes").value.trim(),
      responsavel: $("responsavel").value,
      status: statusAtual,
      concluida,
      dataConclusao: concluida === "SIM" ? dataConclusao : ""
    };

    const duplicada = ordens.some(o => Number(o.numero) === registro.numero && Number(o.id) !== id);
    if (duplicada) {
      alert("Já existe uma ordem com esse número nesta congregação. Informe outro número.");
      return;
    }

    const indice = ordens.findIndex(o => Number(o.id) === id);
    if (indice >= 0) ordens[indice] = registro;
    else ordens.push(registro);

    salvar();
    renderizar();
    modal.close();
  });

  $("tabelaOS").addEventListener("click", event => {
    const botaoEditar = event.target.closest("[data-editar]");
    const botaoExcluir = event.target.closest("[data-excluir]");

    if (botaoEditar) editar(Number(botaoEditar.dataset.editar));

    if (botaoExcluir) {
      const id = Number(botaoExcluir.dataset.excluir);
      const ordem = ordens.find(o => Number(o.id) === id);
      if (ordem && confirm(`Excluir a ordem #${ordem.numero} da congregação ${igreja.nome}?`)) {
        ordens = ordens.filter(o => Number(o.id) !== id);
        salvar();
        renderizar();
      }
    }
  });

  $("btnNovaOS").addEventListener("click", abrirNova);
  $("fecharModal").addEventListener("click", () => modal.close());
  $("cancelar").addEventListener("click", () => modal.close());

  ["busca", "filtroStatus", "filtroResponsavel", "filtroConclusao"].forEach(id => {
    $(id).addEventListener(id === "busca" ? "input" : "change", renderizar);
  });

  $("btnImprimir").addEventListener("click", () => window.print());

  $("btnExportar").addEventListener("click", () => {
    const cabecalho = ["Número","Data de abertura","Local/atividade","Observações","Responsável","Concluída?","Status","Data de conclusão"];
    const linhas = ordens.slice().sort((a,b) => Number(a.numero) - Number(b.numero)).map(o => [
      o.numero,o.dataAbertura,o.descricao,o.observacoes || "",o.responsavel,o.concluida,o.status,o.dataConclusao
    ]);
    const csv = [cabecalho, ...linhas].map(linha =>
      linha.map(valor => `"${String(valor ?? "").replace(/"/g, '""')}"`).join(";")
    ).join("\n");

    const blob = new Blob(["\ufeff" + csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ordens-${igreja.id}-${igreja.nome.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  preencherResponsaveis();
  renderizar();
}

/* Inicializa somente a interface correspondente à página aberta. */
document.addEventListener("DOMContentLoaded", () => {
  const pagina = document.body.dataset.page;
  if (pagina === "painel") iniciarPainel();
  if (pagina === "igreja") iniciarPaginaIgreja();
});
