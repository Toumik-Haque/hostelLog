import Notification from "../models/Notification.js"
import { pushInboxAlert } from "./push.js"

// Puts a message in the user's inbox and alerts their devices that it is there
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
    return
  }
  // Not awaited, so a slow push service never holds up the request
  pushInboxAlert(recipientType, recipientId)
}

export const joinRequestNotification = (pending) => ({
  recipientType: "hostel",
  recipientId: pending.hostelId,
  title: `Join Request: ${pending.name}`,
  message: `${pending.name} (${pending.rollNo}) requested to join your hostel. Click to review.`,
  type: "info",
  meta: { joinRequestId: pending._id }
})
