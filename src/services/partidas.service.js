const partidas = require("../db/partidas");

const ESTADOS = {
    EN_CURSO: "EN_CURSO",
    FINALIZADA: "FINALIZADA"
};

const MIN_NUMERO = 1;
const MAX_NUMERO = 10;

class ErrorApi extends Error {
    constructor(status, mensaje) {
        super(mensaje);
        this.status = status;
    }
}

function generarId() {
    const ids = partidas.map((p) => p.id);
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
}

function generarNumeroSecreto() {
    return Math.floor(Math.random() * MAX_NUMERO) + MIN_NUMERO;
}

function registrarPartida(jugador) {
    const nueva = {
        id: generarId(),
        jugador,
        numeroSecreto: generarNumeroSecreto(),
        intentos: 0,
        estado: ESTADOS.EN_CURSO,
        ganado: false
    };

    partidas.push(nueva);
    return nueva;
}

function consultarPartidas() {
    return partidas;
}

function buscarPartida(id) {
    const partida = partidas.find((p) => p.id === id);

    if (!partida) {
        throw new ErrorApi(404, `No existe una partida con id ${id}`);
    }

    return partida;
}

function adivinarNumero(id, numero) {
    const partida = buscarPartida(id);

    if (partida.estado === ESTADOS.FINALIZADA) {
        throw new ErrorApi(409, "La partida ya está finalizada, no se puede jugar");
    }

    partida.intentos += 1;

    if (numero < partida.numeroSecreto) {
        return { mensaje: "El número secreto es mayor", partida };
    }

    if (numero > partida.numeroSecreto) {
        return { mensaje: "El número secreto es menor", partida };
    }

    partida.estado = ESTADOS.FINALIZADA;
    partida.ganado = true;
    return { mensaje: "¡Acertaste! Has ganado la partida", partida };
}

module.exports = {
    ESTADOS,
    MIN_NUMERO,
    MAX_NUMERO,
    ErrorApi,
    registrarPartida,
    consultarPartidas,
    buscarPartida,
    adivinarNumero
};
