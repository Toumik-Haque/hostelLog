import express from "express"
import jwt from "jsonwebtoken"
import Notification from "../models/Notification.js"
import UserPending from "../models/UserPending.js"
import ProfileUpdateRequest from "../models/ProfileUpdateRequest.js"

const router = express.Router()

const extractRecipient = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ message: "No token provided" })

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.hostelId) {
      req.recipientType = "hostel"
      req.recipientId = decoded.hostelId
    } else if (decoded.id) {
      req.recipientType = "student"
      req.recipientId = decoded.id
    } else {
      return res.status(403).json({ message: "Unauthorized" })
    }
    next()
  } catch {
    res.status(401).json({ message: "Invalid token" })
  }
}

router.get("/", extractRecipient, async (req, res) => {
  try {
    if (req.recipientType === "hostel") {
      const pendingUsers = await UserPending.find({ hostelId: req.recipientId, status: "inactive" })
      for (const p of pendingUsers) {
        const exists = await Notification.findOne({ recipientType: "hostel", recipientId: req.recipientId, "meta.joinRequestId": p._id })
        if (!exists) {
          await Notification.create({
            recipientType: "hostel",
            recipientId: req.recipientId,
            title: `Join Request: ${p.name}`,
            message: `${p.name} (${p.rollNo}) requested to join your hostel. Click to review.`,
            type: "info",
            meta: { joinRequestId: p._id }
          })
        }
      }
    }

    const notifications = await Notification.find({
      recipientType: req.recipientType,
      recipientId: req.recipientId
    }).sort({ createdAt: -1 }).limit(30)
    res.json(notifications)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.put("/read-all", extractRecipient, async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientType: req.recipientType, recipientId: req.recipientId, read: false },
      { $set: { read: true } }
    )
    res.json({ message: "All notifications marked as read" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.put("/:id/read", extractRecipient, async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientType: req.recipientType, recipientId: req.recipientId },
      { $set: { read: true } }
    )
    res.json({ message: "Notification marked as read" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.delete("/:id", extractRecipient, async (req, res) => {
  try {
    const notif = await Notification.findOne({
      _id: req.params.id,
      recipientType: req.recipientType,
      recipientId: req.recipientId
    })
    if (!notif) return res.status(404).json({ message: "Notification not found" })

    if (notif.meta?.joinRequestId) {
      const pending = await UserPending.findById(notif.meta.joinRequestId)
      if (pending && pending.status === "inactive") {
        return res.status(400).json({ message: "Please approve or decline this join request first" })
      }
    }
    if (notif.meta?.profileRequestId) {
      const reqDoc = await ProfileUpdateRequest.findById(notif.meta.profileRequestId)
      if (reqDoc && reqDoc.status === "pending") {
        return res.status(400).json({ message: "Please accept or decline this update request first" })
      }
    }

    await Notification.findByIdAndDelete(notif._id)
    res.json({ message: "Notification deleted" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
