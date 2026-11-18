

/* =========================================================
   BACKUP E RESTAURAÇÃO
   CONTROLE DE MANUTENÇÃO CCB

   - Exporta dados de todas as congregações.
   - Exporta ordens de serviço.
   - Valida o arquivo antes da importação.
   - Preserva os dados anteriores em caso de falha.
   - Permite transferir dados entre dispositivos.
========================================================= */

const VERSAO_BACKUP = "1.0";
const SISTEMA_BACKUP = "Controle de Manutenção CCB";
const LIMITE_BACKUP_MB = 20;

let backupEmAndamento = false;


/* =========================================================
   1. IDENTIFICAR CHAVES DO SISTEMA
========================================================= */

function pertenceAoSistema(chave) {

    if (typeof chave !== "string") {
        return false;
    }

    const prefixoValido =
        typeof PREFIXO === "string" &&
        PREFIXO.length > 0 &&
        chave.startsWith(PREFIXO) &&
        chave.length > PREFIXO.length;

    return (
        prefixoValido ||
        chave === CHAVE_ANTIGA ||
        chave === CHAVE_IGREJAS
    );

}


/* =========================================================
   2. VERIFICAR ARMAZENAMENTO
========================================================= */

function verificarArmazenamento() {

    try {

        const teste = "__teste_backup_ccb__";

        localStorage.setItem(teste, "ok");

        localStorage.removeItem(teste);

        return true;

    } catch (erro) {

        console.error(
            "Armazenamento local indisponível:",
            erro
        );

        return false;

    }

}


/* =========================================================
   3. ATUALIZAR MENSAGEM DE STATUS
========================================================= */

function atualizarStatusBackup(mensagem) {

    const status = $("backupStatus");

    if (status) {

        status.textContent = mensagem;

    }

}


/* =========================================================
   4. GERAR BACKUP
========================================================= */

function gerarBackup() {

    if (backupEmAndamento) {
        return;
    }

    if (!verificarArmazenamento()) {

        alert(
            "Não foi possível acessar o armazenamento local.\n\n" +
            "Verifique as configurações do navegador."
        );

        return;

    }

    try {

        const dados = {};

        for (let i = 0; i < localStorage.length; i++) {

            const chave = localStorage.key(i);

            if (chave && pertenceAoSistema(chave)) {

                const valor = localStorage.getItem(chave);

                if (valor !== null) {

                    dados[chave] = valor;

                }

            }

        }

        const quantidade = Object.keys(dados).length;

        if (quantidade === 0) {

            alert(
                "Não foram encontrados dados para gerar o backup."
            );

            return;

        }


        /* VALIDAR DADOS ANTES DE EXPORTAR */

        for (const chave of Object.keys(dados)) {

            const convertido = JSON.parse(dados[chave]);

            if (!Array.isArray(convertido)) {

                throw new Error(
                    `A estrutura dos dados da chave ${chave} é incompatível.`
                );

            }

        }


        /* MONTAR ARQUIVO */

        const agora = new Date();

        const backup = {

            sistema: SISTEMA_BACKUP,

            versao: VERSAO_BACKUP,

            dataGeracao: agora.toISOString(),

            quantidadeRegistros: quantidade,

            dados

        };

        const conteudo = JSON.stringify(
            backup,
            null,
            2
        );

        const arquivo = new Blob(

            [conteudo],

            {
                type: "application/json;charset=utf-8"
            }

        );


        /* CRIAR DOWNLOAD */

        const url = URL.createObjectURL(arquivo);

        const link = document.createElement("a");

        const data = agora.toISOString().slice(0, 10);

        link.href = url;

        link.download =
            `backup-controle-manutencao-${data}.json`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(url);

        }, 1000);


        /* ATUALIZAR STATUS */

        atualizarStatusBackup(

            `Backup gerado em ${agora.toLocaleString("pt-BR")} · ` +
            `${quantidade} conjuntos de dados.`

        );

        alert(

            "Backup gerado com sucesso!\n\n" +

            `Conjuntos de dados: ${quantidade}\n\n` +

            "Guarde o arquivo JSON em um local seguro."

        );

    } catch (erro) {

        console.error(
            "Erro ao gerar backup:",
            erro
        );

        alert(

            "Não foi possível gerar o backup.\n\n" +

            erro.message

        );

    }

}


