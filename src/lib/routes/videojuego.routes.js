const express = require("express");
const router = express.Router();

const videojuegoController = require("../controllers/videojuego.controllers.js");
const { verificar } = require("../middlewares/auth.js");
const { autorizarRecurso } = require("../middlewares/permit-videojuego.js");

router.get("/", videojuegoController.listar);
router.get("/:id", videojuegoController.obtener);
router.post("/", verificar, autorizarRecurso("Videojuego"), videojuegoController.crear);
router.put("/:id", verificar, autorizarRecurso("Videojuego"), videojuegoController.actualizar);
router.patch("/:id", verificar, autorizarRecurso("Videojuego"), videojuegoController.actualizar);
router.delete("/:id", verificar, autorizarRecurso("Videojuego"), videojuegoController.eliminar);

module.exports = router;
