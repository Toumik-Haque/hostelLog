import express from "express"
import jwt from "jsonwebtoken"
import Notification from "../models/Notification.js"
import UserPending from "../models/UserPending.js"
import ProfileUpdateRequest from "../models/ProfileUpdateRequest.js"
import PushSubscription from "../models/PushSubscription.js"
import { joinRequestNotification } from "../utils/notify.js"
import { isPushEndpoint, pushPublicKey } from "../utils/push.js"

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
          await Notification.create(joinRequestNotification(p))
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

// Device notifications: null key means the server has no push keys set up
router.get("/push/key", extractRecipient, (req, res) => {
  res.json({ publicKey: pushPublicKey() })
})

router.post("/push/subscribe", extractRecipient, async (req, res) => {
  try {
    const { endpoint, keys } = req.body?.subscription || {}
    if (typeof endpoint !== "string" || !isPushEndpoint(endpoint) || typeof keys?.p256dh !== "string" || typeof keys?.auth !== "string") {
      return res.status(400).json({ message: "Invalid subscription" })
    }
    if (await PushSubscription.findOne({ endpoint, expiredAt: { $ne: null } })) {
      return res.status(410).json({ message: "Subscription expired" })
    }
    // Same browser, new account: the device now belongs to whoever is signed in
    await PushSubscription.findOneAndUpdate(
      { endpoint, recipientType: req.recipientType },
      { $set: { recipientId: req.recipientId, keys: { p256dh: keys.p256dh, auth: keys.auth } } },
      { upsert: true }
    )
    res.json({ message: "Notifications turned on" })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post("/push/unsubscribe", extractRecipient, async (req, res) => {
  try {
    const endpoint = req.body?.endpoint
    if (typeof endpoint !== "string") return res.status(400).json({ message: "Endpoint is required" })
    await PushSubscription.deleteOne({ endpoint, recipientType: req.recipientType, recipientId: req.recipientId })
    res.json({ message: "Notifications turned off" })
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
