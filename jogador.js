const $ = s => document.querySelector(s), m = $("#m");
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const novoId = () => { const i = Math.random().toString(36).slice(2, 10).padEnd(8, "0"); ls.set("a26-id", i); return i; };
let id = ls.get("a26-id") || novoId(), av = +(ls.get("a26-av") ?? -1); if (!AVATARES[av]) av = Math.floor(Math.random() * AVATARES.length);
let rede, nome = ls.get("a26-nome") || "", S = null, seq = 0, chave = "", fim = 0, dur = 1, resp = null, ultimo = 0, ligados = 0, inicio = 0, saiu = false, pontos = 0, anunciado = false;

function entrada(erro) {
  const c = new URLSearchParams(location.search).get("s") || "";
  cor(""); $("#topo").hidden = $("#fundo").hidden = true; $("#cara").innerHTML = ""; document.body.dataset.fase = "entra"; m.className = "entra";
  m.innerHTML = `<h1>Adeus 2026,<br>Olá 2027</h1><form><div class="par"><label>Código da TV<input id="cod" maxlength="5" autocomplete="off" autocapitalize="characters" required value="${esc(c)}"></label><label>O teu nome<input id="nome" maxlength="16" autocomplete="nickname" required value="${esc(nome)}"></label></div><fieldset><legend>Escolhe quem és</legend><div class="caras">${AVATARES.map((e, i) => `<label><input type="radio" name="av" value="${i}" aria-label="${e}" ${i === av ? "checked" : ""}>${avatar(i)}</label>`).join("")}</div></fieldset>${erro ? `<p role="alert">${esc(erro)}</p>` : ""}<button class="pri">Entrar no jogo</button></form>`;
  m.querySelector("form").onsubmit = e => { e.preventDefault(); nome = $("#nome").value.trim().slice(0, 16); if (document.activeElement) document.activeElement.blur(); av = +(m.querySelector("[name=av]:checked") || { value: 0 }).value; fundo(); ls.set("a26-av", av); const cod = $("#cod").value.trim().toUpperCase(); if (!nome || !/^[A-Z0-9]{5}$/.test(cod)) return entrada("O código tem 5 letras ou números e o nome não pode ficar vazio."); ls.set("a26-nome", nome); entrar(cod); };
  if (!c) $("#cod").focus(); else if (!nome) $("#nome").focus();
}
function entrar(cod) {
  if (rede) rede.fechar();
  S = null; seq = 0; chave = ""; resp = null; saiu = false; pontos = 0; anunciado = false; $("#pts").textContent = ""; inicio = Date.now(); ultimo = 0; ligados = 0;
  msg("A entrar…", "Deixa esta página aberta.");
  rede = Rede(cod, "jogador", receber, n => { ligados = n; if (n) ola(); });
  ecraAceso();
}
const fundo = () => cena($(".cidade"), [av]); fundo();
const ola = () => rede.enviar({ t: "ola", id, nome, av });
const cor = c => { document.body.dataset.cor = c; };
const msg = (a, b, g = "") => { m.className = "centro"; m.innerHTML = `${g ? `<div class="grande">${g}</div>` : ""}<h1>${a}</h1>${b ? `<p>${b}</p>` : ""}`; };

function receber(d) {
  if (saiu || d.t !== "e" || typeof d.seq !== "number" || d.seq <= seq) return;
  seq = d.seq; S = d; ultimo = Date.now();
  if (d.fora && d.fora.includes(id)) { saiu = true; rede.fechar(); rede = null; id = novoId(); return entrada("Foste retirado do jogo. Podes entrar com outro nome."); }
  if (!d.ids.includes(id)) return ola();
  if (d.fase === "p" && resp && resp.k === d.k && !d.resp.includes(id)) rede.enviar(resp);
  const r = d.res && d.res[id];
  $("#fundo").hidden = false; if (!$("#cara").firstChild) $("#cara").innerHTML = avatar(av); $("#sg").textContent = r && r.sg > 1 ? "🔥 " + num(r.sg) : ""; $("#eu").textContent = nome; { const n = r ? +r.pts || 0 : 0; if (n !== pontos) { subir($("#pts"), pontos, n); pontos = n; } else if (!$("#pts").textContent) $("#pts").textContent = num(n); }
  if (d.k !== chave) { chave = d.k; desenhar(d, r); }
}

