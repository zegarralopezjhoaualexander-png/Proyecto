const express = require("express");
const router = express.Router();

const authController = require("./src/lib/controllers/auth.controllers.js");
const { verificar } = require("./src/lib/middlewares/auth.js");

router.post("/api/auth/register", authController.register);
router.post("/api/auth/login", authController.login);
router.get("/api/auth/perfil", verificar, authController.perfil);

module.exports = router;
