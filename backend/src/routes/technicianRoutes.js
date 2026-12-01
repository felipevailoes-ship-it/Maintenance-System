const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");

const {
    getAllTechnicians,
    getTechnicianById,
    createTechnician,
    updateTechnician,
    deleteTechnician,
} = require("../controllers/technicianController");

router.get("/", getAllTechnicians);
router.get("/:id", getTechnicianById);
router.post("/", requireRole("ADMIN"), createTechnician);
router.put("/:id", requireRole("ADMIN"), updateTechnician);
router.delete("/:id", requireRole("ADMIN"), deleteTechnician);

module.exports = router;