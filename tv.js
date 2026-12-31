const $ = s => document.querySelector(s), m = $("#m");
const QS = RONDAS.flatMap((r, ri) => r.perguntas.map((q, i) => ({ ...q, ri, i, de: r.perguntas.length })));
const DUR = { escolha: 20000, numero: 30000, previsao: 20000, texto: 60000 }, LER = 5000, PODIO = 9500;
const CH = "a26-tv2", LET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
let G, rede, ligados = 0;
const novoJogo = () => ({ cod: Array.from(crypto.getRandomValues(new Uint8Array(5)), b => LET[b % LET.length]).join(""), fase: "lobby", qi: 0, js: {}, fora: [], ans: {}, res: {}, fim: 0, em: Date.now() });
const guardar = () => { try { localStorage.setItem(CH, JSON.stringify(G)); } catch {} };
try { const g = JSON.parse(localStorage.getItem(CH)); if (g && g.cod && QS[g.qi] && Date.now() - g.em < 8 * 36e5) G = g; } catch {}
G = G || novoJogo();

const q = () => QS[G.qi], k = () => `${G.fase}-${G.qi}`, respostas = () => G.ans[G.qi] || {};
const semPontos = x => x.tipo === "previsao" || x.tipo === "texto";
const ultima = () => G.qi === QS.length - 1;
// Classificação. antes = true dá a ordem que havia antes da última pergunta.
const tabela = antes => {
  const a = Object.entries(G.js).map(([id, j]) => ({ id, ...j, pts: j.pts - (antes ? G.res[id] || 0 : 0) })).sort((x, y) => y.pts - x.pts);
  a.forEach((j, i) => j.lugar = i && a[i - 1].pts === j.pts ? a[i - 1].lugar : i + 1); return a;
};

// Estado para os telemóveis
let ultSeq = 0;
function emitir() {
  if (!rede) return;
  ultSeq = Math.max(ultSeq + 1, Date.now());
  const x = q(), d = { t: "e", seq: ultSeq, k: k(), fase: G.fase, ids: Object.keys(G.js), fora: G.fora, n: x.i + 1, de: x.de, nome: RONDAS[x.ri].nome };
  const { tipo, texto, opcoes, unidade, decimal } = x;
  if (G.fase === "ronda") d.regra = RONDAS[x.ri].regra;
  if (G.fase === "l" || G.fase === "p") Object.assign(d, { dur: G.fase === "l" ? LER : DUR[tipo], falta: Math.max(0, G.fim - Date.now()) });
  if (G.fase === "l") d.q = { tipo, texto };
  if (G.fase === "p") { d.q = { tipo, texto, opcoes, unidade, decimal }; d.resp = Object.keys(respostas()); }
  if (G.fase === "r") Object.assign(d, { q: { tipo, texto, opcoes, unidade }, certa: x.certa, semPontos: semPontos(x) });
  if (G.fase !== "lobby") {
    const a = respostas(), t = tabela(), velha = {}; if (G.fase === "c") tabela(true).forEach(j => velha[j.id] = j.lugar);
    d.res = {};
    t.forEach((j, i) => {
      const o = d.res[j.id] = { pts: j.pts };
      if (G.fase === "r") Object.assign(o, { g: G.res[j.id] || 0, sg: j.sg || 0, resp: a[j.id] ? 1 : 0, v: a[j.id] ? a[j.id].v : null });
      if (G.fase === "c" || G.fase === "fim") o.l = j.lugar;
      if (G.fase === "c") { o.era = velha[j.id]; const f = t.slice(0, i).reverse().find(y => y.pts > j.pts); if (f) Object.assign(o, { fr: f.nome, dif: f.pts - j.pts }); }
    });
  }
  rede.enviar(d);
}
function receber(d) {
  const { id } = d; if (typeof id !== "string" || !/^[a-z0-9]{4,12}$/.test(id) || G.fora.includes(id)) return;
  if (d.t === "ola" && typeof d.nome === "string") {
    if (!Object.hasOwn(G.js, id)) {
      if (Object.keys(G.js).length >= 80) return;
      const base = d.nome.trim().slice(0, 16) || "Sem nome"; let n = base, i = 2; const usados = Object.values(G.js).map(j => j.nome.toLowerCase());
      while (usados.includes(n.toLowerCase())) n = `${base} ${i++}`;
      G.js[id] = { nome: n, pts: 0, sg: 0 }; guardar(); if (G.fase === "lobby") desenhar(); contar(); Som.entrou();
    }
    return emitir();
  }
  if (d.t === "r" && G.fase === "p" && d.k === k() && Object.hasOwn(G.js, id)) {
    const x = q(), a = G.ans[G.qi] = G.ans[G.qi] || {}; let v = d.v;
    if (a[id]) return;
    if (x.opcoes ? !(Number.isInteger(v) && v >= 0 && v < x.opcoes.length) : x.tipo === "numero" ? !Number.isFinite(v) : typeof v !== "string") return;
    if (typeof v === "string") v = v.slice(0, 90);
    a[id] = { v, ms: Math.min(DUR[x.tipo], Math.max(0, +d.ms || 0)) }; guardar(); contar();
    if (Object.keys(a).length >= Object.keys(G.js).length) setTimeout(() => { if (G.fase === "p" && q() === x) revelar(); }, 600);
    emitir();
  }
}
function contar() { const c = $("#cont"); if (!c) return; const n = Object.keys(respostas()).length; c.innerHTML = `<b>${n}</b>${n === 1 ? "resposta" : "respostas"}<small>de ${Object.keys(G.js).length}</small>`; }

