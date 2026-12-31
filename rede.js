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
window.ICONES = ["🍇", "🥂", "🎆", "🎈"];
window.ecraAceso = async () => { try { await navigator.wakeLock.request("screen"); } catch {} };
document.addEventListener("visibilitychange", () => { if (!document.hidden) ecraAceso(); });
