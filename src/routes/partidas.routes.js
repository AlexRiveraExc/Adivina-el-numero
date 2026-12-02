const { Router } = require("express");
const controller = require("../controllers/partidas.controller");

const router = Router();

router.post("/", controller.crearPartida);
router.get("/", controller.listarPartidas);
router.post("/:id/adivinar", controller.adivinar);

module.exports = router;
