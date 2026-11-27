import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import Hostel from "../models/Hostel.js"
import User from "../models/User.js"
import { sendNotification } from "../utils/notify.js"

export const registerHostel = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" })
    }

    const existing = await Hostel.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(400).json({ message: "A hostel with this email already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const hostel = await Hostel.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
      status: "inactive"
    })

    res.status(201).json({
      message: "Hostel registered! Your account is inactive until approved by the hostelLog developer.",
      hostel: { id: hostel._id, name: hostel.name, email: hostel.email, status: hostel.status }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const loginHostel = async (req, res) => {
  try {
    const { email, username, password } = req.body
    const loginIdentifier = (email || username || "").toLowerCase().trim()

    const hostel = await Hostel.findOne({ email: loginIdentifier })
    if (!hostel) {
      return res.status(400).json({ message: "Hostel account not found" })
    }

    const isMatch = await bcrypt.compare(password, hostel.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign(
      { role: "hostel", hostelId: hostel._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.json({
      token,
      hostel: {
        id: hostel._id,
        name: hostel.name,
        email: hostel.email,
        hostelLogId: hostel.hostelLogId,
        status: hostel.status
      }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getHostelMe = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.hostelId).select("-password")
    if (!hostel) return res.status(404).json({ message: "Hostel not found" })
    res.json(hostel)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const updateHostelLogId = async (req, res) => {
  try {
    const { hostelLogId } = req.body
    if (!hostelLogId || !hostelLogId.trim()) {
      return res.status(400).json({ message: "hostelLogId is required" })
    }

    const cleanId = hostelLogId.trim().toUpperCase()
    const conflict = await Hostel.findOne({ hostelLogId: cleanId, _id: { $ne: req.hostelId } })
    if (conflict) {
      return res.status(400).json({ message: "This hostelLog ID is already taken" })
    }

    const hostel = await Hostel.findByIdAndUpdate(
      req.hostelId,
      { hostelLogId: cleanId },
      { new: true }
    ).select("-password")

    res.json({ message: "hostelLog ID updated", hostel })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getPendingStudents = async (req, res) => {
  try {
    const students = await User.find({
      hostelId: req.hostelId,
      status: { $in: ["inactive", "declined"] }
    }).select("-password").sort({ createdAt: -1 })
    res.json(students)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const approveStudent = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, hostelId: req.hostelId })
    if (!student) return res.status(404).json({ message: "Student not found" })

    student.status = "active"
    await student.save()

    const hostel = await Hostel.findById(req.hostelId)
    await sendNotification({
      recipientType: "student",
      recipientId: student._id,
      email: student.email,
      title: "Hostel Join Request Approved!",
      message: `Your request to join <strong>${hostel?.name || "the hostel"}</strong> has been approved. Your student dashboard is now active!`,
      type: "approved"
    })

    res.json({ message: "Student approved", student })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const declineStudent = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, hostelId: req.hostelId })
    if (!student) return res.status(404).json({ message: "Student not found" })

    student.status = "declined"
    await student.save()

    const hostel = await Hostel.findById(req.hostelId)
    await sendNotification({
      recipientType: "student",
      recipientId: student._id,
      email: student.email,
      title: "Hostel Join Request Declined",
      message: `Your request to join <strong>${hostel?.name || "the hostel"}</strong> was declined by the hostel administration.`,
      type: "declined"
    })

    res.json({ message: "Student declined", student })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
