const express = require("express");
const router = express.Router();

const { verificar, autorizar } = require("./src/lib/middlewares/auth.js");

// Ajusta esta ruta si tu prisma.js exporta distinto
const prismaModule = require("./src/lib/prisma");
const prisma = prismaModule.prisma || prismaModule;

// Tablas: ruta en la URL, modelo de Prisma y campos
const recursos = [
  {
    ruta: "Categoria",
    modelo: "categoria",
    campos: {
      nombre: { type: "string", required: true, example: "Acción" },
    },
    listar: {
      filtros: { id: "integer", nombre: "texto" },
    },
  },
  {
    ruta: "Cliente",
    modelo: "cliente",
    campos: {
      nombre: { type: "string", required: true, example: "Jhoau Zegarra" },
      correo: { type: "string", required: true, example: "jhoau@correo.com" },
      celular: { type: "string", example: "987654321" },
    },
  },
  {
    ruta: "Cupon",
    modelo: "cupon",
    campos: {
      codigo: { type: "string", required: true, example: "DESC10" },
      descuento: { type: "integer", required: true, example: 10 },
      activo: { type: "boolean", example: true },
    },
  },
  {
    ruta: "DetallePedido",
    modelo: "detallePedido",
    campos: {
      cantidad: { type: "integer", example: 1 },
      precioUnitario: { type: "number", decimal: true, required: true, example: 59.9 },
      pedidoId: { type: "integer", required: true, example: 1 },
      videojuegoId: { type: "integer", required: true, example: 1 },
    },
  },
  {
    ruta: "Pedido",
    modelo: "pedido",
    campos: {
      codigo: { type: "string", required: true, example: "PED-001" },
      total: { type: "number", decimal: true, required: true, example: 59.9 },
      estado: { type: "string", example: "PENDIENTE" },
      clienteId: { type: "integer", required: true, example: 1 },
      cuponId: { type: "integer", nullable: true, example: 1 },
    },
  },
];

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

const leerId = (valor) => {
  const id = Number(valor);
  if (!Number.isInteger(id)) throw new ErrorHttp(400, "El id debe ser un número entero");
  return id;
};

const leerEnteroPositivo = (valor, porDefecto, nombre) => {
  if (valor === undefined || valor === null || valor === "") return porDefecto;
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    throw new ErrorHttp(400, `${nombre} debe ser un número entero mayor que cero`);
  }
  return numero;
};

// Deja pasar solo los campos definidos y convierte las fechas
const preparar = (campos, body, parcial) => {
  const data = {};
  for (const [nombre, c] of Object.entries(campos)) {
    let valor = (body || {})[nombre];
    if (valor === undefined) {
      if (!parcial && c.required) {
        throw new ErrorHttp(400, `El campo "${nombre}" es obligatorio`);
      }
      continue;
    }
    if (valor !== null && c.format === "date") {
      const fecha = new Date(valor);
      if (Number.isNaN(fecha.getTime())) {
        throw new ErrorHttp(400, `El campo "${nombre}" no es una fecha válida`);
      }
      valor = fecha;
    }
    data[nombre] = valor;
  }
  if (parcial && Object.keys(data).length === 0) {
    throw new ErrorHttp(400, "Envía al menos un campo para actualizar");
  }
  return data;
};

const manejar = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    if (e.code === "P2025") return res.status(404).json({ error: "Registro no encontrado" });
    if (e.code === "P2002") return res.status(409).json({ error: "Ya existe un registro con ese valor único" });
    if (e.code === "P2003") return res.status(409).json({ error: "Relación inválida o registro en uso por otra tabla" });
    res.status(400).json({ error: String(e.message).trim().split("\n").pop() });
  }
};

for (const { ruta, modelo, campos, listar } of recursos) {
  const db = () => prisma[modelo];
  const base = `/api/${ruta}`;

  router.get(base, verificar, manejar(async (req, res) => {
    if (!listar) {
      return res.json(await db().findMany({ orderBy: { id: "asc" } }));
    }

    const page = leerEnteroPositivo(req.query.page, 1, "page");
    const limit = leerEnteroPositivo(req.query.limit, 10, "limit");

    if (limit > 50) {
      throw new ErrorHttp(400, "limit no puede ser mayor que 50");
    }

    const where = {};

    if (listar.filtros.id && req.query.id !== undefined && req.query.id !== "") {
      where.id = leerEnteroPositivo(req.query.id, undefined, "id");
    }

    if (listar.filtros.nombre) {
      const nombre = String(req.query.nombre ?? "").trim();
      if (nombre) {
        where.nombre = { contains: nombre, mode: "insensitive" };
      }
    }

    const [total, data] = await Promise.all([
      db().count({ where }),
      db().findMany({
        where,
        orderBy: { id: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    res.json({ data, meta: { page, limit, total, totalPages } });
  }));

  router.get(`${base}/:id`, verificar, manejar(async (req, res) => {
    const item = await db().findUnique({ where: { id: leerId(req.params.id) } });
    if (!item) return res.status(404).json({ error: "Registro no encontrado" });
    res.json(item);
  }));

  router.post(base, verificar, autorizar("ADMIN"), manejar(async (req, res) => {
    const data = preparar(campos, req.body, false);
    res.status(201).json(await db().create({ data }));
  }));

  router.put(`${base}/:id`, verificar, autorizar("ADMIN"), manejar(async (req, res) => {
    const data = preparar(campos, req.body, true);
    res.json(await db().update({ where: { id: leerId(req.params.id) }, data }));
  }));

  router.patch(`${base}/:id`, verificar, autorizar("ADMIN"), manejar(async (req, res) => {
    const data = preparar(campos, req.body, true);
    res.json(await db().update({ where: { id: leerId(req.params.id) }, data }));
  }));

  router.delete(`${base}/:id`, verificar, autorizar("ADMIN"), manejar(async (req, res) => {
    res.json(await db().delete({ where: { id: leerId(req.params.id) } }));
  }));
}

module.exports = router;
// La documentación lee esta lista para generar el Swagger
module.exports.recursos = recursos;