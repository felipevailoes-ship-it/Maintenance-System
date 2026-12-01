const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");

const {
    getAllLocations,
    getLocationById,
    createLocation,
    updateLocation,
    deleteLocation,
} = require("../controllers/locationController");

router.get("/", getAllLocations);
router.get("/:id", getLocationById);
router.post("/", requireRole("ADMIN"), createLocation);
router.put("/:id", requireRole("ADMIN"), updateLocation);
router.delete("/:id", requireRole("ADMIN"), deleteLocation);

module.exports = router;