import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { loginSchema } from "./auth.validation.js";
import * as authController from "./auth.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";

const router = Router();

router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authenticate, authController.me);

// TEMPORARY
router.get(
  "/admin-check",
  authenticate,
  authorize("SUPER_ADMIN"),
  (_req, res) => {
    res.json({ success: true, data: "You are a Super Admin" });
  },
);

export default router;
