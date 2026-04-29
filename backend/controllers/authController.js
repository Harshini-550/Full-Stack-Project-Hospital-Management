import jwt from "jsonwebtoken";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import User from "../models/User.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "local-development-secret-change-me", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });

const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone
});

export const register = async (req, res) => {
  try {
    const { name, email, password, role = "patient", phone } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email is already registered" });

    const user = await User.create({ name, email, password, role, phone });

    if (role === "patient") {
      await Patient.create({ user: user._id, name, email, phone: phone || "N/A" });
    }

    res.status(201).json({ user: userPayload(user), token: signToken(user) });
  } catch (error) {
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors).map((item) => item.message).join(", ");
      return res.status(400).json({ message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

export const login = async (req, res) => {
  const { email, password, role } = req.body;
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (role && user.role !== role) {
    return res.status(403).json({ message: `This login page is only for ${role} accounts.` });
  }

  res.json({ user: userPayload(user), token: signToken(user) });
};

export const me = async (req, res) => {
  const profile = { user: userPayload(req.user) };
  if (req.user.role === "doctor") profile.doctor = await Doctor.findOne({ user: req.user._id });
  if (req.user.role === "patient") profile.patient = await Patient.findOne({ user: req.user._id });
  res.json(profile);
};
