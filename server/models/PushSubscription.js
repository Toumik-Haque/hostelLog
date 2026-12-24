import mongoose from "mongoose"

// One browser that agreed to receive notifications for one account.
// A browser signed in as both a hostel and a hosteller has one record for each.
const pushSubscriptionSchema = new mongoose.Schema(
  {
    recipientType: { type: String, enum: ["hostel", "student"], required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
    endpoint: { type: String, required: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true }
    },
    // Set once the push service has dropped it. Kept for a while so the browser,
    // which may not know, can be told to make a new one on its next visit.
    expiredAt: { type: Date, default: null }
  },
  { timestamps: true }
)

pushSubscriptionSchema.index({ endpoint: 1, recipientType: 1 }, { unique: true })
pushSubscriptionSchema.index({ recipientType: 1, recipientId: 1 })
pushSubscriptionSchema.index({ expiredAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 })

export default mongoose.model("PushSubscription", pushSubscriptionSchema, "push-subscriptions")
