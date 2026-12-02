const service = require("../services/partidas.service");
const { ErrorApi, MIN_NUMERO, MAX_NUMERO } = service;

function parsearId(valor) {
    const id = Number(valor);

    if (!Number.isInteger(id) || id <= 0) {
        throw new ErrorApi(400, "El id de la partida debe ser un entero positivo");
    }

    return id;
}

// POST /partidas  { "jugador": "Emilio" }
function crearPartida(req, res) {
    const { jugador } = req.body ?? {};

    if (typeof jugador !== "string" || jugador.trim() === "") {
        throw new ErrorApi(400, "El campo 'jugador' es obligatorio y debe ser un texto");
    }

    const partida = service.registrarPartida(jugador.trim());
    res.status(201).json(partida);
}

// GET /partidas
function listarPartidas(req, res) {
    res.json(service.consultarPartidas());
}

// POST /partidas/:id/adivinar  { "numero": 5 }
function adivinar(req, res) {
    const id = parsearId(req.params.id);
    const { numero } = req.body ?? {};

    if (!Number.isInteger(numero) || numero < MIN_NUMERO || numero > MAX_NUMERO) {
        throw new ErrorApi(400, `El campo 'numero' debe ser un entero entre ${MIN_NUMERO} y ${MAX_NUMERO}`);
    }

    const resultado = service.adivinarNumero(id, numero);
    res.json(resultado);
}

module.exports = { crearPartida, listarPartidas, adivinar };
