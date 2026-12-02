const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");
const uploadPhoto = require("../middlewares/uploadPhoto");

const {
    getAllEquipments,
    getEquipmentById,
    getEquipmentHistory,
    createEquipment,
    updateEquipment,
    uploadEquipmentPhoto,
    deleteEquipment,
} = require("../controllers/equipmentController");

router.get("/", getAllEquipments);
router.get("/:id", getEquipmentById);
router.get("/:id/history", getEquipmentHistory);
router.post("/", requireRole("ADMIN"), createEquipment);
router.put("/:id", requireRole("ADMIN"), updateEquipment);
router.post("/:id/photo", requireRole("ADMIN"), uploadPhoto, uploadEquipmentPhoto);
router.delete("/:id", requireRole("ADMIN"), deleteEquipment);

module.exports = router;