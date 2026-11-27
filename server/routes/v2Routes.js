import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { BrevoClient } from "@getbrevo/brevo"
import Hostel from "../models/Hostel.js"
import HostelPending from "../models/HostelPending.js"
import User from "../models/User.js"
import UserPending from "../models/UserPending.js"
import SiteSetting from "../models/SiteSetting.js"
import { sendNotification } from "../utils/notify.js"

const router = express.Router()
const otpStore = new Map()

const generateHostelLogId = (name) => {
  const prefix = (name || "HL").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "HL"
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`
}

const authGuard = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ message: "Unauthorized" })
  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
  }
}

// 1. Send OTP
router.post("/auth/send-otp", async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim()
    if (!email) return res.status(400).json({ message: "Email is required" })

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    otpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 })

    if (process.env.BREVO_API_KEY) {
      const client = new BrevoClient({ apiKey: process.env.BREVO_API_KEY })
      await client.transactionalEmails.sendTransacEmail({
        subject: "hostelLog Verification OTP",
        htmlContent: `<p>Your hostelLog OTP is: <strong>${otp}</strong> (valid for 10 minutes).</p>`,
        sender: { name: "hostelLog", email: process.env.EMAIL_USER || "hostellog.india@gmail.com" },
        to: [{ email }]
      })
    } else {
      console.log(`[DEV OTP] ${email}: ${otp}`)
    }

    res.json({ message: "OTP sent to email" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 2. Register Hostel -> hostels-pending
router.post("/auth/register-hostel", async (req, res) => {
  try {
    const { name, email, otp, password, confirmPassword } = req.body
    const cleanEmail = (email || "").toLowerCase().trim()
    if (!name || !cleanEmail || !otp || !password) return res.status(400).json({ message: "All fields are required" })
    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" })

    const record = otpStore.get(cleanEmail)
    if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" })
    }
    otpStore.delete(cleanEmail)

    if (await Hostel.findOne({ email: cleanEmail }) || await HostelPending.findOne({ email: cleanEmail })) {
      return res.status(400).json({ message: "Hostel email already registered" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const pending = await HostelPending.create({ name, email: cleanEmail, password: hashedPassword, status: "inactive" })

    const token = jwt.sign({ role: "hostel", hostelId: pending._id, isPending: true }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.status(201).json({ token, status: "inactive" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 3. Register Hosteller -> users-pending
router.post("/auth/register-hosteller", async (req, res) => {
  try {
    const { name, email, otp, hostelLogId, rollNo, password, confirmPassword } = req.body
    const cleanEmail = (email || "").toLowerCase().trim()
    if (!name || !cleanEmail || !otp || !hostelLogId || !rollNo || !password) {
      return res.status(400).json({ message: "All fields are required" })
    }
    if (password !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" })

    const record = otpStore.get(cleanEmail)
    if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" })
    }
    otpStore.delete(cleanEmail)

    const hostel = await Hostel.findOne({ hostelLogId: hostelLogId.trim().toUpperCase(), status: "active" })
    if (!hostel) return res.status(404).json({ message: "Invalid or inactive Hostel ID" })

    if (await User.findOne({ $or: [{ email: cleanEmail }, { rollNo }] }) || await UserPending.findOne({ $or: [{ email: cleanEmail }, { rollNo }] })) {
      return res.status(400).json({ message: "Student email or ID already registered" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const pending = await UserPending.create({
      name, email: cleanEmail, rollNo: rollNo.trim(), hostelLogId: hostel.hostelLogId, hostelId: hostel._id, password: hashedPassword, status: "inactive"
    })

    const token = jwt.sign({ role: "student", id: pending._id, isPending: true }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.status(201).json({ token, status: "inactive" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 4. Login Hostel
router.post("/auth/login-hostel", async (req, res) => {
  try {
    const email = (req.body.email || req.body.username || "").toLowerCase().trim()
    const { password } = req.body
    let hostel = await Hostel.findOne({ email })
    let isPending = false
    if (!hostel) {
      hostel = await HostelPending.findOne({ email })
      isPending = true
    }
    if (!hostel) return res.status(400).json({ message: "Hostel account not found" })
    if (!(await bcrypt.compare(password, hostel.password))) return res.status(400).json({ message: "Invalid credentials" })

    const token = jwt.sign({ role: "hostel", hostelId: hostel._id, isPending }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.json({ token, status: hostel.status })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 5. Login Student
router.post("/auth/login-student", async (req, res) => {
  try {
    const identifier = (req.body.rollNo || req.body.email || "").trim()
    const { password } = req.body
    const query = { $or: [{ rollNo: identifier }, { email: identifier.toLowerCase() }] }
    let student = await User.findOne(query)
    let isPending = false
    if (!student) {
      student = await UserPending.findOne(query)
      isPending = true
    }
    if (!student) return res.status(400).json({ message: "Student account not found" })
    if (!student.password || !(await bcrypt.compare(password, student.password))) {
      return res.status(400).json({ message: "Invalid credentials" })
    }

    const token = jwt.sign({ role: "student", id: student._id, isPending }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.json({ token, status: student.status })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 5b. Forgot Password (Hostel or Hosteller)
router.post("/auth/forgot-password", async (req, res) => {
  try {
    const { type, email, otp, newPassword, confirmPassword } = req.body
    const cleanEmail = (email || "").toLowerCase().trim()
    if (!cleanEmail || !otp || !newPassword) return res.status(400).json({ message: "All fields are required" })
    if (newPassword !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" })

    const record = otpStore.get(cleanEmail)
    if (!record || record.otp !== otp || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" })
    }
    otpStore.delete(cleanEmail)

    const hashedPassword = await bcrypt.hash(newPassword, 10)
    let updated = null
    if (type === "hostel") {
      updated = (await Hostel.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword })) ||
                (await HostelPending.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword }))
    } else {
      updated = (await User.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword })) ||
                (await UserPending.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword }))
    }

    if (!updated) return res.status(404).json({ message: "Account not found with this email" })
    res.json({ message: "Password reset successful. Please login." })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 6. Hostel Me, Resend, Delete, Students & Attendance
router.get("/hostel/me", authGuard, async (req, res) => {
  const hostel = (await Hostel.findById(req.auth.hostelId).select("-password")) || (await HostelPending.findById(req.auth.hostelId).select("-password"))
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  res.json(hostel)
})

router.post("/hostel/resend-request", authGuard, async (req, res) => {
  await HostelPending.findByIdAndUpdate(req.auth.hostelId, { status: "inactive" })
  res.json({ message: "Request sent to admin" })
})

router.delete("/hostel/delete-pending", authGuard, async (req, res) => {
  await HostelPending.findByIdAndDelete(req.auth.hostelId)
  res.json({ message: "Account deleted" })
})

router.get("/hostel/pending-students", authGuard, async (req, res) => {
  const list = await UserPending.find({ hostelId: req.auth.hostelId }).select("-password").sort({ createdAt: -1 })
  res.json(list)
})

router.get("/hostel/students", authGuard, async (req, res) => {
  const list = await User.find({ hostelId: req.auth.hostelId }).select("-password").sort({ name: 1 })
  res.json(list)
})

router.post("/hostel/students/:id/approve", authGuard, async (req, res) => {
  const pending = await UserPending.findOne({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!pending) return res.status(404).json({ message: "Pending student not found" })

  const student = await User.create({
    name: pending.name, email: pending.email, rollNo: pending.rollNo, hostelId: pending.hostelId, hostelLogId: pending.hostelLogId, password: pending.password, status: "active", registered: true, hostelStatus: "OUT"
  })
  await UserPending.findByIdAndDelete(pending._id)

  await sendNotification({
    recipientType: "student", recipientId: student._id, email: student.email,
    title: "Hostel Join Request Approved!", message: "Your hostel join request has been approved. Your dashboard is now active!", type: "approved"
  })
  res.json({ message: "Student approved", student })
})

router.post("/hostel/students/:id/decline", authGuard, async (req, res) => {
  const pending = await UserPending.findOneAndUpdate({ _id: req.params.id, hostelId: req.auth.hostelId }, { status: "declined" }, { new: true })
  if (!pending) return res.status(404).json({ message: "Pending student not found" })

  await sendNotification({
    recipientType: "student", recipientId: pending._id, email: pending.email,
    title: "Hostel Join Request Declined", message: "Your hostel join request was declined.", type: "declined"
  })
  res.json({ message: "Student declined" })
})

router.post("/hostel/students/:id/toggle-attendance", authGuard, async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!student) return res.status(404).json({ message: "Student not found" })
  student.hostelStatus = student.hostelStatus === "IN" ? "OUT" : "IN"
  student.lastStatusChange = new Date()
  await student.save()
  res.json(student)
})

// 7. Student Me, Resend, Delete, Attendance
router.get("/student/me", authGuard, async (req, res) => {
  let student = await User.findById(req.auth.id).select("-password")
  if (!student) student = await UserPending.findById(req.auth.id).select("-password")
  if (!student) return res.status(404).json({ message: "Student not found" })
  const hostel = await Hostel.findById(student.hostelId).select("name email hostelLogId")
  res.json({ student, hostel })
})

router.post("/student/resend-request", authGuard, async (req, res) => {
  await UserPending.findByIdAndUpdate(req.auth.id, { status: "inactive" })
  res.json({ message: "Request sent to hostel" })
})

router.delete("/student/delete-pending", authGuard, async (req, res) => {
  await UserPending.findByIdAndDelete(req.auth.id)
  res.json({ message: "Account deleted" })
})

router.post("/student/toggle-attendance", authGuard, async (req, res) => {
  const student = await User.findById(req.auth.id)
  if (!student) return res.status(404).json({ message: "Active student not found" })
  student.hostelStatus = student.hostelStatus === "IN" ? "OUT" : "IN"
  student.lastStatusChange = new Date()
  await student.save()
  res.json(student)
})

// 8. Developer Admin: List, Approve (moves hostels-pending -> hostels & generates hostelLogId), Decline
router.get("/admin/hostels", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  const pending = await HostelPending.find().select("-password").sort({ createdAt: -1 })
  const active = await Hostel.find().select("-password").sort({ createdAt: -1 })
  res.json([...pending, ...active])
})

router.post("/admin/hostels/:id/approve", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  const pending = await HostelPending.findById(req.params.id)
  if (!pending) return res.status(404).json({ message: "Pending hostel not found" })

  let hostelLogId = generateHostelLogId(pending.name)
  while (await Hostel.findOne({ hostelLogId })) hostelLogId = generateHostelLogId(pending.name)

  const hostel = await Hostel.create({
    name: pending.name, email: pending.email, password: pending.password, hostelLogId, status: "active"
  })
  await HostelPending.findByIdAndDelete(pending._id)

  await sendNotification({
    recipientType: "hostel", recipientId: hostel._id, email: hostel.email,
    title: "Hostel Approved!", message: `Your hostel "${hostel.name}" is now active! Your unique Hostel ID is <strong>${hostelLogId}</strong>.`, type: "approved"
  })
  res.json({ message: "Hostel approved", hostel })
})

router.post("/admin/hostels/:id/decline", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  const pending = await HostelPending.findByIdAndUpdate(req.params.id, { status: "declined" }, { new: true })
  if (!pending) return res.status(404).json({ message: "Pending hostel not found" })

  await sendNotification({
    recipientType: "hostel", recipientId: pending._id, email: pending.email,
    title: "Hostel Registration Declined", message: `Your registration for "${pending.name}" was declined.`, type: "declined"
  })
  res.json({ message: "Hostel declined" })
})

// 0. Site Status (Under Construction)
router.get("/site-status", async (req, res) => {
  const setting = (await SiteSetting.findOne({ key: "global" })) || { underConstruction: false, message: "We are upgrading hostelLog. Please check back shortly." }
  res.json({ underConstruction: setting.underConstruction, message: setting.message })
})

router.post("/admin/site-status", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  const { underConstruction, message } = req.body
  const setting = await SiteSetting.findOneAndUpdate(
    { key: "global" },
    { $set: { underConstruction: Boolean(underConstruction), ...(message ? { message } : {}) } },
    { upsert: true, new: true }
  )
  res.json({ underConstruction: setting.underConstruction, message: setting.message })
})

export default router
