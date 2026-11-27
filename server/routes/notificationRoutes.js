import express from "express"
import jwt from "jsonwebtoken"
import Notification from "../models/Notification.js"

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

export default router
