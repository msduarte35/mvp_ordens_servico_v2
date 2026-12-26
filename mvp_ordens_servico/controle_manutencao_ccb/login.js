document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formLogin");
    const erro = document.getElementById("erroLogin");
    const botao = document.getElementById("btnEntrar");

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();
        erro.hidden = true;
        botao.disabled = true;
        botao.textContent = "Entrando...";

        try {
            const resposta = await fetch("../../api/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({
                    usuario: document.getElementById("usuario").value,
                    senha: document.getElementById("senha").value
                })
            });

            const resultado = await resposta.json();

            if (!resposta.ok) {
                throw new Error(resultado.mensagem || "Não foi possível entrar.");
            }

            const destino = new URLSearchParams(location.search).get("retorno");
            const caminhoSeguro = destino &&
                destino.startsWith("/mvp_ordens_servico/controle_manutencao_ccb/")
                ? destino
                : "./index.html";

            location.replace(caminhoSeguro);
        } catch (erroLogin) {
            erro.textContent = erroLogin.message;
            erro.hidden = false;
        } finally {
            botao.disabled = false;
            botao.textContent = "Entrar";
        }
    });

    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
});
