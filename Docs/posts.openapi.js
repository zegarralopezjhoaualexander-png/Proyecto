const { recursos } = require("../rutas.post");

const json = (schema) => ({ "application/json": { schema } });

const error = (description) => ({
  description,
  content: json({ type: "object", properties: { error: { type: "string" } } }),
});

const propiedadEntrada = (c) => {
  const p = { type: c.type, example: c.example };
  if (c.format) p.format = c.format;
  if (c.nullable) p.nullable = true;
  return p;
};

const propiedadSalida = (c) => {
  if (c.format === "date") {
    return { type: "string", format: "date-time", example: new Date(c.example).toISOString() };
  }
  if (c.decimal) return { type: "string", example: Number(c.example).toFixed(2) };
  return propiedadEntrada(c);
};

const esquemaEntrada = (campos) => {
  const entradas = Object.entries(campos);
  const required = entradas.filter(([, c]) => c.required).map(([k]) => k);
  const schema = {
    type: "object",
    properties: Object.fromEntries(entradas.map(([k, c]) => [k, propiedadEntrada(c)])),
  };
  if (required.length) schema.required = required;
  return schema;
};

const esquemaSalida = (campos) => ({
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    ...Object.fromEntries(Object.entries(campos).map(([k, c]) => [k, propiedadSalida(c)])),
    createdAt: { type: "string", format: "date-time", example: new Date().toISOString() },
  },
});

const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", example: 1 },
};

const parametrosListar = (listar) => {
  if (!listar) return [];
  const params = [
    {
      name: "page",
      in: "query",
      required: false,
      description: "Número de página (mínimo 1)",
      schema: { type: "integer", minimum: 1, default: 1, example: 1 },
    },
    {
      name: "limit",
      in: "query",
      required: false,
      description: "Resultados por página (máximo 50)",
      schema: { type: "integer", minimum: 1, maximum: 50, default: 10, example: 10 },
    },
  ];
  if (listar.filtros.id) {
    params.push({
      name: "id",
      in: "query",
      required: false,
      description: "Filtra por id exacto",
      schema: { type: "integer", minimum: 1, example: 1 },
    });
  }
  if (listar.filtros.nombre) {
    params.push({
      name: "nombre",
      in: "query",
      required: false,
      description: "Filtra por nombre (contains, sin distinguir mayúsculas)",
      schema: { type: "string", example: "Acción" },
    });
  }
  return params;
};

const respuestaPaginada = (salida) => ({
  description: "Lista paginada",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          data: { type: "array", items: salida },
          meta: {
            type: "object",
            properties: {
              page: { type: "integer", example: 1 },
              limit: { type: "integer", example: 10 },
              total: { type: "integer", example: 1 },
              totalPages: { type: "integer", example: 1 },
            },
          },
        },
      },
      example: {
        data: [
          {
            id: 1,
            nombre: "Acción",
            createdAt: "2026-12-11T00:00:00.000Z",
          },
        ],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
    },
  },
});

const paths = {};

for (const { ruta, campos, listar } of recursos) {
  const entrada = esquemaEntrada(campos);
  const { required, ...entradaParcial } = entrada; // en PUT ningún campo es obligatorio
  const salida = esquemaSalida(campos);

  paths[`/api/${ruta}`] = {
    get: {
      summary: `Lista de ${ruta}`,
      tags: [ruta],
      ...(listar ? { parameters: parametrosListar(listar) } : {}),
      responses: {
        200: listar
          ? respuestaPaginada(salida)
          : { description: "Lista", content: json({ type: "array", items: salida }) },
      },
    },
    post: {
      summary: `Crea un registro de ${ruta}`,
      tags: [ruta],
      requestBody: { required: true, content: json(entrada) },
      responses: {
        201: { description: "Creado", content: json(salida) },
        400: error("Datos inválidos"),
        409: error("Valor único duplicado o relación inválida"),
      },
    },
  };

  paths[`/api/${ruta}/{id}`] = {
    get: {
      summary: `Obtiene un registro de ${ruta}`,
      tags: [ruta],
      parameters: [idParam],
      responses: {
        200: { description: "Encontrado", content: json(salida) },
        404: error("No encontrado"),
      },
    },
    put: {
      summary: `Actualiza un registro de ${ruta}`,
      tags: [ruta],
      parameters: [idParam],
      requestBody: { required: true, content: json(entradaParcial) },
      responses: {
        200: { description: "Actualizado", content: json(salida) },
        400: error("Datos inválidos"),
        404: error("No encontrado"),
        409: error("Valor único duplicado o relación inválida"),
      },
    },
    delete: {
      summary: `Elimina un registro de ${ruta}`,
      tags: [ruta],
      parameters: [idParam],
      responses: {
        200: { description: "Eliminado", content: json(salida) },
        404: error("No encontrado"),
        409: error("Registro en uso por otra tabla"),
      },
    },
  };
}

module.exports = paths;