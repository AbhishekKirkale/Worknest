const express = require("express");
const router = express.Router();

const controller = require("./project.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const allowRoles = require("../../middlewares/role.middleware");

router.post(
  "/",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.createProject
);
router.get(
  "/workspace/:workspaceId",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.getProjectsByWorkspace
);
router.patch(
  "/:id/status",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.updateProjectStatus
);


module.exports = router;
