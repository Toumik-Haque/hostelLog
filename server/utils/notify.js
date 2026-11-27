import Notification from "../models/Notification.js"

export async function sendNotification({ recipientType, recipientId, title, message, type = "info", meta = null }) {
  try {
    await Notification.create({
      recipientType,
      recipientId,
      title,
      message,
      type,
      meta
    })
  } catch (err) {
    console.error("Notification DB error:", err.message)
  }
}
