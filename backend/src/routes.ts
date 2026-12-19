import { Router } from "express";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Module routes get mounted here as we build them:
// router.use('/auth', authRoutes);
// router.use('/users', usersRoutes);

export default router;