const ops = (q, extra) => q.opcoes.map((o, i) => extra(o, i)).join("");
function desenhar(d, r) {
  const dentro = ["l", "p", "r"].includes(d.fase); $("#topo").hidden = !dentro; $("#nq").textContent = dentro ? `${d.n} de ${d.de}${d.vezes > 1 ? ` · pontos ×${+d.vezes}` : ""}` : ""; $("#nq").className = d.vezes > 1 ? "dobro" : ""; $("#rel").textContent = "";
  cor(""); m.className = ""; document.body.dataset.fase = d.fase; assentar();
  if (d.fase === "lobby") return msg("Estás dentro!", "Vês o teu nome na TV? O jogo já vai começar.", avatar(av));
  if (d.fase === "ronda") return msg(esc(d.nome), esc(d.regra));
  if (d.fase === "l") { dur = d.dur; fim = Date.now() + d.falta; m.className = "centro"; m.innerHTML = `<h1>Olha para a TV</h1><div class="barra"><div id="le"></div></div><p>Lê a pergunta. As opções já aparecem aqui.</p>`; return; }
  if (d.fase === "p") {
    dur = d.dur; fim = Date.now() + d.falta;
    if (d.resp.includes(id)) return enviada();
    const q = d.q; m.className = "jogar"; m.innerHTML = `<h2 class="oculto">${esc(q.texto)}</h2><div class="barra"><div id="b"></div></div>` + (q.opcoes
      ? `<div class="ops n${q.opcoes.length}">${ops(q, (o, i) => `<button class="${tom(q, i)}" data-i="${i}"><i>${icone(q, i)}</i><span>${esc(o)}</span></button>`)}</div>`
      : `<form><label>${q.tipo === "numero" ? "O teu palpite em " + esc(q.unidade) : "A tua previsão"}<input id="v" autocomplete="off" ${q.tipo === "numero" ? `inputmode="${q.decimal ? "decimal" : "numeric"}" maxlength="12"` : 'maxlength="90"'} required></label><p id="er" role="alert"></p><button class="pri">Enviar</button></form>`);
    m.querySelectorAll("[data-i]").forEach(b => b.onclick = () => responder(+b.dataset.i));
    const f = m.querySelector("form"); if (f) f.onsubmit = e => { e.preventDefault(); let v = $("#v").value.trim(); if (q.tipo === "numero") { v = v.replace(/\s/g, ""); v = q.decimal ? v.replace(",", ".") : v.replace(/[.,]/g, ""); if (!/^\d+(\.\d+)?$/.test(v)) return $("#er").textContent = "Escreve só um número."; v = +v; } if (v !== "") responder(v); };
    return;
  }
  if (d.fase === "r") return resultado(d, r || {});
  if (d.fase === "c") return pontuacoes(d, r);
  if (d.fase === "podio" && !(r && r.l)) return +d.prox ? msg(+d.prox === 1 ? "Quem ganhou?" : `Quem ficou em ${num(d.prox)}.º?`, "Olha para a TV", avatar(av)) : msg("Já há vencedor!", "O teu lugar aparece já a seguir.", avatar(av));
  if ((d.fase === "podio" || d.fase === "fim") && !anunciado) { anunciado = true; Toque.fim(r ? +r.l : 9); if (navigator.vibrate) navigator.vibrate([90, 60, 90, 60, 200]); }
  if (d.fase === "fim") return final(d, r);
  if (d.fase === "podio") return msg(r ? `${num(r.l)}.º lugar` : "Fim do jogo", r ? `Acabaste com ${num(r.pts)} pontos. Bom ano!` : "Bom ano!", (r && r.l === 1 ? desenho("👑", "coroa") : "") + avatar(av));
}

