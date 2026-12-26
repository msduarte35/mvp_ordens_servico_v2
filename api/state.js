const { neon } = require("@neondatabase/serverless");
const { obterSessao } = require("./session");

let tabelaCriada = false;

function clienteBanco() {
  const url = process.env.CCB_DB_DATABASE_URL ||
    process.env.CCB_DB_POSTGRES_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL;
  if (!url) throw new Error("DATABASE_URL não configurado.");
  return neon(url);
}

async function garantirTabela(sql) {
  if (tabelaCriada) return;

  await sql`
    CREATE TABLE IF NOT EXISTS ccb_app_state (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL,
      version BIGINT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  tabelaCriada = true;
}

module.exports = async function state(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!obterSessao(req)) {
    return res.status(401).json({ mensagem: "Sessão não autenticada." });
  }

  if (!["GET", "PUT"].includes(req.method)) {
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ mensagem: "Método não permitido." });
  }

  try {
    const sql = clienteBanco();
    await garantirTabela(sql);

    if (req.method === "GET") {
      const linhas = await sql`
        SELECT data, version, updated_at
        FROM ccb_app_state
        WHERE id = 1
      `;

      if (!linhas.length) {
        return res.status(200).json({
          estado: null,
          versao: 0,
          atualizadoEm: null
        });
      }

      return res.status(200).json({
        estado: linhas[0].data,
        versao: Number(linhas[0].version),
        atualizadoEm: linhas[0].updated_at
      });
    }

    const estado = req.body?.estado;
    const versaoEsperada = Number(req.body?.versaoEsperada);

    if (!estado || typeof estado !== "object" || Array.isArray(estado)) {
      return res.status(400).json({ mensagem: "Estado inválido." });
    }

    if (!Number.isInteger(versaoEsperada) || versaoEsperada < 0) {
      return res.status(400).json({ mensagem: "Versão inválida." });
    }

    const linhas = await sql`
      INSERT INTO ccb_app_state (id, data, version, updated_at)
      VALUES (1, ${JSON.stringify(estado)}::jsonb, 1, NOW())
      ON CONFLICT (id) DO UPDATE
      SET data = EXCLUDED.data,
          version = ccb_app_state.version + 1,
          updated_at = NOW()
      WHERE ccb_app_state.version = ${versaoEsperada}
      RETURNING version, updated_at
    `;

    if (!linhas.length) {
      return res.status(409).json({
        mensagem: "Os dados foram atualizados em outro dispositivo. Recarregue a página."
      });
    }

    return res.status(200).json({
      versao: Number(linhas[0].version),
      atualizadoEm: linhas[0].updated_at
    });
  } catch (erro) {
    console.error("Erro no banco de dados:", erro);
    return res.status(503).json({
      mensagem: "Não foi possível acessar o banco de dados."
    });
  }
};
