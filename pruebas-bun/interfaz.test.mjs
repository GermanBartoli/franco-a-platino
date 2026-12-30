import test from "node:test";
import assert from "node:assert/strict";
test("El reloj redondea el segundo pendiente y se detiene al finalizar", async () => {
  const nodos = {};
  let siguiente;
  let ahora = 0;
  const reales = [globalThis.document, globalThis.setTimeout, Date.now];
  try {
    globalThis.document = {
      querySelector: (s) =>
        s === "time" ? { dateTime: "1970-01-01T01:01:01Z" } : (nodos.reloj ??= {}),
      getElementById: (id) =>
        (nodos[id] ??= { classList: { contains: () => false, add() {}, remove() {} } }),
    };
    globalThis.setTimeout = (fn) => {
      siguiente = fn;
    };
    Date.now = () => ahora;
    await import("../public/contador.js");
    const tiempo = () => [nodos.horas, nodos.minutos, nodos.segundos].map((n) => n.textContent);
    assert.deepEqual(tiempo(), ["01", "01", "01"]);
    assert.equal(nodos.directo.textContent, "Estamos en vivo");
    ahora = 3660999;
    siguiente();
    assert.deepEqual(tiempo(), ["00", "00", "01"]);
    ahora = 3661000;
    const terminar = siguiente;
    siguiente = null;
    terminar();
    assert.equal(siguiente, null);
    assert.equal(nodos.reloj.hidden, true);
    assert.equal(nodos.directo.textContent, "Directo finalizado");
  } finally {
    [globalThis.document, globalThis.setTimeout, Date.now] = reales;
  }
});
