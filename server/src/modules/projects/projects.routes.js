import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { validate } from "../../middleware/validate.js";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
} from "./projects.controller.js";

import {
  createProjectSchema,
  listProjectsQuerySchema,
  projectIdParamSchema,
  updateProjectSchema,
} from "./projects.validations.js";

const router = Router();

// All project routes require authentication.
router.use(authenticate);

// Admin and agent can view all organization projects.
router.get("/", validate(listProjectsQuerySchema, "query"), getProjects);

router.get("/:id", validate(projectIdParamSchema, "params"), getProjectById);

// Only admins can create projects.
router.post(
  "/",
  authorize("admin"),
  validate(createProjectSchema),
  createProject,
);

// Only admins can update projects.
router.patch(
  "/:id",
  authorize("admin"),
  validate(projectIdParamSchema, "params"),
  validate(updateProjectSchema),
  updateProject,
);

export default router;