const linha = j => `<li class="${j.id === id ? "eu" : ""}"><em>${num(j.l)}</em>${avatar(j.av)}<span>${esc(j.nome)}</span><b>${num(j.pts)}</b></li>`;
// Fim do jogo: o teu lugar e a classificação de toda a gente
function final(d, r) {
  const t = Array.isArray(d.top) ? d.top : [];
  m.className = "pontos-lista todos-lista"; m.innerHTML = `<div class="meu">${r && r.l === 1 ? desenho("👑", "coroa") : ""}${avatar(av)}</div><h1>${r ? `${num(r.l)}.º lugar` : "Fim do jogo"}</h1><p>${r ? `Acabaste com ${num(r.pts)} pontos. ` : ""}Feliz 2027!</p><ol>${t.map(linha).join("")}</ol>`;
}
// Classificação: os cinco primeiros e a tua linha, se não estiveres lá
function pontuacoes(d, r) {
  const t = Array.isArray(d.top) ? d.top.slice(0, 5) : [], sobe = r ? r.era - r.l : 0;
  const fora = r && !t.some(j => j.id === id) ? `<li class="salto">…</li>${linha({ id, av, nome, pts: r.pts, l: r.l })}` : "";
  const onde = !r ? "" : distancia(r);
  m.className = "pontos-lista"; m.innerHTML = `<h1>Pontuações</h1><ol>${t.map(linha).join("")}${fora}</ol><p>${onde}${r && r.pts && sobe > 0 ? ` <b>▲ Subiste ${num(sobe)} ${sobe === 1 ? "lugar" : "lugares"}</b>` : ""}</p>`;
}

const distancia = r => !r.pts ? "Ainda estás a zeros, mas há mais perguntas." : r.fr ? `${esc(r.fr)} está ${num(r.dif)} ${r.dif === 1 ? "ponto" : "pontos"} à tua frente` : "Vais à frente. Aguenta-te aí!";
// No iPhone, o teclado pode deixar a página puxada para cima
function assentar() { if (!/INPUT/.test((document.activeElement || {}).tagName)) window.scrollTo(0, 0); }
if (window.visualViewport) visualViewport.addEventListener("resize", () => setTimeout(assentar, 60));
document.addEventListener("focusout", () => setTimeout(assentar, 120));
$("#mudo").textContent = Toque.ligado() ? "🔊" : "🔇"; $("#mudo").onclick = () => { $("#mudo").textContent = Toque.alternar() ? "🔊" : "🔇"; };

