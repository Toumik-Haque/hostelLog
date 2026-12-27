import mongoose from "mongoose"

const profileUpdateRequestSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: "Hostel", required: true },
    studentName: { type: String, required: true },
    rollNo: { type: String, required: true },
    changes: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ["pending", "approved", "declined"], default: "pending" },
    actedAt: { type: Date, default: null, expires: 15 * 24 * 60 * 60 }
  },
  { timestamps: true }
)

export default mongoose.model("ProfileUpdateRequest", profileUpdateRequestSchema)
