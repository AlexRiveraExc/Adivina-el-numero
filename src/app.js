const express = require("express");
const partidasRoutes = require("./routes/partidas.routes");
const { ErrorApi } = require("./services/partidas.service");

const app = express();

app.use(express.json());

app.use("/partidas", partidasRoutes);

app.use((req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
    }

    if (err instanceof ErrorApi) {
        return res.status(err.status).json({ error: err.message });
    }

    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
});

module.exports = app;
