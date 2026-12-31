// Liga a TV aos telemóveis por três serviços MQTT públicos ao mesmo tempo:
// se um falhar, os outros continuam a passar as mensagens.
window.Rede = function (codigo, papel, aoReceber, aoMudar) {
  const p = new URLSearchParams(location.search).get("broker");
  const local = p && /^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(p);
  const urls = local ? [p] : ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const base = "adeus2026-quiz/" + codigo + "/";
  const ouvir = base + (papel === "tv" ? "j" : "tv"), falar = base + (papel === "tv" ? "tv" : "j");
  const ligados = new Set();
  const clientes = urls.map((u, i) => {
    const c = mqtt.connect(u, { reconnectPeriod: 2500, connectTimeout: 8000, keepalive: 25, clean: true, clientId: "a26" + Math.random().toString(36).slice(2, 14) });
    c.on("connect", () => c.subscribe(ouvir, { qos: 0 }, e => { if (!e) { ligados.add(i); aoMudar(ligados.size); } }));
    c.on("close", () => { if (ligados.delete(i)) aoMudar(ligados.size); });
    c.on("error", () => {});
    c.on("message", (_, m) => { if (m.length > 60000) return; let d; try { d = JSON.parse(m.toString()); } catch { return; } if (d && typeof d === "object") aoReceber(d); });
    return c;
  });
  return { enviar(d) { const s = JSON.stringify(d); clientes.forEach(c => { if (c.connected) c.publish(falar, s, { qos: 0 }); }); }, fechar() { clientes.forEach(c => c.end(true)); } };
};
window.esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.num = n => { const [i, d] = String(+n || 0).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : ""); };
// Uma forma por opção: estrela, lua, raio e coração
window.ICONES = ["M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 17.8l-6.4 3.5L7 14.1l-5.3-5 7.2-.9z", "M9.6 1.8a10.4 10.4 0 1 0 12.6 12.9A8.6 8.6 0 0 1 9.6 1.8z", "M14.8 1L3.6 13.6h6.6L8 23l12.4-13.4h-7.1z", "M12 21.6C4.6 16 1.6 12.3 1.6 8.2A5.6 5.6 0 0 1 12 5.4a5.6 5.6 0 0 1 10.4 2.8c0 4.1-3 7.8-10.4 13.4z"].map(d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
// Nas perguntas de verdadeiro ou falso as formas são um visto e uma cruz
const VF = ["M9.3 20.2L1.6 12.5l3.3-3.3 4.4 4.4L19.1 3.8l3.3 3.3z", "M5.4 2.2L12 8.8l6.6-6.6 3.2 3.2-6.6 6.6 6.6 6.6-3.2 3.2-6.6-6.6-6.6 6.6-3.2-3.2L8.8 12 2.2 5.4z"].map(d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const ehVF = q => q.opcoes.length === 2 && q.opcoes[0] === "Verdadeiro";
window.tom = (q, i) => "t" + (ehVF(q) ? [2, 0][i] : i);
window.icone = (q, i) => (ehVF(q) ? VF : ICONES)[i];
const partir = s => typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("pt", { granularity: "grapheme" }).segment(s)].map(x => x.segment) : [...s].filter(c => c !== "\uFE0F");
window.figura = im => typeof im !== "string" || !im ? "" : /\.(jpe?g|png|webp|gif|svg)$/i.test(im) ? `<img class="foto" src="${esc(im)}" alt="">` : partir(im).slice(0, 2).map((e, i) => desenho(e, i ? "des dois" : "des")).join("");
// Ilustrações: cada emoji tem um ficheiro em lib/img. Se não houver, aparece o emoji normal.
window.AVATARES = [..."🦊🐼🐸🦄🦁🐯🐨🐵🐧🦉🐙🦖🐝🐷🐲🦩🐢🦥"];
window.desenho = (e, c = "") => `<img class="${c}" src="lib/img/${[...e].filter(x => x !== "\uFE0F").map(x => x.codePointAt(0).toString(16).padStart(4, "0")).join("-")}.webp" data-e="${esc(e)}" alt="" onerror="const s=document.createElement('span');s.className=this.className;s.textContent=this.dataset.e;this.replaceWith(s)">`;
window.avatar = n => desenho(AVATARES[n] || AVATARES[0], "av");
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
// Cena animada: de Viseu a Tondela, com um ciclista na Ecopista, o Caramulo e a roda-gigante com quem está a jogar
window.cena = (e, quem = []) => {
  if (!e.firstChild) e.innerHTML = `<div class="cena"><img class="pas" style="left:43.85%;top:22.8%" src="lib/pas.svg" alt=""><img class="pas" style="left:50%;top:19.5%" src="lib/pas.svg" alt=""><img class="pas" style="left:56.25%;top:21.4%" src="lib/pas.svg" alt=""><div class="roda"><img src="lib/roda.svg" alt="">${Array.from({ length: 8 }, (_, i) => `<div class="cab" style="--i:${i}"><div></div></div>`).join("")}</div><div class="bici"><img class="p1" src="lib/pneu.svg" alt=""><img class="p2" src="lib/pneu.svg" alt=""><img class="corpo" src="lib/bici.svg" alt=""><div class="cabeca"></div></div><img class="rua" src="lib/rua.svg" alt=""></div>`;
  const c = e.querySelector(".cabeca"), q = quem.length ? quem[quem.length - 1] : 0; if (c.dataset.a !== String(q)) { c.dataset.a = q; c.innerHTML = avatar(q); }
  e.querySelectorAll(".cab>div").forEach((c, i) => { const a = quem.length ? quem[i % quem.length] : -1; if (c.dataset.a !== String(a)) { c.dataset.a = a; c.innerHTML = a >= 0 ? avatar(a) : ""; } });
};
// Faz um número subir devagar até ao valor certo
window.subir = (e, de, a, ms = 800, antes = "") => {
  if (!e) return; const t0 = performance.now(), n = e._n = (e._n || 0) + 1; if (semMovimento.matches || de === a) return void (e.textContent = antes + num(a));
  (function passo(t) { if (e._n !== n) return; const f = Math.min(1, Math.max(0, (t - t0) / ms)); e.textContent = antes + num(Math.round(de + (a - de) * (1 - (1 - f) ** 3))); if (f < 1) requestAnimationFrame(passo); })(t0);
};
window.ecraAceso = async () => { try { await navigator.wakeLock.request("screen"); } catch {} };
document.addEventListener("visibilitychange", () => { if (!document.hidden) ecraAceso(); });
