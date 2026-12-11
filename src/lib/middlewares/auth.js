const jwt = require("jsonwebtoken");

exports.verificar = (req, res, next) => {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  const token = header.slice(7).trim();

  if (!token) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
};

exports.autorizar = (...rolesPermitidos) => (req, res, next) => {
  const rol = String((req.usuario && req.usuario.rol) || "").toUpperCase();
  const permitidos = rolesPermitidos.map((r) => String(r).toUpperCase());

  if (!rol || !permitidos.includes(rol)) {
    return res
      .status(403)
      .json({ error: "No tienes permiso para acceder a este recurso" });
  }

  next();
};