/* =========================================================
   5. VALIDAR ARQUIVO DE BACKUP
========================================================= */

function validarBackup(backup) {

    if (
        !backup ||
        typeof backup !== "object" ||
        Array.isArray(backup)
    ) {

        throw new Error(
            "Arquivo de backup inválido."
        );

    }


    /* VERIFICAR SISTEMA */

    if (backup.sistema !== SISTEMA_BACKUP) {

        throw new Error(
            "Este arquivo não pertence ao Controle de Manutenção CCB."
        );

    }


    /* VERIFICAR VERSÃO */

    if (backup.versao !== VERSAO_BACKUP) {

        throw new Error(
            "Versão de backup incompatível com esta versão do sistema."
        );

    }


    /* VERIFICAR ESTRUTURA */

    if (
        !backup.dados ||
        typeof backup.dados !== "object" ||
        Array.isArray(backup.dados)
    ) {

        throw new Error(
            "O arquivo não contém dados válidos."
        );

    }


    const chaves = Object.keys(backup.dados);

    if (chaves.length === 0) {

        throw new Error(
            "O backup está vazio."
        );

    }


    /* VALIDAR DATA, QUANDO INFORMADA */

    if (backup.dataGeracao !== undefined) {

        if (
            typeof backup.dataGeracao !== "string" ||
            Number.isNaN(Date.parse(backup.dataGeracao))
        ) {

            throw new Error(
                "A data de geração do backup é inválida."
            );

        }

    }


    /* VALIDAR QUANTIDADE, QUANDO INFORMADA */

    if (backup.quantidadeRegistros !== undefined) {

        if (
            !Number.isInteger(backup.quantidadeRegistros) ||
            backup.quantidadeRegistros !== chaves.length
        ) {

            throw new Error(
                "A quantidade de conjuntos de dados do backup não confere."
            );

        }

    }


    /* VALIDAR CADA CHAVE */

    for (const chave of chaves) {

        if (!pertenceAoSistema(chave)) {

            throw new Error(
                `Chave não autorizada no backup: ${chave}`
            );

        }

        const valor = backup.dados[chave];

        if (typeof valor !== "string") {

            throw new Error(
                `Dados inválidos encontrados em ${chave}.`
            );

        }

        let dadosConvertidos;

        try {

            dadosConvertidos = JSON.parse(valor);

        } catch {

            throw new Error(
                `O conteúdo da chave ${chave} não contém JSON válido.`
            );

        }


        /* AS CHAVES ATUAIS DO SISTEMA ARMAZENAM LISTAS */

        if (!Array.isArray(dadosConvertidos)) {

            throw new Error(
                `A estrutura dos dados da chave ${chave} é incompatível.`
            );

        }

    }

    return chaves;

}


/* =========================================================
   6. LER E VALIDAR ARQUIVO
========================================================= */

async function lerArquivoBackup(arquivo) {

    if (!arquivo) {

        throw new Error(
            "Nenhum arquivo foi selecionado."
        );

    }


    /* VERIFICAR EXTENSÃO */

    if (
        !arquivo.name.toLowerCase().endsWith(".json")
    ) {

        throw new Error(
            "Selecione um arquivo de backup no formato JSON."
        );

    }


    /* VERIFICAR TAMANHO */

    const limiteBytes =
        LIMITE_BACKUP_MB * 1024 * 1024;

    if (arquivo.size > limiteBytes) {

        throw new Error(

            `O arquivo ultrapassa o limite de ${LIMITE_BACKUP_MB} MB.`

        );

    }

    if (arquivo.size === 0) {

        throw new Error(
            "O arquivo selecionado está vazio."
        );

    }


    /* LER CONTEÚDO */

    const conteudo = await arquivo.text();

    let backup;

    try {

        backup = JSON.parse(conteudo);

    } catch {

        throw new Error(
            "O arquivo selecionado não contém um JSON válido."
        );

    }

    return backup;

}


/* =========================================================
   7. RESTAURAR BACKUP
========================================================= */

