import express from "express"
import crypto from "crypto"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { BrevoClient } from "@getbrevo/brevo"
import Hostel from "../models/Hostel.js"
import HostelPending from "../models/HostelPending.js"
import User from "../models/User.js"
import UserPending from "../models/UserPending.js"
import SiteSetting from "../models/SiteSetting.js"
import ProfileUpdateRequest from "../models/ProfileUpdateRequest.js"
import Notification from "../models/Notification.js"
import FeePayment from "../models/FeePayment.js"
import { joinRequestNotification, sendNotification } from "../utils/notify.js"
import { countDevices, pushPublicKey, pushToEveryone, removePushDevices } from "../utils/push.js"
import { buildEmailHtml } from "../utils/emailTemplate.js"
import { normalizeFood, countByFood } from "../utils/foodPreference.js"
import { normalizePassoutYear } from "../utils/passoutYear.js"

const router = express.Router()
const otpStore = new Map()

const generateHostelLogId = (name) => {
  const prefix = (name || "HL").replace(/[^a-zA-Z0-9]/g, "").slice(0, 5).toUpperCase() || "HL"
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`
}

const isEmailTaken = async (email) => {
  const [h, hp, u, up] = await Promise.all([
    Hostel.findOne({ email }),
    HostelPending.findOne({ email }),
    User.findOne({ email }),
    UserPending.findOne({ email })
  ])
  return Boolean(h || hp || u || up)
}

const authGuard = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ message: "Unauthorized" })
  try {
    req.auth = jwt.verify(token, process.env.JWT_SECRET)
    if (req.auth.role === "hostel" && !req.auth.isPending) {
      const h = await Hostel.findById(req.auth.hostelId).select("tokenVersion")
      if (!h || (req.auth.tokenVersion ?? 0) !== (h.tokenVersion ?? 0)) {
        return res.status(401).json({ message: "Session expired. Please sign in again." })
      }
    }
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
    if (req.body.purpose !== "forgot" && (await isEmailTaken(email))) {
      return res.status(400).json({ message: "An account with this email already exists" })
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    otpStore.set(email, { otp, expiresAt: Date.now() + 10 * 60 * 1000 })

    if (process.env.BREVO_API_KEY) {
      const client = new BrevoClient({ apiKey: process.env.BREVO_API_KEY })
      await client.transactionalEmails.sendTransacEmail({
        subject: "hostelLog Verification OTP",
        htmlContent: buildEmailHtml({
          title: "Verification Code",
          preheader: `Your hostelLog OTP is ${otp}`,
          bodyHtml: `
            <p style="margin:0 0 16px;">Use the verification code below to complete your request. This code is valid for <strong>10 minutes</strong>.</p>
            <div style="margin:18px 0;padding:14px 20px;background-color:#f6f3fe;border:1px dashed #8c52ff;border-radius:10px;text-align:center;">
              <span style="font-size:26px;font-weight:800;letter-spacing:6px;color:#210064;">${otp}</span>
            </div>
            <p style="margin:0;font-size:13px;color:#6b7280;">Never share this code with anyone.</p>
          `
        }),
        sender: { name: "hostelLog", email: process.env.EMAIL_USER || "hostellog.agemc@gmail.com" },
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

    if (await isEmailTaken(cleanEmail)) {
      return res.status(400).json({ message: "An account with this email already exists" })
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

    if (await isEmailTaken(cleanEmail)) {
      return res.status(400).json({ message: "An account with this email already exists" })
    }
    if (await User.findOne({ rollNo }) || await UserPending.findOne({ rollNo })) {
      return res.status(400).json({ message: "An account with this Hosteller ID already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const pending = await UserPending.create({
      name, email: cleanEmail, rollNo: rollNo.trim(), hostelLogId: hostel.hostelLogId, hostelId: hostel._id, password: hashedPassword, status: "inactive"
    })
    await sendNotification(joinRequestNotification(pending))

    const token = jwt.sign({ role: "student", id: pending._id, isPending: true }, process.env.JWT_SECRET, { expiresIn: "7d" })
    res.status(201).json({ token, status: "inactive" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 4. Login Hostel (email or hostelLogId)
router.post("/auth/login-hostel", async (req, res) => {
  try {
    const raw = (req.body.email || req.body.username || "").trim()
    const { password } = req.body
    let hostel = await Hostel.findOne({
      $or: [{ email: raw.toLowerCase() }, { hostelLogId: raw.toUpperCase() }]
    })
    let isPending = false
    if (!hostel) {
      hostel = await HostelPending.findOne({ email: raw.toLowerCase() })
      isPending = true
    }
    if (!hostel) return res.status(400).json({ message: "Hostel account not found" })
    if (!(await bcrypt.compare(password, hostel.password))) return res.status(400).json({ message: "Invalid credentials" })

    const token = jwt.sign({ role: "hostel", hostelId: hostel._id, isPending, tokenVersion: hostel.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: "7d" })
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
    const updated =
      (await Hostel.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword })) ||
      (await HostelPending.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword })) ||
      (await User.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword })) ||
      (await UserPending.findOneAndUpdate({ email: cleanEmail }, { password: hashedPassword }))

    if (!updated) return res.status(404).json({ message: "Account not found with this email" })
    res.json({ message: "Password reset successful. Please login." })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// Change the password of the signed-in account
router.put("/auth/change-password", authGuard, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {}
    const fail = (field, message) => res.status(400).json({ field, message })
    if (typeof currentPassword !== "string" || !currentPassword) return fail("currentPassword", "Enter your current password.")
    if (typeof newPassword !== "string" || newPassword.length < 6) return fail("newPassword", "Use at least 6 characters.")
    if (newPassword !== confirmPassword) return fail("confirmPassword", "The two passwords do not match.")

    const { hostelId, id } = req.auth
    const account = hostelId
      ? (await Hostel.findById(hostelId)) || (await HostelPending.findById(hostelId))
      : id && ((await User.findById(id)) || (await UserPending.findById(id)))
    if (!account?.password) return res.status(404).json({ message: "Account not found. Sign in again and retry." })

    if (!(await bcrypt.compare(currentPassword, account.password))) return fail("currentPassword", "Your current password is incorrect.")
    if (await bcrypt.compare(newPassword, account.password)) return fail("newPassword", "Choose a password different from your current one.")

    await account.constructor.updateOne({ _id: account._id }, { password: await bcrypt.hash(newPassword, 10) })
    res.json({ message: "Password updated" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 6. Hostel Me, Resend, Delete, Students & Attendance
router.get("/hostel/me", authGuard, async (req, res) => {
  const hostel = (await Hostel.findById(req.auth.hostelId).select("-password")) || (await HostelPending.findById(req.auth.hostelId).select("-password"))
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  const payments = await FeePayment.find({ hostelId: req.auth.hostelId }).select("items")
  const lockedSet = new Set()
  for (const p of payments) {
    for (const it of p.items || []) {
      if (it.feeTermId) {
        lockedSet.add(it.type === "initial" ? `${it.feeTermId}-initial` : `${it.feeTermId}-add-${it.additionalIndex}`)
      }
    }
  }
  res.json({ ...hostel.toObject(), lockedFeeKeys: Array.from(lockedSet) })
})

router.get("/hostel/check-id", authGuard, async (req, res) => {
  const cleanId = (req.query.hostelLogId || "").trim().toUpperCase()
  if (!cleanId) return res.json({ available: false })
  const taken = await Hostel.findOne({ hostelLogId: cleanId, _id: { $ne: req.auth.hostelId } })
  res.json({ available: !taken })
})

router.put("/hostel/settings", authGuard, async (req, res) => {
  const start = Number(req.body.roomStart)
  const end = Number(req.body.roomEnd)
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 1 || end < start) {
    return res.status(400).json({ message: "Valid room range (start <= end) is required" })
  }
  const hostel = await Hostel.findByIdAndUpdate(req.auth.hostelId, { roomStart: start, roomEnd: end }, { new: true }).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  res.json({ message: "Settings updated", hostel })
})

router.put("/hostel/payment-settings", authGuard, async (req, res) => {
  const { accountName = "", accountNumber = "", upiId = "", ifsc = "", bankName = "", branchName = "" } = req.body
  if (!accountName.trim() || !accountNumber.trim() || !ifsc.trim() || !bankName.trim() || !branchName.trim()) {
    return res.status(400).json({ message: "Account Name, Account Number, IFSC, Bank Name, and Branch Name are required" })
  }
  const hostel = await Hostel.findByIdAndUpdate(
    req.auth.hostelId,
    {
      paymentSettings: {
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
        upiId: upiId.trim(),
        ifsc: ifsc.trim().toUpperCase(),
        bankName: bankName.trim(),
        branchName: branchName.trim()
      }
    },
    { new: true }
  ).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  res.json({ message: "Payment settings updated", hostel })
})

router.post("/hostel/fee-terms", authGuard, async (req, res) => {
  const { fromMonth, toMonth, amount } = req.body
  const numAmount = Number(amount)
  if (!fromMonth || !toMonth || !Number.isFinite(numAmount) || numAmount < 0) {
    return res.status(400).json({ message: "Valid term months and amount are required" })
  }
  const term = `${fromMonth} to ${toMonth}`
  const hostel = await Hostel.findByIdAndUpdate(
    req.auth.hostelId,
    { $push: { feeTerms: { term, amount: numAmount, additionalAmounts: [] } } },
    { new: true }
  ).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  res.json({ message: "Fee term added", hostel })
})

router.delete("/hostel/fee-terms/:termId", authGuard, async (req, res) => {
  const locked = await FeePayment.exists({ hostelId: req.auth.hostelId, "items.feeTermId": req.params.termId })
  if (locked) {
    return res.status(400).json({ message: "Cannot delete: payment proof already submitted by a hosteller" })
  }
  const hostel = await Hostel.findByIdAndUpdate(
    req.auth.hostelId,
    { $pull: { feeTerms: { _id: req.params.termId } } },
    { new: true }
  ).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  res.json({ message: "Fee term deleted", hostel })
})

router.post("/hostel/fee-terms/:termId/additional", authGuard, async (req, res) => {
  const { title = "", amount } = req.body
  const numAmount = Number(amount)
  if (!Number.isFinite(numAmount) || numAmount < 0) {
    return res.status(400).json({ message: "Valid amount is required" })
  }
  const cleanTitle = title.trim() || "Additional"
  const hostel = await Hostel.findOneAndUpdate(
    { _id: req.auth.hostelId, "feeTerms._id": req.params.termId },
    { $push: { "feeTerms.$.additionalAmounts": { title: cleanTitle, amount: numAmount } } },
    { new: true }
  ).select("-password")
  if (!hostel) return res.status(404).json({ message: "Fee term not found" })
  res.json({ message: "Additional amount added", hostel })
})

router.put("/hostel/fee-terms/:termId/additional/:addIndex", authGuard, async (req, res) => {
  const addIndex = Number(req.params.addIndex)
  const numAmount = Number(req.body.amount)
  if (!Number.isInteger(addIndex) || addIndex < 0 || !Number.isFinite(numAmount) || numAmount < 0) {
    return res.status(400).json({ message: "Valid index and amount are required" })
  }
  const locked = await FeePayment.exists({
    hostelId: req.auth.hostelId,
    items: { $elemMatch: { feeTermId: req.params.termId, type: "additional", additionalIndex: addIndex } }
  })
  if (locked) {
    return res.status(400).json({ message: "Cannot edit: payment proof already submitted by a hosteller" })
  }
  const hostel = await Hostel.findById(req.auth.hostelId).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  const term = hostel.feeTerms.id(req.params.termId)
  if (!term || !term.additionalAmounts[addIndex]) return res.status(404).json({ message: "Additional amount not found" })
  term.additionalAmounts[addIndex].amount = numAmount
  await hostel.save()
  res.json({ message: "Additional amount updated", hostel })
})

router.delete("/hostel/fee-terms/:termId/additional/:addIndex", authGuard, async (req, res) => {
  const addIndex = Number(req.params.addIndex)
  if (!Number.isInteger(addIndex) || addIndex < 0) {
    return res.status(400).json({ message: "Valid index is required" })
  }
  const locked = await FeePayment.exists({
    hostelId: req.auth.hostelId,
    items: { $elemMatch: { feeTermId: req.params.termId, type: "additional", additionalIndex: addIndex } }
  })
  if (locked) {
    return res.status(400).json({ message: "Cannot delete: payment proof already submitted by a hosteller" })
  }
  const hostel = await Hostel.findById(req.auth.hostelId).select("-password")
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })
  const term = hostel.feeTerms.id(req.params.termId)
  if (!term || !term.additionalAmounts[addIndex]) return res.status(404).json({ message: "Additional amount not found" })
  term.additionalAmounts.splice(addIndex, 1)
  await hostel.save()
  res.json({ message: "Additional amount deleted", hostel })
})

router.get("/hostel/fee-payments", authGuard, async (req, res) => {
  const payments = await FeePayment.find({ hostelId: req.auth.hostelId })
    .populate("studentId", "name rollNo roomNo")
    .sort({ createdAt: -1 })
  res.json(payments)
})

router.post("/hostel/fee-payments/:id/verify", authGuard, async (req, res) => {
  const fp = await FeePayment.findOne({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!fp) return res.status(404).json({ message: "Payment record not found" })
  if (fp.proofId) {
    await deleteImageKitFile(fp.proofId)
  }
  fp.proofUrl = ""
  fp.proofId = ""
  fp.status = "paid"
  await fp.save()
  res.json({ message: "Payment verified", feePayment: fp })
})

router.post("/hostel/fee-payments/:id/decline", authGuard, async (req, res) => {
  const reason = (req.body?.reason || "").trim()
  if (!reason) return res.status(400).json({ message: "Decline reason is required" })
  const fp = await FeePayment.findOneAndUpdate(
    { _id: req.params.id, hostelId: req.auth.hostelId },
    { status: "declined", declineReason: reason },
    { new: true }
  )
  if (!fp) return res.status(404).json({ message: "Payment record not found" })
  const student = await User.findById(fp.studentId)
  if (student) {
    await sendNotification({
      recipientType: "student",
      recipientId: student._id,
      email: student.email,
      title: "Payment Proof Declined",
      message: `Your payment proof of ₹${fp.paidAmount} was declined. Reason: ${reason}`,
      type: "declined"
    })
  }
  res.json({ message: "Payment declined", feePayment: fp })
})

router.put("/hostel/profile", authGuard, async (req, res) => {
  try {
    const hostel = await Hostel.findById(req.auth.hostelId)
    if (!hostel) return res.status(404).json({ message: "Active hostel not found" })

    const { hostelLogId, email, phone, address } = req.body
    if (!hostelLogId?.trim() || !email?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({ message: "All fields are mandatory" })
    }

    if (hostelLogId && hostelLogId.trim().toUpperCase() !== hostel.hostelLogId) {
      const cleanId = hostelLogId.trim().toUpperCase()
      const taken = await Hostel.findOne({ hostelLogId: cleanId, _id: { $ne: hostel._id } })
      if (taken) return res.status(400).json({ message: "This Hostel ID is already taken" })
      hostel.hostelLogId = cleanId
      await Promise.all([
        User.updateMany({ hostelId: hostel._id }, { $set: { hostelLogId: cleanId } }),
        UserPending.updateMany({ hostelId: hostel._id }, { $set: { hostelLogId: cleanId } })
      ])
    }

    if (email && email.toLowerCase().trim() !== hostel.email) {
      const cleanEmail = email.toLowerCase().trim()
      if (await isEmailTaken(cleanEmail)) {
        return res.status(400).json({ message: "An account with this email already exists" })
      }
      const record = otpStore.get(cleanEmail)
      if (!req.body.emailOtp || !record || record.otp !== req.body.emailOtp || record.expiresAt < Date.now()) {
        return res.status(400).json({ message: "Valid OTP is required to change email" })
      }
      otpStore.delete(cleanEmail)
      hostel.email = cleanEmail
    }

    if (phone !== undefined) hostel.phone = phone
    if (address !== undefined) hostel.address = address

    await hostel.save()
    const safeHostel = await Hostel.findById(hostel._id).select("-password")
    res.json({ message: "Profile updated successfully", hostel: safeHostel })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post("/hostel/resend-request", authGuard, async (req, res) => {
  await HostelPending.findByIdAndUpdate(req.auth.hostelId, { status: "inactive" })
  res.json({ message: "Request sent to admin" })
})

router.delete("/hostel/delete-pending", authGuard, async (req, res) => {
  await HostelPending.findByIdAndDelete(req.auth.hostelId)
  await removePushDevices("hostel", req.auth.hostelId)
  res.json({ message: "Account deleted" })
})

router.get("/hostel/pending-students", authGuard, async (req, res) => {
  const list = await UserPending.find({ hostelId: req.auth.hostelId, status: { $ne: "declined" } }).select("-password").sort({ createdAt: -1 })
  res.json(list)
})

router.get("/hostel/students", authGuard, async (req, res) => {
  const list = await User.find({ hostelId: req.auth.hostelId }).select("-password").sort({ lastStatusChange: -1, name: 1 })
  res.json(list)
})

router.post("/hostel/students/:id/approve", authGuard, async (req, res) => {
  const pending = await UserPending.findOne({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!pending) return res.status(404).json({ message: "Pending student not found" })

  // Same id as the request, so the waiting hosteller stays signed in
  const student = await User.create({
    _id: pending._id,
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

// Profile Update Request (Student -> Hostel)
router.post("/student/profile-update-request", authGuard, async (req, res) => {
  const student = await User.findById(req.auth.id)
  if (!student) return res.status(404).json({ message: "Active student not found" })
  const hostel = await Hostel.findById(student.hostelId)
  if (!hostel) return res.status(404).json({ message: "Hostel not found" })

  const { name, email, emailOtp, mobile, department, roomNo, bloodGroup, foodPreference } = req.body
  if (!name?.trim() || !mobile?.trim() || !department?.trim() || !roomNo?.trim() || !bloodGroup?.trim() || !foodPreference?.trim()) {
    return res.status(400).json({ message: "All fields are required" })
  }
  if (!/^\d{10}$/.test(mobile.trim())) {
    return res.status(400).json({ message: "Mobile number must be exactly 10 digits" })
  }

  const food = normalizeFood(foodPreference, req.body.dontEat)
  if (food.error) return res.status(400).json({ message: food.error })

  const passout = normalizePassoutYear(req.body.passoutYear, student.passoutYear)
  if (passout.error) return res.status(400).json({ message: passout.error })

  const changes = { ...req.body, ...food, ...passout }
  delete changes.emailOtp
  if (email && email.toLowerCase().trim() !== student.email) {
    const cleanEmail = email.toLowerCase().trim()
    if (await isEmailTaken(cleanEmail)) {
      return res.status(400).json({ message: "An account with this email already exists" })
    }
    const record = otpStore.get(cleanEmail)
    if (!emailOtp || !record || record.otp !== emailOtp || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Valid OTP is required to change email" })
    }
    otpStore.delete(cleanEmail)
    changes.email = cleanEmail
  }

  const reqDoc = await ProfileUpdateRequest.create({
    studentId: student._id,
    hostelId: hostel._id,
    studentName: student.name,
    rollNo: student.rollNo,
    changes
  })

  await sendNotification({
    recipientType: "hostel",
    recipientId: hostel._id,
    email: hostel.email,
    title: `Profile Update Request: ${student.name}`,
    message: `${student.name} (${student.rollNo}) requested to update their profile. Click to review.`,
    type: "info",
    meta: { profileRequestId: reqDoc._id }
  })

  const managers = await User.find({ hostelId: hostel._id, isManager: true, status: "active", _id: { $ne: student._id } })
  for (const m of managers) {
    await sendNotification({
      recipientType: "student",
      recipientId: m._id,
      email: m.email,
      title: `Profile Update Request: ${student.name}`,
      message: `${student.name} (${student.rollNo}) requested to update their profile. Click to review.`,
      type: "info",
      meta: { profileRequestId: reqDoc._id }
    })
  }

  res.status(201).json({ message: "Update request sent to hostel", request: reqDoc })
})

const resolveHostelOrManager = async (req) => {
  if (req.auth.hostelId) return req.auth.hostelId
  if (req.auth.id) {
    const actor = await User.findById(req.auth.id)
    if (actor?.isManager) return actor.hostelId
  }
  return null
}

router.get("/hostel/profile-requests/:id", authGuard, async (req, res) => {
  const hostelId = await resolveHostelOrManager(req)
  if (!hostelId) return res.status(403).json({ message: "Forbidden" })
  const reqDoc = await ProfileUpdateRequest.findOne({ _id: req.params.id, hostelId }).lean()
  if (!reqDoc) return res.status(404).json({ message: "Request not found" })
  const current = await User.findById(reqDoc.studentId).select("name email mobile department passoutYear roomNo bloodGroup foodPreference dontEat").lean()
  res.json({ ...reqDoc, current: current || {} })
})

router.post("/hostel/profile-requests/:id/approve", authGuard, async (req, res) => {
  const hostelId = await resolveHostelOrManager(req)
  if (!hostelId) return res.status(403).json({ message: "Forbidden" })
  const reqDoc = await ProfileUpdateRequest.findOne({ _id: req.params.id, hostelId })
  if (!reqDoc) return res.status(404).json({ message: "Request not found" })
  if (reqDoc.status !== "pending") return res.status(400).json({ message: "Request already processed" })

  const allowed = ["name", "email", "mobile", "department", "passoutYear", "roomNo", "bloodGroup", "foodPreference", "dontEat"]
  const update = {}
  for (const k of allowed) {
    if (reqDoc.changes?.[k] !== undefined) update[k] = reqDoc.changes[k]
  }
  const student = await User.findByIdAndUpdate(reqDoc.studentId, { $set: update }, { new: true })
  reqDoc.status = "approved"
  reqDoc.actedAt = new Date()
  await reqDoc.save()

  await Notification.updateMany(
    { "meta.profileRequestId": reqDoc._id },
    { $set: { read: true, readAt: new Date(), title: `Profile Update Approved: ${reqDoc.studentName}` } }
  )

  if (student) {
    await sendNotification({
      recipientType: "student",
      recipientId: student._id,
      email: student.email,
      title: "Profile Update Approved",
      message: "Your profile update request has been approved by your hostel.",
      type: "approved"
    })
  }
  res.json({ message: "Profile update approved", request: reqDoc })
})

router.post("/hostel/profile-requests/:id/decline", authGuard, async (req, res) => {
  const hostelId = await resolveHostelOrManager(req)
  if (!hostelId) return res.status(403).json({ message: "Forbidden" })
  const reqDoc = await ProfileUpdateRequest.findOne({ _id: req.params.id, hostelId })
  if (!reqDoc) return res.status(404).json({ message: "Request not found" })
  if (reqDoc.status !== "pending") return res.status(400).json({ message: "Request already processed" })

  reqDoc.status = "declined"
  reqDoc.actedAt = new Date()
  await reqDoc.save()

  await Notification.updateMany(
    { "meta.profileRequestId": reqDoc._id },
    { $set: { read: true, readAt: new Date(), title: `Profile Update Declined: ${reqDoc.studentName}` } }
  )

  const student = await User.findById(reqDoc.studentId)
  if (student) {
    await sendNotification({
      recipientType: "student",
      recipientId: student._id,
      email: student.email,
      title: "Profile Update Declined",
      message: "Your profile update request was declined by your hostel.",
      type: "declined"
    })
  }
  res.json({ message: "Profile update declined", request: reqDoc })
})

router.delete("/hostel/students/:id", authGuard, async (req, res) => {
  const deleted = await User.findOneAndDelete({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!deleted) return res.status(404).json({ message: "Student not found" })
  await removePushDevices("student", deleted._id)
  res.json({ message: "Student deleted" })
})

router.post("/hostel/students/:id/toggle-manager", authGuard, async (req, res) => {
  const student = await User.findOne({ _id: req.params.id, hostelId: req.auth.hostelId })
  if (!student) return res.status(404).json({ message: "Student not found" })
  student.isManager = !student.isManager
  await student.save()
  res.json(student)
})

router.post("/hostel/students/:id/toggle-attendance", authGuard, async (req, res) => {
  let hostelId = req.auth.hostelId
  if (req.auth.role !== "hostel") {
    const actor = await User.findById(req.auth.id).select("hostelId isManager")
    if (!actor?.isManager) return res.status(403).json({ message: "Forbidden" })
    hostelId = actor.hostelId
  }
  const student = await User.findOne({ _id: req.params.id, hostelId }).select("-password")
  if (!student) return res.status(404).json({ message: "Student not found" })
  const nextStatus = student.hostelStatus === "IN" ? "OUT" : "IN"
  const now = new Date()
  const within12Hours = student.lastStatusChange && (now - new Date(student.lastStatusChange)) < 12 * 60 * 60 * 1000
  student.hostelStatus = nextStatus
  if (within12Hours && student.prevLastStatusChange) {
    student.lastStatusChange = student.prevLastStatusChange
  } else {
    student.prevLastStatusChange = student.lastStatusChange
    student.lastStatusChange = now
  }
  student.attendanceHistory = [
    ...(student.attendanceHistory || []).slice(-9),
    { status: nextStatus, updatedAt: now, updatedBy: req.auth.role === "hostel" ? "hostel" : "manager" }
  ]
  await student.save()
  res.json(student)
})

router.get("/student/me", authGuard, async (req, res) => {
  let student = await User.findById(req.auth.id).select("-password")
  if (!student) student = await UserPending.findById(req.auth.id).select("-password")
  if (!student) return res.status(404).json({ message: "Student not found" })
  const hostel = await Hostel.findById(student.hostelId).select("name email phone address hostelLogId roomStart roomEnd feeTerms paymentSettings")
  const allStudents = await User.find({ hostelId: student.hostelId, status: "active" })
    .select("name rollNo roomNo department passoutYear mobile email hostelStatus foodPreference dontEat lastStatusChange isManager profilePhoto")
    .sort({ lastStatusChange: -1, name: 1 })

  const summarize = (list) => ({ count: list.length, byFood: countByFood(list) })

  const stats = {
    present: summarize(allStudents.filter((s) => s.hostelStatus === "IN")),
    total: summarize(allStudents)
  }

  const feePayments = await FeePayment.find({ studentId: student._id }).sort({ createdAt: -1 })
  const hostelFeePayments = await FeePayment.find({ hostelId: student.hostelId, status: "paid" }).select("studentId items paidAmount totalAmount")

  res.json({ student, hostel, stats, hostellers: allStudents, feePayments, hostelFeePayments })
})

router.post("/student/fee-payments", authGuard, async (req, res) => {
  const { items, totalAmount, paidAmount, transactionDate = "", bankRefNo = "", proofUrl, proofId = "" } = req.body
  const numTotal = Number(totalAmount)
  const numPaid = Number(paidAmount)
  if (!Array.isArray(items) || items.length === 0 || !proofUrl || !transactionDate.trim() || !bankRefNo.trim() || !Number.isFinite(numTotal) || !Number.isFinite(numPaid) || numPaid <= 0 || numPaid > numTotal) {
    return res.status(400).json({ message: "Valid payment items, transaction date, bank ref no, paid amount, and proof are required" })
  }
  const student = await User.findById(req.auth.id)
  if (!student) return res.status(404).json({ message: "Student not found" })
  const dueAmount = Math.max(0, numTotal - numPaid)
  const feePayment = await FeePayment.create({
    hostelId: student.hostelId,
    studentId: student._id,
    items,
    totalAmount: numTotal,
    paidAmount: numPaid,
    dueAmount,
    transactionDate: transactionDate.trim(),
    bankRefNo: bankRefNo.trim(),
    proofUrl,
    proofId,
    status: "pending"
  })
  res.json({ message: "Payment proof uploaded", feePayment })
})

router.post("/student/resend-request", authGuard, async (req, res) => {
  const pending = await UserPending.findOneAndUpdate({ _id: req.auth.id, status: "declined" }, { status: "inactive" }, { new: true })
  if (pending) {
    // Replace the old request in the hostel's inbox so the new one shows as unread
    await Notification.deleteMany({ recipientType: "hostel", "meta.joinRequestId": pending._id })
    await sendNotification(joinRequestNotification(pending))
  }
  res.json({ message: "Request sent to hostel" })
})

router.delete("/student/delete-pending", authGuard, async (req, res) => {
  await UserPending.findByIdAndDelete(req.auth.id)
  await removePushDevices("student", req.auth.id)
  res.json({ message: "Account deleted" })
})

router.post("/student/toggle-attendance", authGuard, async (req, res) => {
  const student = await User.findById(req.auth.id)
  if (!student) return res.status(404).json({ message: "Active student not found" })
  student.hostelStatus = student.hostelStatus === "IN" ? "OUT" : "IN"
  student.lastUpdatedBy = "me"
  const now = new Date()
  const within12Hours = student.lastStatusChange && (now - new Date(student.lastStatusChange)) < 12 * 60 * 60 * 1000
  if (within12Hours && student.prevLastStatusChange) {
    student.lastStatusChange = student.prevLastStatusChange
  } else {
    student.prevLastStatusChange = student.lastStatusChange
    student.lastStatusChange = now
  }
  student.attendanceHistory = [
    ...(student.attendanceHistory || []).slice(-9),
    { status: student.hostelStatus, updatedAt: now, updatedBy: "me" }
  ]
  await student.save()
  res.json(student)
})

router.get("/imagekit-auth", authGuard, (req, res) => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY
  if (!privateKey) return res.status(500).json({ message: "ImageKit not configured on server" })
  const token = crypto.randomUUID()
  const expire = Math.floor(Date.now() / 1000) + 2400
  const signature = crypto.createHmac("sha1", privateKey).update(token + expire).digest("hex")
  res.json({ token, expire, signature })
})

const deleteImageKitFile = async (fileId) => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY
  if (!privateKey || !fileId) return
  try {
    const auth = Buffer.from(`${privateKey}:`).toString("base64")
    await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
      method: "DELETE",
      headers: { Authorization: `Basic ${auth}` }
    })
  } catch (err) {
    console.error("ImageKit delete error:", err.message)
  }
}

router.post("/student/profile-photo", authGuard, async (req, res) => {
  const { profilePhoto, profilePhotoId } = req.body
  if (!profilePhoto) return res.status(400).json({ message: "profilePhoto URL is required" })
  const existing = await User.findById(req.auth.id)
  if (!existing) return res.status(404).json({ message: "Student not found" })
  if (existing.profilePhotoId && existing.profilePhotoId !== profilePhotoId) {
    await deleteImageKitFile(existing.profilePhotoId)
  }
  existing.profilePhoto = profilePhoto
  existing.profilePhotoId = profilePhotoId || ""
  await existing.save()
  res.json({ message: "Profile photo updated", student: existing })
})

router.delete("/student/profile-photo", authGuard, async (req, res) => {
  const existing = await User.findById(req.auth.id)
  if (!existing) return res.status(404).json({ message: "Student not found" })
  if (existing.profilePhotoId) {
    await deleteImageKitFile(existing.profilePhotoId)
  }
  existing.profilePhoto = ""
  existing.profilePhotoId = ""
  await existing.save()
  res.json({ message: "Profile photo removed", student: existing })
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

  // Same id as the request, so the waiting hostel stays signed in
  const hostel = await Hostel.create({
    _id: pending._id,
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

// 9. Developer Admin: announcement to every device. Push only, never saved to an inbox
router.get("/admin/announcement", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  try {
    res.json({ ready: Boolean(pushPublicKey()), devices: await countDevices() })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post("/admin/announcement", authGuard, async (req, res) => {
  if (req.auth.role !== "superadmin") return res.status(403).json({ message: "Forbidden" })
  const title = String(req.body?.title || "").trim()
  const message = String(req.body?.message || "").trim()
  if (!title || !message) return res.status(400).json({ message: "Title and message are required" })
  if (title.length > 60 || message.length > 240) {
    return res.status(400).json({ message: "Keep the title within 60 characters and the message within 240" })
  }
  if (!pushPublicKey()) return res.status(503).json({ message: "Notifications are not set up on the server" })
  try {
    res.json(await pushToEveryone({ title, message }))
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// 0. Site Status (Under Construction) & Contact
router.post("/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body
    if (!name || !email || !message) return res.status(400).json({ message: "All fields are required" })

    if (process.env.BREVO_API_KEY) {
      const client = new BrevoClient({ apiKey: process.env.BREVO_API_KEY })
      await client.transactionalEmails.sendTransacEmail({
        subject: `hostelLog Contact: ${name}`,
        htmlContent: buildEmailHtml({
          title: "New Contact Message",
          preheader: `Message from ${name}`,
          bodyHtml: `
            <p style="margin:0 0 12px;"><strong>From:</strong> ${name} (<a href="mailto:${email}" style="color:#8c52ff;text-decoration:none;">${email}</a>)</p>
            <div style="padding:14px 16px;background-color:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;white-space:pre-line;color:#1e1b2e;">${message}</div>
          `,
          footerNote: "Sent via the hostelLog contact form."
        }),
        sender: { name: "hostelLog Contact", email: process.env.EMAIL_USER || "hostellog.agemc@gmail.com" },
        to: [{ email: process.env.EMAIL_USER || "hostellog.agemc@gmail.com" }]
      }).catch(() => { })
    }
    res.json({ message: "Message sent! We will get back to you soon." })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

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

// Hostel session management
router.post("/hostel/logout-others", authGuard, async (req, res) => {
  try {
    if (req.auth.role !== "hostel") return res.status(403).json({ message: "Forbidden" })
    const hostel = await Hostel.findById(req.auth.hostelId)
    if (!hostel) return res.status(404).json({ message: "Hostel not found" })
    hostel.tokenVersion = (hostel.tokenVersion || 0) + 1
    await hostel.save()
    const token = jwt.sign(
      { role: "hostel", hostelId: hostel._id, isPending: false, tokenVersion: hostel.tokenVersion },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )
    res.json({ token, message: "Logged out from all other devices" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post("/hostel/logout-all", authGuard, async (req, res) => {
  try {
    if (req.auth.role !== "hostel") return res.status(403).json({ message: "Forbidden" })
    const hostel = await Hostel.findById(req.auth.hostelId)
    if (!hostel) return res.status(404).json({ message: "Hostel not found" })
    hostel.tokenVersion = (hostel.tokenVersion || 0) + 1
    await hostel.save()
    res.json({ message: "Logged out from all devices" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

async function applyDueScheduledAttendances(student) {
  const list = student?.scheduledAttendances || []
  if (!list.length) return false
  const now = new Date()
  const due = list
    .filter((s) => new Date(s.scheduledAt) <= now)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
  if (!due.length) return false

  for (const item of due) {
    const schedTime = new Date(item.scheduledAt)
    const within12Hours = student.lastStatusChange && (schedTime - new Date(student.lastStatusChange)) < 12 * 60 * 60 * 1000
    student.hostelStatus = item.status
    if (within12Hours && student.prevLastStatusChange) {
      student.lastStatusChange = student.prevLastStatusChange
    } else {
      student.prevLastStatusChange = student.lastStatusChange
      student.lastStatusChange = schedTime
    }
    student.lastUpdatedBy = "scheduled"
    student.attendanceHistory = [
      ...(student.attendanceHistory || []).slice(-9),
      { status: item.status, updatedAt: schedTime, updatedBy: "scheduled" }
    ]
  }
  student.scheduledAttendances = list.filter((s) => new Date(s.scheduledAt) > now)
  await student.save()
  return true
}

setInterval(async () => {
  try {
    const dueUsers = await User.find({ "scheduledAttendances.0": { $exists: true }, "scheduledAttendances.scheduledAt": { $lte: new Date() } })
    for (const u of dueUsers) {
      await applyDueScheduledAttendances(u)
    }
  } catch {}
}, 30000)

router.post("/student/scheduled-attendance", authGuard, async (req, res) => {
  try {
    if (!req.auth.id || req.auth.isPending) return res.status(403).json({ message: "Forbidden" })
    const { status, scheduledAt } = req.body
    if (!["IN", "OUT"].includes(status)) return res.status(400).json({ message: "Status must be IN or OUT" })
    const dt = new Date(scheduledAt)
    if (!scheduledAt || Number.isNaN(dt.getTime())) {
      return res.status(400).json({ message: "Please choose a valid date and time" })
    }
    dt.setSeconds(0, 0)
    if (dt <= new Date()) {
      return res.status(400).json({ message: "Please choose a future date and time" })
    }
    const student = await User.findById(req.auth.id)
    if (!student) return res.status(404).json({ message: "Student not found" })
    await applyDueScheduledAttendances(student)
    if (!Array.isArray(student.scheduledAttendances)) student.scheduledAttendances = []
    if (student.scheduledAttendances.length >= 2) {
      return res.status(400).json({ message: "Maximum 2 upcoming attendances can be scheduled" })
    }
    student.scheduledAttendances.push({ status, scheduledAt: dt })
    student.scheduledAttendances.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    await student.save()
    res.json({ scheduledAttendances: student.scheduledAttendances, message: "Attendance scheduled" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.delete("/student/scheduled-attendance/:id", authGuard, async (req, res) => {
  try {
    if (!req.auth.id || req.auth.isPending) return res.status(403).json({ message: "Forbidden" })
    const student = await User.findById(req.auth.id)
    if (!student) return res.status(404).json({ message: "Student not found" })
    student.scheduledAttendances = (student.scheduledAttendances || []).filter((s) => String(s._id) !== String(req.params.id))
    await student.save()
    res.json({ scheduledAttendances: student.scheduledAttendances, message: "Scheduled attendance removed" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
