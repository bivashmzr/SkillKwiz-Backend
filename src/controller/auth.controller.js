import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import {
  createAccessToken,
  createRefreshToken,
  readRefreshToken,
} from "../utils/auth.utils.js";

/**
 * @desc Step 1 Registration: Email, Password, and Role (employee | employer)
 * @route POST /api/auth/register
 */
export async function register(req, res) {
  try {
    const { email, password, role, firstName, lastName, name } = req.body;

    if (!email || !password || !role) {
      return res
        .status(400)
        .json({ message: "Email, password, and role are required." });
    }

    if (!["employee", "employer"].includes(role)) {
      return res
        .status(400)
        .json({ message: "Role must be either employee or employer." });
    }

    const existingUser = await userModel.findOne({
      email: email.toLowerCase().trim(),
    });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const fullName =
      name || [firstName, lastName].filter(Boolean).join(" ").trim() || "";

    const newUser = await userModel.create({
      name: fullName,
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      isProfileCompleted: false,
    });

    const accessToken = createAccessToken(newUser);
    const refreshToken = createRefreshToken(newUser);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      message: "Account created. Please complete your registration details.",
      accessToken,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isProfileCompleted: newUser.isProfileCompleted,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error during registration",
      error: error.message,
    });
  }
}

/**
 * @desc Login with Role Validation (employee / employer)
 * @route POST /api/auth/login
 */
export async function login(req, res) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await userModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        message: `This account is registered as an ${user.role}, not an ${role}.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isProfileCompleted: user.isProfileCompleted,
        phone: user.phone,
        company: user.company,
        department: user.department,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error during login", error: error.message });
  }
}

/**
 * @desc Get Logged-in User Profile
 * @route GET /api/auth/me
 */
export async function getMe(req, res) {
  try {
    const userId = req.user.id || req.user.userId;
    const user = await userModel.findById(userId).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

/**
 * @desc Refresh Access Token
 * @route POST /api/auth/refresh
 */
export async function refresh(req, res) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ message: "No refresh token provided" });
    }
    const decoded = readRefreshToken(token);
    const userId = decoded.id || decoded.userId;
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const accessToken = createAccessToken(user);
    return res.status(200).json({ accessToken });
  } catch (error) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
}

/**
 * @desc Logout User
 * @route POST /api/auth/logout
 */
export async function logout(req, res) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  return res.status(200).json({ message: "Logged out successfully" });
}