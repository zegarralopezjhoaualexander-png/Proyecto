require("dotenv/config");
const prisma = require("./src/lib/prisma");

async function main() {
    await prisma.categoria.createMany({
        data: [
            { nombre: "Deportes" },
            { nombre: "Aventura" },
            { nombre: "Rol" },
            { nombre: "Acción" },
            { nombre: "Indie" },
        ],
    });
    console.log("Categorías insertadas correctamente");

    await prisma.videojuego.createMany({
        data: [
            { nombre: "FIFA 2026", fecha: new Date("2026-11-01T09:00:00"), categoriaId: 1 },
            { nombre: "Minecraft", fecha: new Date("2026-11-02T10:00:00"), categoriaId: 2 },
            { nombre: "Elden Ring", fecha: new Date("2026-11-03T11:00:00"), categoriaId: 3 },
            { nombre: "Hollow Knight", fecha: new Date("2026-11-04T08:00:00"), categoriaId: 5 },
            { nombre: "God of War", fecha: new Date("2026-11-05T07:00:00"), categoriaId: 4 },
        ],
    });
    console.log("Juegos insertados correctamente");

    await prisma.cliente.createMany({
        data: [
            { nombre: "Diego Quispe", correo: "diego.quispe@correo.com", celular: "987654321" },
            { nombre: "Lucía Ramos", correo: "lucia.ramos@correo.com", celular: "912345678" },
            { nombre: "Carlos Mendoza", correo: "carlos.mendoza@correo.com", celular: "956781234" },
            { nombre: "Ana Torres", correo: "ana.torres@correo.com", celular: "934567890" },
            { nombre: "Luis Vargas", correo: "luis.vargas@correo.com", celular: "923456789" },
        ],
    });
    console.log("Clientes insertados correctamente");

    await prisma.cupon.createMany({
        data: [
            { codigo: "BIENVENIDO10", descuento: 10, activo: true },
            { codigo: "VERANO15", descuento: 15, activo: true },
            { codigo: "GAMER20", descuento: 20, activo: true },
            { codigo: "NAVIDAD25", descuento: 25, activo: false },
            { codigo: "AMIGO5", descuento: 5, activo: true },
        ],
    });
    console.log("Cupones insertados correctamente");

    await prisma.pedido.createMany({
        data: [
            { codigo: "ORD-0001", total: 250.0, estado: "PAGADO", clienteId: 1, cuponId: 1 },
            { codigo: "ORD-0002", total: 260.0, estado: "PAGADO", clienteId: 2 },
            { codigo: "ORD-0003", total: 120.0, estado: "PENDIENTE", clienteId: 3, cuponId: 2 },
            { codigo: "ORD-0004", total: 200.0, estado: "PAGADO", clienteId: 4 },
            { codigo: "ORD-0005", total: 330.0, estado: "CANCELADO", clienteId: 5, cuponId: 5 },
        ],
    });
    console.log("Pedidos insertados correctamente");

    await prisma.detallePedido.createMany({
        data: [
            { pedidoId: 1, videojuegoId: 1, cantidad: 1, precioUnitario: 250.0 },
            { pedidoId: 2, videojuegoId: 2, cantidad: 1, precioUnitario: 80.0 },
            { pedidoId: 2, videojuegoId: 3, cantidad: 1, precioUnitario: 180.0 },
            { pedidoId: 3, videojuegoId: 4, cantidad: 2, precioUnitario: 60.0 },
            { pedidoId: 4, videojuegoId: 5, cantidad: 1, precioUnitario: 200.0 },
        ],
    });
    console.log("Detalles de pedido insertados correctamente");
}

main()
.catch((e) => {console.error(e); process.exit(1); })
.finally(() => prisma.$disconnect());