function revelar() {
  const x = q(), a = respostas(); G.res = {};
  if (x.tipo === "escolha") for (const id in G.js) {
    const certo = a[id] && a[id].v === x.certa;
    if (a[id]) G.res[id] = certo ? Math.round(1000 - 500 * a[id].ms / DUR.escolha) : 0;
    G.js[id].sg = certo ? (G.js[id].sg || 0) + 1 : 0;
  }
  if (x.tipo === "numero") {
    const l = Object.entries(a).map(([id, r]) => ({ id, d: Math.abs(r.v - x.certa) })).sort((p, s) => p.d - s.d); let lugar = 0;
    l.forEach((r, i) => { if (i && r.d - l[i - 1].d > 1e-9) lugar = i; G.res[r.id] = [1000, 750, 500, 250][lugar] || 100; });
  }
  for (const id in G.res) if (G.js[id]) G.js[id].pts += G.res[id];
  ir("r"); Som.fimTempo(); if (!semPontos(x)) Som.certo();
}
function ir(f) {
  G.fase = f; const t = { l: LER, p: DUR[q().tipo], podio: PODIO }[f]; if (t) G.fim = Date.now() + t;
  guardar(); desenhar(true); emitir();
}
function seguinte() { if (ultima()) return ir("podio"); G.qi++; G.res = {}; ir(q().i === 0 ? "ronda" : "l"); }
function avancar() {
  if (G.fase === "lobby") { if (Object.keys(G.js).length) ir("ronda"); }
  else if (G.fase === "ronda") ir("l");
  else if (G.fase === "l") ir("p");
  else if (G.fase === "p") revelar();
  else if (G.fase === "r") semPontos(q()) ? seguinte() : ir("c");
  else if (G.fase === "c") seguinte();
  else if (G.fase === "podio") ir("fim");
}

// Ecrãs
function urlJogador() { const u = new URL("./", location.href); u.search = ""; u.searchParams.set("s", G.cod); const b = new URLSearchParams(location.search).get("broker"); if (b) u.searchParams.set("broker", b); return u.href; }
const figura = x => !x.imagem ? "" : /\.(jpe?g|png|webp|gif|svg)$/i.test(x.imagem) ? `<img src="${esc(x.imagem)}" alt="">` : `<span>${esc(x.imagem)}</span>`;
const pergunta = x => `<h2 class="perg">${esc(x.texto)}</h2>`;
const opcoes = (x, fim) => `<div class="tops">${x.opcoes.map((o, i) => `<div class="t${i} ${fim && x.certa != null && i !== x.certa ? "nao" : ""}"><i>${ICONES[i]}</i><span>${esc(o)}</span>${fim && i === x.certa ? "<em>✓</em>" : ""}</div>`).join("")}</div>`;
const unid = x => (x.unidade === "%" ? "" : " ") + esc(x.unidade);
const quem = a => Object.entries(a).filter(([id]) => G.js[id]).map(([id, r]) => ({ id, nome: G.js[id].nome, v: r.v }));

