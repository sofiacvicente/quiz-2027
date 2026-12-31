// Música e efeitos da TV, feitos na hora com o Web Audio (sem ficheiros de som).
window.Som = (() => {
  let ac, mestre, rufo = null, musicaG, eco, sala, ruido, modo = 0, faixa = null, passo = 0, prox = 0, tensao = 0;
  const VOL = 1.05, hz = n => 440 * 2 ** ((n - 69) / 12), aTocar = () => ac && ac.state === "running";

  function criar() {
    ac = new AudioContext(); mestre = ac.createGain(); mestre.gain.value = modo < 2 ? VOL : 0;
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

  // Playlist: músicas conhecidas em domínio público, em versão de festa. Cada música é [nome, acordes (dois por compasso), melodia].
  // Na melodia, "C5.4" é a nota e quantos passos dura; "-" é silêncio. Um compasso tem 16 passos.
  const LISTA = [
    ["Can-Can", "C G C C G G C G", "C5.8 D5.2 F5.2 E5.2 D5.2 G5.4 G5.4 G5.2 A5.2 E5.2 F5.2 D5.4 D5.4 D5.2 F5.2 E5.2 D5.2 C5.2 C6.2 B5.2 A5.2 G5.2 F5.2 E5.2 D5.2"],
    ["Marcha Turca", "Am Am Am Am Em Em Em Em", "C5.4 D5.1 C5.1 B4.1 C5.1 E5.4 F5.1 E5.1 D#5.1 E5.1 B5.1 A5.1 G#5.1 A5.1 B5.1 A5.1 G#5.1 A5.1 C6.4 A5.2 C6.2 B5.2 A5.2 G5.2 A5.2 B5.2 A5.2 G5.2 A5.2 B5.2 A5.2 G5.2 F#5.2 E5.4 B4.1 A4.1 G#4.1 A4.1"],
    ["Hino da Alegria", "C C G G C C C G C C G G C C G C G C G C G E Am G C C G G C C G C", "E5.4 E5.4 F5.4 G5.4 G5.4 F5.4 E5.4 D5.4 C5.4 C5.4 D5.4 E5.4 E5.6 D5.2 D5.8 E5.4 E5.4 F5.4 G5.4 G5.4 F5.4 E5.4 D5.4 C5.4 C5.4 D5.4 E5.4 D5.6 C5.2 C5.8 D5.4 D5.4 E5.4 C5.4 D5.4 E5.2 F5.2 E5.4 C5.4 D5.4 E5.2 F5.2 E5.4 D5.4 C5.4 D5.4 G4.8 E5.4 E5.4 F5.4 G5.4 G5.4 F5.4 E5.4 D5.4 C5.4 C5.4 D5.4 E5.4 D5.6 C5.2 C5.8"],
    ["Guilherme Tell", "C C C G C C G C", "G5.2 G5.1 G5.1 G5.2 G5.1 G5.1 C6.2 D6.2 E6.2 G5.1 G5.1 G5.2 G5.1 G5.1 C6.2 E6.1 E6.1 D6.2 B5.2 G5.2 G5.1 G5.1 G5.2 G5.1 G5.1 G5.2 G5.1 G5.1 C6.2 D6.2 E6.2 C6.1 E6.1 G6.5 F6.1 E6.1 D6.1 C6.2 E6.2 C6.2 G5.1 G5.1"],
    ["Na Gruta do Rei da Montanha", "Am Am B Bb Am Am C C Am Am B Bb Am Am C C E E E E E E E E", "A4.2 B4.2 C5.2 D5.2 E5.2 C5.2 E5.4 D#5.2 B4.2 D#5.4 D5.2 Bb4.2 D5.4 A4.2 B4.2 C5.2 D5.2 E5.2 C5.2 E5.2 A5.2 G5.2 E5.2 C5.2 E5.2 G5.8 A4.2 B4.2 C5.2 D5.2 E5.2 C5.2 E5.4 D#5.2 B4.2 D#5.4 D5.2 Bb4.2 D5.4 A4.2 B4.2 C5.2 D5.2 E5.2 C5.2 E5.2 A5.2 G5.2 E5.2 C5.2 E5.2 G5.8 E5.2 F#5.2 G#5.2 A5.2 B5.2 G#5.2 B5.4 C6.2 G#5.2 C6.4 B5.2 G#5.2 B5.4 E5.2 F#5.2 G#5.2 A5.2 B5.2 G#5.2 B5.4 C6.2 G#5.2 C6.4 B5.8"],
    ["Korobeiniki", "E E Am Am E E Am Am Dm Dm C C E E Am Am", "E5.4 B4.2 C5.2 D5.4 C5.2 B4.2 A4.4 A4.2 C5.2 E5.4 D5.2 C5.2 B4.6 C5.2 D5.4 E5.4 C5.4 A4.4 A4.8 D5.6 F5.2 A5.4 G5.2 F5.2 E5.6 C5.2 E5.4 D5.2 C5.2 B4.4 B4.2 C5.2 D5.4 E5.4 C5.4 A4.4 A4.8"],
    ["Toreador", "F F F F C F Dm C", "C6.4 D6.3 C6.1 A5.4 A5.4 A5.3 G5.1 A5.3 Bb5.1 A5.8 Bb5.4 G5.3 C6.1 A5.8 F5.4 D5.3 G5.1 C5.8"],
    ["Quinta Sinfonia", "Cm Cm G G Cm Cm Cm Cm G G G G Cm Cm Cm G", "-.2 G5.2 G5.2 G5.2 Eb5.8 -.2 F5.2 F5.2 F5.2 D5.8 G5.2 G5.2 G5.2 Eb5.2 Ab5.2 Ab5.2 Ab5.2 G5.2 Eb6.2 Eb6.2 Eb6.2 C6.10 G5.2 G5.2 G5.2 D5.2 Ab5.2 Ab5.2 Ab5.2 G5.2 F6.2 F6.2 F6.2 D6.10 G6.2 G6.2 F6.2 Eb6.2 G6.2 G6.2 F6.2 Eb6.2 C6.8 G5.8"],
    ["Pequena Serenata Noturna", "C C C C G G G G", "C5.4 -.2 G4.2 C5.4 -.2 G4.2 C5.2 G4.2 C5.2 E5.2 G5.8 F5.4 -.2 D5.2 F5.4 -.2 D5.2 F5.2 D5.2 B4.2 D5.2 G4.8"],
    ["Oh! Susana", "C C C C C C G G C C C C C G C C F F F F C C G G C C C C C G C C", "E5.4 G5.4 G5.6 A5.2 G5.4 E5.4 C5.6 D5.2 E5.4 E5.4 D5.4 C5.4 D5.12 C5.2 D5.2 E5.4 G5.4 G5.6 A5.2 G5.4 E5.4 C5.6 D5.2 E5.4 E5.4 D5.4 D5.4 C5.16 F5.8 F5.8 A5.4 A5.8 A5.4 G5.4 G5.4 E5.4 C5.4 D5.12 C5.2 D5.2 E5.4 G5.4 G5.6 A5.2 G5.4 E5.4 C5.6 D5.2 E5.4 E5.4 D5.4 D5.4 C5.12 C5.2 D5.2"],
    ["Lago dos Cisnes", "Am Am Am Am Am F Am E", "E5.8 A4.2 B4.2 C5.2 D5.2 E5.6 C5.2 E5.6 C5.2 E5.6 A4.2 C5.2 A4.2 F4.2 C5.2 A4.10 D5.2 C5.2 B4.2"],
    ["When the Saints", "C C C C C C C C C C C C Am Am G G C C C C C C F F F F C C G G C C", "-.4 C5.4 E5.4 F5.4 G5.16 -.4 C5.4 E5.4 F5.4 G5.16 -.4 C5.4 E5.4 F5.4 G5.8 E5.8 C5.8 E5.8 D5.16 -.4 E5.4 E5.4 D5.4 C5.12 C5.4 E5.8 G5.8 G5.4 F5.12 -.8 E5.4 F5.4 G5.8 E5.8 C5.8 D5.8 C5.16"],
    // a última fica para a classificação final
    ["Auld Lang Syne", "F F C C F F Bb Bb F F C C Bb C F F F F C C F F Bb Bb F F C C Bb C F F", "F5.6 F5.2 F5.4 A5.4 G5.6 F5.2 G5.4 A5.4 F5.6 F5.2 A5.4 C6.4 D6.12 D6.4 C6.6 A5.2 A5.4 F5.4 G5.6 F5.2 G5.4 A5.4 F5.6 D5.2 D5.4 C5.4 F5.12 D6.4 C6.6 A5.2 A5.4 F5.4 G5.6 F5.2 G5.4 D6.4 C6.6 A5.2 A5.4 C6.4 D6.12 D6.4 C6.6 A5.2 A5.4 F5.4 G5.6 F5.2 G5.4 A5.4 F5.6 D5.2 D5.4 C5.4 F5.12 C5.4"]
  ].map(([nome, ac3, mel]) => {
    const tom = x => ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[x[0]] + (x[1] === "#" ? 1 : x[1] === "b" ? -1 : 0), passos = [];
    mel.split(" ").forEach(x => { const [n, d] = x.split("."); passos.push(n === "-" ? 0 : [tom(n) + 12 * (+n.slice(-1) + 1), +d]); for (let i = 1; i < d; i++) passos.push(0); });
    return { nome, passos, acordes: ac3.split(" ").map(x => { const r = tom(x); return [36 + r, [0, x.endsWith("m") ? 3 : 4, 7].map(i => { const n = 60 + r + i; return n > 74 ? n - 12 : n; })]; }) };
  });
  const FIM = LISTA.length - 1;
  let tema = Math.floor(Math.random() * FIM), desde = 0;
  function passar() { tema = (tema + 1) % FIM; desde = passo = 0; if (ac) prox = ac.currentTime + .06; }
  const TENSO = [69, 72, 76, 81];
  // força: 0 mais calmo, 1 normal. Ao fim de uns 30 segundos passa à música seguinte.
  const festa = (forca, final) => (t, p, comp, s) => {
    let m = final ? LISTA[FIM] : LISTA[tema], c = comp - desde; const n = m.passos.length / 16;
    if (!final && p === 0 && c >= 16 && c % n === 0) { tema = (tema + 1) % FIM; desde = comp; c = 0; m = LISTA[tema]; }
    const volta = Math.floor(c / (m.passos.length / 16)), cc = c % (m.passos.length / 16), [b, ac3] = m.acordes[cc * 2 + (p > 7 ? 1 : 0)], k = tensao, fim = c % 8 === 7;
    if (p % 4 === 0 && !(fim && p === 12)) bombo(t);
    if (p === 4 || p === 12) palma(t);
    if (p % 4 === 2) prato(t, .5, .13, 6000); prato(t, p % 2 ? .14 : .22, .04, 8000);
    if (p % 4) baixo(b + (p % 4 === 3 ? 12 : 0), t, s * 1.3, .28, 1300 + 900 * k);
    if ([2, 6, 10, 14].includes(p)) acorde(ac3, t, .2, .15 + .06 * forca, 5200);
    const x = m.passos[cc * 16 + p];
    if (x) { const d = Math.max(.2, x[1] * s * 1.15); voz(x[0], t, d, forca ? .36 : .24); if (forca && volta % 2) voz(x[0] - 12, t, d, .15); }
    if (fim && p >= 12) tarola(t, .3 + .08 * (p - 12));
    if (k > .75 && p % 2 === 0) tarola(t, .2 + .4 * (k - .75) * 4);
  };
  const FAIXAS = {
    sala: { grupo: 1, toca: festa(1) }, base: { grupo: 1, toca: festa(0) }, placar: { grupo: 1, toca: festa(1) }, pergunta: { grupo: 1, toca: festa(1) },
    fim: { toca: festa(1, true) },
    // subida até às opções aparecerem
    leitura: { toca(t, p, comp, s) {
      const k = Math.min(1, (comp * 16 + p) / 42); if (p % (k < .5 ? 4 : k < .8 ? 2 : 1) === 0) tarola(t, .2 + .5 * k);
      chiado(t, .1 + .4 * k, s * 1.1, "bandpass", 500 + 6500 * k * k, 2); if (p % 2 === 0) dedilhar(TENSO[p / 2 % 4], t, .2 + .15 * k, 1200 + 6000 * k); if (p % 8 === 0) baixo(33, t, .5, .32, 500);
    } }
  };

  // Músicas escolhidas no computador: tocam em vez da playlist e não saem dali
  let minhas = [], qual = 0, leitor = null, leitorG = null;
  function porMinha() { leitor.src = minhas[qual]; leitor.load(); leitor.play().catch(() => {}); }
  function acertar() {
    if (!ac || !leitor) return; const v = modo || !faixa ? 0 : faixa === "leitura" ? .28 : faixa === "base" ? .5 : .75;
    leitorG.gain.setTargetAtTime(v, ac.currentTime, .25); if (minhas.length && !modo) leitor.play().catch(() => {}); else leitor.pause();
  }
  function escolher(fs) {
    acordar(); minhas.forEach(u => URL.revokeObjectURL(u)); minhas = [...fs].map(f => URL.createObjectURL(f)); qual = 0; let maus = 0;
    if (!leitor) {
      leitor = new Audio(); leitorG = ac.createGain(); leitorG.gain.value = 0; ac.createMediaElementSource(leitor).connect(leitorG).connect(ac.destination);
      const seguinte = () => { if (minhas.length) { qual = (qual + 1) % minhas.length; porMinha(); } };
      leitor.onended = seguinte; leitor.onplaying = () => { maus = 0; }; leitor.onerror = () => { if (++maus < minhas.length) seguinte(); };
    }
    if (minhas.length) porMinha(); else leitor.pause(); acertar(); return minhas.length;
  }
  function agendar(ate) {
    const f = FAIXAS[faixa], s = 15 / 128;
    while (prox < ate) { f.toca(prox, passo % 16, Math.floor(passo / 16), s); passo++; prox += s; }
  }
  setInterval(() => { if (!aTocar() || !faixa || modo || minhas.length) return; if (prox < ac.currentTime) prox = ac.currentTime + .04; agendar(ac.currentTime + .25); }, 50);

  const efeito = f => (...a) => { if (aTocar() && modo < 2) f(ac.currentTime + .01, ...a); };
  return {
    acordar, modo: () => modo, escolher, tema: () => LISTA[faixa === "fim" ? FIM : tema].nome,
    passar() { if (minhas.length) { qual = (qual + 1) % minhas.length; porMinha(); } else passar(); },
    // Alguns browsers deixam tocar logo sem clique; nesse caso avisa
    pronto(f) { criar(); setTimeout(() => { if (aTocar()) f(); }, 400); },
    musica(f) {
      if (f === faixa) return; const junto = f && faixa && FAIXAS[f].grupo && FAIXAS[f].grupo === FAIXAS[faixa].grupo;
      // cada pergunta estreia uma música
      if (f === "pergunta") passar(); faixa = f; tensao = 0; if (!junto) { desde = passo = 0; if (ac) prox = ac.currentTime + .06; } acertar();
    },
    tensao(k) { tensao = Math.max(0, Math.min(1, k)); },
// 0 música e efeitos, 1 só efeitos, 2 sem som
    alternar() { modo = (modo + 1) % 3; if (ac) mestre.gain.setTargetAtTime(modo < 2 ? VOL : 0, ac.currentTime, .03); if (!modo) prox = 0; acertar(); return modo; },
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
