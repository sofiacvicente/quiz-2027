const $ = s => document.querySelector(s), m = $("#m");
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const novoId = () => { const i = Math.random().toString(36).slice(2, 10).padEnd(8, "0"); ls.set("a26-id", i); return i; };
let id = ls.get("a26-id") || novoId();
let rede, nome = ls.get("a26-nome") || "", S = null, seq = 0, chave = "", fim = 0, dur = 1, resp = null, ultimo = 0, ligados = 0, inicio = 0, saiu = false;

function entrada(erro) {
  const c = new URLSearchParams(location.search).get("s") || "";
  cor(""); $("#topo").hidden = $("#fundo").hidden = true; m.className = "entra";
  m.innerHTML = `<h1>Adeus 2026, Olá 2027</h1><form><label>Código que está na TV<input id="cod" maxlength="5" autocomplete="off" autocapitalize="characters" required value="${esc(c)}"></label><label>O teu nome<input id="nome" maxlength="16" autocomplete="nickname" required value="${esc(nome)}"></label>${erro ? `<p role="alert">${esc(erro)}</p>` : ""}<button class="pri">Entrar no jogo</button></form>`;
  m.querySelector("form").onsubmit = e => { e.preventDefault(); nome = $("#nome").value.trim().slice(0, 16); const cod = $("#cod").value.trim().toUpperCase(); if (!nome || !/^[A-Z0-9]{5}$/.test(cod)) return entrada("O código tem 5 letras ou números e o nome não pode ficar vazio."); ls.set("a26-nome", nome); entrar(cod); };
  (c ? $("#nome") : $("#cod")).focus();
}
function entrar(cod) {
  if (rede) rede.fechar();
  S = null; seq = 0; chave = ""; resp = null; saiu = false; inicio = Date.now(); ultimo = 0; ligados = 0;
  msg("A entrar…", "Deixa esta página aberta.");
  rede = Rede(cod, "jogador", receber, n => { ligados = n; if (n) ola(); });
  ecraAceso();
}
const ola = () => rede.enviar({ t: "ola", id, nome });
const cor = c => { document.body.dataset.cor = c; };
const msg = (a, b, g = "") => { m.className = "centro"; m.innerHTML = `${g ? `<div class="grande">${g}</div>` : ""}<h1>${a}</h1>${b ? `<p>${b}</p>` : ""}`; };

function receber(d) {
  if (saiu || d.t !== "e" || typeof d.seq !== "number" || d.seq <= seq) return;
  seq = d.seq; S = d; ultimo = Date.now();
  if (d.fora && d.fora.includes(id)) { saiu = true; rede.fechar(); rede = null; id = novoId(); return entrada("Foste retirado do jogo. Podes entrar com outro nome."); }
  if (!d.ids.includes(id)) return ola();
  if (d.fase === "p" && resp && resp.k === d.k && !d.resp.includes(id)) rede.enviar(resp);
  const r = d.res && d.res[id];
  $("#fundo").hidden = false; $("#eu").textContent = nome; $("#pts").textContent = r ? num(r.pts) : "0";
  if (d.k !== chave) { chave = d.k; desenhar(d, r); }
}

const ops = (q, extra) => q.opcoes.map((o, i) => extra(o, i)).join("");
function desenhar(d, r) {
  const dentro = ["l", "p", "r"].includes(d.fase); $("#topo").hidden = !dentro; $("#nq").textContent = dentro ? `${d.n} de ${d.de}` : ""; $("#rel").textContent = "";
  cor(""); m.className = "";
  if (d.fase === "lobby") return msg("Estás dentro!", "Vês o teu nome na TV? O jogo já vai começar.", "🥂");
  if (d.fase === "ronda") return msg(esc(d.nome), esc(d.regra));
  if (d.fase === "l") { dur = d.dur; fim = Date.now() + d.falta; m.className = "centro"; m.innerHTML = `<h1 class="so">${esc(d.q.texto)}</h1><div class="barra"><div id="le"></div></div><p>Prepara-te…</p>`; return; }
  if (d.fase === "p") {
    dur = d.dur; fim = Date.now() + d.falta;
    if (d.resp.includes(id)) return enviada();
    const q = d.q; m.className = "jogar"; m.innerHTML = `<h2>${esc(q.texto)}</h2><div class="barra"><div id="b"></div></div>` + (q.opcoes
      ? `<div class="ops n${q.opcoes.length}">${ops(q, (o, i) => `<button class="t${i}" data-i="${i}"><i>${ICONES[i]}</i><span>${esc(o)}</span></button>`)}</div>`
      : `<form><label>${q.tipo === "numero" ? "O teu palpite em " + esc(q.unidade) : "A tua previsão"}<input id="v" autocomplete="off" ${q.tipo === "numero" ? `inputmode="${q.decimal ? "decimal" : "numeric"}" maxlength="12"` : 'maxlength="90"'} required></label><p id="er" role="alert"></p><button class="pri">Enviar</button></form>`);
    m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => responder(+b.dataset.i));
    const f = m.querySelector("form"); if (f) f.onsubmit = e => { e.preventDefault(); let v = $("#v").value.trim(); if (q.tipo === "numero") { v = v.replace(/\s/g, ""); v = q.decimal ? v.replace(",", ".") : v.replace(/[.,]/g, ""); if (!/^\d+(\.\d+)?$/.test(v)) return $("#er").textContent = "Escreve só um número."; v = +v; } if (v !== "") responder(v); };
    return;
  }
  if (d.fase === "r") return resultado(d, r || {});
  if (d.fase === "c") {
    if (!r) return msg("Olha para a TV", "");
    const mexeu = r.era - r.l, onde = r.pts ? r.fr ? `Estás a ${num(r.dif)} pontos de ${esc(r.fr)}.` : "Vais à frente. Aguenta-te aí!" : "Ainda estás a zeros, mas há mais perguntas.";
    msg(r.pts ? `${num(r.l)}.º lugar` : "0 pontos", onde + (r.pts && mexeu > 0 ? `<br><b>▲ Subiste ${num(mexeu)} ${mexeu === 1 ? "lugar" : "lugares"}</b>` : ""), r.pts ? ["🥇", "🥈", "🥉"][r.l - 1] || "" : "🥶"); return;
  }
  if (d.fase === "podio") return msg("Acabou!", "Olha para a TV para ver quem ganhou.", "🥁");
  if (d.fase === "fim") return msg(r ? `${num(r.l)}.º lugar` : "Fim do jogo", r ? `Acabaste com ${num(r.pts)} pontos. Bom ano!` : "Bom ano!", r && ["🥇", "🥈", "🥉"][r.l - 1] || "🥂");
}