const ECRAS = {
  lobby() {
    const u = urlJogador(), qr = qrcode(0, "M"); qr.addData(u); qr.make(); const n = Object.entries(G.js);
    m.innerHTML = `<div class="sala"><div class="entrar"><div><p>Lê o QR com o telemóvel ou abre</p><p class="end">${esc(u.replace(/^https?:\/\//, "").replace(/\/?\?.*/, "")).replace(/([./])/g, "<wbr>$1")}</p></div><div><p>Código do jogo</p><p class="cod">${G.cod}</p></div></div><div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div></div>
      <div class="quem"><h1>Adeus 2026, Olá 2027</h1><p>${n.length ? `<b>${n.length}</b> ${n.length === 1 ? "jogador" : "jogadores"}. Clica num nome para o retirar.` : "À espera de jogadores…"}</p><div class="nomes ${n.length > 14 ? "muitos" : ""}">${n.map(([id, j]) => `<button data-id="${id}">${esc(j.nome)}</button>`).join("")}</div></div>`;
    m.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { delete G.js[b.dataset.id]; G.fora.push(b.dataset.id); guardar(); desenhar(); emitir(); });
  },
  ronda(x) { const r = RONDAS[x.ri]; m.innerHTML = `<div class="abre"><p class="selo">Ronda ${x.ri + 1} de ${RONDAS.length}</p><h1>${esc(r.nome)}</h1><p>${esc(r.regra)}</p></div>`; },
  l(x) { m.innerHTML = `<div class="abre"><p class="selo">Pergunta ${x.i + 1} de ${x.de}</p><h1 class="so">${esc(x.texto)}</h1></div><div class="barra"><div id="b"></div></div>`; },
  p(x) {
    m.innerHTML = `${pergunta(x)}<div class="meio"><div class="rel" id="rel"></div><div class="img">${figura(x)}</div><div class="cont" id="cont"></div></div>${x.opcoes ? opcoes(x) : `<p class="escreve">${x.tipo === "numero" ? `Escreve o teu palpite no telemóvel, em ${esc(x.unidade)}` : "Escreve no telemóvel. Aparece aqui para todos verem"}</p>`}`;
    contar();
  },
  r(x) {
    const a = quem(respostas());
    if (x.opcoes) {
      const n = x.opcoes.map((_, i) => a.filter(r => r.v === i).length), max = Math.max(1, ...n);
      m.innerHTML = `${pergunta(x)}<div class="graf">${n.map((c, i) => `<div class="${x.certa == null || i === x.certa ? "" : "nao"}"><b>${i === x.certa ? "✓ " : ""}${c}</b><p class="t${i}" style="height:${c / max * 68}%"></p><i class="t${i}">${ICONES[i]}</i></div>`).join("")}</div>${opcoes(x, true)}${x.nota ? `<p class="nota">${esc(x.nota)}</p>` : ""}`;
    } else if (x.tipo === "numero") {
      a.sort((p, s) => Math.abs(p.v - x.certa) - Math.abs(s.v - x.certa));
      m.innerHTML = `${pergunta(x)}<div class="num"><div><p>Resposta certa</p><p class="certo">${num(x.certa)}<small>${unid(x)}</small></p><p>${esc(x.nota || "")}</p></div><ol class="perto">${a.slice(0, 5).map(r => `<li><span>${esc(r.nome)}</span><span>${num(r.v)}</span><b>+${num(G.res[r.id] || 0)}</b></li>`).join("") || "<li>Ninguém respondeu.</li>"}</ol></div>`;
    } else m.innerHTML = `${pergunta(x)}<div class="frases ${a.length > 6 ? "muitas" : ""}">${a.map((r, i) => `<p class="t${i % 4}">${esc(r.v)}<b>${esc(r.nome)}</b></p>`).join("") || "Ninguém arriscou."}</div>`;
  },
  // As linhas começam na ordem antiga e trocam de lugar para a nova.
  c(x, novo) {
    const ant = tabela(true), t = tabela().slice(0, 5), pos = Object.fromEntries(ant.map((j, i) => [j.id, i])), velhos = Object.fromEntries(ant.map(j => [j.id, j.pts]));
    m.innerHTML = `<h1 class="tit">Classificação</h1><ol class="placar">${t.map((j, i) => `<li data-i="${i}" data-de="${velhos[j.id]}" data-a="${j.pts}" style="--p:${novo ? Math.min(pos[j.id], 5) : i}" class="${novo && pos[j.id] > 4 ? "longe" : ""}"><em>${j.lugar}</em><span>${esc(j.nome)}</span>${j.sg >= 3 ? `<small>🔥 ${j.sg} seguidas</small>` : ""}<b>${num(novo ? velhos[j.id] : j.pts)}</b></li>`).join("")}</ol>`;
    if (!novo) return;
    const li = [...m.querySelectorAll(".placar li")];
    setTimeout(() => {
      if (!li[0] || !li[0].isConnected) return; Som.sobe(); const t0 = performance.now();
      li.forEach(l => { l.style.setProperty("--p", l.dataset.i); l.classList.remove("longe"); });
      (function conta(t) { const f = Math.min(1, Math.max(0, (t - t0) / 900)); li.forEach(l => { const de = +l.dataset.de, a = +l.dataset.a; l.querySelector("b").textContent = num(Math.round(de + (a - de) * f)); }); if (f < 1) requestAnimationFrame(conta); })(t0);
    }, 900);
  },
  podio(x, novo) { podio(novo); },
  fim() { podio(false); }
};
let relogios = [];
function podio(animar) {
  const t = tabela(), quando = [6.4, 3.6, 1.2];
  const p = (i, h) => t[i] ? `<div class="${animar ? "sobe" : ""}" style="--q:${quando[i]}s"><b>${esc(t[i].nome)}</b><span>${num(t[i].pts)}</span><p class="${["t1", "t0", "t2"][i]}" style="height:${h}%">${["🥇", "🥈", "🥉"][i]}</p></div>` : "<div></div>";
  m.innerHTML = `<h1 class="tit">${animar ? "E quem ganhou foi…" : `Feliz 2027, ${esc(t[0] ? t[0].nome : "malta")}!`}</h1><div class="final ${t.length > 3 ? "" : "tres"}"><div class="podio">${p(1, 46)}${p(0, 62)}${p(2, 34)}</div>${t.length > 3 ? `<ol class="${animar ? "esconde" : ""}">${t.slice(3, 11).map(j => `<li><span>${j.lugar}. ${esc(j.nome)}</span><span>${num(j.pts)}</span></li>`).join("")}</ol>` : ""}</div>`;
  if (!animar) return;
  const em = (s, f) => relogios.push(setTimeout(f, s * 1000));
  [2, 1].forEach(i => t[i] && em(quando[i], () => Som.degrau(2 - i))); em(4.6, () => Som.rufo(1.8));
  em(quando[0], () => { Som.fanfarra(); confetes(); });
}
function desenhar(novo) {
  relogios.forEach(clearTimeout); relogios = [];
  const x = q(), dentro = !["lobby", "podio", "fim"].includes(G.fase), n = Object.keys(G.js).length;
  $("#h1").innerHTML = dentro && G.fase !== "ronda" ? `<b>${x.i + 1} de ${x.de}</b> · ${esc(RONDAS[x.ri].nome)}` : ""; $("#h2").innerHTML = dentro ? `Para entrar: <b>${G.cod}</b>` : "";
  $("#guarda").hidden = G.fase !== "fim";
  const av = $("#av"); av.hidden = G.fase === "fim"; av.disabled = G.fase === "lobby" && !n;
  av.textContent = { lobby: "Começar", ronda: "Vamos a isso", l: "Saltar", p: "Acabar já", r: semPontos(x) ? ultima() ? "Ver o pódio" : "Seguinte" : "Classificação", c: ultima() ? "Ver o pódio" : "Seguinte", podio: "Saltar" }[G.fase] || "";
  m.className = "f-" + G.fase; ECRAS[G.fase](x, novo);
  Som.musica({ lobby: "sala", ronda: "sala", p: "pergunta", fim: "sala" }[G.fase] || null);
}

