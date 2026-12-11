import { Router } from "express";
import {
  registerValidator,
  loginValidator,
} from "../validator/auth.validator.js";
import {
  register,
  login,
  refresh,
  getMe,
  logout,
} from "../controller/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

/**
 * @POST /api/auth/register
 * @body { firstName, lastName, name, email, password, role, phone, company, department, authorizedToPay }
 * @response 201
 */
router.post("/register", registerValidator, register);

/**
 * @POST /api/auth/login
 * @body { email, password, role }
 * @response 200
 */
router.post("/login", loginValidator, login);
/**
 * @POST /api/auth/refresh
 */
router.post("/refresh", refresh);

/**
 * @POST /api/auth/logout
 */
router.post("/logout", logout);

/**
 * @GET /api/auth/me
 */
router.get("/me", authenticate, getMe);

export default router;
