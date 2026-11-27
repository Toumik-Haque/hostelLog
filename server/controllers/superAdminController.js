import jwt from "jsonwebtoken"
import Hostel from "../models/Hostel.js"
import { sendNotification } from "../utils/notify.js"

const generateHostelLogId = (name) => {
  const prefix = (name || "HL")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 5)
    .toUpperCase() || "HL"
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${rand}`
}

export const superAdminLogin = async (req, res) => {
  const { username, password } = req.body
  const expectedUser = process.env.SUPER_ADMIN_USERNAME || "toumik"
  const expectedPass = process.env.SUPER_ADMIN_PASSWORD || "Toumik@786"

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ message: "Invalid developer credentials" })
  }

  const token = jwt.sign(
    { role: "superadmin", username },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  )

  res.json({ token, username })
}

export const listHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find().select("-password").sort({ createdAt: -1 })
    res.json(hostels)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const approveHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
    if (!hostel) {
      return res.status(404).json({ message: "Hostel not found" })
    }

    if (!hostel.hostelLogId) {
      let candidate = generateHostelLogId(hostel.name)
      while (await Hostel.findOne({ hostelLogId: candidate })) {
        candidate = generateHostelLogId(hostel.name)
      }
      hostel.hostelLogId = candidate
    }

    hostel.status = "active"
    await hostel.save()

    await sendNotification({
      recipientType: "hostel",
      recipientId: hostel._id,
      email: hostel.email,
      title: "Hostel Account Approved!",
      message: `Your hostel "${hostel.name}" has been approved on hostelLog. Your unique hostelLog ID is <strong>${hostel.hostelLogId}</strong>. You can now access your dashboard and share this ID with your students.`,
      type: "approved"
    })

    res.json({ message: "Hostel approved", hostel })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const declineHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.params.id)
    if (!hostel) {
      return res.status(404).json({ message: "Hostel not found" })
    }

    hostel.status = "declined"
    await hostel.save()

    await sendNotification({
      recipientType: "hostel",
      recipientId: hostel._id,
      email: hostel.email,
      title: "Hostel Registration Declined",
      message: `Your registration for "${hostel.name}" was declined by the hostelLog developer. Please contact the developer for more details.`,
      type: "declined"
    })

    res.json({ message: "Hostel declined", hostel })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
