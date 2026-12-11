const express = require("express");
const router = express.Router();

const videojuegoController = require("../controllers/videojuego.controllers.js");
const { verificar, autorizar } = require("../middlewares/auth.js");

router.get("/", videojuegoController.listar);
router.get("/:id", videojuegoController.obtener);
router.post("/", verificar, autorizar("ADMIN"), videojuegoController.crear);
router.put("/:id", verificar, autorizar("ADMIN"), videojuegoController.actualizar);
router.delete("/:id", verificar, autorizar("ADMIN"), videojuegoController.eliminar);

module.exports = router;
