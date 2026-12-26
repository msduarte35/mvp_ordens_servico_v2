const {
  COOKIE_NAME,
  SESSION_DURATION,
  criarToken,
  obterSessao,
  compararSeguro
} = require("./session");

module.exports = async function auth(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const sessao = obterSessao(req);

    if (!sessao) {
      return res.status(401).json({ mensagem: "Sessão não autenticada." });
    }

    return res.status(200).json({ usuario: sessao.usuario });
  }

  if (req.method === "DELETE") {
    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
    );
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ mensagem: "Método não permitido." });
  }

  const usuario = String(req.body?.usuario || "").trim();
  const senha = String(req.body?.senha || "");
  const usuarioEsperado = process.env.ADMIN_USERNAME || "admin";
  const senhaEsperada = process.env.ADMIN_PASSWORD || "admin";

  if (
    !compararSeguro(usuario, usuarioEsperado) ||
    !compararSeguro(senha, senhaEsperada)
  ) {
    return res.status(401).json({ mensagem: "Usuário ou senha inválidos." });
  }

  try {
    const token = criarToken(usuarioEsperado);
    res.setHeader(
      "Set-Cookie",
      `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DURATION}`
    );
    return res.status(200).json({ usuario: usuarioEsperado });
  } catch (erro) {
    console.error("Não foi possível criar sessão:", erro);
    return res.status(503).json({
      mensagem: "A autenticação ainda não está configurada."
    });
  }
};
