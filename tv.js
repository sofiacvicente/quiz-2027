const $ = s => document.querySelector(s), m = $("#m");
const QS = RONDAS.flatMap((r, ri) => r.perguntas.map((q, i) => ({ ...q, ...(q.tipo === "vf" ? { tipo: "escolha", opcoes: ["Verdadeiro", "Falso"], certa: q.certa ? 0 : 1 } : {}), ri, i, de: r.perguntas.length })));
const TEMPO = { escolha: 20000, numero: 30000, previsao: 20000, texto: 60000 }, LER = 5000, VER = 8000;
// Tempo e multiplicador da ronda, se ela os tiver
const dura = x => (RONDAS[x.ri].segundos || 0) * 1000 || TEMPO[x.tipo], vezes = x => RONDAS[x.ri].vezes || 1;
const CH = new URLSearchParams(location.search).get("jogo") === "1" ? "a26-tv3" : "a26-tv4", LET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
let G, rede, ligados = 0;
const novoJogo = () => ({ cod: Array.from(crypto.getRandomValues(new Uint8Array(5)), b => LET[b % LET.length]).join(""), fase: "lobby", qi: 0, js: {}, fora: [], ans: {}, res: {}, fim: 0, em: Date.now() });
const guardar = () => { try { localStorage.setItem(CH, JSON.stringify(G)); } catch {} };
try { const g = JSON.parse(localStorage.getItem(CH)); if (g && g.cod && QS[g.qi] && Date.now() - g.em < 8 * 36e5) G = g; } catch {}
G = G || novoJogo(); guardar();

const q = () => QS[G.qi], k = () => `${G.fase}-${G.qi}${G.fase === "podio" ? "-" + G.rev : ""}`, respostas = () => G.ans[G.qi] || {};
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
  if (G.fase === "l" || G.fase === "p") Object.assign(d, { dur: G.fase === "l" ? LER : dura(x), falta: Math.max(0, G.fim - Date.now()) });
  if (G.fase === "l") d.q = { tipo, texto };
  if (G.fase === "p") { d.q = { tipo, texto, opcoes, unidade, decimal }; d.resp = Object.keys(respostas()); }
  if (G.fase === "r") Object.assign(d, { q: { tipo, texto, opcoes, unidade }, certa: x.certa, semPontos: semPontos(x), ultima: ultima() });
  if (vezes(x) > 1) d.vezes = vezes(x);
  if (G.fase !== "lobby") {
    const a = respostas(), t = tabela(), velha = {}; if (G.fase === "c") tabela(true).forEach(j => velha[j.id] = j.lugar);
    if (G.fase === "podio") d.prox = Math.min(t.length, G.rev);
    d.res = {}; if (G.fase === "c" || G.fase === "fim") d.top = t.slice(0, G.fase === "c" ? 5 : 80).map(j => ({ id: j.id, nome: j.nome, av: j.av, pts: j.pts, l: j.lugar }));
    t.forEach((j, i) => {
      const o = d.res[j.id] = { pts: j.pts, sg: j.sg || 0 };
      if (G.fase === "r") Object.assign(o, { g: G.res[j.id] || 0, sa: j.sa || 0, resp: a[j.id] ? 1 : 0, v: a[j.id] ? a[j.id].v : null });
      if (["r", "c", "fim"].includes(G.fase) || G.fase === "podio" && i < 3 && i >= G.rev) o.l = j.lugar;
      if (G.fase === "c") o.era = velha[j.id];
      if (G.fase === "c" || G.fase === "r") { const f = t.slice(0, i).reverse().find(y => y.pts > j.pts); if (f) Object.assign(o, { fr: f.nome, dif: f.pts - j.pts }); }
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
      G.js[id] = { nome: n, pts: 0, sg: 0, av: Number.isInteger(d.av) && AVATARES[d.av] ? d.av : 0 }; guardar(); if (G.fase === "lobby") desenhar(); contar(); Som.entrou(); Fogo.rebentar();
    }
    return emitir();
  }
  if (d.t === "r" && G.fase === "p" && d.k === k() && Object.hasOwn(G.js, id)) {
    const x = q(), a = G.ans[G.qi] = G.ans[G.qi] || {}; let v = d.v;
    if (a[id]) return;
    if (x.opcoes ? !(Number.isInteger(v) && v >= 0 && v < x.opcoes.length) : x.tipo === "numero" ? !Number.isFinite(v) : typeof v !== "string") return;
    if (typeof v === "string") v = v.slice(0, 90);
    a[id] = { v, ms: Math.min(dura(x), Math.max(0, +d.ms || 0)) }; guardar(); contar();
    if (Object.keys(a).length >= Object.keys(G.js).length) setTimeout(() => { if (G.fase === "p" && q() === x) revelar(); }, 600);
    emitir();
  }
}
let nResp = 0;
function contar() { const c = $("#cont"); if (!c) return; const n = Object.keys(respostas()).length; c.innerHTML = `<b>${n}</b>${n === 1 ? "resposta" : "respostas"}<small>de ${Object.keys(G.js).length}</small>`; if (n > nResp) c.firstChild.classList.add("salta"); nResp = n; }

