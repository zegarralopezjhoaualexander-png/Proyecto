const json = (schema) => ({ "application/json": { schema } });

const error = (description) => ({
  description,
  content: json({ type: "object", properties: { error: { type: "string" } } }),
});

const categoria = {
  type: "object",
  nullable: true,
  properties: {
    id: { type: "integer", example: 1 },
    nombre: { type: "string", example: "Acción" },
    createdAt: { type: "string", format: "date-time" },
  },
};

const videojuego = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    nombre: { type: "string", example: "Zelda" },
    fecha: { type: "string", format: "date-time", example: "2026-12-03T00:00:00.000Z" },
    createdAt: { type: "string", format: "date-time" },
    categoriaId: { type: "integer", nullable: true, example: 1 },
    categoria,
  },
};

const entrada = {
  type: "object",
  required: ["nombre", "fecha"],
  properties: {
    nombre: { type: "string", example: "Zelda" },
    fecha: { type: "string", format: "date", example: "2026-12-03" },
    categoriaId: { type: "integer", nullable: true, example: 1 },
  },
};

const entradaParcial = {
  type: "object",
  properties: entrada.properties,
};

const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", example: 1 },
};

const paginaParams = [
  {
    name: "page",
    in: "query",
    required: false,
    description: "Número de página (entero mayor que cero)",
    schema: { type: "integer", minimum: 1, default: 1, example: 1 },
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "Cantidad de resultados por página (máximo 100)",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 10, example: 10 },
  },
  {
    name: "categoriaId",
    in: "query",
    required: false,
    description: "Filtra por categoría",
    schema: { type: "integer", minimum: 1, example: 1 },
  },
  {
    name: "nombre",
    in: "query",
    required: false,
    description: "Filtra por nombre (búsqueda sin distinguir mayúsculas)",
    schema: { type: "string", example: "Zelda" },
  },
];

const listaPaginada = {
  type: "object",
  properties: {
    data: { type: "array", items: videojuego },
    meta: {
      type: "object",
      properties: {
        total: { type: "integer", example: 25 },
        page: { type: "integer", example: 1 },
        limit: { type: "integer", example: 10 },
        totalPages: { type: "integer", example: 3 },
        hasNextPage: { type: "boolean", example: true },
        hasPrevPage: { type: "boolean", example: false },
      },
    },
  },
};

const ejemploListaPaginada = {
  data: [
    {
      id: 1,
      nombre: "Zelda",
      fecha: "2026-12-03T00:00:00.000Z",
      createdAt: "2026-12-03T00:00:00.000Z",
      categoriaId: 1,
      categoria: { id: 1, nombre: "Acción" },
    },
  ],
  meta: {
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

module.exports = {
  "/api/Videojuego": {
    get: {
      summary: "Lista de Videojuego con su categoría",
      tags: ["Videojuego"],
      description:
        "Acceso público. No requiere autenticación. Admite paginación (page, limit) y filtros (nombre, categoriaId).",
      parameters: paginaParams,
      responses: {
        200: {
          description: "Lista paginada",
          content: {
            "application/json": {
              schema: listaPaginada,
              example: ejemploListaPaginada,
            },
          },
        },
        400: error("Parámetros de paginación o filtros inválidos"),
      },
    },
    post: {
      summary: "Crea un Videojuego",
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: json(entrada) },
      responses: {
        201: { description: "Creado", content: json(videojuego) },
        400: error("Datos inválidos o categoría inexistente"),
        401: error("Token no proporcionado, inválido o expirado"),
        403: error("El usuario no tiene permiso"),
      },
    },
  },
  "/api/Videojuego/{id}": {
    get: {
      summary: "Obtiene un Videojuego con su categoría",
      parameters: [idParam],
      responses: {
        200: { description: "Encontrado", content: json(videojuego) },
        404: error("No encontrado"),
      },
    },
    put: {
      summary: "Actualiza un Videojuego",
      security: [{ bearerAuth: [] }],
      parameters: [idParam],
      requestBody: { required: true, content: json(entradaParcial) },
      responses: {
        200: { description: "Actualizado", content: json(videojuego) },
        400: error("Datos inválidos o categoría inexistente"),
        401: error("Token no proporcionado, inválido o expirado"),
        403: error("El usuario no tiene permiso"),
        404: error("No encontrado"),
      },
    },
    patch: {
      summary: "Actualiza parcialmente un Videojuego",
      security: [{ bearerAuth: [] }],
      parameters: [idParam],
      requestBody: { required: true, content: json(entradaParcial) },
      responses: {
        200: { description: "Actualizado", content: json(videojuego) },
        400: error("Datos inválidos o categoría inexistente"),
        401: error("Token no proporcionado, inválido o expirado"),
        403: error("El usuario no tiene permiso"),
        404: error("No encontrado"),
      },
    },
    delete: {
      summary: "Elimina un Videojuego",
      security: [{ bearerAuth: [] }],
      parameters: [idParam],
      responses: {
        200: { description: "Eliminado", content: json(videojuego) },
        401: error("Token no proporcionado, inválido o expirado"),
        403: error("El usuario no tiene permiso"),
        404: error("No encontrado"),
        409: error("Registro en uso por otra tabla"),
      },
    },
  },
};
