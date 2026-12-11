const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prisma");

exports.register = async (req, res, next) => {
  try {
    const { email, password, nombre } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: "Email y password son obligatorios" });
    }

    const existente = await prisma.usuario.findUnique({ where: { email } });

    if (existente) {
      return res.status(409).json({ error: "El email ya está registrado" });
    }

    const hash = await bcrypt.hash(password, 10);

    const usuario = await prisma.usuario.create({
      data: { email, password: hash, nombre, rol: "USER" },
    });

    res.status(201).json({
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
    });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ error: "El email ya está registrado" });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: "Email y password son obligatorios" });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const valida = await bcrypt.compare(password, usuario.password);

    if (!valida) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      token,
      usuario: {
        id: usuario.id,
        email: usuario.email,
        nombre: usuario.nombre,
        rol: usuario.rol,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.perfil = (req, res) => {
  const { id, email, nombre, rol } = req.usuario || {};
  res.json({ id, email, nombre, rol });
};
