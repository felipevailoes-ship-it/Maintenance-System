const express = require("express");
const cors = require("cors");

const authenticateToken = require("./middlewares/authenticateToken");
const loadUser = require("./middlewares/loadUser");

const equipmentRoutes = require("./routes/equipmentRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const technicianRoutes = require("./routes/technicianRoutes");
const locationRoutes = require("./routes/locationRoutes");
const userRoutes = require("./routes/userRoutes");
const workOrderRoutes = require("./routes/workOrderRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
});

app.use(authenticateToken, loadUser);

app.use("/dashboard", dashboardRoutes);
app.use("/equipments", equipmentRoutes);
app.use("/categories", categoryRoutes);
app.use("/technicians", technicianRoutes);
app.use("/locations", locationRoutes);
app.use("/work-orders", workOrderRoutes);
app.use("/users", userRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Rota não encontrada." });
});

app.use((error, req, res, next) => {
    console.error("Erro não tratado: ", error);
    res.status(error.status || 500).json({ message: error.publicMessage || "Erro interno do servidor." });
});

module.exports = app;