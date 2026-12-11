import userModel from "../models/user.model.js";
import { AssessmentRequest } from "../models/assessment.model.js";

/**
 * @desc Step 2 Employer Registration & Profile Update
 * @route PATCH /api/employer/profile
 */
export async function updateEmployerProfile(req, res) {
  try {
    const {
      firstName,
      lastName,
      name,
      company,
      department,
      phone,
      authorizedToPay,
    } = req.body;

    const updates = {
      isProfileCompleted: true,
      role: "employer",
    };

    const fullName =
      name || [firstName, lastName].filter(Boolean).join(" ").trim();
    if (fullName) updates.name = fullName;
    if (company !== undefined) updates.company = company.trim();
    if (department !== undefined) updates.department = department.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (authorizedToPay !== undefined) {
      updates.authorizedToPay =
        authorizedToPay === true || authorizedToPay === "Yes";
    }

    if (req.file) {
      updates.profileImage = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(req.user.id, updates, { new: true })
      .select("-passwordHash");

    return res.status(200).json({
      message: "Employer profile saved successfully",
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Create Employer Skill Assessment Request
 * @route POST /api/employer/assessment-request
 */
export async function createAssessmentRequest(req, res) {
  try {
    const {
      firstName,
      lastName,
      candidateName,
      candidateEmail,
      candidatePhone,
      candidateIdType,
      jobFamily,
      skillsFamily,
      skills,
      department,
      subUnit,
      costCode,
      paymentCard,
    } = req.body;

    const fullCandidateName =
      candidateName || [firstName, lastName].filter(Boolean).join(" ").trim();

    if (!fullCandidateName || !candidateEmail || !candidatePhone) {
      return res.status(400).json({
        message: "Candidate name, email, and phone number are required.",
      });
    }

    const employer = await userModel.findById(req.user.id);
    if (!employer) {
      return res.status(404).json({ message: "Employer not found." });
    }

    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === "string"
        ? JSON.parse(skills)
        : [];

    const resumeData = req.file
      ? { url: req.file.path, public_id: req.file.filename }
      : { url: "", public_id: "" };

    const newRequest = await AssessmentRequest.create({
      employer: employer._id,
      companyName: employer.company || employer.name,
      candidateName: fullCandidateName,
      candidateEmail: candidateEmail.toLowerCase().trim(),
      candidatePhone: candidatePhone.trim(),
      candidateIdType: candidateIdType || "PAN Card",
      resume: resumeData,
      jobFamily: jobFamily || "",
      skillsFamily: skillsFamily || "",
      skills: parsedSkills,
      costUnit: {
        department: department || "HR",
        subUnit: subUnit || "Talent Acquisition",
        code: costCode || "TA-BU1",
      },
      paymentCard: paymentCard || "",
      amountPaidUSD: 40,
      status: "authorized",
    });

    return res.status(201).json({
      message: "Skill assessment request submitted successfully",
      request: newRequest,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Get Filtered Candidate List
 * @route GET /api/employer/candidates
 */
export async function getCandidateList(req, res) {
  try {
    const { search, location, jobFamily, gender, skills } = req.query;

    const query = { role: "employee" };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    if (gender) {
      const genderList = gender.split(",").map((g) => g.trim());
      query.gender = { $in: genderList };
    }

    if (skills) {
      const skillList = skills.split(",").map((s) => s.trim());
      query.skills = { $in: skillList };
    }

    if (jobFamily) {
      const matchingRequests = await AssessmentRequest.find({
        jobFamily: { $regex: jobFamily, $options: "i" },
      }).distinct("candidateEmail");

      query.email = { $in: matchingRequests };
    }

    const candidates = await userModel
      .find(query)
      .select(
        "name email phone gender location skills percentileScore profileImage resume",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: candidates.length,
      candidates,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Get Single Candidate Assessment Report
 * @route GET /api/employer/candidates/:candidateId/report
 */
export async function getCandidateReport(req, res) {
  try {
    const candidate = await userModel
      .findById(req.params.candidateId)
      .select("-passwordHash");

    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    const assessments = await AssessmentRequest.find({
      candidateEmail: candidate.email,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      candidate,
      assessments,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}
