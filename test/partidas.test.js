const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");
const partidas = require("../src/db/partidas");

let server;
let base;

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    base = `http://localhost:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

function post(path, body) {
    return fetch(base + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body)
    });
}

test("GET /partidas devuelve todas las partidas", async () => {
    const res = await fetch(base + "/partidas");
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data));
    assert.ok(data.length >= 2);
});

test("POST /partidas crea una partida con valores iniciales", async () => {
    const res = await post("/partidas", { jugador: "  Emilio  " });
    assert.equal(res.status, 201);

    const partida = await res.json();
    assert.equal(partida.jugador, "Emilio");
    assert.equal(partida.intentos, 0);
    assert.equal(partida.estado, "EN_CURSO");
    assert.equal(partida.ganado, false);
    assert.ok(Number.isInteger(partida.numeroSecreto));
    assert.ok(partida.numeroSecreto >= 1 && partida.numeroSecreto <= 10);
    assert.ok(partidas.some((p) => p.id === partida.id));
});

test("POST /partidas rechaza un jugador vacío o ausente", async () => {
    assert.equal((await post("/partidas", {})).status, 400);
    assert.equal((await post("/partidas", { jugador: "   " })).status, 400);
    assert.equal((await post("/partidas", { jugador: 123 })).status, 400);
});

test("POST /partidas/:id/adivinar indica si el secreto es mayor o menor", async () => {
    const partida = partidas.find((p) => p.id === 1);
    partida.numeroSecreto = 7;
    partida.intentos = 0;
    partida.estado = "EN_CURSO";
    partida.ganado = false;

    let res = await post("/partidas/1/adivinar", { numero: 5 });
    let data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.mensaje, "El número secreto es mayor");
    assert.equal(data.partida.intentos, 1);

    res = await post("/partidas/1/adivinar", { numero: 9 });
    data = await res.json();
    assert.equal(data.mensaje, "El número secreto es menor");
    assert.equal(data.partida.intentos, 2);
    assert.equal(data.partida.estado, "EN_CURSO");
});

test("acertar finaliza la partida y marca ganado", async () => {
    const res = await post("/partidas/1/adivinar", { numero: 7 });
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.equal(data.partida.estado, "FINALIZADA");
    assert.equal(data.partida.ganado, true);
    assert.equal(data.partida.intentos, 3);
});

test("no permite jugar en partidas finalizadas", async () => {
    const res = await post("/partidas/2/adivinar", { numero: 3 });
    assert.equal(res.status, 409);
});

test("valida el número a adivinar", async () => {
    assert.equal((await post("/partidas/1/adivinar", { numero: 0 })).status, 400);
    assert.equal((await post("/partidas/1/adivinar", { numero: 11 })).status, 400);
    assert.equal((await post("/partidas/1/adivinar", { numero: "5" })).status, 400);
    assert.equal((await post("/partidas/1/adivinar", {})).status, 400);
});

test("responde 404 si la partida no existe y 400 si el id es inválido", async () => {
    assert.equal((await post("/partidas/999/adivinar", { numero: 5 })).status, 404);
    assert.equal((await post("/partidas/abc/adivinar", { numero: 5 })).status, 400);
});

test("responde 400 ante JSON mal formado", async () => {
    const res = await post("/partidas", "{ jugador: ");
    assert.equal(res.status, 400);
});
