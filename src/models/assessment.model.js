import mongoose from "mongoose";

const assessmentRequestSchema = new mongoose.Schema(
  {
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    candidateName: {
      type: String,
      required: true,
      trim: true,
    },
    candidateEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    candidatePhone: {
      type: String,
      required: true,
      trim: true,
    },
    candidateIdType: {
      type: String,
      default: "PAN Card",
    },
    resume: {
      url: { type: String, default: "" },
      public_id: { type: String, default: "" },
    },
    jobFamily: {
      type: String,
      trim: true,
      default: "",
    },
    skillsFamily: {
      type: String,
      trim: true,
      default: "",
    },
    skills: {
      type: [String],
      required: true,
      default: [],
    },
    costUnit: {
      department: { type: String, default: "HR" },
      subUnit: { type: String, default: "Talent Acquisition" },
      code: { type: String, default: "TA-BU1" },
    },
    paymentCard: {
      type: String,
      default: "",
    },
    amountPaidUSD: {
      type: Number,
      default: 40,
    },
    status: {
      type: String,
      enum: ["authorized", "scheduled", "completed"],
      default: "authorized",
    },
  },
  { timestamps: true }
);

const assessmentBookingSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assessmentRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AssessmentRequest",
      required: true,
    },
    employerName: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    zipCode: {
      type: String,
      required: true,
      trim: true,
    },
    primaryCentre: {
      type: String,
      required: true,
      trim: true,
    },
    secondaryCentre: {
      type: String,
      trim: true,
      default: "",
    },
    scheduledDate: {
      type: String,
      required: true,
    },
    scheduledTime: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

export const AssessmentRequest = mongoose.model(
  "AssessmentRequest",
  assessmentRequestSchema
);
export const AssessmentBooking = mongoose.model(
  "AssessmentBooking",
  assessmentBookingSchema
);