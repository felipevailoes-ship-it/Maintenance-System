const prisma = require("../database/prisma");

const include = { category: true, location: true };

async function getAllEquipments() {
    return await prisma.equipment.findMany({
        orderBy: { id: "desc" },
        include
    });
}

async function getEquipmentById(id) {
    return await prisma.equipment.findUnique({
        where: { id },
        include
    });
}

async function getEquipmentHistory(id) {
    return await prisma.workOrder.findMany({
        where: { equipmentId: id },
        orderBy: { openedAt: "desc" },
        include: {
            technician: true,
            createdBy: { select: { id: true, name: true, email: true } }
        }
    });
}

async function updateEquipmentPhoto(id, photoUrl) {
    return await prisma.equipment.update({
        where: { id },
        data: { photoUrl },
        include
    });
}

async function createEquipment(data) {
    return await prisma.equipment.create({
        data,
        include
    });
}

async function updateEquipment(id, data) {
    return await prisma.equipment.update({
        where: { id },
        data,
        include
    });
}

async function deleteEquipment(id) {
    return await prisma.equipment.delete({
        where: { id }
    });
}

module.exports = {
    getAllEquipments,
    getEquipmentById,
    getEquipmentHistory,
    updateEquipmentPhoto,
    createEquipment,
    updateEquipment,
    deleteEquipment
};