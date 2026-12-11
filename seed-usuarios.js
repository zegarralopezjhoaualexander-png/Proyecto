require("dotenv/config");
const bcrypt = require("bcryptjs");
const prisma = require("./src/lib/prisma");

const cuentas = [
  {
    email: process.env.ADMIN_EMAIL || "admin@videojuegoscheveres.com",
    password: process.env.ADMIN_PASSWORD,
    nombre: "Administrador",
    rol: "ADMIN",
  },
  {
    email: process.env.USER_EMAIL || "user@videojuegoscheveres.com",
    password: process.env.USER_PASSWORD,
    nombre: "Usuario Demo",
    rol: "USER",
  },
];

async function main() {
  for (const cuenta of cuentas) {
    const hash = await bcrypt.hash(cuenta.password, 10);
    const usuario = await prisma.usuario.upsert({
      where: { email: cuenta.email },
      update: { password: hash, nombre: cuenta.nombre, rol: cuenta.rol },
      create: {
        email: cuenta.email,
        password: hash,
        nombre: cuenta.nombre,
        rol: cuenta.rol,
      },
    });
    console.log("LISTO " + usuario.email + " rol=" + usuario.rol);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
