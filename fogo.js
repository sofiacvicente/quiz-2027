// Fogo de artifício por cima da cidade e confetes para o vencedor.
window.Fogo = (() => {
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches, cores = ["#ffcf1a", "#ff4f8b", "#37d3c5", "#a97bff", "#ff8a3c", "#ffffff"];
  const c = document.querySelector("#fogo"), g = c.getContext("2d"), f = document.querySelector("#festa"), h = f.getContext("2d");
  let W, H, clarao = [], foguetes = [], faiscas = [], papel = [], cada = 0, prox = 0, ant = 0, anda = false;
  const medir = () => { W = c.width = f.width = innerWidth; H = c.height = f.height = innerHeight; }; medir(); addEventListener("resize", medir);
  const rnd = (a, b) => a + Math.random() * (b - a), uma = l => l[Math.floor(Math.random() * l.length)];
  const correr = () => { if (!anda) { anda = true; ant = performance.now(); requestAnimationFrame(passo); } };

  // O foguete sobe da cidade e só depois rebenta
  function rebentar(x = rnd(.06, .94) * W, y = rnd(.16, .6) * H) {
    if (parado || document.hidden || foguetes.length > 6) return;
    foguetes.push({ x: x + rnd(-.05, .05) * W, y: H * .92, x0: 0, a: x, b: y, t: 0, d: rnd(.7, 1.05) }); foguetes.at(-1).x0 = foguetes.at(-1).x; correr();
  }
  function abrir(x, y) {
    if (faiscas.length > 700) return;
    const cor = uma(cores), cor2 = uma(cores), v = H * rnd(.42, .7), n = 96; clarao.push({ x, y, t: 0, cor });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.06, .06), k = [1, .74, .42][i % 3]; faiscas.push({ x, y, vx: Math.cos(a) * v * k * rnd(.88, 1), vy: Math.sin(a) * v * k * rnd(.88, 1), t: 0, d: rnd(1.1, 1.9), cor: k < .5 ? cor2 : cor }); }
    correr();
  }
  function confetes() {
    if (parado) return;
    for (let i = 0; i < 220; i++) { const e = i % 2; papel.push({ x: e ? 0 : W, y: H * .75, vx: (e ? 1 : -1) * W * rnd(.15, .9), vy: -H * rnd(.7, 1.6), r: rnd(0, 6), s: H * rnd(.009, .021), cor: cores[i % 6] }); }
    correr();
  }
  function passo(t) {
    const d = Math.min(.04, Math.max(0, (t - ant) / 1000)); ant = t;
    if (cada && t > prox) { prox = t + cada * rnd(.6, 1.4); rebentar(); }
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; const L = Math.max(2, H / 260);
    for (const p of clarao) { p.t += d; const k = p.t / .35; if (k >= 1) continue; const r = H * .3 * (.5 + k / 2), z = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); z.addColorStop(0, p.cor); z.addColorStop(1, "#0000"); g.globalAlpha = .5 * (1 - k); g.fillStyle = z; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
    clarao = clarao.filter(p => p.t < .35); g.lineWidth = L;
    foguetes = foguetes.filter(p => {
      p.t += d; const k = Math.min(1, p.t / p.d), s = 1 - (1 - k) ** 2, x = p.x0 + (p.a - p.x0) * s, y = H * .92 + (p.b - H * .92) * s;
      g.globalAlpha = .9; g.strokeStyle = "#ffe7a3"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (p.a - p.x0) * .05 * (1 - k), y + H * .07 * (1 - k) + 2); g.stroke();
      if (k === 1) abrir(p.a, p.b); return k < 1;
    });
    faiscas = faiscas.filter(p => (p.t += d) < p.d);
    for (const p of faiscas) {
      p.vx *= 1 - 2.4 * d; p.vy = p.vy * (1 - 2.4 * d) + H * .13 * d; p.x += p.vx * d; p.y += p.vy * d;
      g.globalAlpha = Math.min(1, 1.6 * (1 - p.t / p.d)); g.strokeStyle = p.cor; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .17, p.y - p.vy * .17); g.stroke();
    }
    g.globalAlpha = 1; h.clearRect(0, 0, W, H); papel = papel.filter(p => p.y < H * 1.1);
    for (const p of papel) { p.vx *= 1 - .9 * d; p.vy = Math.min(p.vy + H * .9 * d, H * .3); p.x += p.vx * d; p.y += p.vy * d; p.r += 5 * d; h.save(); h.translate(p.x, p.y); h.rotate(p.r); h.scale(1, Math.cos(p.r * 1.7)); h.fillStyle = p.cor; h.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); h.restore(); }
    if (cada || clarao.length || foguetes.length || faiscas.length || papel.length) requestAnimationFrame(passo); else anda = false;
  }
  return { rebentar, confetes, ritmo(ms) { if (parado) return; cada = ms; if (ms) { prox = Math.min(prox || Infinity, performance.now() + ms); correr(); } } };
})();