// Confetes do vencedor
function confetes() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#festa"), g = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight, cores = ["#c9a7f5", "#f2c14e", "#ff8a70", "#86cdf0", "#f8efd8"], t0 = performance.now();
  const ps = Array.from({ length: 220 }, (_, i) => ({ x: i % 2 ? 0 : W, y: H * .75, vx: (i % 2 ? 1 : -1) * W * (.15 + Math.random() * .75), vy: -H * (.7 + Math.random() * .9), r: Math.random() * 6, s: H * (.008 + Math.random() * .012), c: cores[i % 5] }));
  let ant = t0;
  requestAnimationFrame(function passo(t) {
    const d = Math.min(.05, Math.max(0, (t - ant) / 1000)); ant = t; g.clearRect(0, 0, W, H); if (t - t0 > 7000) return;
    for (const p of ps) { p.vy += H * .9 * d; p.vx *= 1 - .9 * d; p.vy = Math.min(p.vy, H * .32); p.x += p.vx * d; p.y += p.vy * d; p.r += 5 * d; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 2 * Math.cos(p.r * 1.7), p.s, p.s * Math.cos(p.r * 1.7)); g.restore(); }
    requestAnimationFrame(passo);
  });
}

// Relógio
let ultS = -1;
setInterval(() => {
  if (!["l", "p", "podio"].includes(G.fase)) return;
  const f = Math.max(0, G.fim - Date.now()), s = Math.ceil(f / 1000);
  if (G.fase === "l") { const b = $("#b"); if (b) b.style.transform = `scaleX(${1 - f / LER})`; if (!f) ir("p"); return; }
  if (G.fase === "podio") { if (!f) ir("fim"); return; }
  const e = $("#rel"); if (e) { e.textContent = s; e.style.setProperty("--f", f / DUR[q().tipo]); e.classList.toggle("pouco", s <= 5); }
  if (s !== ultS) { ultS = s; if (s > 0 && s <= 5) Som.tique(); }
  if (Date.now() > G.fim + 1200) revelar();
}, 100);
setInterval(emitir, 2000);
const estado = () => $("#rede").textContent = ligados ? `Ligação: ${ligados} de 3` : "A ligar… precisa de internet";
function ligar() { if (rede) rede.fechar(); ligados = 0; estado(); rede = Rede(G.cod, "tv", receber, n => { ligados = n; estado(); emitir(); }); }

