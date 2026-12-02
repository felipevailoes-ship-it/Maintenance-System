const prisma = require("../database/prisma");

async function getDashboard() {
    const [activeEquips, inMaintenance, inactiveEquips, preventiveMaintenance, openWorkOrders] = await Promise.all([
        prisma.equipment.count({ where: { status: "ACTIVE" } }),
        prisma.equipment.count({ where: { status: "MAINTENANCE" } }),
        prisma.equipment.count({ where: { status: "INACTIVE" } }),
        prisma.workOrder.count({ where: { type: "PREVENTIVE", status: { not: "COMPLETED" } } }),
        prisma.workOrder.count({ where: { status: { not: "COMPLETED" } } })
    ]);

    return {
        activeEquips,
        inMaintenance,
        inactiveEquips,
        preventiveMaintenance,
        openWorkOrders
    };
}

module.exports = { getDashboard };