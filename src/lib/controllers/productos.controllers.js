exports.crear = async (req, res, next) => {
  try {
    const nuevo = await prisma.producto.create({
      data: req.body,
    });
    res.status(201).json(nuevo);
  } catch (err) { next(err); }
};