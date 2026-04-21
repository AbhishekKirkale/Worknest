const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middlewares/auth.middleware");
const roleMiddleware = require("../../middlewares/role.middleware");

const userController = require("./user.controller");

router.post("/", authMiddleware, roleMiddleware(["SUPER_ADMIN", "ADMIN"]), userController.createUser);

// ⚠️ Ye tabhi rakho jab controller me function ho
router.get("/", authMiddleware, roleMiddleware(["SUPER_ADMIN", "ADMIN", "PROJECT_MANAGER"]), userController.getUsers);
router.put("/:id/role", authMiddleware, roleMiddleware(["SUPER_ADMIN", "ADMIN"]), userController.updateUserRole);
router.patch("/:id/status", authMiddleware, roleMiddleware(["SUPER_ADMIN", "ADMIN"]), userController.toggleUserStatus);
router.delete("/:id", authMiddleware, roleMiddleware(["SUPER_ADMIN"]), userController.deleteUser);


module.exports = router;
