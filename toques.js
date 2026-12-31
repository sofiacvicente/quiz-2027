// Sons dos telemóveis: certo, errado, enviado… Feitos no momento, sem ficheiros.
window.Toque = (() => {
  let ac, ligado = true; try { ligado = localStorage.getItem("a26-som") !== "0"; } catch {}
  // Os telemóveis só deixam tocar depois de um toque no ecrã
  const acordar = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch {} };
  ["pointerdown", "touchend", "keydown"].forEach(e => document.addEventListener(e, acordar, { passive: true }));
  function nota(n, t, dur, vol, tipo = "triangle", ate = n) {
    const o = ac.createOscillator(), g = ac.createGain(), f = x => 440 * 2 ** ((x - 69) / 12); o.type = tipo; o.frequency.setValueAtTime(f(n), t); if (ate !== n) o.frequency.linearRampToValueAtTime(f(ate), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + dur * .5); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  }
  const som = f => (...a) => { if (ligado && ac && ac.state === "running") f(ac.currentTime + .02, ...a); };
  return {
    ligado: () => ligado, alternar() { ligado = !ligado; try { localStorage.setItem("a26-som", ligado ? "1" : "0"); } catch {} return ligado; },
    enviado: som(t => { nota(72, t, .08, .25); nota(79, t + .07, .12, .25); }),
    // cada certa seguida toca um tom acima
    certo: som((t, seguidas) => { const s = Math.min(8, Math.max(0, seguidas - 1)); [67, 72, 76, 79, 84].forEach((n, i) => { nota(n + s, t + i * .085, .2, .3); nota(n + s + 12, t + i * .085, .14, .07, "square"); }); nota(84 + s, t + .46, .5, .28); nota(79 + s, t + .46, .5, .2); }),
    errado: som(t => { [[58, .24], [57, .24], [56, .24]].forEach(([n, d], i) => nota(n, t + i * .27, d, .22, "sawtooth")); nota(55, t + .81, .75, .24, "sawtooth", 50); }),
    quase: som(t => { nota(67, t, .16, .28); nota(71, t + .14, .28, .28); }),
    guardado: som(t => [76, 83, 88].forEach((n, i) => nota(n, t + i * .11, .35, .2, "sine"))),
    fim: som((t, lugar) => { (lugar <= 3 ? [67, 67, 67, 72, 76, 79, 84] : [72, 76, 79]).forEach((n, i) => nota(n, t + i * .13, i < 3 ? .12 : .3, .28)); })
  };
})();
