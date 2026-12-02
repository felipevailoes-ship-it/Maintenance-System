const userService = require("../services/userService");
const { firebaseAdminAuth } = require("../firebaseAdmin");
const parseId = require("../utils/parseId");

const ROLES = ["ADMIN", "TECHNICIAN"];

function parseUserBody(body, isNew) {
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "TECHNICIAN").toUpperCase();
    const active = body.active === true || body.active === "true";

    if (!name) return { error: "O nome é obrigatório." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "E-mail inválido." };
    if (isNew && password.length < 6) return { error: "A senha precisa ter pelo menos 6 caracteres." };
    if (!isNew && password && password.length < 6) return { error: "A senha precisa ter pelo menos 6 caracteres." };
    if (!ROLES.includes(role)) return { error: "Perfil inválido." };

    return { data: { name, email, role, active }, password };
}

function handleError(error, res, action) {
    if (error.code === "P2025") {
        return res.status(404).json({ message: "Usuário não encontrado." });
    }
    if (error.code === "P2002" || error.code === "auth/email-already-exists") {
        return res.status(409).json({ message: "Já existe um usuário com esse e-mail." });
    }
    if (error.code === "P2003") {
        return res.status(409).json({ message: "Não é possível excluir: este usuário abriu ordens de serviço. Desative-o no lugar." });
    }
    if (error.code === "auth/invalid-password") {
        return res.status(400).json({ message: "Senha inválida." });
    }
    console.error(`Erro ao ${action} usuário: `, error);
    res.status(500).json({ message: `Erro ao ${action} usuário.` });
}

function getMe(req, res) {
    res.json(req.dbUser);
}

async function getAllUsers(req, res) {
    try {
        const users = await userService.getAllUsers();
        res.json(users);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function getUserById(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const user = await userService.getUserById(id);
        if (!user) return res.status(404).json({ message: "Usuário não encontrado." });

        res.json(user);
    } catch (error) {
        handleError(error, res, "buscar");
    }
}

async function createUser(req, res) {
    let firebaseUser = null;

    try {
        const { data, password, error } = parseUserBody(req.body, true);
        if (error) return res.status(400).json({ message: error });

        firebaseUser = await firebaseAdminAuth.createUser({
            email: data.email,
            password,
            displayName: data.name,
            disabled: !data.active
        });

        const user = await userService.createUser({ ...data, firebaseUid: firebaseUser.uid });
        res.status(201).json(user);
    } catch (error) {
        if (firebaseUser) {
            await firebaseAdminAuth.deleteUser(firebaseUser.uid).catch(() => {});
        }
        handleError(error, res, "criar");
    }
}

async function updateUser(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        const { data, password, error } = parseUserBody(req.body, false);
        if (error) return res.status(400).json({ message: error });

        if (id === req.dbUser.id && (!data.active || data.role !== "ADMIN")) {
            return res.status(400).json({ message: "Você não pode desativar nem remover o perfil de administrador da sua própria conta." });
        }

        const current = await userService.getUserById(id);
        if (!current) return res.status(404).json({ message: "Usuário não encontrado." });

        const firebaseData = {
            email: data.email,
            displayName: data.name,
            disabled: !data.active
        };
        if (password) firebaseData.password = password;

        await firebaseAdminAuth.updateUser(current.firebaseUid, firebaseData);

        const user = await userService.updateUser(id, data);
        res.json(user);
    } catch (error) {
        handleError(error, res, "atualizar");
    }
}

async function deleteUser(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ message: "ID inválido." });

        if (id === req.dbUser.id) {
            return res.status(400).json({ message: "Você não pode excluir a sua própria conta." });
        }

        const user = await userService.deleteUser(id);
        await firebaseAdminAuth.deleteUser(user.firebaseUid).catch(() => {});

        res.status(204).send();
    } catch (error) {
        handleError(error, res, "excluir");
    }
}

module.exports = {
    getMe,
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};