async function restaurarBackup(arquivo) {

    if (!arquivo || backupEmAndamento) {
        return;
    }

    backupEmAndamento = true;

    try {

        if (!verificarArmazenamento()) {

            throw new Error(
                "Não foi possível acessar o armazenamento local."
            );

        }


        /* LER ARQUIVO */

        const backup = await lerArquivoBackup(arquivo);


        /* VALIDAR ANTES DE ALTERAR OS DADOS */

        const chaves = validarBackup(backup);


        const dataBackup = backup.dataGeracao
            ? new Date(backup.dataGeracao).toLocaleString("pt-BR")
            : "Data não informada";


        /* CONFIRMAR IMPORTAÇÃO */

        const confirmar = confirm(

            "RESTAURAR BACKUP\n\n" +

            `Data do backup: ${dataBackup}\n` +

            `Conjuntos de dados: ${chaves.length}\n\n` +

            "Os dados das chaves presentes no arquivo serão substituídos " +

            "pelos dados do backup neste dispositivo.\n\n" +

            "As demais informações não serão alteradas.\n\n" +

            "Recomendamos gerar um backup deste dispositivo antes de continuar.\n\n" +

            "Deseja continuar?"

        );

        if (!confirmar) {

            return;

        }


        /* =====================================
           GUARDAR DADOS ANTERIORES
        ===================================== */

        const anteriores = Object.create(null);

        chaves.forEach(chave => {

            anteriores[chave] = localStorage.getItem(chave);

        });


        /* =====================================
           IMPORTAR DADOS
        ===================================== */

        try {

            chaves.forEach(chave => {

                localStorage.setItem(
                    chave,
                    backup.dados[chave]
                );

            });

        } catch (erroImportacao) {

            console.error(
                "Falha na importação:",
                erroImportacao
            );


            /* =================================
               TENTAR RECUPERAR DADOS ANTERIORES
            ================================= */

            let falhaReversao = false;

            for (const chave of chaves) {

                try {

                    if (anteriores[chave] === null) {

                        localStorage.removeItem(chave);

                    } else {

                        localStorage.setItem(
                            chave,
                            anteriores[chave]
                        );

                    }

                } catch (erroRestauracao) {

                    falhaReversao = true;

                    console.error(

                        `Falha ao recuperar a chave ${chave}:`,

                        erroRestauracao

                    );

                }

            }


            if (falhaReversao) {

                throw new Error(

                    "A importação falhou e não foi possível recuperar " +

                    "todos os dados anteriores. Verifique o armazenamento do navegador."

                );

            }

            throw new Error(

                "Não foi possível importar os dados. " +

                "Os dados anteriores foram recuperados."

            );

        }


        /* =====================================
           FINALIZAR RESTAURAÇÃO
        ===================================== */

        atualizarStatusBackup(

            `Backup restaurado em ${new Date().toLocaleString("pt-BR")}.`

        );

        alert(

            "Backup restaurado com sucesso!\n\n" +

            "A página será atualizada para carregar os dados."

        );

        window.location.reload();

    } catch (erro) {

        console.error(
            "Erro ao restaurar backup:",
            erro
        );

        alert(

            "Não foi possível restaurar o backup.\n\n" +

            erro.message

        );

    } finally {

        backupEmAndamento = false;

    }

}


/* =========================================================
   8. CONFIGURAR BOTÕES DE BACKUP
========================================================= */

function configurarBackup() {

    const botaoGerar = $("btnGerarBackup");

    const botaoRestaurar = $("btnRestaurarBackup");

    const arquivoBackup = $("arquivoBackup");


    /* VERIFICAR ELEMENTOS */

    if (
        !botaoGerar ||
        !botaoRestaurar ||
        !arquivoBackup
    ) {

        console.warn(
            "Elementos de backup não encontrados no HTML."
        );

        return;

    }


    /* EVITAR DUPLICAR EVENTOS */

    if (botaoGerar.dataset.backupConfigurado === "true") {

        return;

    }

    botaoGerar.dataset.backupConfigurado = "true";


    /* GERAR BACKUP */

    botaoGerar.addEventListener("click", gerarBackup);


    /* ABRIR SELEÇÃO DE ARQUIVO */

    botaoRestaurar.addEventListener("click", () => {

        if (!backupEmAndamento) {

            arquivoBackup.click();

        }

    });


    /* IMPORTAR ARQUIVO */

    arquivoBackup.addEventListener("change", async () => {

        const arquivo = arquivoBackup.files?.[0];

        if (arquivo) {

            await restaurarBackup(arquivo);

        }

        /* PERMITIR SELECIONAR O MESMO ARQUIVO NOVAMENTE */

        arquivoBackup.value = "";

    });

}
