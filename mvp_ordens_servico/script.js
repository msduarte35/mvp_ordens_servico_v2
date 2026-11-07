const RESPONSAVEIS = ["ADEMILSON","AILSON","ANTONIO","CLAUDIOMAR","DANIEL","EGMAR","ELSON","LUCIANO","MARCOS","MATIAS","MOACIR","UILSON","VILMAR"];
const CHAVE = "mvp_ordens_servico_v1";

const dadosIniciais = [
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

let ordens = carregar();
const $ = id => document.getElementById(id);
const modal = $("modalOS");

function carregar(){
  try { const salvo = localStorage.getItem(CHAVE); return salvo ? JSON.parse(salvo) : dadosIniciais; }
  catch { return dadosIniciais; }
}
function salvar(){ localStorage.setItem(CHAVE, JSON.stringify(ordens)); }
function formatarData(data){ if(!data) return "—"; const [a,m,d]=data.split("-"); return `${d}/${m}/${a}`; }
function escapar(texto){ return String(texto ?? "").replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function preencherResponsaveis(){
  $("responsavel").innerHTML = RESPONSAVEIS.map(n=>`<option>${n}</option>`).join("");
  $("filtroResponsavel").innerHTML = '<option value="">Todos os responsáveis</option>' + RESPONSAVEIS.map(n=>`<option>${n}</option>`).join("");
}
function renderizar(){
  const termo=$("busca").value.toLocaleLowerCase("pt-BR");
  const status=$("filtroStatus").value, responsavel=$("filtroResponsavel").value;
  const conclusao=$("filtroConclusao").value;
  const filtradas=ordens.filter(o=>{
    const texto=`${o.numero} ${o.descricao} ${o.observacoes || ""} ${o.responsavel}`.toLocaleLowerCase("pt-BR");
    return texto.includes(termo)
      && (!status || o.status===status)
      && (!responsavel || o.responsavel===responsavel)
      && (!conclusao || o.concluida===conclusao);
  }).sort((a,b)=>a.numero-b.numero);
  $("totalOS").textContent=ordens.length;
  $("concluidas").textContent=ordens.filter(o=>o.status==="CONCLUÍDA").length;
  $("andamento").textContent=ordens.filter(o=>o.status==="EM ANDAMENTO").length;
  $("pendentes").textContent=ordens.filter(o=>o.status!=="CONCLUÍDA").length;
  $("contadorLista").textContent=`${filtradas.length} registro(s)`;
  $("vazio").hidden=filtradas.length>0;
  $("tabelaOS").innerHTML=filtradas.map(o=>{
    const classe=o.status==="EM ANDAMENTO"?"EM-ANDAMENTO":o.status.replace("/","\\/");
    return `<tr>
      <td>#${o.numero}</td>
      <td>${formatarData(o.dataAbertura)}</td>
      <td><div class="description">${escapar(o.descricao)}</div>${o.observacoes ? `<span class="observation"><b>Obs.:</b> ${escapar(o.observacoes)}</span>` : ""}</td>
      <td>${escapar(o.responsavel)}</td>
      <td class="${o.concluida==="SIM"?"yes":"no"}">${o.concluida}</td>
      <td><span class="status ${classe}">${escapar(o.status)}</span></td>
      <td>${formatarData(o.dataConclusao)}</td>
      <td><div class="row-actions"><button class="mini-btn" data-editar="${o.id}" title="Editar">Editar</button><button class="mini-btn delete" data-excluir="${o.id}" title="Excluir">Excluir</button></div></td>
    </tr>`;
  }).join("");
}
function abrirNova(){
  $("formOS").reset(); $("osId").value="";
  $("tituloModal").textContent="Nova ordem de serviço";
  $("numero").value=ordens.reduce((m,o)=>Math.max(m,o.numero),0)+1;
  $("dataAbertura").value=new Date().toISOString().slice(0,10);
  $("status").value="ABERTA"; $("concluida").value="NÃO";
  modal.showModal();
}
function editar(id){
  const o=ordens.find(x=>x.id===id); if(!o)return;
  $("tituloModal").textContent=`Editar ordem #${o.numero}`;
  $("osId").value=o.id; $("numero").value=o.numero; $("dataAbertura").value=o.dataAbertura;
  $("descricao").value=o.descricao; $("observacoes").value=o.observacoes || "";
  $("responsavel").value=o.responsavel;
  $("status").value=o.status; $("concluida").value=o.concluida; $("dataConclusao").value=o.dataConclusao||"";
  modal.showModal();
}
$("formOS").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("osId").value ? Number($("osId").value) : Date.now();
  const concluida=$("concluida").value;
  let status=$("status").value, dataConclusao=$("dataConclusao").value;
  if(concluida==="SIM"){status="CONCLUÍDA";if(!dataConclusao)dataConclusao=new Date().toISOString().slice(0,10);}
  else if(status==="CONCLUÍDA"){status="EM ANDAMENTO";}
  const registro={
    id,
    numero:Number($("numero").value),
    dataAbertura:$("dataAbertura").value,
    descricao:$("descricao").value.trim(),
    observacoes:$("observacoes").value.trim(),
    responsavel:$("responsavel").value,
    status,
    concluida,
    dataConclusao:concluida==="SIM"?dataConclusao:""
  };

  const texto=`${registro.numero} ${registro.local} ${registro.descricao} ${registro.observacoes || ""} ${registro.responsavel}`;
  
  const duplicada=ordens.some(o=>o.numero===registro.numero&&o.id!==id);
  if(duplicada){alert("Já existe uma ordem com esse número. Informe outro número.");return;}
  const indice=ordens.findIndex(o=>o.id===id);
  if(indice>=0)ordens[indice]=registro;else ordens.push(registro);
  salvar();renderizar();modal.close();
});
$("tabelaOS").addEventListener("click",e=>{
  const ed=e.target.closest("[data-editar]"), ex=e.target.closest("[data-excluir]");
  if(ed)editar(Number(ed.dataset.editar));
  if(ex){const id=Number(ex.dataset.excluir);const o=ordens.find(x=>x.id===id);if(confirm(`Excluir a ordem #${o.numero}?`)){ordens=ordens.filter(x=>x.id!==id);salvar();renderizar();}}
});
$("btnNovaOS").addEventListener("click",abrirNova);
$("fecharModal").addEventListener("click",()=>modal.close());
$("cancelar").addEventListener("click",()=>modal.close());
["busca","filtroStatus","filtroResponsavel","filtroConclusao"].forEach(id=>$(id).addEventListener(id==="busca"?"input":"change",renderizar));
$("btnImprimir").addEventListener("click",()=>window.print());
$("btnExportar").addEventListener("click",()=>{
  const cab=["Número","Data de abertura","Local/atividade","Observações","Responsável","Concluída?","Status","Data de conclusão"];
  const linhas=ordens.slice().sort((a,b)=>a.numero-b.numero).map(o=>[o.numero,o.dataAbertura,o.descricao,o.observacoes || "",o.responsavel,o.concluida,o.status,o.dataConclusao]);
  const csv=[cab,...linhas].map(l=>l.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(";")).join("\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ordens-de-servico.csv";a.click();URL.revokeObjectURL(url);
});
preencherResponsaveis();renderizar();

const registro = {
  id,
  numero: Number($("numero").value),
  local: $("local").value.trim(),
  dataAbertura: $("dataAbertura").value,
  descricao: $("descricao").value.trim(),
  observacoes: $("observacoes").value.trim(),
  responsavel: $("responsavel").value,
  status,
  concluida,
  dataConclusao: concluida === "SIM" ? dataConclusao : ""
};

const texto=`${o.numero} ${o.local} ${o.descricao} ${o.observacoes || ""} ${o.responsavel}`;
$("btnCriarOS").addEventListener("click", () => {
  $("busca").value = "070002";
  renderizar();
});
$("btnCriarOS").addEventListener("click", () => {
  $("busca").value = "070002 - Central";
  renderizar();
});