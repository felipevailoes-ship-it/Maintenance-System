const prisma = require("../database/prisma");

function isAdminEmail(email) {
    return String(process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
        .includes(String(email || "").toLowerCase());
}

async function syncUser({ uid, email, name }) {
    let user = await prisma.user.findUnique({
        where: { firebaseUid: uid }
    });

    if (!user && email) {
        const byEmail = await prisma.user.findUnique({
            where: { email }
        });

        if (byEmail) {
            user = await prisma.user.update({
                where: { id: byEmail.id },
                data: { firebaseUid: uid }
            });
        }
    }

    if (!user) {
        user = await prisma.user.create({
            data: {
                firebaseUid: uid,
                email,
                name: name || email.split("@")[0]
            }
        });
    }

    if (user.role !== "ADMIN" && isAdminEmail(user.email)) {
        user = await prisma.user.update({
            where: { id: user.id },
            data: { role: "ADMIN" }
        });
    }

    return user;
}

async function getAllUsers() {
    return await prisma.user.findMany({
        orderBy: { id: "desc" }
    });
}

async function getUserById(id) {
    return await prisma.user.findUnique({
        where: { id }
    });
}

async function createUser(data) {
    return await prisma.user.create({
        data
    });
}

async function updateUser(id, data) {
    return await prisma.user.update({
        where: { id },
        data
    });
}

async function deleteUser(id) {
    return await prisma.user.delete({
        where: { id }
    });
}

module.exports = {
    syncUser,
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};