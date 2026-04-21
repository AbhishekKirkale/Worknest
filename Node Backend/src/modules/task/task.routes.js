const express = require("express");
const router = express.Router();

const controller = require("./task.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const allowRoles = require("../../middlewares/role.middleware");
router.get(
  "/summary",
  authMiddleware,
  controller.getTaskSummary
);

router.post(
  "/",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.createTask
);
router.get(
  "/project/:projectId",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.getTasksByProject
);
router.patch(
  "/:id",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN", "EMPLOYEE"]),
  controller.updateTask
);
router.delete(
  "/:id",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.deleteTask
);

router.get(
  "/my-tasks",
  authMiddleware,
  controller.getMyTasks
);

router.get(
  "/company-tasks",
  authMiddleware,
  allowRoles(["PROJECT_MANAGER", "ADMIN", "SUPER_ADMIN"]),
  controller.getAllCompanyTasks
);

module.exports = router;
