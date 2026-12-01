const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");

const {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
} = require("../controllers/categoryController");

router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.post("/", requireRole("ADMIN"), createCategory);
router.put("/:id", requireRole("ADMIN"), updateCategory);
router.delete("/:id", requireRole("ADMIN"), deleteCategory);

module.exports = router;