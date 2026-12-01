function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.dbUser || !roles.includes(req.dbUser.role)) {
            console.warn(`Acesso negado para ${req.dbUser?.email} em ${req.method} ${req.originalUrl}`);
            return res.status(403).json({ message: "Você não tem permissão para esta ação." });
        }
        next();
    };
}

module.exports = requireRole;