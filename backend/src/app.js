const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors()); // libera o front localhost 5500 para chamar a api

app.use(express.json()); // transforma o json do corpo da requisição em req.body

const equipmentRoutes = require("./routes/equipmentRoutes");
app.use("/equipments", equipmentRoutes);

const categoryRoutes = require("./routes/categoryRoutes");
app.use("/categories", categoryRoutes);

const technicianRoutes = require("./routes/technicianRoutes");
app.use("/technicians", technicianRoutes);

module.exports = app;