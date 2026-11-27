import { BrevoClient } from "@getbrevo/brevo"
import Notification from "../models/Notification.js"

export async function sendNotification({ recipientType, recipientId, email, title, message, type = "info" }) {
  try {
    await Notification.create({
      recipientType,
      recipientId,
      title,
      message,
      type
    })
  } catch (err) {
    console.error("Notification DB error:", err.message)
  }

  if (!email || !process.env.BREVO_API_KEY) {
    return
  }

  try {
    const client = new BrevoClient({ apiKey: process.env.BREVO_API_KEY })
    await client.transactionalEmails.sendTransacEmail({
      subject: title,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
          <h2 style="color: #8c52ff; margin-top: 0;">hostelLog</h2>
          <h3 style="color: #1e1b2e;">${title}</h3>
          <p style="color: #444; line-height: 1.6;">${message}</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <small style="color: #888;">This is an automated message from hostelLog.</small>
        </div>
      `,
      sender: {
        name: "hostelLog",
        email: process.env.EMAIL_USER || "hostellog.india@gmail.com"
      },
      to: [{ email }]
    })
  } catch (err) {
    console.error("Brevo email error:", err.message)
  }
}
