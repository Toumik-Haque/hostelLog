import mongoose from "mongoose"

const notificationSchema = new mongoose.Schema(
  {
    recipientType: {
      type: String,
      enum: ["hostel", "student"],
      required: true
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["approved", "declined", "info"],
      default: "info"
    },
    read: {
      type: Boolean,
      default: false
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  {
    timestamps: true
  }
)

export default mongoose.model("Notification", notificationSchema)