function revelar() {
  const x = q(), a = respostas(); G.res = {};
  if (x.tipo === "escolha") for (const id in G.js) {
    const certo = a[id] && a[id].v === x.certa;
    if (a[id]) G.res[id] = certo ? Math.round(vezes(x) * (1000 - 500 * a[id].ms / dura(x))) : 0;
    G.js[id].sa = G.js[id].sg || 0; G.js[id].sg = certo ? G.js[id].sa + 1 : 0;
  }
  if (x.tipo === "numero") {
    const l = Object.entries(a).map(([id, r]) => ({ id, d: Math.abs(r.v - x.certa) })).sort((p, s) => p.d - s.d); let lugar = 0;
    l.forEach((r, i) => { if (i && r.d - l[i - 1].d > 1e-9) lugar = i; G.res[r.id] = vezes(x) * ([1000, 750, 500, 250][lugar] || 100); });
  }
  for (const id in G.res) if (G.js[id]) G.js[id].pts += G.res[id];
  ir("r"); Som.fimTempo(); if (!semPontos(x)) Som.certo();
}
function ir(f) {
  G.fase = f; const t = { l: LER, p: dura(q()), r: VER }[f]; if (f === "podio") G.rev = 3; if (t) G.fim = Date.now() + t;
  guardar(); desenhar(true); emitir();
}
function seguinte() { if (ultima()) return ir("podio"); G.qi++; G.res = {}; ir(q().i === 0 ? "ronda" : "l"); }
function avancar() {
  if (G.fase === "lobby") { if (Object.keys(G.js).length) ir("ronda"); }
  else if (G.fase === "ronda") ir("l");
  else if (G.fase === "l") ir("p");
  else if (G.fase === "p") revelar();
  else if (G.fase === "r") semPontos(q()) || ultima() ? seguinte() : ir("c");
  else if (G.fase === "c") seguinte();
  else if (G.fase === "podio") vez && !vez.pausa ? mostrarLugar() : proximoLugar();
}

// Ecrãs
function urlJogador() { const u = new URL("./", location.href); u.search = ""; u.searchParams.set("s", G.cod); const b = new URLSearchParams(location.search).get("broker"); if (b) u.searchParams.set("broker", b); return u.href; }
const pergunta = x => `<h2 class="perg">${esc(x.texto)}</h2>`;
const opcoes = (x, fim) => `<div class="tops">${x.opcoes.map((o, i) => `<div class="${tom(x, i)} ${fim && x.certa != null && i !== x.certa ? "nao" : ""}"><i>${icone(x, i)}</i><span>${esc(o)}</span>${fim && i === x.certa ? "<em>✓</em>" : ""}</div>`).join("")}</div>`;
const unid = x => (x.unidade === "%" ? "" : " ") + esc(x.unidade);
const quem = a => Object.entries(a).filter(([id]) => G.js[id]).map(([id, r]) => ({ id, nome: G.js[id].nome, av: G.js[id].av, v: r.v }));

