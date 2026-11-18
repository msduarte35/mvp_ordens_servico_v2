
/* =========================================
   CONTROLE DE MANUTENÇÃO
   GERENCIAMENTO DE IGREJAS
========================================= */

/* =========================================
   1. CONFIGURAÇÕES
========================================= */

const CHAVE_IGREJAS = "controleManutencao_igrejas";

let igrejas = carregarIgrejas();
let igrejaSelecionada = null;


/* =========================================
   2. ELEMENTOS HTML
========================================= */

const listaIgrejas = document.getElementById("listaIgrejas");
const detalhesIgreja = document.getElementById("detalhesIgreja");

const buscaIgreja = document.getElementById("buscaIgreja");

const totalIgrejas = document.getElementById("totalIgrejas");
const totalOSGeral = document.getElementById("totalOSGeral");
const concluidasGeral = document.getElementById("concluidasGeral");
const pendentesGeral = document.getElementById("pendentesGeral");

const btnNovaIgrejaTopo = document.getElementById("btnNovaIgrejaTopo");
const btnNovaIgreja = document.getElementById("btnNovaIgreja");

const modalIgreja = document.getElementById("modalIgreja");
const formIgreja = document.getElementById("formIgreja");

const nomeNovaIgreja = document.getElementById("nomeNovaIgreja");
const codigoNovaIgreja = document.getElementById("codigoNovaIgreja");
const descricaoNovaIgreja = document.getElementById("descricaoNovaIgreja");

const fecharModalIgreja = document.getElementById("fecharModalIgreja");
const cancelarCadastroIgreja = document.getElementById("cancelarCadastroIgreja");


/* =========================================
   3. ARMAZENAMENTO
========================================= */

function carregarIgrejas() {
    try {
        const dados = localStorage.getItem(CHAVE_IGREJAS);

        if (!dados) {
            return [];
        }

        const resultado = JSON.parse(dados);

        return Array.isArray(resultado) ? resultado : [];

    } catch (erro) {
        console.error("Erro ao carregar igrejas:", erro);
        return [];
    }
}


function salvarIgrejas() {
    localStorage.setItem(
        CHAVE_IGREJAS,
        JSON.stringify(igrejas)
    );
}


/* =========================================
   4. PROTEÇÃO DE TEXTO HTML
========================================= */

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];
    });
}


/* =========================================
   5. INICIALIZAÇÃO
========================================= */

document.addEventListener("DOMContentLoaded", iniciarSistema);

function iniciarSistema() {
    atualizarPainelGeral();
    renderizarListaIgrejas();

    if (igrejas.length > 0) {
        selecionarIgreja(igrejas[0].id);
    } else {
        mostrarEstadoInicial();
    }
}


/* =========================================
   6. ATUALIZAR INDICADORES
========================================= */

function atualizarPainelGeral() {
    if (totalIgrejas) {
        totalIgrejas.textContent = igrejas.length;
    }

    /*
       Os indicadores de ordens de serviço
       serão integrados ao sistema de OS quando
       tivermos a estrutura atual dos registros.
    */

    if (totalOSGeral) totalOSGeral.textContent = "0";
    if (concluidasGeral) concluidasGeral.textContent = "0";
    if (pendentesGeral) pendentesGeral.textContent = "0";
}


/* =========================================
   7. LISTAR IGREJAS NO MENU LATERAL
========================================= */

function renderizarListaIgrejas(filtro = "") {
    if (!listaIgrejas) return;

    const pesquisa = filtro.toLowerCase().trim();

    const igrejasFiltradas = igrejas.filter(igreja => {
        return (
            igreja.nome.toLowerCase().includes(pesquisa) ||
            (igreja.codigo || "").toLowerCase().includes(pesquisa)
        );
    });

    if (igrejasFiltradas.length === 0) {
        listaIgrejas.innerHTML = `
            <div class="empty-state">
                <p>Nenhuma igreja encontrada.</p>
            </div>
        `;
        return;
    }

    listaIgrejas.innerHTML = igrejasFiltradas.map(igreja => `
        <button
            type="button"
            class="church-nav-item ${
                igrejaSelecionada === igreja.id ? "ativo" : ""
            }"
            data-id="${escaparHTML(igreja.id)}"
        >
            <span class="church-nav-icon">
                <i class="fas fa-church"></i>
            </span>

            <span class="church-nav-text">
                <strong>${escaparHTML(igreja.nome)}</strong>
                <small>${escaparHTML(igreja.codigo || "Sem código")}</small>
            </span>

            <i class="fas fa-chevron-right church-nav-arrow"></i>
        </button>
    `).join("");

    listaIgrejas.querySelectorAll(".church-nav-item").forEach(botao => {
        botao.addEventListener("click", () => {
            selecionarIgreja(botao.dataset.id);
        });
    });
}


