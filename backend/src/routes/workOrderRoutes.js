const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");

const {
    getAllWorkOrders,
    getWorkOrderById,
    createWorkOrder,
    updateWorkOrder,
    updateWorkOrderStatus,
    completeWorkOrder,
    deleteWorkOrder,
} = require("../controllers/workOrderController");

router.get("/", getAllWorkOrders);
router.get("/:id", getWorkOrderById);
router.post("/", requireRole("ADMIN"), createWorkOrder);
router.put("/:id", requireRole("ADMIN"), updateWorkOrder);
router.put("/:id/status", requireRole("ADMIN", "TECHNICIAN"), updateWorkOrderStatus);
router.put("/:id/complete", requireRole("ADMIN", "TECHNICIAN"), completeWorkOrder);
router.delete("/:id", requireRole("ADMIN"), deleteWorkOrder);

module.exports = router;