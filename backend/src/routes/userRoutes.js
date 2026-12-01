const express = require("express");
const router = express.Router();
const requireRole = require("../middlewares/requireRole");

const {
    getMe,
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} = require("../controllers/userController");

router.get("/me", getMe);
router.get("/", requireRole("ADMIN"), getAllUsers);
router.get("/:id", requireRole("ADMIN"), getUserById);
router.post("/", requireRole("ADMIN"), createUser);
router.put("/:id", requireRole("ADMIN"), updateUser);
router.delete("/:id", requireRole("ADMIN"), deleteUser);

module.exports = router;