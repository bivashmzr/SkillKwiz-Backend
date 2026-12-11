import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  updateEmployeeProfile,
  getEmployeeAuthorizations,
  scheduleAssessment,
  getEmployeeBookings,
} from "../controller/employee.controller.js";

const router = express.Router();

router.use(authenticate, authorizeRoles("employee"));

router.patch("/profile", updateEmployeeProfile);
router.get("/authorizations", getEmployeeAuthorizations);
router.post("/schedule-assessment", scheduleAssessment);
router.get("/bookings", getEmployeeBookings);

export default router;