const ECRAS = {
  lobby() {
    const u = urlJogador(), qr = qrcode(0, "M"); qr.addData(u); qr.make(); const n = Object.entries(G.js);
    m.innerHTML = `<div class="sala"><div class="entrar"><div><p>Lê o QR com o telemóvel ou abre</p><p class="end">${esc(u.replace(/^https?:\/\//, "").replace(/\/?\?.*/, "")).replace(/([./])/g, "<wbr>$1")}</p></div><div><p>Código do jogo</p><p class="cod">${G.cod}</p></div></div><div class="qr">${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div></div>
      <div class="quem"><h1>Adeus 2026, Olá 2027</h1><p>${n.length ? `<b>${n.length}</b> ${n.length === 1 ? "jogador" : "jogadores"}. Clica num nome para o retirar.` : "À espera de jogadores…"}</p><div class="nomes ${n.length > 20 ? "muitos" : n.length > 9 ? "varios" : ""}">${n.map(([id, j]) => `<button data-id="${id}">${avatar(j.av)}<span>${esc(j.nome)}</span></button>`).join("")}</div></div>`;
    m.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { delete G.js[b.dataset.id]; G.fora.push(b.dataset.id); guardar(); desenhar(); emitir(); });
  },
  ronda(x) { const r = RONDAS[x.ri]; m.innerHTML = `<div class="abre">${r.imagem ? desenho(r.imagem, "capa") : ""}<div><p class="selo">Ronda ${x.ri + 1} de ${RONDAS.length}</p><h1>${esc(r.nome)}</h1><p>${esc(r.regra)}</p></div></div>`; },
  l(x) { m.innerHTML = `<div class="abre le"><p class="selo">Pergunta ${x.i + 1} de ${x.de}</p><h1 class="so">${esc(x.texto)}</h1></div><div class="barra"><div id="b"></div></div>`; },
  p(x) {
    m.innerHTML = `${pergunta(x)}<div class="meio"><div class="rel" id="rel"></div><div class="img">${figura(x.imagem)}</div><div class="cont" id="cont"></div></div>${x.opcoes ? opcoes(x) : `<p class="escreve">${x.tipo === "numero" ? `Escreve o teu palpite no telemóvel, em ${esc(x.unidade)}` : "Escreve no telemóvel. Aparece aqui para todos verem"}</p>`}`;
    contar();
  },
  r(x) {
    const a = quem(respostas());
    if (x.opcoes) {
      const n = x.opcoes.map((_, i) => a.filter(r => r.v === i).length), max = Math.max(1, ...n);
      m.innerHTML = `${pergunta(x)}<div class="graf">${n.map((c, i) => `<div class="${x.certa == null || i === x.certa ? "" : "nao"}"><b>${i === x.certa ? "✓ " : ""}${c}</b><p class="${tom(x, i)}" style="height:${c / max * 68}%"></p><i class="${tom(x, i)}">${icone(x, i)}</i></div>`).join("")}</div>${opcoes(x, true)}${x.nota ? `<p class="nota">${esc(x.nota)}</p>` : ""}`;
    } else if (x.tipo === "numero") {
      a.sort((p, s) => Math.abs(p.v - x.certa) - Math.abs(s.v - x.certa));
      m.innerHTML = `${pergunta(x)}<div class="num"><div><p>Resposta certa</p><p class="certo">${num(x.certa)}<small>${unid(x)}</small></p><p>${esc(x.nota || "")}</p></div><ol class="perto">${a.slice(0, 5).map(r => `<li>${avatar(r.av)}<span>${esc(r.nome)}</span><span>${num(r.v)}</span><b>+${num(G.res[r.id] || 0)}</b></li>`).join("") || "<li>Ninguém respondeu.</li>"}</ol></div>`;
    } else m.innerHTML = `${pergunta(x)}<div class="frases ${a.length > 9 ? "muitas mais" : a.length > 6 ? "muitas" : ""}">${a.map((r, i) => `<div class="t${i % 4}">${avatar(r.av)}<p>${esc(r.v)}<b>${esc(r.nome)}</b></p></div>`).join("") || "Ninguém arriscou."}</div>`;
  },
  // As linhas começam na ordem antiga e trocam de lugar para a nova.
  c(x, novo) {
    const ant = tabela(true), t = tabela().slice(0, 5), pos = Object.fromEntries(ant.map((j, i) => [j.id, i])), velhos = Object.fromEntries(ant.map(j => [j.id, j.pts]));
    m.innerHTML = `<h1 class="tit">Classificação</h1><ol class="placar">${t.map((j, i) => `<li data-i="${i}" data-de="${velhos[j.id]}" data-a="${j.pts}" style="--p:${novo ? Math.min(pos[j.id], 5) : i}" class="${novo && pos[j.id] > 4 ? "longe" : ""}"><em>${j.lugar}</em>${avatar(j.av)}<span>${esc(j.nome)}</span>${j.sg >= 3 ? `<small>🔥 ${j.sg} seguidas</small>` : ""}<b>${num(novo ? velhos[j.id] : j.pts)}</b></li>`).join("")}</ol>`;
    if (!novo) return;
    const li = [...m.querySelectorAll(".placar li")];
    setTimeout(() => {
      if (!li[0] || !li[0].isConnected) return; Som.sobe();
      li.forEach(l => { l.style.setProperty("--p", l.dataset.i); l.classList.remove("longe"); subir(l.querySelector("b"), +l.dataset.de, +l.dataset.a, 1000); });
    }, 900);
  },
  podio() { podio(); },
  // Classificação de toda a gente, em mais ou menos colunas conforme quantos são
  fim() {
    const t = tabela(), n = t.length, col = n <= 6 ? 1 : n <= 14 ? 2 : n <= 27 ? 3 : n <= 48 ? 4 : 5;
    m.innerHTML = `<h1 class="tit">${parabens(t)}</h1><ol class="todos c${col}" style="--c:${col};--l:${Math.max(1, Math.ceil(n / col))}">${t.map((j, i) => `<li class="${j.lugar <= 3 ? "m" + (j.lugar - 1) : ""}" style="--n:${Math.min(i, 24)}"><em>${j.lugar}</em>${avatar(j.av)}<span>${esc(j.nome)}</span><b>${num(j.pts)}</b></li>`).join("")}</ol>`;
  }
};
let relogios = [];
// Pódio, um lugar de cada vez: foco no degrau, rufo, silhuetas e só depois o nome.
// G.rev é o último lugar já mostrado (3 = ainda nenhum, 0 = o vencedor).
const SUSPENSE = [7000, 4600, 3800];
let vez = null;
// "Sofia ganhou! Feliz 2027 a todos!", com os nomes todos se houver empate
function parabens(t) {
  const v = t.filter(j => j.lugar === 1).slice(0, 3).map(j => j.nome), nomes = v.length > 2 ? `${v[0]}, ${v[1]} e ${v[2]}` : v.join(" e ");
  return `${nomes ? `<span class="${nomes.length > 22 ? "longo" : ""}">${esc(nomes)} ${v.length > 1 ? "ganharam" : "ganhou"}!</span>` : ""}<small>Feliz 2027 a todos!</small>`;
}
function podio() {
  const t = tabela(), altura = [52, 39, 30];
  const degrau = i => {
    if (!t[i]) return "<div></div>"; const visto = i >= G.rev;
    return `<div class="lugar ${visto ? "" : "tapado"}" data-i="${i}"><i class="foco"></i>${i ? "" : desenho("👑", "coroa")}<div class="cara">${avatar(visto ? t[i].av : 0)}</div><b>${visto ? esc(t[i].nome) : "???"}</b><p class="m${i}" style="--h:${altura[i]}%"><strong>${t[i].lugar}</strong><span>${num(t[i].pts)}</span></p></div>`;
  };
  m.innerHTML = `<h1 class="tit">${G.rev ? "E agora, o pódio…" : parabens(t)}</h1><div class="podio">${degrau(1)}${degrau(0)}${degrau(2)}</div>`;
  vez = { i: Math.min(t.length, G.rev), pausa: true }; $("#av").textContent = "Continuar";
  relogios.push(setTimeout(proximoLugar, 1400));
}
function proximoLugar() {
  relogios.forEach(clearTimeout); relogios = [];
  if (!vez || !vez.i) return ir("fim");
  const i = vez.i - 1, t = tabela(), dur = SUSPENSE[i], el = m.querySelector(`[data-i="${i}"]`), cara = el.querySelector(".cara"), t0 = performance.now();
  vez = { i, pausa: false }; $("#av").textContent = "Mostrar já";
  m.querySelector(".tit").textContent = i ? `Em ${t[i].lugar}.º lugar…` : t[1] && t[1].lugar === 1 ? "E também em 1.º lugar…" : "E quem ganhou foi…";
  document.body.classList.add("luzes"); el.style.setProperty("--s", dur + "ms"); void el.offsetWidth; el.classList.add("agora"); Som.suspense(dur / 1000, !i);
  // silhuetas ao acaso, cada vez mais devagar, para não dar pistas
  let ant = -1;
  (function troca() {
    const f = (performance.now() - t0) / dur; if (f > .94) return; let n; do n = Math.floor(Math.random() * AVATARES.length); while (n === ant); ant = n; cara.innerHTML = avatar(n);
    relogios.push(setTimeout(troca, 75 + 480 * f ** 3));
  })();
  relogios.push(setTimeout(mostrarLugar, dur + 550));
}
function mostrarLugar() {
  relogios.forEach(clearTimeout); relogios = []; if (!vez || vez.pausa) return;
  const { i } = vez, t = tabela(), j = t[i], el = m.querySelector(`[data-i="${i}"]`); vez = { i, pausa: true }; $("#av").textContent = i ? "Continuar" : "Ver classificação";
  Som.calar(); document.body.classList.remove("luzes"); 
  // o degrau sobe logo até ao topo, mesmo que alguém tenha acelerado
  const p = el.querySelector("p"), agora = p.offsetHeight; p.style.transition = "none"; p.style.height = agora + "px"; void p.offsetHeight; p.style.transition = "height .3s cubic-bezier(.2,.9,.3,1.1)"; p.style.height = "var(--h)";
  el.querySelector(".cara").innerHTML = avatar(j.av); el.querySelector("b").textContent = j.nome;
  el.classList.remove("tapado", "agora"); el.classList.add("revelado"); subir(el.querySelector("p span"), 0, j.pts, 900);
  if (i) { Som.degrau(2 - i); Fogo.rebentar(); Fogo.rebentar(); } else { m.querySelector(".tit").innerHTML = parabens(t); Som.fanfarra(); Fogo.confetes(); Fogo.ritmo(500); }
  G.rev = i; guardar(); emitir();
  relogios.push(setTimeout(proximoLugar, i ? 2800 : 8000));
}
function desenhar(novo) {
  cena($(".cidade"), Object.values(G.js).slice(-8).map(j => j.av || 0));
  relogios.forEach(clearTimeout); relogios = []; vez = null; document.body.classList.remove("luzes"); Som.calar();
  const x = q(), dentro = !["lobby", "podio", "fim"].includes(G.fase), n = Object.keys(G.js).length;
  $("#h1").innerHTML = dentro && G.fase !== "ronda" ? `<b>${x.i + 1} de ${x.de}</b> · ${esc(RONDAS[x.ri].nome)}${vezes(x) > 1 ? ` <em class="dobro">pontos ×${vezes(x)}</em>` : ""}` : ""; $("#h2").innerHTML = dentro ? `Para entrar: <b>${G.cod}</b>` : "";
  $("#guarda").hidden = G.fase !== "fim"; $("#guarda").textContent = QS.some(semPontos) ? "Guardar previsões" : "Guardar classificação";
  const av = $("#av"); av.hidden = G.fase === "fim"; av.disabled = G.fase === "lobby" && !n;
  av.textContent = { lobby: "Começar", ronda: "Vamos a isso", l: "Saltar", p: "Acabar já", r: ultima() ? "Ver o pódio" : semPontos(x) ? "Seguinte" : "Classificação", c: ultima() ? "Ver o pódio" : "Seguinte", podio: "Continuar" }[G.fase] || "";
  const pintar = () => { document.body.dataset.fase = G.fase; m.className = "f-" + G.fase; ECRAS[G.fase](q(), novo); };
  if (novo && document.startViewTransition && !document.hidden) {
    const v = document.startViewTransition(pintar); v.ready.catch(() => {}); v.finished.catch(() => {}); setTimeout(() => v.skipTransition(), 900);
  } else pintar();
  Som.musica({ lobby: "sala", ronda: "sala", l: "leitura", p: "pergunta", r: "base", c: "placar", fim: "fim" }[G.fase] || null); Fogo.ritmo({ lobby: 2200, ronda: 2200, l: 3500, p: 5000, r: 3500, c: 2600, fim: 900 }[G.fase] || 0);
}

