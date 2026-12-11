const matrizPermisos = Object.freeze({
  Videojuego: Object.freeze({
    GET: Object.freeze(["PUBLIC"]),
    POST: Object.freeze(["ADMIN"]),
    PUT: Object.freeze(["ADMIN"]),
    PATCH: Object.freeze(["ADMIN"]),
    DELETE: Object.freeze(["ADMIN"]),
  }),
});

const puede = (recurso, accion, rol) => {
  const roles = matrizPermisos[recurso]?.[String(accion).toUpperCase()] || [];
  if (roles.includes("PUBLIC")) return true;
  return Boolean(rol) && roles.includes(String(rol).toUpperCase());
};

const autorizarRecurso = (recurso) => (req, res, next) => {
  if (puede(recurso, req.method, req.usuario?.rol)) return next();

  return res
    .status(403)
    .json({ error: "No tienes permiso para acceder a este recurso" });
};

module.exports = { matrizPermisos, puede, autorizarRecurso };