/* =========================================
   8. SELECIONAR IGREJA
========================================= */

function selecionarIgreja(id) {
    const igreja = igrejas.find(item => item.id === id);

    if (!igreja) return;

    igrejaSelecionada = id;

    renderizarListaIgrejas(buscaIgreja?.value || "");
    renderizarDetalhesIgreja(igreja);
}


/* =========================================
   9. EXIBIR DETALHES DA IGREJA
========================================= */

function renderizarDetalhesIgreja(igreja) {
    if (!detalhesIgreja) return;

    detalhesIgreja.innerHTML = `
        <div class="detail-heading">

            <div>
                <span class="detail-eyebrow">
                    INFORMAÇÕES DA CONGREGAÇÃO
                </span>

                <h2>${escaparHTML(igreja.nome)}</h2>

                <p>
                    ${escaparHTML(igreja.descricao || "Nenhuma descrição cadastrada.")}
                </p>
            </div>

            <div class="detail-actions">
                <button
                    type="button"
                    class="btn-excluir-igreja"
                    id="btnExcluirIgreja"
                    title="Excluir igreja"
                >
                    <i class="fas fa-trash"></i>
                    Excluir
                </button>
            </div>

        </div>

        <div class="detail-info-grid">

            <div class="detail-info-card">
                <span>Código</span>
                <strong>${escaparHTML(igreja.codigo || "Não informado")}</strong>
            </div>

            <div class="detail-info-card">
                <span>Data do cadastro</span>
                <strong>${formatarData(igreja.dataCadastro)}</strong>
            </div>

            <div class="detail-info-card">
                <span>Situação</span>
                <strong class="status-ativo">Ativa</strong>
            </div>

        </div>

        <div class="detail-stats">

            <div class="detail-stat-card">
                <div class="detail-stat-icon">
                    <i class="fas fa-clipboard-list"></i>
                </div>

                <div>
                    <span>Ordens de serviço</span>
                    <strong>0</strong>
                </div>
            </div>

            <div class="detail-stat-card">
                <div class="detail-stat-icon">
                    <i class="fas fa-check-circle"></i>
                </div>

                <div>
                    <span>Concluídas</span>
                    <strong>0</strong>
                </div>
            </div>

            <div class="detail-stat-card">
                <div class="detail-stat-icon">
                    <i class="fas fa-clock"></i>
                </div>

                <div>
                    <span>Pendentes</span>
                    <strong>0</strong>
                </div>
            </div>

        </div>

        <div class="detail-content">

            <div class="detail-section-heading">
                <div>
                    <h3>Ordens de serviço</h3>
                    <p>Registros de manutenção desta congregação</p>
                </div>
            </div>

            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>Nenhuma ordem de serviço</h3>
                <p>
                    Os registros de manutenção desta igreja
                    serão exibidos nesta área.
                </p>
            </div>

        </div>
    `;

    const btnExcluir = document.getElementById("btnExcluirIgreja");

    if (btnExcluir) {
        btnExcluir.addEventListener("click", () => {
            excluirIgreja(igreja.id);
        });
    }
}


/* =========================================
   10. ESTADO INICIAL
========================================= */

function mostrarEstadoInicial() {
    if (!detalhesIgreja) return;

    detalhesIgreja.innerHTML = `
        <div class="empty-state empty-state-main">

            <i class="fas fa-church"></i>

            <h2>Bem-vindo ao Controle de Manutenção</h2>

            <p>
                Selecione uma igreja no menu lateral
                para visualizar suas informações.
            </p>

            <button
                type="button"
                class="btn-primary"
                id="btnCadastrarPrimeiraIgreja"
            >
                <i class="fas fa-plus"></i>
                Cadastrar primeira igreja
            </button>

        </div>
    `;

    document
        .getElementById("btnCadastrarPrimeiraIgreja")
        ?.addEventListener("click", abrirModalIgreja);
}