// Relógio
let ultS = -1;
setInterval(() => {
  if (!["l", "p", "r"].includes(G.fase)) return;
  const f = Math.max(0, G.fim - Date.now()), s = Math.ceil(f / 1000);
  if (G.fase === "l") { const b = $("#b"); if (b) b.style.transform = `scaleX(${1 - f / LER})`; if (!f) ir("p"); return; }
  if (G.fase === "r") { if (!f && !semPontos(q()) && !ultima()) ir("c"); return; }
  Som.tensao(1 - f / dura(q()));
  const e = $("#rel"); if (e) { e.textContent = s; e.style.setProperty("--f", f / dura(q())); e.classList.toggle("pouco", s <= 5); }
  if (s !== ultS) { ultS = s; if (s > 0 && s <= 5) Som.tique(); }
  if (Date.now() > G.fim + 1200) revelar();
}, 100);
setInterval(emitir, 2000);
const estado = () => $("#rede").textContent = ligados ? "Ligado" : "A ligar… precisa de internet";
function ligar() { if (rede) rede.fechar(); ligados = 0; estado(); rede = Rede(G.cod, "tv", receber, n => { ligados = n; estado(); emitir(); }); }

// O browser só deixa tocar música depois do primeiro clique na página
let mudo = true, primeira = false;
const rotulo = () => { const b = $("#som"); b.textContent = mudo ? "🎵 Ligar música" : ["Música ligada", "Só efeitos", "Sem som"][Som.modo()]; b.classList.toggle("chama", mudo); };
function acordar() { Som.acordar(); if (mudo) { mudo = false; primeira = true; rotulo(); } else primeira = false; }
document.addEventListener("pointerdown", acordar); Som.pronto(() => { mudo = false; rotulo(); }); rotulo();
$("#av").onclick = e => { avancar(); e.target.blur(); };
document.addEventListener("keydown", e => { if (e.repeat || e.target.tagName === "BUTTON") return; if (e.code === "Space" || e.code === "ArrowRight") { e.preventDefault(); acordar(); avancar(); } });
$("#som").onclick = () => { if (primeira) return; Som.alternar(); rotulo(); };
$("#passar").onclick = () => { if (!primeira) Som.passar(); };
$("#minhas").onclick = () => $("#fich").click();
$("#fich").onchange = e => { if (!e.target.files.length) return; const n = Som.escolher(e.target.files); $("#minhas").textContent = `Minhas músicas (${n})`; e.target.value = ""; };
// Ecrã inteiro: o botão diz sempre o que vai fazer
const cheio = () => document.fullscreenElement || document.webkitFullscreenElement;
const comF11 = () => !cheio() && innerHeight >= screen.height - 1 && innerWidth >= screen.width - 1;
function rotuloEcra() { $("#ecra").textContent = cheio() ? "Sair do ecrã inteiro" : comF11() ? "Sair: carrega em F11" : "Ecrã inteiro"; }
$("#ecra").onclick = async () => {
  if (comF11()) return rotuloEcra();
  const d = document, r = d.documentElement, f = cheio() ? d.exitFullscreen || d.webkitExitFullscreen : r.requestFullscreen || r.webkitRequestFullscreen;
  try { await f.call(cheio() ? d : r); } catch {} rotuloEcra();
};
["fullscreenchange", "webkitfullscreenchange", "resize"].forEach(e => addEventListener(e, () => setTimeout(rotuloEcra, 60))); rotuloEcra();
$("#ecra").hidden = !(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
// Larga o botão depois do clique, para a barra de espaço avançar o jogo e não voltar a carregar nele
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (b) b.blur(); });
let conf = 0; $("#novo").onclick = e => { const b = e.target; if (G.fase !== "lobby" && !conf) { b.textContent = "Apagar mesmo?"; conf = setTimeout(() => { conf = 0; b.textContent = "Novo jogo"; }, 3000); return; } clearTimeout(conf); conf = 0; b.textContent = "Novo jogo"; G = novoJogo(); guardar(); desenhar(); ligar(); };
$("#guarda").onclick = () => { const pr = QS.some(semPontos); let s = pr ? "Previsões para 2027\n" : "Adeus 2026, Olá 2027\n"; QS.forEach((x, i) => { if (!semPontos(x)) return; s += `\n${x.texto}\n`; for (const [id, v] of Object.entries(G.ans[i] || {})) if (G.js[id]) s += `- ${G.js[id].nome}: ${x.opcoes ? x.opcoes[v.v] : v.v}\n`; }); s += "\nClassificação\n" + tabela().map(j => `${j.lugar}. ${j.nome}: ${j.pts}`).join("\n") + "\n"; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/plain" })); a.download = pr ? "previsoes-2027.txt" : "classificacao-2027.txt"; a.click(); };
QS.forEach(x => { const d = document.createElement("div"); d.innerHTML = figura(x.imagem); });
ecraAceso(); desenhar(); ligar();
