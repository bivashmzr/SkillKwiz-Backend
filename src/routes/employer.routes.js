import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  updateEmployerProfile,
  createAssessmentRequest,
  getCandidateList,
  getCandidateReport,
} from "../controller/employer.controller.js";

const router = express.Router();

// Registration/Profile Completion
router.patch("/profile", authenticate, updateEmployerProfile);

// Employer-only routes
router.use(authenticate, authorizeRoles("employer"));

router.post("/assessment-request", createAssessmentRequest);
router.get("/candidates", getCandidateList);
router.get("/candidates/:candidateId/report", getCandidateReport);

export default router;
