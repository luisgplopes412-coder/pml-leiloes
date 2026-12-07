const API = "https://www25.receita.fazenda.gov.br/sle-sociedade/api";
const PORTAL = "https://www25.receita.fazenda.gov.br/sle-sociedade/portal";
let editais = [];

function status(s) { document.getElementById("status").textContent = s; }
async function getJson(url) {
  const r = await fetch(url, { credentials: "omit" });
  if (!r.ok) throw new Error(url + " -> HTTP " + r.status);
  return r.json();
}
function dateOnly(s) { return (s || "").slice(0, 10); }

let allEditais = [];
function parseDt(s) { if (!s) return null; const d = new Date(String(s).replace(" ", "T")); return isNaN(d.getTime()) ? null : d; }
function edStatus(e) {
  const now = new Date();
  const ini = parseDt(e.dataInicioPropostas), fim = parseDt(e.dataFimPropostas);
  if (fim && fim < now) return "ENCERRADO";
  if (ini && ini > now) return "EM BREVE";
  return "ABERTO";
}
async function loadEditais() {
  try {
    status("Buscando editais...");
    const data = await getJson(API + "/editais-disponiveis");
    allEditais = [];
    (data.situacoes || []).forEach(g => (g.lista || []).forEach(e => allEditais.push(e)));
    renderEditais();
  } catch (e) { status("Erro: " + e.message); }
}
function renderEditais() {
  const todos = document.getElementById("todos").checked;
  const soPF = document.getElementById("soPF").checked;
  editais = allEditais
    .filter(e => (todos || edStatus(e) !== "ENCERRADO") && (!soPF || e.permitePF))
    .sort((a, b) => (parseDt(a.dataFimPropostas) || 0) - (parseDt(b.dataFimPropostas) || 0));
  const sel = document.getElementById("sel");
  sel.innerHTML = "";
  if (!editais.length) {
    document.getElementById("dl").disabled = true;
    status("Nenhum edital " + (todos ? "" : "aberto ") + "encontrado (de " + allEditais.length + " no total).");
    return;
  }
  editais.forEach((e, i) => {
    const o = document.createElement("option");
    o.value = i;
    const loc = e.cidade || e.uaNm || "";
    o.textContent = `[${edStatus(e)}] ${loc} · ${e.lotes} lotes · fim ${dateOnly(e.dataFimPropostas) || "-"} · ${e.permitePF ? "PF+PJ" : "só PJ"}`;
    sel.appendChild(o);
  });
  document.getElementById("dl").disabled = false;
  status(editais.length + " edital(is)" + (todos ? "" : " abertos") + " de " + allEditais.length + " no total.");
}

async function pool(items, n, fn, onprog) {
  let i = 0, done = 0;
  const out = new Array(items.length);
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      try { out[idx] = await fn(items[idx], idx); } catch (_) { out[idx] = null; }
      done++; if (onprog) onprog(done, items.length);
    }
  }
  await Promise.all(Array.from({ length: Math.min(n, items.length || 1) }, worker));
  return out;
}

async function fetchEditalRecs(e, comDesc, onstatus) {
  const ed = await getJson(API + "/edital/" + e.edle);
  const lotes = ed.listaLotes || [];
  const prazo = dateOnly(ed.dataFimPropostas || e.dataFimPropostas);
  const sessao = dateOnly(ed.dataAberturaLances || e.dataAberturaLances);
  const sessaoDt = (ed.dataAberturaLances || e.dataAberturaLances || "");

  let detalhes = [];
  if (comDesc) {
    detalhes = await pool(lotes, 4,
      l => getJson(API + "/lote/" + e.edle + "/" + l.nrAtribuido),
      (d, t) => onstatus("detalhes " + d + "/" + t));
  }

  return lotes.map((l, idx) => {
    let descricao = "", recinto = "", itens = [];
    const det = detalhes[idx];
    if (det && Array.isArray(det.itensDetalhesLote) && det.itensDetalhesLote.length) {
      itens = det.itensDetalhesLote.map(it => ({ descricao: it.descricao, quantidade: it.quantidade, unMedida: it.unMedida }));
      descricao = itens.map(it => it.descricao).filter(Boolean).join(" | ");
      recinto = det.itensDetalhesLote[0].recintoArmazenador;
    }
    // fotos vêm de forma mais completa no detalhe do lote; fallback para a lista do edital
    const detImgs = (det && Array.isArray(det.imagens)) ? det.imagens : null;
    const rawImgs = (detImgs && detImgs.length) ? detImgs : (l.imagens || []);
    const imagens = rawImgs.map(im => ({ src: im.src, min: im.min, w: im.w, h: im.h }));
    return {
      edle: e.edle, nrAtribuido: l.nrAtribuido, edital: e.edital,
      cidade: e.cidade, uaNm: e.uaNm, tipo: l.tipo,
      valorMinimo: l.valorMinimo, valorAvaliacao: l.valorAvaliacao,
      descricao, itens, recinto,
      prazo, sessao, sessaoDt, permitePF: l.permitePF,
      imagens, link: PORTAL + "/edital/" + e.edle + "/lote/" + l.nrAtribuido
    };
  });
}

async function downloadSelected() {
  const sel = document.getElementById("sel");
  const chosen = Array.from(sel.selectedOptions).map(o => editais[Number(o.value)]).filter(Boolean);
  if (!chosen.length) { status("Selecione 1 ou mais editais na lista (segure Ctrl para vários)."); return; }
  const comDesc = document.getElementById("comDesc").checked;
  const btn = document.getElementById("dl");
  btn.disabled = true;
  try {
    let all = [];
    for (let i = 0; i < chosen.length; i++) {
      const e = chosen[i];
      const loc = e.cidade || e.uaNm || e.edle;
      const recs = await fetchEditalRecs(e, comDesc,
        msg => status("Edital " + (i + 1) + "/" + chosen.length + " (" + loc + "): " + msg));
      all = all.concat(recs);
      status("Edital " + (i + 1) + "/" + chosen.length + " ok — " + recs.length + " lotes.");
    }
    const comFoto = all.filter(r => r.imagens.length).length;
    const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = chosen.length === 1
      ? "rfb-lotes-" + String(chosen[0].edle).replace(/\//g, "_") + ".json"
      : "rfb-lotes-multi.json";
    document.body.appendChild(a); a.click(); a.remove();
    status("Pronto! " + all.length + " lotes (" + comFoto + " com foto) de " + chosen.length + " edital(is). Importe no app.");
  } catch (err) {
    status("Erro: " + err.message);
  } finally {
    btn.disabled = false;
  }
}

document.getElementById("load").onclick = loadEditais;
document.getElementById("dl").onclick = downloadSelected;
document.getElementById("todos").onchange = () => { if (allEditais.length) renderEditais(); };
document.getElementById("soPF").onchange = () => { if (allEditais.length) renderEditais(); };
