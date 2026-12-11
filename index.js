require("dotenv/config");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./Docs/openapi.js");
const productosController = require("./src/lib/controllers/productos.controllers.js");
const rutasPost = require("./rutas.post.js");
const rutasAuth = require("./rutas.auth.js");
const videojuegoRutas = require("./src/lib/routes/videojuego.routes.js");
const { verificar, autorizar } = require("./src/lib/middlewares/auth.js");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// VIDEOJUEGO
app.use("/api/Videojuego", videojuegoRutas);

app.use("/api-Docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.get("/", (req, res) => {
  res.redirect("/api-Docs");
});

// POST
app.post("/api/productos", verificar, autorizar("ADMIN"), productosController.crear);
app.use(rutasPost);

// AUTH
app.use(rutasAuth);

// GET
app.get("/api/saludo", (req, res) => {
  res.json({ mensaje: "Hola desde mi API" });
});

app.get("/api/yo", (req, res) => {
  res.json({ nombre: "Jhoau Zegarra", carrera: "Ingeniería de Software" });
});

app.get("/api/edad/:anio", (req, res) => {
  const anioActual = new Date().getFullYear();
  const anio = parseInt(req.params.anio);

  if (!Number.isInteger(anio) || anio < 1900 || anio > anioActual) {
    return res.status(400).json({ error: "Año inválido" });
  }

  res.json({ anioNacimiento: anio, edad: anioActual - anio });
});

app.listen(PORT, () => console.log("API lista en el puerto " + PORT));