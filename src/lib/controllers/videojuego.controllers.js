const prisma = require("../prisma");
const {
  videojuegoSchema,
  videojuegoUpdateSchema,
} = require("../schemas/videojuego.schema.js");

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

const leerId = (valor) => {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErrorHttp(400, "El id debe ser un número entero mayor que cero");
  }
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

const mensajeZod = (error) => error.issues.map((i) => i.message).join(", ");

const categoriaExiste = async (categoriaId) => {
  if (categoriaId === undefined || categoriaId === null) return true;
  const categoria = await prisma.categoria.findUnique({
    where: { id: categoriaId },
    select: { id: true },
  });
  return Boolean(categoria);
};

const manejar = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    if (e.code === "P2025") {
      return res.status(404).json({ error: "Registro no encontrado" });
    }
    if (e.code === "P2003") {
      return res.status(400).json({ error: "La categoría indicada no existe" });
    }
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

exports.listar = manejar(async (req, res) => {
  const page = leerEnteroPositivo(req.query.page, 1, "page");
  const limit = leerEnteroPositivo(req.query.limit, 10, "limit");

  if (limit > 100) {
    throw new ErrorHttp(400, "limit no puede ser mayor que 100");
  }

  const where = {};

  const nombre = String(req.query.nombre ?? "").trim();
  if (nombre) {
    where.nombre = { contains: nombre, mode: "insensitive" };
  }

  if (req.query.categoriaId !== undefined && req.query.categoriaId !== "") {
    where.categoriaId = leerEnteroPositivo(
      req.query.categoriaId,
      undefined,
      "categoriaId"
    );
  }

  const [total, videojuegos] = await prisma.$transaction([
    prisma.videojuego.count({ where }),
    prisma.videojuego.findMany({
      where,
      include: { categoria: true },
      orderBy: { id: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  res.json({
    data: videojuegos,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

exports.obtener = manejar(async (req, res) => {
  const id = leerId(req.params.id);
  const videojuego = await prisma.videojuego.findUnique({
    where: { id },
    include: { categoria: true },
  });

  if (!videojuego) {
    return res.status(404).json({ error: "Registro no encontrado" });
  }

  res.json(videojuego);
});

exports.crear = manejar(async (req, res) => {
  const resultado = videojuegoSchema.safeParse(req.body);

  if (!resultado.success) {
    return res.status(400).json({ error: mensajeZod(resultado.error) });
  }

  if (!(await categoriaExiste(resultado.data.categoriaId))) {
    return res.status(400).json({ error: "La categoría indicada no existe" });
  }

  const videojuego = await prisma.videojuego.create({
    data: resultado.data,
    include: { categoria: true },
  });

  res.status(201).json(videojuego);
});

exports.actualizar = manejar(async (req, res) => {
  const id = leerId(req.params.id);
  const resultado = videojuegoUpdateSchema.safeParse(req.body);

  if (!resultado.success) {
    return res.status(400).json({ error: mensajeZod(resultado.error) });
  }

  if (
    "categoriaId" in resultado.data &&
    !(await categoriaExiste(resultado.data.categoriaId))
  ) {
    return res.status(400).json({ error: "La categoría indicada no existe" });
  }

  const videojuego = await prisma.videojuego.update({
    where: { id },
    data: resultado.data,
    include: { categoria: true },
  });

  res.json(videojuego);
});

exports.eliminar = manejar(async (req, res) => {
  const id = leerId(req.params.id);
  const videojuego = await prisma.videojuego.delete({ where: { id } });
  res.json(videojuego);
});