document.addEventListener("pointerdown", () => Som.acordar());
$("#av").onclick = e => { avancar(); e.target.blur(); };
document.addEventListener("keydown", e => { if (e.repeat || e.target.tagName === "BUTTON") return; if (e.code === "Space" || e.code === "ArrowRight") { e.preventDefault(); Som.acordar(); avancar(); } });
$("#som").onclick = e => { e.target.textContent = Som.alternar() ? "Música ligada" : "Música desligada"; };
$("#ecra").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
let conf = 0; $("#novo").onclick = e => { const b = e.target; if (G.fase !== "lobby" && !conf) { b.textContent = "Clica outra vez para apagar"; conf = setTimeout(() => { conf = 0; b.textContent = "Novo jogo"; }, 3000); return; } clearTimeout(conf); conf = 0; b.textContent = "Novo jogo"; G = novoJogo(); guardar(); desenhar(); ligar(); };
$("#guarda").onclick = () => { let s = "Previsões para 2027\n"; QS.forEach((x, i) => { if (!semPontos(x)) return; s += `\n${x.texto}\n`; for (const [id, v] of Object.entries(G.ans[i] || {})) if (G.js[id]) s += `- ${G.js[id].nome}: ${x.opcoes ? x.opcoes[v.v] : v.v}\n`; }); s += "\nClassificação\n" + tabela().map(j => `${j.lugar}. ${j.nome}: ${j.pts}`).join("\n") + "\n"; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/plain" })); a.download = "previsoes-2027.txt"; a.click(); };
ecraAceso(); desenhar(); ligar();
