module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Mi primera API en express",
    version: "1.0.0",
    description: "Backend Developer Web",
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  paths: {
    "/api/saludo": {
      get: {
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses: {
          200: {
            description: "Saludo devuelto correctamente",
            content: {
              "application/json": {
                example: { mensaje: "Hola desde mi API" },
              },
            },
          },
        },
      },
    },
    "/api/yo": {
      get: {
        tags: ["Ejercicios"],
        summary: "Devuelve mi nombre y mi carrera",
        responses: {
          200: {
            description: "Nombre y carrera devueltos correctamente",
            content: {
              "application/json": {
                example: {
                  nombre: "Jhoau Zegarra",
                  carrera: "Ingeniería de Software",
                },
              },
            },
          },
        },
      },
    },
    "/api/edad/{anio}": {
      get: {
        tags: ["Ejercicios"],
        summary: "Devuelve la edad según el año de nacimiento",
        parameters: [
          {
            name: "anio",
            in: "path",
            description: "Año de nacimiento",
            required: true,
            schema: { type: "integer", example: 2007 },
          },
        ],
        responses: {
          200: {
            description: "Edad devuelta correctamente",
            content: {
              "application/json": {
                example: { anioNacimiento: 2007, edad: 19 },
              },
            },
          },
          400: {
            description: "Año inválido",
            content: {
              "application/json": {
                example: { error: "Año inválido" },
              },
            },
          },
        },
      },
    },
  },
};

// Fusiona rutas preservando las claves de cada operación (parameters, responses, etc.)
const fusionarPaths = (origen) => {
  for (const [ruta, metodos] of Object.entries(origen)) {
    const destino = module.exports.paths[ruta] || (module.exports.paths[ruta] = {});
    for (const [metodo, operacion] of Object.entries(metodos)) {
      destino[metodo] = { ...(destino[metodo] || {}), ...operacion };
    }
  }
};

fusionarPaths(require("./posts.openapi"));
fusionarPaths(require("./videojuego.openapi"));
// Agrupa TODAS las operaciones por método HTTP (GET, POST, PUT, DELETE)
const metodosHttp = ["get", "post", "put", "delete"];

for (const metodos of Object.values(module.exports.paths)) {
  for (const metodo of metodosHttp) {
    if (metodos[metodo]) {
      metodos[metodo].tags = [metodo.toUpperCase()];
    }
  }
}

// Define el orden de los grupos
module.exports.tags = metodosHttp.map((m) => ({ name: m.toUpperCase() }));