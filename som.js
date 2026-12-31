// Música e efeitos da TV, feitos na hora com o Web Audio (sem ficheiros de som).
window.Som = (() => {
  let ac, mestre, ruido, ligado = true, faixa = null, passo = 0, prox = 0;
  const VOL = 2.3, hz = n => 440 * 2 ** ((n - 69) / 12), aTocar = () => ac && ac.state === "running";

  function criar() {
    ac = new AudioContext(); mestre = ac.createGain(); mestre.gain.value = ligado ? VOL : 0;
    const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 8; c.attack.value = .003; c.release.value = .15; mestre.connect(c).connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function acordar() { if (!ac) criar(); if (ac.state !== "running") ac.resume(); }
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

  // Cada compasso tem oito passos: [baixo, acorde, melodia]. 0 é silêncio.
  const FESTA = [
    [41, [65, 69, 72], [77, 0, 81, 0, 84, 81, 0, 79]], [36, [64, 67, 72], [76, 0, 79, 0, 0, 79, 76, 0]],
    [38, [62, 65, 69], [74, 0, 77, 0, 81, 77, 0, 74]], [34, [62, 65, 70], [77, 0, 0, 74, 0, 74, 77, 0]],
    [41, [65, 69, 72], [81, 0, 84, 0, 81, 0, 79, 77]], [36, [64, 67, 72], [79, 0, 0, 76, 0, 79, 0, 0]],
    [43, [62, 67, 70], [82, 0, 81, 0, 79, 0, 77, 0]], [36, [64, 67, 70], [76, 0, 79, 0, 84, 0, 0, 0]]
  ];
  const TENSO = [[38, [62, 65, 69]], [38, [62, 65, 70]], [34, [62, 65, 70]], [33, [61, 64, 69]], [38, [62, 65, 69]], [41, [60, 65, 69]], [43, [62, 67, 70]], [33, [61, 64, 67]]];
  function festa(t, p, [b, ac3, mel], s) {
    const j = p % 2 ? s * .16 : 0;
    if (p === 0 || p === 3 || p === 6) nota(b + (p === 6 ? 7 : 0), t + j, .32, .2);
    if (p === 2 || p === 5) ac3.forEach(n => nota(n, t + j, .14, .034, "square"));
    if (mel[p]) { nota(mel[p], t + j, .26, .085); nota(mel[p] + 12, t + j, .1, .02, "sine"); }
    if (p % 4 === 0) bombo(t, .24); if (p % 2) prato(t + j, .035); if (p % 4 === 2) prato(t, .08, .1, 2200);
  }
  const FAIXAS = {
    sala: { bpm: 112, comp: FESTA, toca: festa },
    placar: { bpm: 132, comp: FESTA, toca: festa },
    leitura: { bpm: 126, comp: TENSO, toca(t, p, [b, tr]) { if (p % 4 === 0) { nota(b, t, .4, .16); bombo(t, .16); } prato(t, .02, .03); if (p % 2 === 0) nota(tr[p / 2 % 3], t, .16, .05); } },
    pergunta: { bpm: 126, comp: TENSO, toca(t, p, [b, tr]) {
      nota(b + (p % 4 === 3 ? 12 : 0), t, .15, .16);
      if ([0, 3, 5].includes(p)) tr.forEach(n => nota(n, t, .13, .034, "square"));
      nota(tr[p % 3] + 12, t, .12, .055);
      if (p % 2 === 0) bombo(t, .2); prato(t, p % 2 ? .04 : .02, .03); if (p % 4 === 2) prato(t, .07, .08, 2200);
    } }
  };
  setInterval(() => {
    if (!aTocar() || !faixa) return; if (prox < ac.currentTime) prox = ac.currentTime + .04;
    const f = FAIXAS[faixa], s = 30 / f.bpm;
    while (prox < ac.currentTime + .25) { f.toca(prox, passo % 8, f.comp[Math.floor(passo / 8) % f.comp.length], s); passo++; prox += s; }
  }, 60);

  const efeito = f => (...a) => { if (aTocar() && ligado) f(ac.currentTime + .01, ...a); };
  return {
    acordar, ligado: () => ligado,
    // Alguns browsers deixam tocar logo sem clique; nesse caso avisa
    pronto(f) { criar(); setTimeout(() => { if (aTocar()) f(); }, 400); },
    musica(f) { if (f !== faixa) { faixa = f; passo = 0; if (ac) prox = ac.currentTime + .08; } },
    alternar() { ligado = !ligado; if (ac) mestre.gain.setTargetAtTime(ligado ? VOL : 0, ac.currentTime, .03); return ligado; },
    entrou: efeito(t => { nota(76, t, .12, .12); nota(83, t + .07, .18, .1); }),
    tique: efeito(t => nota(88, t, .08, .1, "square")),
    fimTempo: efeito(t => { [57, 64, 69].forEach(n => nota(n, t, 1.3, .1)); prato(t, .1, .28, 3000); }),
    certo: efeito(t => [72, 76, 79, 84].forEach((n, i) => nota(n, t + .35 + i * .09, .3, .11))),
    sobe: efeito(t => [60, 64, 67, 72].forEach((n, i) => nota(n, t + i * .07, .2, .08))),
    rufo: efeito((t, dur) => { for (let x = 0; x < dur; x += .055) prato(t + x, .03 + .09 * x / dur, .06, 1400); }),
    degrau: efeito((t, i) => { bombo(t, .2); prato(t, .08, .28, 3000); [60, 64, 67].forEach(n => nota(n + i * 3, t, .6, .07)); }),
    fanfarra: efeito(t => { [[67, 0], [67, .14], [67, .28], [72, .42], [76, .7], [79, .98]].forEach(([n, x]) => { nota(n, t + x, .4, .08, "square"); nota(n - 12, t + x, .45, .1); }); [60, 64, 67, 72, 76].forEach(n => nota(n, t + 1.26, 1.6, .06)); prato(t + 1.26, .08, .29, 3000); })
  };
})();
