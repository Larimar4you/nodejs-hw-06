import { validateBody } from "../middleware/validate.ts";
import { authenticate } from "../middleware/authenticate.ts";

import {
  RegisterSchema,
  LoginSchema,
  RefreshSchema,
} from "../validators/auth.validator.ts";
import { Router } from "express";
import {
  register,
  login,
  refresh,
  me,
  logout,
} from "../controllers/auth.controller.ts";

import { rateLimit } from "express-rate-limit";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    message: "Too many requests, please try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(authLimiter);

router.post("/register", validateBody(RegisterSchema), register);

router.post("/login", validateBody(LoginSchema), login);

router.post("/refresh", validateBody(RefreshSchema), refresh);

router.get("/me", authenticate, me);

router.post("/logout", authenticate, logout);

export default router;