// Fim da pergunta: se acertou, as opções todas, a certa e a que escolheu
function resultado(d, r) {
  const q = d.q, certo = !d.semPontos && r.resp && r.g > 0; m.className = "res";
  let topo; const eu = s => `<div class="sinal">${avatar(av)}${s ? `<b>${s}</b>` : ""}</div>`;
  if (d.semPontos) topo = `${eu()}<h1>${r.resp ? "Previsão guardada" : "Sem previsão"}</h1><p>Daqui a um ano logo se vê.</p>`;
  else if (!r.resp) { cor("errado"); topo = `${eu("✗")}<h1>Acabou o tempo</h1><p>Não chegaste a responder.</p>`; }
  else if (q.tipo === "numero") { const dif = +Math.abs(r.v - d.certa).toFixed(2); if (r.g >= 500) cor("certo"); topo = `${eu(dif ? "" : "✓")}<h1>${dif ? `Ao lado por ${num(dif)}` : "Em cheio!"}</h1><p class="ganho">+${num(r.g)}</p>`; }
  else if (certo) { cor("certo"); topo = `${eu("✓")}<h1>Certo!</h1><p class="ganho">+${num(r.g)}</p>`; }
  else { cor("errado"); topo = `${eu("✗")}<h1>Errado</h1><p>Fica para a próxima.</p>`; }
  let baixo = "";
  if (q.opcoes) baixo = `<ul>${ops(q, (o, i) => { const c = !d.semPontos && i === d.certa, eu = r.resp && i === r.v; return `<li class="${tom(q, i)} ${c || eu ? "" : "nao"} ${eu ? "eu" : ""} ${c ? "boa" : ""}"><i>${icone(q, i)}</i><span>${esc(o)}${eu ? "<small>A tua resposta</small>" : ""}</span>${c ? "<em>✓</em>" : eu && !d.semPontos ? "<em>✗</em>" : ""}</li>`; })}</ul>`;
  else if (q.tipo === "numero") { const u = (q.unidade === "%" ? "" : " ") + esc(q.unidade); baixo = `<dl>${r.resp ? `<div><dt>A tua resposta</dt><dd>${num(r.v)}${u}</dd></div>` : ""}<div><dt>Resposta certa</dt><dd>${num(d.certa)}${u}</dd></div></dl>`; }
  else if (r.resp) baixo = `<blockquote>${esc(r.v)}</blockquote>`;
  const fogo = d.semPontos || !q.opcoes ? "" : r.sg > 1 ? `<b class="fogo">🔥 ${num(r.sg)} certas seguidas</b>` : r.sa > 1 ? `<b>Perdeste a sequência de ${num(r.sa)}</b>` : "";
  const lugar = d.semPontos ? "" : d.ultima ? "<b>Olha para a TV: vem aí o pódio!</b>" : (r.pts ? `<b>${num(r.l)}.º lugar</b>` : "") + `<b>${distancia(r)}</b>`;
  m.innerHTML = `<div class="topres">${topo}<div class="linha">${fogo}${lugar}</div></div>${baixo}`;
  if (d.semPontos) r.resp && Toque.guardado(); else if (certo && q.tipo === "escolha") Toque.certo(+r.sg || 1); else if (certo) r.g >= 500 ? Toque.certo(1) : Toque.quase(); else Toque.errado();
  subir(m.querySelector(".ganho"), 0, +r.g || 0, 700, "+");
  if (navigator.vibrate && certo) navigator.vibrate([40, 60, 40]);
}
function enviada() {
  const q = S && S.q, v = resp && S && resp.k === S.k ? resp.v : null, u = q && q.unidade ? (q.unidade === "%" ? "" : " ") + esc(q.unidade) : "";
  msg("Resposta enviada", `Espera pelos outros<span class="pontos"><i>.</i><i>.</i><i>.</i></span>`);
  if (v != null) m.insertAdjacentHTML("afterbegin", q.opcoes ? `<div class="escolhi ${tom(q, v)}"><i>${icone(q, v)}</i><span>${esc(q.opcoes[v])}</span></div>` : `<div class="escolhi t1"><span>${typeof v === "number" ? num(v) + u : esc(v)}</span></div>`);
}
function responder(v) {
  if (resp && resp.k === S.k) return;
  resp = { t: "r", id, k: S.k, v, ms: Math.max(0, Math.round(dur - (fim - Date.now()))) };
  rede.enviar(resp); Toque.enviado(); if (document.activeElement) document.activeElement.blur(); if (navigator.vibrate) navigator.vibrate(30);
  enviada();
}
setInterval(() => {
  const f = Math.max(0, fim - Date.now()), b = $("#b"), l = $("#le");
  if (l) l.style.transform = `scaleX(${1 - f / dur})`;
  if (b) { b.style.transform = `scaleX(${f / dur})`; $("#rel").textContent = Math.ceil(f / 1000); if (!f) msg("Acabou o tempo", "Olha para a TV."); }
  else $("#rel").textContent = "";
  const a = $("#aviso"); if (!rede || (S && S.fase === "fim")) return a.hidden = true;
  const parado = Date.now() - (ultimo || inicio) > 9000; a.hidden = !parado;
  if (parado) a.textContent = ligados ? "Não encontro o jogo. Confirma o código e se a TV está ligada." : "Sem ligação. Vê se tens internet.";
}, 100);
setInterval(() => { if (rede && ligados && !ultimo) ola(); }, 2000);
document.addEventListener("click", e => { if (e.target.id === "aviso" && !ultimo && rede) { rede.fechar(); rede = null; entrada(); } });
entrada();
