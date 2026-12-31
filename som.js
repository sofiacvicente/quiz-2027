// Música e efeitos da TV, feitos na hora com o Web Audio (sem ficheiros de som).
window.Som = (() => {
  let ac, mestre, ruido, ligado = true, faixa = null, passo = 0, prox = 0;
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function acordar() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    ac = new AudioContext(); mestre = ac.createGain(); mestre.gain.value = ligado ? 1 : 0; mestre.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prox = ac.currentTime + .05;
  }
  function nota(n, t, dur, vol, tipo = "triangle") {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = hz(n);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(mestre); o.start(t); o.stop(t + dur + .02);
  }
  function bombo(t, vol = .3) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g).connect(mestre); o.start(t); o.stop(t + .2);
  }
  function prato(t, vol = .05, dur = .05, corte = 7000) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = "highpass"; f.frequency.value = corte;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(mestre); s.start(t); s.stop(t + dur + .02);
  }

  // Cada faixa toca oito passos por compasso e volta ao início.
  const FAIXAS = {
    sala: { bpm: 104, compassos: [[41, [65, 69, 72, 76]], [38, [62, 65, 69, 72]], [43, [62, 67, 70, 74]], [36, [64, 67, 70, 74]]], toca(t, p, c, s) {
      const [b, ac4] = c, ordem = [0, 2, 3, 1, 2, 0, 3, 2];
      if (p === 0 || p === 3 || p === 6) nota(b, t, .34, .2);
      nota(ac4[ordem[p]] + 12, t + (p % 2 ? s * .18 : 0), .22, .05);
      if (p === 2 || p === 5) ac4.slice(1).forEach(n => nota(n, t, .16, .035, "square"));
      if (p % 4 === 0) bombo(t, .2); if (p % 2) prato(t + s * .18, .03);
      if (p === 4) prato(t, .06, .12, 2500);
    } },
    pergunta: { bpm: 126, compassos: [[38, [62, 65, 69]], [38, [62, 65, 70]], [34, [62, 65, 70]], [33, [61, 64, 69]]], toca(t, p, c) {
      const [b, tr] = c;
      nota(b + (p % 4 === 3 ? 12 : 0), t, .15, .15, "triangle");
      if ([0, 3, 5].includes(p)) tr.forEach(n => nota(n, t, .13, .035, "square"));
      nota(tr[p % 3] + 12, t, .1, .035);
      if (p % 2 === 0) bombo(t, .17); prato(t, p % 2 ? .035 : .018, .03);
    } }
  };
  setInterval(() => {
    if (!ac || !faixa) return; if (prox < ac.currentTime) prox = ac.currentTime + .04;
    const f = FAIXAS[faixa], s = 30 / f.bpm;
    while (prox < ac.currentTime + .25) { f.toca(prox, passo % 8, f.compassos[Math.floor(passo / 8) % f.compassos.length], s); passo++; prox += s; }
  }, 60);

  const efeito = f => (...a) => { if (ac && ligado) f(ac.currentTime + .01, ...a); };
  return {
    acordar,
    musica(f) { if (f !== faixa) { faixa = f; passo = 0; if (ac) prox = ac.currentTime + .08; } },
    alternar() { ligado = !ligado; if (ac) mestre.gain.setTargetAtTime(ligado ? 1 : 0, ac.currentTime, .03); return ligado; },
    entrou: efeito(t => { nota(76, t, .12, .12); nota(83, t + .07, .18, .1); }),
    tique: efeito(t => nota(88, t, .08, .13, "square")),
    fimTempo: efeito(t => { [57, 64, 69].forEach(n => nota(n, t, 1.3, .13)); prato(t, .1, .28, 3000); }),
    certo: efeito(t => [72, 76, 79, 84].forEach((n, i) => nota(n, t + .35 + i * .09, .3, .11))),
    sobe: efeito(t => [60, 64, 67, 72].forEach((n, i) => nota(n, t + i * .07, .2, .08))),
    rufo: efeito((t, dur) => { for (let x = 0; x < dur; x += .055) prato(t + x, .03 + .09 * x / dur, .06, 1400); }),
    degrau: efeito((t, i) => { bombo(t, .4); prato(t, .13, .28, 3000); [60, 64, 67].forEach(n => nota(n + i * 3, t, .6, .1)); }),
    fanfarra: efeito(t => { [[67, 0], [67, .14], [67, .28], [72, .42], [76, .7], [79, .98]].forEach(([n, x]) => { nota(n, t + x, .4, .11, "square"); nota(n - 12, t + x, .45, .13); }); [60, 64, 67, 72, 76].forEach(n => nota(n, t + 1.26, 1.6, .09)); prato(t + 1.26, .14, .29, 3000); })
  };
})();
