const userService = require("../services/userService");

async function loadUser(req, res, next) {
    try {
        const user = await userService.syncUser(req.user);

        if (!user.active) {
            return res.status(403).json({ message: "Usuário inativo. Procure um administrador." });
        }

        req.dbUser = user;
        next();
    } catch (error) {
        console.error("Erro ao carregar usuário: ", error);
        res.status(500).json({ message: "Erro ao carregar usuário." });
    }
}

module.exports = loadUser;