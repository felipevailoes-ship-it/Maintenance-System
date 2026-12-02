const dashboardService = require("../services/dashboardService");

async function getDashboard(req, res) {
    try {
        const data = await dashboardService.getDashboard();
        res.json(data);
    } catch (error) {
        console.error("Erro ao carregar dashboard: ", error);
        res.status(500).json({ message: "Erro ao carregar dashboard." });
    }
}

module.exports = { getDashboard };