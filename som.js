// Música e efeitos da TV, feitos na hora com o Web Audio (sem ficheiros de som).
window.Som = (() => {
  let ac, mestre, rufo = null, musicaG, eco, sala, ruido, ligado = true, faixa = null, passo = 0, prox = 0, tensao = 0;
  const VOL = 1.05, hz = n => 440 * 2 ** ((n - 69) / 12), aTocar = () => ac && ac.state === "running";

  function criar() {
    ac = new AudioContext(); mestre = ac.createGain(); mestre.gain.value = ligado ? VOL : 0;
    const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .003; c.release.value = .14;
    // corta os picos com suavidade, para nunca distorcer
    const w = ac.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) cv[i] = Math.tanh((i / 1024 - 1) * 1.25) * 1.08; w.curve = cv; 
    const meio = ac.createBiquadFilter(), brilho = ac.createBiquadFilter(); meio.type = "peaking"; meio.frequency.value = 260; meio.Q.value = .8; meio.gain.value = -5; brilho.type = "highshelf"; brilho.frequency.value = 3000; brilho.gain.value = 5;
    mestre.connect(meio).connect(brilho).connect(c).connect(w).connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // tudo o que não é bateria passa por aqui, para baixar a cada batida
    musicaG = ac.createGain(); musicaG.connect(mestre);
    const imp = ac.createBuffer(2, ac.sampleRate * 1.4, ac.sampleRate); for (let k = 0; k < 2; k++) { const x = imp.getChannelData(k); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2; }
    sala = ac.createConvolver(); sala.buffer = imp; const sg = ac.createGain(); sg.gain.value = .16; sala.connect(sg).connect(musicaG);
    eco = ac.createDelay(1); eco.delayTime.value = .34; const fb = ac.createGain(), eg = ac.createGain(); fb.gain.value = .34; eg.gain.value = .3; eco.connect(fb).connect(eco); eco.connect(eg).connect(musicaG);
  }
  function acordar() { if (!ac) criar(); if (ac.state !== "running") ac.resume(); }

  // Instrumentos
  function env(vol, t, dur, saida, ataque = .006) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(saida); return g; }
  function osc(tipo, f, t, dur, saida, afina = 0) { const o = ac.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = afina; o.connect(saida); o.start(t); o.stop(t + dur + .02); return o; }
  function nota(n, t, dur, vol, tipo = "triangle") { osc(tipo, hz(n), t, dur, env(vol, t, dur, mestre)); }
  function filtro(de, a, t, dur, saida, q = 1) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = q; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); f.connect(saida); return f; }
  function acorde(ns, t, dur, vol, corte) { const g = env(vol, t, dur, musicaG), f = filtro(corte, corte * .3, t, dur, g, 2); g.connect(sala); ns.forEach(n => { osc("sawtooth", hz(n), t, dur, f, -9); osc("sawtooth", hz(n), t, dur, f, 9); }); }
  function baixo(n, t, dur, vol, corte = 900) { const g = env(vol, t, dur, musicaG), f = filtro(corte, 220, t, dur, g, 3); osc("sawtooth", hz(n), t, dur, f); osc("square", hz(n), t, dur, f, 6); }
  function voz(n, t, dur, vol) { const g = env(vol, t, dur, musicaG), f = filtro(6500, 1800, t, dur, g, 1); g.connect(eco); g.connect(sala); osc("square", hz(n), t, dur, f, -5); osc("sawtooth", hz(n), t, dur, f, 7); }
  function dedilhar(n, t, vol, corte) { const g = env(vol, t, .16, musicaG); g.connect(eco); osc("sawtooth", hz(n), t, .16, filtro(corte, 300, t, .14, g, 4)); }
  function bombo(t, vol = .85) {
    const g = env(vol, t, .26, mestre, .002), o = osc("sine", 170, t, .26, g); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(48, t + .09);
    musicaG.gain.setValueAtTime(.32, t); musicaG.gain.linearRampToValueAtTime(1, t + .24);
  }
  function chiado(t, vol, dur, tipo, freq, q = .7, saida = mestre) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = ruido; f.type = tipo; f.frequency.value = freq; f.Q.value = q; s.connect(f).connect(env(vol, t, dur, saida, .002)); s.start(t, Math.random() * .4); s.stop(t + dur + .02); }
  const prato = (t, vol = .05, dur = .05, corte = 7000) => chiado(t, vol, dur, "highpass", corte);
  const palma = (t, vol = .95) => { [0, .012, .024].forEach(x => chiado(t + x, vol * .7, .03, "bandpass", 1700, 1.2)); chiado(t + .034, vol, .16, "bandpass", 1500, .9); };
  const tarola = (t, vol) => { chiado(t, vol, .11, "highpass", 1800); nota(55, t, .07, vol * .5); };

  // Cada compasso tem 16 passos. Refrão: [baixo, acorde, melodia]. 0 é silêncio.
  const FESTA = [[41, [65, 69, 72]], [43, [67, 71, 74]], [45, [64, 69, 72]], [36, [64, 67, 72]]];
  const REFRAO = [
    [[84, 0, 0, 81, 0, 0, 79, 0, 81, 0, 0, 84, 0, 86, 0, 0], [83, 0, 0, 79, 0, 0, 74, 0, 79, 0, 0, 83, 0, 86, 0, 0], [84, 0, 0, 81, 0, 0, 76, 0, 81, 0, 84, 0, 88, 0, 86, 0], [84, 0, 0, 79, 0, 0, 76, 0, 79, 0, 84, 0, 0, 0, 0, 0]],
    [[0, 0, 81, 81, 0, 84, 0, 81, 0, 0, 89, 0, 88, 0, 84, 0], [0, 0, 79, 79, 0, 83, 0, 79, 0, 0, 86, 0, 83, 0, 79, 0], [0, 0, 81, 81, 0, 84, 0, 88, 0, 0, 91, 0, 88, 0, 84, 0], [86, 0, 84, 0, 79, 0, 76, 0, 79, 0, 84, 0, 0, 0, 0, 0]]
  ];
  const TENSO = [[33, [69, 72, 76, 81]], [33, [69, 72, 76, 84]], [29, [65, 69, 72, 81]], [28, [64, 68, 71, 80]]];
  // canta: 0 só a base, 1 com o refrão, 2 vai alternando
  const festa = canta => (t, p, comp, s) => {
    const [b, ac3] = FESTA[comp % 4], j = p % 2 ? s * .1 : 0, parte = Math.floor(comp / 4) % 4, fim = comp % 8 === 7;
    if (p % 4 === 0 && !(fim && p === 12)) bombo(t);
    if (p === 4 || p === 12) palma(t);
    if (p % 4 === 2) prato(t, .5, .13, 6000); prato(t + j, p % 2 ? .14 : .22, .04, 8000);
    if ([2, 3, 6, 7, 10, 13, 14].includes(p)) baixo(b + (p === 7 || p === 14 ? 12 : 0), t + j, s * 1.5, .3, 1500);
    if ([0, 3, 6, 10, 13].includes(p)) acorde(ac3, t + j, p === 0 ? .3 : .2, .2, 6500);
    if (canta === 1 || canta === 2 && parte) { const n = REFRAO[parte === 2 ? 1 : 0][comp % 4][p]; if (n) { voz(n, t + j, .24, .3); if (parte === 3) voz(n - 12, t + j, .2, .12); } }
    if (fim && p >= 8) tarola(t, .25 + .06 * (p - 8));
  };
  const FAIXAS = {
    sala: { bpm: 128, toca: festa(2) },
    base: { bpm: 128, grupo: 1, toca: festa(0) },
    placar: { bpm: 128, grupo: 1, toca: festa(1) },
    // subida até às opções aparecerem
    leitura: { bpm: 136, toca(t, p, comp, s) {
      const k = Math.min(1, (comp * 16 + p) / 44); if (p % (k < .5 ? 4 : k < .8 ? 2 : 1) === 0) tarola(t, .2 + .5 * k);
      chiado(t, .1 + .4 * k, s * 1.1, "bandpass", 500 + 6500 * k * k, 2); if (p % 2 === 0) dedilhar([69, 72, 76, 81][p / 2 % 4], t, .2 + .15 * k, 1200 + 6000 * k); if (p % 8 === 0) baixo(33, t, .5, .32, 500);
    } },
    // quanto menos tempo falta, mais cheia fica
    pergunta: { bpm: 136, toca(t, p, comp, s) {
      const [b, tr] = TENSO[comp % 4], k = tensao;
      if (p % 4 === 0) bombo(t); if (k > .3 && (p === 4 || p === 12)) palma(t, .85);
      if (p % 4 === 2) prato(t, .45, .11, 6000); prato(t, p % 2 ? .13 : .2, .035, 8000);
      if (p % 4) baixo(b + (p % 4 === 3 ? 12 : 0), t, s * 1.2, .28, 1100 + 1500 * k);
      dedilhar(tr[[0, 1, 2, 3, 2, 1, 2, 3][p % 8]], t, .26 + .12 * k, 2200 + 6000 * k);
      if (k > .5 && [0, 6, 12].includes(p)) acorde(tr.slice(0, 3), t, .2, .16, 3500 + 3500 * k);
      if (k > .75 && p % 2 === 0) tarola(t, .2 + .4 * (k - .75) * 4);
    } }
  };
  function agendar(ate) {
    const f = FAIXAS[faixa], s = 15 / f.bpm;
    while (prox < ate) { f.toca(prox, passo % 16, Math.floor(passo / 16), s); passo++; prox += s; }
  }
  setInterval(() => { if (!aTocar() || !faixa) return; if (prox < ac.currentTime) prox = ac.currentTime + .04; agendar(ac.currentTime + .25); }, 50);

  const efeito = f => (...a) => { if (aTocar() && ligado) f(ac.currentTime + .01, ...a); };
  return {
    acordar, ligado: () => ligado,
    // Alguns browsers deixam tocar logo sem clique; nesse caso avisa
    pronto(f) { criar(); setTimeout(() => { if (aTocar()) f(); }, 400); },
    musica(f) {
      if (f === faixa) return; const junto = f && faixa && FAIXAS[f].grupo && FAIXAS[f].grupo === FAIXAS[faixa].grupo;
      faixa = f; tensao = 0; if (!junto) { passo = 0; if (ac) prox = ac.currentTime + .06; }
    },
    tensao(k) { tensao = Math.max(0, Math.min(1, k)); },
    alternar() { ligado = !ligado; if (ac) mestre.gain.setTargetAtTime(ligado ? VOL : 0, ac.currentTime, .03); return ligado; },
    entrou: efeito(t => { nota(76, t, .12, .3); nota(83, t + .07, .2, .28); }),
    tique: efeito(t => nota(88, t, .09, .2, "square")),
    fimTempo: efeito(t => { [57, 64, 69].forEach(n => nota(n, t, 1.3, .24)); prato(t, .25, .5, 3000); }),
    certo: efeito(t => [72, 76, 79, 84].forEach((n, i) => nota(n, t + .35 + i * .09, .32, .26))),
    sobe: efeito(t => [60, 64, 67, 72].forEach((n, i) => nota(n, t + i * .07, .22, .2))),
    // rufo que cresce até ao fim; no vencedor junta o bater do coração e um som a subir
    suspense: efeito((t, dur, vencedor) => {
      const g = rufo = ac.createGain(); g.connect(mestre);
      for (let x = 0; x < dur; x += .052) { const f = x / dur; chiado(t + x, (.07 + .4 * f * f) * (Math.round(x / .052) % 2 ? .75 : 1), .075, "highpass", 900 + 1400 * f, .7, g); }
      const grave = vencedor ? 33 : 38, o = osc("sawtooth", hz(grave), t, dur, filtro(180, vencedor ? 2600 : 1300, t, dur, (() => { const v = ac.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vencedor ? .3 : .2, t + dur * .98); v.gain.linearRampToValueAtTime(.0001, t + dur); v.connect(g); return v; })(), 3)); o.frequency.exponentialRampToValueAtTime(hz(grave + (vencedor ? 12 : 7)), t + dur);
      const bate = (x, v) => { const b = osc("sine", 95, x, .2, env(v, x, .2, g, .003)); b.frequency.exponentialRampToValueAtTime(42, x + .12); };
      for (let x = 0; x < dur - .3;) { bate(t + x, .8); bate(t + x + .19, .55); x += (vencedor ? 1.15 : 1.3) - .55 * x / dur; }
    }),
    calar() { if (!rufo) return; const g = rufo; rufo = null; g.gain.setTargetAtTime(0, ac.currentTime, .015); setTimeout(() => g.disconnect(), 200); },
    degrau: efeito((t, i) => { bombo(t); prato(t, .22, .5, 3000); [60, 64, 67].forEach(n => nota(n + i * 3, t, .7, .16)); }),
    fanfarra: efeito(t => { [[67, 0], [67, .14], [67, .28], [72, .42], [76, .7], [79, .98]].forEach(([n, x]) => { nota(n, t + x, .4, .16, "square"); nota(n - 12, t + x, .45, .22); }); [60, 64, 67, 72, 76].forEach(n => nota(n, t + 1.26, 1.8, .13)); prato(t + 1.26, .28, .9, 3000); })
  };
})();
