const crypto = require("node:crypto");

const COOKIE_NAME = "ccb_session";
const SESSION_DURATION = 12 * 60 * 60;

function chaveSessao() {
  return process.env.AUTH_SECRET ||
    process.env.CCB_DB_POSTGRES_PASSWORD ||
    process.env.CCB_DB_PGPASSWORD ||
    process.env.POSTGRES_PASSWORD;
}

function compararSeguro(valorRecebido, valorEsperado) {
  const recebido = Buffer.from(String(valorRecebido));
  const esperado = Buffer.from(String(valorEsperado));
  return recebido.length === esperado.length &&
    crypto.timingSafeEqual(recebido, esperado);
}

function assinar(payload) {
  const segredo = chaveSessao();
  if (!segredo) throw new Error("AUTH_SECRET não configurado.");

  return crypto
    .createHmac("sha256", segredo)
    .update(payload)
    .digest("base64url");
}

function criarToken(usuario) {
  const payload = Buffer.from(JSON.stringify({
    usuario,
    expiraEm: Math.floor(Date.now() / 1000) + SESSION_DURATION
  })).toString("base64url");

  return `${payload}.${assinar(payload)}`;
}

function obterCookie(req) {
  const cookies = String(req.headers.cookie || "");
  const item = cookies.split(";").find(valor =>
    valor.trim().startsWith(`${COOKIE_NAME}=`)
  );

  return item ? item.trim().slice(COOKIE_NAME.length + 1) : "";
}

function verificarToken(token) {
  if (!token) return null;

  const [payload, assinatura, extra] = token.split(".");
  if (!payload || !assinatura || extra) return null;

  let assinaturaEsperada;

  try {
    assinaturaEsperada = assinar(payload);
  } catch {
    return null;
  }

  if (!compararSeguro(assinatura, assinaturaEsperada)) return null;

  try {
    const dados = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!dados.usuario || Number(dados.expiraEm) < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return dados;
  } catch {
    return null;
  }
}

function obterSessao(req) {
  return verificarToken(obterCookie(req));
}

module.exports = {
  COOKIE_NAME,
  SESSION_DURATION,
  criarToken,
  obterSessao,
  compararSeguro
};
