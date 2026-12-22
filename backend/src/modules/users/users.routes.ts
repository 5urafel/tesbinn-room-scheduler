import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { idParamSchema } from "../../utils/validators.js";
import { createUserSchema, listUsersQuerySchema } from "./users.validation.js";
import * as usersController from "./users.controller.js";

const router = Router();

router.use(authenticate, authorize("SUPER_ADMIN", "COORDINATOR"));

router.post("/", validate(createUserSchema), usersController.createUser);
router.get(
  "/",
  validate(listUsersQuerySchema, "query"),
  usersController.listUsers,
);
router.get("/:id", validate(idParamSchema, "params"), usersController.getUser);

export default router;