// Fim da pergunta: se acertou, as opções todas, a certa e a que escolheu
function resultado(d, r) {
  const q = d.q, certo = !d.semPontos && r.resp && r.g > 0; m.className = "res";
  let topo;
  if (d.semPontos) topo = `<div class="sinal">🔮</div><h1>${r.resp ? "Previsão guardada" : "Sem previsão"}</h1><p>Daqui a um ano logo se vê.</p>`;
  else if (!r.resp) { cor("errado"); topo = `<div class="sinal">⏱️</div><h1>Acabou o tempo</h1><p>Não chegaste a responder.</p>`; }
  else if (q.tipo === "numero") { const dif = +Math.abs(r.v - d.certa).toFixed(2); if (r.g >= 500) cor("certo"); topo = `<div class="sinal">🎯</div><h1>${dif ? `Ao lado por ${num(dif)}` : "Em cheio!"}</h1><p class="ganho">+${num(r.g)}</p>`; }
  else if (certo) { cor("certo"); topo = `<div class="sinal">✓</div><h1>Certo!</h1><p class="ganho">+${num(r.g)}</p>${r.sg > 1 ? `<p><b>🔥 ${num(r.sg)} certas seguidas</b></p>` : ""}`; }
  else { cor("errado"); topo = `<div class="sinal">✗</div><h1>Errado</h1><p>Fica para a próxima.</p>`; }
  let baixo = "";
  if (q.opcoes) baixo = `<ul>${ops(q, (o, i) => { const c = !d.semPontos && i === d.certa, eu = r.resp && i === r.v; return `<li class="t${i} ${c || eu ? "" : "nao"} ${eu ? "eu" : ""}"><i>${ICONES[i]}</i><span>${esc(o)}${eu ? "<small>A tua resposta</small>" : ""}</span>${c ? "<em>✓</em>" : eu && !d.semPontos ? "<em>✗</em>" : ""}</li>`; })}</ul>`;
  else if (q.tipo === "numero") { const u = (q.unidade === "%" ? "" : " ") + esc(q.unidade); baixo = `<dl>${r.resp ? `<div><dt>A tua resposta</dt><dd>${num(r.v)}${u}</dd></div>` : ""}<div><dt>Resposta certa</dt><dd>${num(d.certa)}${u}</dd></div></dl>`; }
  else if (r.resp) baixo = `<blockquote>${esc(r.v)}</blockquote>`;
  m.innerHTML = `<div class="topres">${topo}</div><p class="qual">${esc(q.texto)}</p>${baixo}`;
  if (navigator.vibrate && certo) navigator.vibrate([40, 60, 40]);
}
function enviada() {
  const q = S && S.q, v = resp && S && resp.k === S.k ? resp.v : null, u = q && q.unidade ? (q.unidade === "%" ? "" : " ") + esc(q.unidade) : "";
  msg("Resposta enviada", `Espera pelos outros<span class="pontos"><i>.</i><i>.</i><i>.</i></span>`);
  if (v != null) m.insertAdjacentHTML("afterbegin", q.opcoes ? `<div class="escolhi t${v}"><i>${ICONES[v]}</i><span>${esc(q.opcoes[v])}</span></div>` : `<div class="escolhi t1"><span>${typeof v === "number" ? num(v) + u : esc(v)}</span></div>`);
}
function responder(v) {
  if (resp && resp.k === S.k) return;
  resp = { t: "r", id, k: S.k, v, ms: Math.max(0, Math.round(dur - (fim - Date.now()))) };
  rede.enviar(resp); if (navigator.vibrate) navigator.vibrate(30);
  enviada();
}
setInterval(() => {
  const f = Math.max(0, fim - Date.now()), b = $("#b"), l = $("#le");
  if (l) l.style.transform = `scaleX(${1 - f / dur})`;
  if (b) { b.style.transform = `scaleX(${f / dur})`; $("#rel").textContent = Math.ceil(f / 1000); if (!f) msg("Acabou o tempo", "Olha para a TV.", "⏱️"); }
  else $("#rel").textContent = "";
  const a = $("#aviso"); if (!rede || (S && S.fase === "fim")) return a.hidden = true;
  const parado = Date.now() - (ultimo || inicio) > 9000; a.hidden = !parado;
  if (parado) a.textContent = ligados ? "Não encontro o jogo. Confirma o código e se a TV está ligada." : "Sem ligação. Vê se tens internet.";
}, 100);
setInterval(() => { if (rede && ligados && !ultimo) ola(); }, 2000);
document.addEventListener("click", e => { if (e.target.id === "aviso" && !ultimo && rede) { rede.fechar(); rede = null; entrada(); } });
entrada();
