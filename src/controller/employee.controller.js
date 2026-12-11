import userModel from "../models/user.model.js";
import {
  AssessmentRequest,
  AssessmentBooking,
} from "../models/assessment.model.js";

/**
 * @desc Step 2 Employee Registration & Profile Update
 * @route PATCH /api/employee/profile
 */
export async function updateEmployeeProfile(req, res) {
  try {
    const {
      firstName,
      lastName,
      name,
      phone,
      gender,
      location,
      skills,
      resumeUrl,
    } = req.body;

    const updates = {
      isProfileCompleted: true,
    };

    const fullName =
      name || [firstName, lastName].filter(Boolean).join(" ").trim();
    if (fullName) updates.name = fullName;
    if (phone !== undefined) updates.phone = phone.trim();
    if (gender !== undefined) updates.gender = gender;
    if (location !== undefined) updates.location = location.trim();

    if (skills !== undefined) {
      updates.skills = Array.isArray(skills)
        ? skills
        : typeof skills === "string"
          ? JSON.parse(skills)
          : [];
    }

    if (req.file) {
      updates.resume = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    } else if (resumeUrl) {
      updates.resume = {
        url: resumeUrl,
        public_id: "",
      };
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(req.user.id, updates, { new: true })
      .select("-passwordHash");

    return res.status(200).json({
      message: "Employee profile saved successfully",
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Get All Authorizations for the Logged-in Employee
 * @route GET /api/employee/authorizations
 */
export async function getEmployeeAuthorizations(req, res) {
  try {
    const employee = await userModel.findById(req.user.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const authorizations = await AssessmentRequest.find({
      candidateEmail: employee.email,
    })
      .populate("employer", "name company email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      authorizations,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Schedule an Assessment Slot
 * @route POST /api/employee/schedule-assessment
 */
export async function scheduleAssessment(req, res) {
  try {
    const {
      assessmentRequestId,
      employerName,
      country,
      zipCode,
      primaryCentre,
      secondaryCentre,
      scheduledDate,
      scheduledTime,
    } = req.body;

    if (
      !assessmentRequestId ||
      !country ||
      !zipCode ||
      !primaryCentre ||
      !scheduledDate ||
      !scheduledTime
    ) {
      return res.status(400).json({
        message:
          "Employer authorization, country, zip code, testing centre, date, and time are required.",
      });
    }

    const requestDoc = await AssessmentRequest.findById(assessmentRequestId);
    if (!requestDoc) {
      return res
        .status(404)
        .json({ message: "Assessment authorization not found." });
    }

    const booking = await AssessmentBooking.create({
      employee: req.user.id,
      assessmentRequest: requestDoc._id,
      employerName: employerName || requestDoc.companyName,
      country,
      zipCode,
      primaryCentre,
      secondaryCentre: secondaryCentre || "",
      scheduledDate,
      scheduledTime,
      status: "scheduled",
    });

    requestDoc.status = "scheduled";
    await requestDoc.save();

    return res.status(201).json({
      message: "Assessment slot scheduled successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Get Employee's Scheduled Bookings
 * @route GET /api/employee/bookings
 */
export async function getEmployeeBookings(req, res) {
  try {
    const bookings = await AssessmentBooking.find({ employee: req.user.id })
      .populate("assessmentRequest")
      .sort({ createdAt: -1 });

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}
