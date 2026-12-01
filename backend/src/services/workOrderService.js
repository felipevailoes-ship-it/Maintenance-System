const prisma = require("../database/prisma");

const include = {
    equipment: true,
    technician: true,
    createdBy: { select: { id: true, name: true, email: true } }
};

async function refreshEquipmentStatus(tx, equipmentId) {
    const equipment = await tx.equipment.findUnique({
        where: { id: equipmentId }
    });

    if (!equipment || equipment.status === "INACTIVE") {
        return;
    }

    const openOrders = await tx.workOrder.count({
        where: { equipmentId, status: { not: "COMPLETED" } }
    });

    await tx.equipment.update({
        where: { id: equipmentId },
        data: { status: openOrders > 0 ? "MAINTENANCE" : "ACTIVE" }
    });
}

async function getAllWorkOrders() {
    return await prisma.workOrder.findMany({
        orderBy: { id: "desc" },
        include
    });
}

async function getWorkOrderById(id) {
    return await prisma.workOrder.findUnique({
        where: { id },
        include
    });
}

async function createWorkOrder(data) {
    return await prisma.$transaction(async (tx) => {
        const created = await tx.workOrder.create({
            data: {
                ...data,
                protocol: `OS-${Date.now()}`,
                completedAt: data.status === "COMPLETED" ? new Date() : null
            }
        });

        const protocol = `OS-${new Date().getFullYear()}-${String(created.id).padStart(5, "0")}`;

        await tx.workOrder.update({
            where: { id: created.id },
            data: { protocol }
        });

        await refreshEquipmentStatus(tx, created.equipmentId);

        return await tx.workOrder.findUnique({
            where: { id: created.id },
            include
        });
    });
}

async function updateWorkOrder(id, data) {
    return await prisma.$transaction(async (tx) => {
        const current = await tx.workOrder.findUnique({
            where: { id }
        });

        if (!current) {
            return null;
        }

        let completedAt = current.completedAt;

        if (data.status === "COMPLETED" && !completedAt) {
            completedAt = new Date();
        }

        if (data.status !== "COMPLETED") {
            completedAt = null;
        }

        const updated = await tx.workOrder.update({
            where: { id },
            data: { ...data, completedAt },
            include
        });

        await refreshEquipmentStatus(tx, updated.equipmentId);

        if (current.equipmentId !== updated.equipmentId) {
            await refreshEquipmentStatus(tx, current.equipmentId);
        }

        return updated;
    });
}

async function deleteWorkOrder(id) {
    return await prisma.$transaction(async (tx) => {
        const deleted = await tx.workOrder.delete({
            where: { id }
        });

        await refreshEquipmentStatus(tx, deleted.equipmentId);

        return deleted;
    });
}

module.exports = {
    getAllWorkOrders,
    getWorkOrderById,
    createWorkOrder,
    updateWorkOrder,
    deleteWorkOrder
};