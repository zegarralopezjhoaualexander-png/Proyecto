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

const paths = {};

for (const { ruta, campos } of recursos) {
  const entrada = esquemaEntrada(campos);
  const { required, ...entradaParcial } = entrada; // en PUT ningún campo es obligatorio
  const salida = esquemaSalida(campos);

  paths[`/api/${ruta}`] = {
    get: {
      summary: `Lista de ${ruta}`,
      tags: [ruta],
      responses: {
        200: { description: "Lista", content: json({ type: "array", items: salida }) },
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