/* =========================================
   11. ABRIR E FECHAR MODAL
========================================= */

function abrirModalIgreja() {
    if (!modalIgreja) return;

    modalIgreja.classList.add("ativo");
    modalIgreja.setAttribute("aria-hidden", "false");

    setTimeout(() => {
        nomeNovaIgreja?.focus();
    }, 100);
}


function fecharModal() {
    if (!modalIgreja) return;

    modalIgreja.classList.remove("ativo");
    modalIgreja.setAttribute("aria-hidden", "true");

    formIgreja?.reset();
}


/* =========================================
   12. CADASTRAR NOVA IGREJA
========================================= */

function cadastrarIgreja(evento) {
    evento.preventDefault();

    const nome = nomeNovaIgreja.value.trim();
    const codigo = codigoNovaIgreja.value.trim();
    const descricao = descricaoNovaIgreja.value.trim();

    if (!nome) {
        alert("Informe o nome da igreja.");
        nomeNovaIgreja.focus();
        return;
    }

    const nomeExiste = igrejas.some(igreja =>
        igreja.nome.toLowerCase() === nome.toLowerCase()
    );

    if (nomeExiste) {
        alert("Já existe uma igreja cadastrada com esse nome.");
        nomeNovaIgreja.focus();
        return;
    }

    if (codigo) {
        const codigoExiste = igrejas.some(igreja =>
            (igreja.codigo || "").toLowerCase() === codigo.toLowerCase()
        );

        if (codigoExiste) {
            alert("Esse código já está sendo utilizado.");
            codigoNovaIgreja.focus();
            return;
        }
    }

    const novaIgreja = {
        id: gerarId(),
        nome,
        codigo,
        descricao,
        dataCadastro: new Date().toISOString()
    };

    igrejas.push(novaIgreja);

    salvarIgrejas();

    atualizarPainelGeral();

    fecharModal();

    selecionarIgreja(novaIgreja.id);

    alert("Igreja cadastrada com sucesso!");
}


/* =========================================
   13. EXCLUIR IGREJA
========================================= */

function excluirIgreja(id) {
    const igreja = igrejas.find(item => item.id === id);

    if (!igreja) return;

    const confirmar = confirm(
        `Deseja realmente excluir a igreja "${igreja.nome}"?\n\nEssa ação não poderá ser desfeita.`
    );

    if (!confirmar) return;

    igrejas = igrejas.filter(item => item.id !== id);

    salvarIgrejas();

    igrejaSelecionada = null;

    atualizarPainelGeral();

    renderizarListaIgrejas(buscaIgreja?.value || "");

    if (igrejas.length > 0) {
        selecionarIgreja(igrejas[0].id);
    } else {
        mostrarEstadoInicial();
    }
}


/* =========================================
   14. PESQUISAR IGREJAS
========================================= */

if (buscaIgreja) {
    buscaIgreja.addEventListener("input", () => {
        renderizarListaIgrejas(buscaIgreja.value);
    });
}


/* =========================================
   15. GERAR IDENTIFICADOR
========================================= */

function gerarId() {
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID();
    }

    return (
        Date.now().toString(36) +
        Math.random().toString(36).substring(2, 10)
    );
}


/* =========================================
   16. FORMATAR DATA
========================================= */

function formatarData(data) {
    if (!data) return "Não informada";

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
        return "Não informada";
    }

    return dataConvertida.toLocaleDateString("pt-BR");
}


/* =========================================
   17. EVENTOS DOS BOTÕES
========================================= */

btnNovaIgrejaTopo?.addEventListener("click", abrirModalIgreja);

btnNovaIgreja?.addEventListener("click", abrirModalIgreja);

fecharModalIgreja?.addEventListener("click", fecharModal);

cancelarCadastroIgreja?.addEventListener("click", fecharModal);

formIgreja?.addEventListener("submit", cadastrarIgreja);


/* =========================================
   18. FECHAR MODAL CLICANDO FORA
========================================= */

modalIgreja?.addEventListener("click", evento => {
    if (evento.target === modalIgreja) {
        fecharModal();
    }
});


/* =========================================
   19. FECHAR MODAL COM ESC
========================================= */

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        fecharModal();
    }
});


/* =========================================
   FIM DO SCRIPT
========================================= */
